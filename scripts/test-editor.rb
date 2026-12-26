# Exercise the same commands Pages CMS sends, against isolated page bundles.
require "digest"

def editor_action(packet)
  repository_event("publish-edit", {"type" => "repository"}, {"submission" => JSON.generate(packet)})
end

def editor_pair(directory)
  paths = %w[en zh].map { |locale| File.join(directory, "content/people/sample-record/index.#{locale}.md") }
  FileUtils.cp(File.join(ROOT, ".pages.yml"), directory)
  write_markdown(paths.first, "Sample Person", "英文", "draft" => false)
  write_markdown(paths.last, "测试成员", "中文", "draft" => false)
  paths
end

def editor_packet(paths)
  {
    "version" => 1, "section" => "people", "slug" => "sample-record",
    "base" => Digest::SHA256.hexdigest(paths.map { |path| File.binread(path) }.join("\n")),
    "changes" => {"zh" => {"body" => "我研究配电网负荷预测。", "researchInterests" => "预测\n运筹学"}}
  }
end

def test_member_submission
  Dir.mktmpdir("lab-editor-") do |directory|
    paths = editor_pair(directory)
    original = File.binread(paths.first)
    event = editor_action(editor_packet(paths))
    output, status = run_action(directory, "inspect", event)
    assert(status.success? && output.include?("action=publish-bilingual") &&
      output.include?("chinese_path=content/people/sample-record/index.zh.md"), output)
    result, status = run_action(directory, "publish", event)
    assert(status.success?, result)
    assert(File.read(paths.last).include?("我研究配电网负荷预测。"), "Chinese biography was lost")
    assert(read_metadata(paths.last)["researchInterests"] == ["预测", "运筹学"], "interests must be individual entries")
    assert(File.binread(paths.first) == original, "untouched English content changed")
    assert(read_metadata(paths.last)["id"] == "sample-record", "record identity changed")
  end
end

test_member_submission

def test_rejected_submissions
  Dir.mktmpdir("lab-editor-rejection-") do |directory|
    paths = editor_pair(directory)
    stale = editor_packet(paths)
    File.open(paths.first, "a") { |f| f.puts "A colleague has edited this." }
    current = editor_packet(paths)
    attempts = {
      "old version" => stale,
      "forged path" => current.merge("slug" => "../sample-record"),
      "unknown field" => current.merge("changes" => {"zh" => {"draft" => "false"}}),
      "raw code" => current.merge("changes" => {"zh" => {"body" => "{{< figure >}}"}}),
      "no-op" => current.merge("changes" => {}),
      "bad address" => current.merge("changes" => {"common" => {"homepage" => "data:text/html,hi"}}),
      "portrait path" => current.merge("changes" => {"common" => {"portrait" => "/uploads/not-owned.jpg"}}),
      "truncated portrait" => current.merge("changes" => {"common" => {"portrait" => "data:image/jpeg;base64,/9j/AAAA"}}),
      "fake portrait" => current.merge("changes" => {"common" => {"portrait" => "data:image/jpeg;base64,/9j/2Q=="}}),
      "half-valid pair" => current.merge("changes" => {"en" => {"title" => "New name"}, "zh" => {"role" => ""}}),
      "replacing a record" => current.merge("base" => "new"),
      "nested data" => current.merge("changes" => {"zh" => {"role" => {"id" => "sample"}}}),
      "unfinished copy" => current.merge("changes" => {"zh" => {"body" => "资料正在建设中，待填写。"}})
    }
    original = paths.map { |path| File.binread(path) }
    attempts.each do |label, packet|
      _, status = run_action(directory, "publish", editor_action(packet))
      assert(!status.success?, "accepted #{label}")
      assert(paths.map { |path| File.binread(path) } == original, "files changed after #{label}")
    end
  end
end

test_rejected_submissions

def test_add_from_form
  examples = {
    "news" => {
      "common" => {"category" => "event", "date" => "2026-10-14"},
      "en" => {"title" => "Seminar", "summary" => "A talk", "body" => "Grid forecasting"},
      "zh" => {"title" => "学术报告", "summary" => "报告简介", "body" => "电网预测"}
    },
    "people" => {
      "common" => {"group" => "year2", "email" => "example@example.org"},
      "en" => {"title" => "Test Student", "body" => "Forecasting"},
      "zh" => {"title" => "测试同学", "body" => "负荷预测"}
    },
    "publications" => {
      "common" => {
        "title" => "Grid forecasting", "authors" => "First Author\nSecond Author", "year" => "2026",
        "publicationMonth" => "6", "publicationType" => "journal", "doi" => "10.1234/forecast", "venue" => "Journal",
        "area" => "power-forecasting-optimization"
      }
    }
  }
  Dir.mktmpdir("lab-editor-create-") do |directory|
    FileUtils.cp(File.join(ROOT, ".pages.yml"), directory)
    examples.each do |section, changes|
      packet = {"version" => 1, "section" => section, "slug" => "new-item", "base" => "new", "changes" => changes}
      event = editor_action(packet)
      output, status = run_action(directory, "inspect", event)
      assert(status.success? && output.include?("action=publish-bilingual"), output)
      files = %w[en zh].map { |locale| File.join(directory, "content/#{section}/new-item/index.#{locale}.md") }
      assert(files.none? { |path| File.exist?(path) }, "inspect wrote to disk")
      output, status = run_action(directory, "publish", event)
      assert(status.success?, output)
      en, zh = files.map { |path| read_metadata(path) }
      assert(en["translationKey"] == zh["translationKey"] && en["translationKey"] == PREFIXES.fetch(section) + "new-item", section)
      assert([en, zh].all? { |row| row["draft"] == false }, "new #{section} should be released together")
      if section == "people"
        assert(en["cohort"] == "year2" && zh["category"] == "master" && en["role"] != zh["role"], "wrong cohort")
      elsif section == "publications"
        assert(zh["authors"].map { |author| author["name"] } == ["First Author", "Second Author"] &&
          en["doi"] == "10.1234/forecast" && en["year"] == 2026, "wrong paper metadata")
      else
        assert(zh["category"] == "event" && en["date"].to_s == "2026-10-14", "wrong event")
      end
      _, status = run_action(directory, "publish", event)
      assert(!status.success?, "a repeated create must not overwrite an existing #{section}")
    end
    copy = {"version" => 1, "section" => "publications", "slug" => "another-paper", "base" => "new",
            "changes" => examples["publications"]}
    copy["changes"]["common"]["doi"] = "https://doi.org/10.1234/FORECAST"
    _, status = run_action(directory, "publish", editor_action(copy))
    assert(!status.success? && !File.exist?(File.join(directory, "content/publications/another-paper")), "duplicate DOI")
    examples["news"]["common"]["date"] = "2026-02-30"
    invalid = {"version" => 1, "section" => "news", "slug" => "bad-date", "base" => "new", "changes" => examples["news"]}
    _, status = run_action(directory, "publish", editor_action(invalid))
    assert(!status.success? && !File.exist?(File.join(directory, "content/news/bad-date")), "invalid calendar date")
  end
end

test_add_from_form

def test_inline_batch
  Dir.mktmpdir("lab-inline-") do |directory|
    paths = editor_pair(directory)
    page = %w[en zh].map { |lang| File.join(directory, "content/people/_index.#{lang}.md") }
    page.each do |path|
      File.write(path, "---\ntitle: Members\ntranslationKey: section-people\n---\n\nLab people\n")
    end
    member = editor_packet(paths)
    index = editor_packet(page).merge("section" => "directories", "slug" => "people",
      "changes" => {"en" => {"title" => "Lab Members"}})
    batch = ->(*packets) { editor_action({"version" => 2, "edits" => packets}) }
    original = (paths + page).map { |p| File.binread(p) }
    [index.merge("base" => "old"), index.merge("slug" => "secrets"), member,
     index.merge("changes" => {"zh" => {"title" => ""}}), index.merge("base" => "new")].each do |bad|
      _, status = run_action(directory, "publish", batch.call(member, bad))
      assert(!status.success?, "accepted a stale, duplicate or invalid batch")
      assert((paths + page).map { |p| File.binread(p) } == original, "partial site update")
    end
    event = batch.call(member, index)
    output, status = run_action(directory, "inspect", event)
    assert(status.success? && output.include?("action=publish-bilingual"), output)
    staged = output.lines.find { |line| line.start_with?("editor_paths=") }
    expected = (paths + page).map { |file| file.delete_prefix(directory + "/") }
    assert(staged && staged.delete_prefix("editor_paths=").split == expected, "unexpected files in publish job")
    assert((paths + page).map { |p| File.binread(p) } == original, "review changed content")
    output, status = run_action(directory, "publish", event)
    assert(status.success?, output)
    assert(read_metadata(page.first)["title"] == "Lab Members" &&
      File.read(paths.last).include?("我研究配电网负荷预测。"), "incomplete batch")
    assert(File.binread(page.last) == original.last && File.binread(paths.first) == original.first, "changed other language")
  end
end

test_inline_batch
