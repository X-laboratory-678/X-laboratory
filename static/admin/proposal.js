// A proposal contains only edited fields and the revision of the original pair.
// All validation runs again in the authenticated Pages CMS workflow.
export const groups = ["zh", "en", "common"];
export const languages = { zh: "中文", en: "英文", common: "中英文共用" };
const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const plain = (value) => value !== null && typeof value === "object" && !Array.isArray(value);

export function blank(config, section, slug) {
  const form = config.sections[section]?.create;
  if (!form) throw new Error("此栏目不能通过简易表单新增。");
  const values = {};
  for (const group of groups) {
    const fields = group === "common" ? form.common : form.fields;
    values[group] = Object.fromEntries(fields.map((key) => [key, ""]));
  }
  return { section, slug, base: "new", values, title: { zh: form.label, en: form.label } };
}

export function label(section, field, definition) {
  if (field === "title" && section === "people") return "姓名";
  if (field === "title" && section === "publications") return "论文原题";
  if (field === "body" && section === "join") return "来信建议";
  if (field === "body" && section === "people") return "个人简介";
  if (field === "body" && section === "publications") return "研究简介";
  return definition.label;
}

export function required(section, key, field) {
  return field.required || (key === "body" && ["news", "admissions", "join", "contact"].includes(section));
}

function validate(value, key, field, config) {
  if (typeof value !== "string" || value.length > field.limit) return "内容过长或格式有误";
  if (field.kind === "portrait") {
    return /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+=*$/.test(value) ? "" : "请重新选择头像";
  }
  if (!value) return "";
  if (/[\x00-\x08\x0b-\x1f\x7f]|\{\{|\}\}|<\/?[a-z!]|^---\s*$|!\[/im.test(value)) return "请删除代码、图片标记和分隔符";
  if (config.reject.some((word) => value.toLowerCase().includes(word))) return "请换成可直接发表的文字";
  if (!["text", "lines"].includes(field.kind) && value.includes("\n")) return "请填在同一行";
  if (field.kind === "number" && (!/^\d+$/.test(value) || +value < field.min || +value > field.max)) {
    return "请输入 " + field.min + " 到 " + field.max + " 之间的整数";
  }
  if (field.kind === "select" && !own(field.options, value)) return "请选择列表中的选项";
  if (field.kind === "date") {
    const date = new Date(value);
    if (isNaN(date) || date.toISOString().slice(0, 10) !== value) return "请检查日期";
  }
  if (field.kind === "email" && !/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value)) return "请填写完整的邮箱地址";
  if (field.kind === "tel" && !/^\+[1-9]\d{7,14}$/.test(value.replaceAll(" ", ""))) return "请填写带国际区号的电话号码";
  if (field.kind === "url") {
    try {
      const url = new URL(value);
      if (!/^https:\/\//i.test(value) || url.protocol !== "https:" || url.username || url.password || /[^\x21-\x7e]/.test(value)) throw new Error();
    } catch {
      return "请填写以 https:// 开头的公开链接";
    }
  }
  if (key === "doi" && !/^10\.\d{4,9}\/[-._;()/:a-z\d]+$/i.test(value)) return "请检查 DOI 格式";
  if (key === "researchInterests" && value.split("\n").length > 20) return "最多 20 项研究方向";
  return "";
}

export function prepare(record, values, config, records = []) {
  const { section, slug, base } = record;
  const changes = {};
  const errors = [];
  for (const group of groups) {
    for (const [key, original] of Object.entries(record.values[group])) {
      const field = config.fields[key];
      let value = values[group][key].trim().replace(/\r\n?/g, "\n");
      if (value === original && base !== "new") continue;
      if (key === "doi") value = value.replace(/^https:\/\/(?:dx\.)?doi\.org\//i, "");
      if (field.kind === "number" && /^\d+$/.test(value)) value = String(Number(value));
      if (field.kind === "lines") value = value.split("\n").map((v) => v.trim()).filter(Boolean).join("\n");
      const error = !value && required(section, key, field) ? "请填写此项" : validate(value, key, field, config);
      if (error) errors.push({ group, key, error });
      if (value !== original) (changes[group] ??= {})[key] = value;
    }
  }
  if (base === "new" && section === "publications" && !changes.common?.doi && !changes.common?.paperUrl) {
    errors.push({ group: "common", key: "doi", error: "请提供 DOI 或论文链接" });
  }
  if (base === "new" && section === "publications" && changes.common?.doi) {
    const doi = changes.common.doi.toLowerCase();
    const duplicate = records.find((row) => row.section === "publications" && row.doi?.toLowerCase() === doi);
    if (duplicate) errors.push({ group: "common", key: "doi", error: "该 DOI 已收录，请修改已有论文《" + duplicate.title.zh + "》。" });
  }
  const packet = { version: 1, section, slug, base, changes };
  if (new TextEncoder().encode(JSON.stringify(packet)).length > 42000) {
    errors.push({ error: "改稿较长，请分两次提交。" });
  }
  return { packet, errors };
}

export function readProposal(text) {
  if (text.length > 80000) throw new Error("改稿过大，请检查文件。");
  let data;
  try {
    const raw = text.trim();
    if (raw.startsWith("{")) data = JSON.parse(raw);
    else {
      const url = new URL(raw, location.href);
      if (url.origin !== location.origin || url.pathname !== location.pathname) throw new Error();
      const token = new URLSearchParams(url.hash.slice(1)).get("draft");
      const binary = atob(token.replaceAll("-", "+").replaceAll("_", "/"));
      data = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, (c) => c.charCodeAt(0))));
    }
  } catch {
    throw new Error("请使用本页生成的完整改稿链接或文件。");
  }
  return data;
}

export function decodeProposal(text, catalog) {
  const data = readProposal(text);
  if (!plain(data) || Object.keys(data).sort().join(",") !== "base,changes,section,slug,version" ||
      data.version !== 1 || typeof data.section !== "string" || !own(catalog.config.sections, data.section) ||
      !plain(data.changes) || typeof data.slug !== "string" || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug) ||
      data.slug.length > 80 || !Object.keys(data.changes).length) throw new Error("改稿格式无法识别。");
  const current = catalog.records.find((r) => r.section === data.section && r.slug === data.slug);
  if (current && data.base === "new") throw new Error("这条内容已经发布，请在现有条目中修改。");
  const record = data.base === "new" ? blank(catalog.config, data.section, data.slug) : current;
  if (!record || record.base !== data.base) throw new Error("官网已更新。请对照最新页面重新改稿，旧稿不会覆盖新内容。");
  const values = structuredClone(record.values);
  for (const [group, edits] of Object.entries(data.changes)) {
    if (!groups.includes(group) || !plain(edits)) throw new Error("改稿中的语言字段无效。");
    for (const [key, value] of Object.entries(edits)) {
      if (!own(values[group], key) || typeof value !== "string") throw new Error("改稿包含无法编辑的字段。");
      values[group][key] = value;
    }
  }
  return { record, values };
}

export function shareURL(json) {
  const base64 = btoa(String.fromCharCode(...new TextEncoder().encode(json)));
  const token = base64.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  return location.origin + location.pathname + "#draft=" + token;
}
