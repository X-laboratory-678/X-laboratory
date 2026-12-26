# The public form creates a proposal. Only a Pages CMS action in an authenticated
# workflow can apply it. Run the same change checks during inspect and publish.
require "digest"
require "uri"

EDITOR_CONFIG = YAML.safe_load(File.read(File.expand_path("../data/editor.yaml", __dir__))).freeze
EDITOR_SINGLE_PAGES = {
  "home" => "content/_index",
  "join" => "content/join/index",
  "admissions" => "content/opportunities/_index",
  "contact" => "content/contact/index"
}.freeze

def editor_packet_from(data)
  source = data.dig("inputs", "submission")
  fail_with("missing or oversized submission") unless source.is_a?(String) && source.bytesize.between?(1, 42_000)
  packet = JSON.parse(source)
  unless packet.is_a?(Hash) && packet["version"] == 1 && packet.keys.sort == %w[base changes section slug version]
    fail_with("unsupported submission format")
  end
  packet
rescue JSON::ParserError
  fail_with("invalid submission JSON")
end

def editor_context(data)
  packet = editor_packet_from(data)
  section, slug = packet.values_at("section", "slug")
  unless EDITOR_CONFIG["sections"].key?(section) && slug.is_a?(String) &&
      slug.length <= 80 && slug.match?(/\A[a-z0-9]+(?:-[a-z0-9]+)*\z/)
    fail_with("invalid section or record")
  end
  base = EDITOR_SINGLE_PAGES[section]
  fail_with("invalid page") if base && slug != section
  base ||= "content/#{section}/#{slug}/index"
  paths = %w[en zh].map { |language| "#{base}.#{language}.md" }
  paths.each do |path|
    Pathname(path).ascend { |part| fail_with("unexpected content symlink") if part.symlink? }
  end
  # Reuse the existing validate, commit-two-files and deploy stages.
  {"action" => "publish-bilingual", "section" => section, "slug" => slug,
   "english_path" => paths.first, "chinese_path" => paths.last}
end

def editor_value(field, value)
  rule = EDITOR_CONFIG.fetch("fields").fetch(field)
  fail_with("invalid input for #{field}") unless value.is_a?(String) && value.length <= rule.fetch("limit")
  value = value.gsub("\r\n", "\n").strip
  fail_with("empty #{field}") if rule["required"] && value.empty?
  if value.match?(/[\x00-\x08\x0b-\x1f\x7f]|\{\{|\}\}|<\/?[a-z!]|^---\s*$|!\[/i)
    fail_with("use plain text, without embedded code, images or front matter")
  end
  if EDITOR_CONFIG.fetch("reject").any? { |phrase| value.downcase.include?(phrase) }
    fail_with("replace unfinished copy before publishing #{field}")
  end
  unless %w[text lines].include?(rule["kind"])
    fail_with("#{field} must be one line") if value.include?("\n")
  end
  value = value.sub(%r{\Ahttps://(?:dx\.)?doi\.org/}i, "") if field == "doi"
  if field == "doi" && !value.empty? && !value.match?(%r{\A10\.[0-9]{4,9}/[-._;()/:A-Za-z0-9]+\z})
    fail_with("invalid DOI")
  end
  case rule["kind"]
  when "select"
    fail_with("unknown choice for #{field}") unless rule.fetch("options").key?(value)
    value
  when "number"
    return "" if value.empty?
    unless value.match?(/\A\d+\z/) && value.to_i.between?(rule.fetch("min"), rule.fetch("max"))
      fail_with("invalid #{field}")
    end
    value.to_i
  when "date"
    fail_with("invalid date") unless Date.iso8601(value).iso8601 == value
    value
  when "lines"
    lines = value.lines.map(&:strip).reject(&:empty?)
    return lines if field == "authors"
    fail_with("too many research interests") if lines.length > 20
    lines
  when "email"
    fail_with("invalid public email") unless value.empty? || value.match?(/\A[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+\z/)
    value
  when "url"
    return "" if value.empty?
    url = URI.parse(value)
    fail_with("use an HTTPS address without credentials") unless url.is_a?(URI::HTTPS) && url.host && !url.userinfo
    value
  else
    value
  end
rescue Date::Error
  fail_with("invalid date")
rescue URI::InvalidURIError
  fail_with("invalid URL for #{field}")
end

def editor_assign(data, key, value)
  parent, child = key.split(".", 2)
  if child
    data.fetch(parent)[child] = value
  elsif value == "" || value == []
    data.delete(key)
  else
    data[key] = value
  end
end

def editor_create(context, changes, paths, write:)
  section, slug = context.values_at("section", "slug")
  directory = File.dirname(paths.first)
  fail_with("record already exists") if File.exist?(directory)
  form = EDITOR_CONFIG.dig("sections", section, "create")
  common = changes.fetch("common", {})
  localized = %w[en zh].map { |lang| changes.fetch(lang, {}) }
  [common, *localized].each_with_index do |values, index|
    form.fetch(index == 0 ? "common" : "fields").each do |field|
      fail_with("missing #{field}") if EDITOR_CONFIG.dig("fields", field, "required") && !values.key?(field)
    end
  end

  if section == "publications" && !common["doi"].to_s.empty?
    doi = editor_value("doi", common["doi"])
    Dir.glob("content/publications/*/index.en.md").each do |path|
      _, _, existing = frontmatter(path)
      fail_with("this DOI already belongs to #{path}") if existing["doi"].to_s.strip.casecmp?(doi)
    end
  end

  documents = localized.map.with_index do |values, index|
    fields = common.merge(values).to_h { |field, value| [field, editor_value(field, value)] }
    body = fields.delete("body").to_s
    fields.delete_if { |_, value| value == "" || value == [] }
    fields["translationKey"] = COLLECTIONS.fetch(section).fetch("prefix") + slug
    fields["cmsTitle"] = "【#{index.zero? ? '英文' : '中文'}】#{fields.fetch('title')}"
    fields["draft"] = false
    fields["id"] = slug unless section == "news"
    case section
    when "people"
      group = fields.delete("group")
      fields["weight"] = 100
      fields["status"] = "current"
      fields["category"] = group.start_with?("year") ? "master" : group
      fields["cohort"] = group if fields["category"] == "master"
      fields["role"] = if index.zero?
        {"phd" => "PhD Student", "undergraduate" => "Undergraduate Student", "postdoc" => "Postdoctoral Researcher",
         "visitor" => "Visiting Researcher", "ra" => "Research Assistant"}.fetch(group) { "Master’s Student (Year #{group[-1]})" }
      else
        EDITOR_CONFIG.dig("fields", "group", "options", group)
      end
    when "news"
      fail_with("news needs a complete story in both languages") if body.empty?
    when "publications"
      fail_with("include a DOI or a link to the paper") unless fields["doi"] || fields["paperUrl"]
      fields["authors"] = fields.fetch("authors").map { |name| {"name" => name} }
      fields["labMembers"] = []
      fields["researchAreas"] = [fields.delete("area")]
      fields["publicationStatus"] = fields["publicationType"] == "preprint" ? "preprint" : "published"
    else
      fail_with("unsupported new record")
    end
    validate_required_fields(section, fields, body, paths[index])
    person_document(fields, body.empty? ? "" : "\n#{body}\n")
  end
  return unless write

  FileUtils.mkdir_p(File.dirname(directory))
  Dir.mkdir(directory)
  paths.zip(documents).each { |path, content| File.write(path, content, mode: "wx:UTF-8") }
end

def apply_editor_packet(context, write:)
  packet = editor_packet_from(payload)
  section = context.fetch("section")
  schema = EDITOR_CONFIG.fetch("sections").fetch(section)
  creating = packet["base"] == "new"
  if creating
    schema = schema["create"]
    fail_with("cannot create in this section") unless schema
  end
  changes = packet["changes"]
  unless changes.is_a?(Hash) && (changes.keys - %w[en zh common]).empty? && changes.values.all? { |set| set.is_a?(Hash) }
    fail_with("invalid edit groups")
  end
  fail_with("nothing to publish") if changes.values.all?(&:empty?)
  changes.each do |group, values|
    allowed = schema.fetch(group == "common" ? "common" : "fields", [])
    fail_with("field is not editable here") unless (values.keys - allowed).empty?
  end

  paths = context.values_at("english_path", "chinese_path")
  return editor_create(context, changes, paths, write: write) if creating
  originals = paths.map { |path| frontmatter(path) }
  fingerprint = Digest::SHA256.hexdigest(originals.map { |source, _, _| source.gsub("\r\n", "\n") }.join("\n"))
  fail_with("the website changed since this draft was started; refresh the record") unless packet["base"] == fingerprint
  keys = originals.map { |_, _, metadata| metadata["translationKey"] }
  fail_with("mismatched translations") if keys.first.to_s.empty? || keys.first != keys.last
  pending = {}
  %w[en zh].each_with_index do |language, index|
    source, match, metadata = originals[index]
    fail_with("only live records can be edited") if metadata["draft"] || (!EDITOR_SINGLE_PAGES.key?(section) && metadata["draft"] != false)
    if metadata["id"] && metadata["id"] != context["slug"]
      fail_with("record identity does not match the directory")
    end
    update = changes.fetch("common", {}).merge(changes.fetch(language, {}))
    next if update.empty?
    body = source[match.end(0)..].to_s
    update.each do |key, input|
      fail_with("not an alumni profile") if key == "alumniNext" && metadata["category"] != "alumni"
      value = editor_value(key, input)
      if key == "body"
        fail_with("page body cannot be empty") if value.empty? && %w[news join contact admissions].include?(section)
        body = value.empty? ? "" : "\n#{value}\n"
      else
        editor_assign(metadata, key, value)
      end
    end
    if update.key?("title") && metadata["cmsTitle"]
      metadata["cmsTitle"] = "【#{language == 'en' ? '英文' : '中文'}】#{metadata.fetch('title')}"
    end
    validate_required_fields(section, metadata, body, paths[index]) if COLLECTIONS.key?(section)
    pending[paths[index]] = person_document(metadata, body)
  end
  pending.each { |path, content| File.write(path, content, mode: "w:UTF-8") } if write
end
