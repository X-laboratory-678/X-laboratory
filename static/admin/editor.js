import { publisher } from "./live/account.js";
import { runsURL } from "./live/publish.js";
import { blank, decodeProposal, groups, label, languages, prepare, required, shareURL } from "./proposal.js";

const $ = (query) => document.querySelector(query);
const configOrder = ["people", "home", "news", "publications", "projects", "research", "join", "admissions", "contact", "directories"];
const picker = $("#section");
const recordList = $("#record");
const fields = $("#fields");
const state = $("#save-state");
const viewer = $("#preview");
const review = $("#review-dialog");
const importer = $("#import-dialog");
const baseURL = location.origin + location.pathname;
let catalog, config, record, values, currentPacket;
let lang = "zh";
let mode = "edit";
let imported = false;

function node(tag, value, className) {
  const item = document.createElement(tag);
  if (value != null) item.textContent = value;
  if (className) item.className = className;
  return item;
}

function notice(text = "", error = false) {
  const box = $("#notice");
  box.hidden = !text;
  box.textContent = text;
  box.classList.toggle("error", error);
  if (text) box.scrollIntoView({ block: "nearest" });
}

const freshSlug = (kind) => {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return kind + "-" + Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
};

function storageKey() {
  return "xlab-form-v1:" + location.pathname + record.section + ":" + (record.base === "new" ? "new" : record.slug);
}

function persist() {
  const changed = JSON.stringify(values) !== JSON.stringify(record.values);
  $("#review").disabled = !changed;
  $("#reset").disabled = !changed;
  if (imported) {
    state.textContent = changed ? "正在核对收到的改稿" : "未作修改";
    return;
  }
  try {
    if (changed) {
      const { packet } = prepare(record, values, config, catalog.records);
      localStorage.setItem(storageKey(), JSON.stringify({ base: record.base, slug: record.slug, values, changes: packet.changes }));
    } else {
      localStorage.removeItem(storageKey());
    }
    state.textContent = changed ? "已在本机暂存 · 尚未发布" : "还没有改动";
  } catch {
    state.textContent = changed ? "浏览器无法暂存，请下载改稿" : "还没有改动";
  }
}

function showPrevious(saved) {
  const container = $("#old-text");
  container.replaceChildren();
  $("#previous").open = false;
  for (const group of groups) {
    for (const [key, text] of Object.entries(saved?.[group] || {})) {
      if (!Object.hasOwn(config.fields, key) || typeof text !== "string") continue;
      container.append(node("strong", languages[group] + " · " + fieldLabel(key)));
      container.append(node("p", text || "清空此项"));
    }
  }
  $("#previous").hidden = !container.childElementCount;
}

function selectRecord(row, draft) {
  record = row;
  imported = Boolean(draft);
  values = draft || structuredClone(record.values);
  notice();
  showPrevious(null);
  if (!draft) {
    try {
      const key = storageKey();
      const stored = JSON.parse(localStorage.getItem(key));
      const published = record.base === "new" && catalog.records.some((r) =>
        r.section === record.section && r.slug === stored?.slug);
      if (published) {
        notice("上次新增的内容已经发布。可以在“修改已有内容”中找到它。");
      } else if (stored?.base === record.base && stored?.values) {
        if (record.base === "new") record.slug = stored.slug;
        for (const group of groups) {
          for (const key of Object.keys(values[group])) {
            const value = stored.values[group]?.[key];
            if (typeof value === "string") values[group][key] = value;
          }
        }
      } else if (stored) {
        // Move stale edits aside before saving a fresh draft for this record.
        const previous = stored.changes || stored.values;
        showPrevious(previous);
        notice("官网已有更新。旧稿保留在下方，请对照最新内容重新填写。");
        localStorage.setItem(key + ":previous", JSON.stringify(previous));
      }
      showPrevious(JSON.parse(localStorage.getItem(key + ":previous")));
    } catch {
      // Editing and export also work when browser storage is disabled.
    }
  }
  const hash = mode === "edit" ? "edit=" + record.section + "/" + record.slug : "new=" + record.section;
  history.replaceState(null, "", baseURL + "#" + hash);
  renderForm();
  persist();
}

function fieldLabel(key) {
  return label(record.section, key, config.fields[key]);
}

function inputField(group, key) {
  const rule = config.fields[key];
  const needed = required(record.section, key, rule);
  const box = node("label");
  box.append(node("span", fieldLabel(key) + (needed ? " *" : "")));
  let input;
  if (rule.kind === "select") {
    input = node("select");
    input.add(new Option("请选择", ""));
    for (const [option, text] of Object.entries(rule.options)) input.add(new Option(text, option));
  } else if (rule.rows) {
    input = node("textarea");
    input.rows = rule.rows;
  } else {
    input = node("input");
    input.type = rule.kind || "text";
    if (rule.min) input.min = rule.min;
    if (rule.max) input.max = rule.max;
  }
  input.value = values[group][key];
  if (input.type !== "select-one") input.maxLength = rule.limit;
  input.required = Boolean(needed);
  input.dataset.group = group;
  input.dataset.field = key;
  input.setAttribute("aria-label", fieldLabel(key));
  input.addEventListener("input", () => {
    input.setCustomValidity("");
    values[group][key] = input.value;
    persist();
    renderPreview();
  });
  box.append(input);
  if (rule.tip) box.append(node("small", rule.tip));
  return box;
}

function renderForm() {
  const section = config.sections[record.section];
  const isNew = record.base === "new";
  $("#edit-title").textContent = isNew ? section.create.label : section.label;
  $("#form-tip").textContent = isNew
    ? "带 * 的项目必填。切换语言可分别填写中英文，公共信息只需填一次。"
    : "只改需要更新的部分。切换语言后可继续编辑另一版。";
  document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang)));
  fields.replaceChildren();
  const schema = isNew ? section.create : section;
  const common = () => {
    if (!schema.common?.length) return;
    fields.append(node("h3", "中英文共用"));
    for (const key of schema.common) if (key !== "portrait") fields.append(inputField("common", key));
  };
  if (isNew) common();
  if (isNew) fields.append(node("h3", languages[lang] + "内容"));
  for (const key of schema.fields) {
    if (Object.hasOwn(values[lang], key)) fields.append(inputField(lang, key));
  }
  if (!isNew) common();
  $("#original").hidden = isNew;
  if (!isNew) $("#original").href = record.links[lang];
  $("#live-link").href = isNew ? "live/" : "live/?page=" + record.links[lang];
  renderPreview();
}

function renderPreview() {
  const current = { ...values.common, ...values[lang] };
  const section = record.section;
  const fragment = document.createDocumentFragment();
  const written = new Set();
  function line(key, style = "", fallback = "") {
    const value = current[key]?.trim() || fallback;
    written.add(key);
    if (!value) return;
    const rule = config.fields[key];
    const text = rule?.options?.[value] || value;
    const target = key === "displayTitle" && !current.displayTitle && current.title ? "title" : key;
    const field = fields.querySelector('[data-field="' + target + '"]');
    const element = node(field ? "button" : "p", text, "field " + style);
    if (field) {
      element.type = "button";
      element.title = "编辑" + fieldLabel(target);
      element.addEventListener("click", () => field.focus());
    }
    fragment.append(element);
  }
  if (section === "home") {
    line("hero.heading", "heading");
    line("hero.description");
    line("notices.recruitment", "info");
    line("notices.focus", "paper");
  } else {
    const title = record.base === "new" ? "" : record.title[lang];
    if (["publications", "research"].includes(section)) {
      line("displayTitle", "heading", current.title || title);
      written.add("title");
      line("authors", "sub");
      line("venue");
    } else {
      line("title", "heading", title);
    }
    line("role", "sub");
    line("group", "sub");
    line("partner", "sub");
    line("date", "sub");
    line("description");
    line("students");
    line("collaboration");
    line("summary");
    line("body");
    line("researchInterests", "info");
    line("researchInterestsDescription");
    for (const key of Object.keys(current)) {
      if (key !== "portrait" && !written.has(key)) line(key, config.fields[key].kind === "url" ? "link" : "sub");
    }
  }
  viewer.lang = lang === "zh" ? "zh-CN" : "en";
  viewer.replaceChildren(fragment);
  if (!viewer.childElementCount) viewer.append(node("p", "开始填写后，这里会显示内容。"));
}

function updatePicker(selected, draft) {
  const section = picker.value;
  const needle = $("#find").value.trim().toLowerCase();
  const all = catalog.records.filter((row) => row.section === section);
  const rows = all.filter((row) => [row.title.zh, row.title.en, row.slug].some((part) => part.toLowerCase().includes(needle)));
  $("#finder").hidden = all.length < 4 && !needle;
  $("#record-label").hidden = all.length === 1;
  if (!rows.length) $("#previous").hidden = true;
  $("#invite").disabled = !rows.length;
  $("#empty").hidden = rows.length > 0;
  $("#desk").hidden = rows.length === 0;
  recordList.replaceChildren();
  for (const row of rows) {
    const caption = row.title.zh + (section === "people" ? " · " + row.title.en : "");
    recordList.add(new Option(caption, row.slug));
  }
  if (!rows.length) return;
  const row = rows.find((item) => item.slug === selected?.slug) || rows[0];
  recordList.value = row.slug;
  selectRecord(row, draft);
}

function switchMode(next, selected, draft) {
  mode = next;
  for (const b of document.querySelectorAll("[data-mode]")) b.setAttribute("aria-pressed", String(b.dataset.mode === mode));
  $("#picker").hidden = mode !== "edit";
  $("#empty").hidden = true;
  $("#desk").hidden = false;
  $("#find").value = "";
  if (mode === "edit") {
    if (selected) picker.value = selected.section;
    updatePicker(selected, draft);
  } else {
    selectRecord(selected || blank(config, mode, freshSlug(mode)), draft);
  }
}

function openReview() {
  const { packet, errors } = prepare(record, values, config, catalog.records);
  const issue = errors[0];
  if (issue) {
    if (issue.group && issue.group !== "common" && issue.group !== lang) {
      lang = issue.group;
      renderForm();
    }
    if (!issue.key) return notice(issue.error, true);
    const control = fields.querySelector('[data-field="' + issue.key + '"]');
    control.setCustomValidity(languages[issue.group] + " · " + issue.error);
    control.reportValidity();
    control.focus();
    return;
  }
  if (!Object.keys(packet.changes).length) return notice("内容没有变化，请先填写修改。");
  $("#run").hidden = true;
  currentPacket = JSON.stringify(packet);
  $("#packet").value = currentPacket;
  $("#share-url").value = shareURL(currentPacket);
  const long = $("#share-url").value.length > 6400;
  $("#copy-link").disabled = long;
  $("#share").hidden = long || typeof navigator.share !== "function";
  $("#review-status").textContent = long ? "改稿较长，建议使用文件交稿。" : "核对无误后，选择一种交稿或发布方式。";
  $("#packet").hidden = true;
  $("#share-url").hidden = true;
  const diff = $("#diff");
  diff.replaceChildren();
  $("#review-heading").textContent = record.base === "new" ? config.sections[record.section].create.label : "核对改稿 · " + record.title.zh;
  for (const [group, entries] of Object.entries(packet.changes)) {
    for (const [key, after] of Object.entries(entries)) {
      const before = record.values[group][key];
      const options = config.fields[key].options;
      diff.append(node("strong", languages[group] + " · " + fieldLabel(key)));
      if (before) diff.append(node("p", "原文　" + (options?.[before] || before), "before"));
      diff.append(node("p", after ? "改为　" + (options?.[after] || after) : "清空此项", "after"));
    }
  }
  diff.scrollTop = 0;
  review.showModal();
}

async function copy(text, feedback, fallback) {
  try {
    await navigator.clipboard.writeText(text);
    if (fallback) $("#review-status").textContent = feedback;
    else notice(feedback);
  } catch {
    if (fallback) {
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      $("#review-status").textContent = "请手动复制选中的文字。";
    } else {
      window.prompt("复制填写链接", text);
    }
  }
}

function importDraft(text) {
  const result = decodeProposal(text, catalog);
  const { record: row, values: input } = result;
  if (input.common.portrait !== row.values.common.portrait) throw new Error("请在点选编辑页导入含头像的改稿。");
  const proposal = prepare(row, input, config, catalog.records);
  if (proposal.errors.length || !Object.keys(proposal.packet.changes).length) {
    throw new Error(proposal.errors[0]?.error || "这份改稿没有修改内容。");
  }
  importer.close();
  lang = proposal.packet.changes.zh || !proposal.packet.changes.en ? "zh" : "en";
  switchMode(row.base === "new" ? row.section : "edit", row, input);
  notice("已读取改稿，核对后可继续编辑或发布。收到的改稿不会覆盖本机草稿。");
  openReview();
}

function connect() {
  connectPublishing();
  picker.addEventListener("change", () => { $("#find").value = ""; updatePicker(); });
  $("#find").addEventListener("input", () => updatePicker());
  recordList.addEventListener("change", () => {
    const selected = catalog.records.find((row) => row.section === picker.value && row.slug === recordList.value);
    if (selected) selectRecord(selected);
  });
  $("#modes").addEventListener("click", ({ target }) => {
    if (target.dataset.mode && target.dataset.mode !== mode) switchMode(target.dataset.mode);
  });
  $("#languages").addEventListener("click", ({ target }) => {
    if (!target.dataset.lang) return;
    lang = target.dataset.lang;
    renderForm();
  });
  fields.addEventListener("submit", (event) => event.preventDefault());
  $("#jump-preview").addEventListener("click", () => {
    $("#preview-heading").focus();
    $(".preview-panel").scrollIntoView({ block: "start" });
  });
  $("#clear-old").addEventListener("click", () => {
    try { localStorage.removeItem(storageKey() + ":previous"); } catch { /* memory only */ }
    showPrevious(null);
    notice("旧稿已清除。");
    $("#edit-title").scrollIntoView({ block: "nearest" });
  });
  $("#reset").addEventListener("click", () => $("#reset-dialog").showModal());
  $("#discard").addEventListener("click", () => {
    if (!imported) {
      try { localStorage.removeItem(storageKey()); } catch { /* no persistent storage */ }
    }
    $("#reset-dialog").close();
    switchMode(mode, mode === "edit" ? record : undefined);
  });
  document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));
  $("#invite").addEventListener("click", () => copy(baseURL + "#edit=" + record.section + "/" + record.slug,
    "填写链接已复制。对方会看到官网原文，可在自己的设备上填写。"));
  $("#review").addEventListener("click", openReview);
  $("#copy-link").addEventListener("click", () => copy($("#share-url").value, "改稿链接已复制，请发给维护者。", $("#share-url")));
  $("#copy-packet").addEventListener("click", () => copy(currentPacket, "发布内容已复制。请在 Pages CMS 的“发布改稿”中粘贴。", $("#packet")));
  $("#download").addEventListener("click", () => {
    const file = new Blob([currentPacket], { type: "application/json" });
    const link = node("a");
    link.href = URL.createObjectURL(file);
    link.download = "X-Laboratory-" + record.slug + ".json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    $("#review-status").textContent = "请将下载的改稿文件发给维护者。";
  });
  $("#share").addEventListener("click", async () => {
    try { await navigator.share({ title: "X-Laboratory 改稿", url: $("#share-url").value }); }
    catch { $("#review-status").textContent = "也可以复制改稿链接。"; }
  });
  $("#open-import").addEventListener("click", () => {
    $("#file").value = "";
    $("#paste").value = "";
    $("#import-error").textContent = "";
    importer.showModal();
  });
  $("#import").addEventListener("click", async () => {
    try {
      const file = $("#file").files[0];
      if (file?.size > 45000) throw new Error("请选择本页生成的改稿文件。");
      importDraft(file ? await file.text() : $("#paste").value);
    } catch (error) {
      $("#import-error").textContent = error.message;
    }
  });
}

function connectPublishing() {
  const button = $("#publish");
  const status = $("#review-status");
  const run = $("#run");
  const report = (message, error = false) => {
    status.classList.toggle("error", error);
    status.textContent = message;
    status.scrollIntoView({ block: "nearest" });
  };
  const account = publisher(report);
  review.addEventListener("cancel", (event) => {
    if (button.disabled) event.preventDefault();
  });
  button.onclick = async () => {
    if (!account.connected) return account.open();
    if (button.disabled || !review.open || !currentPacket) return;
    const packet = JSON.parse(currentPacket);
    const key = storageKey();
    const local = !imported;
    const controls = [...review.querySelectorAll("button:enabled")];
    for (const item of controls) item.disabled = true;
    button.textContent = "发布中…";
    run.hidden = true;
    try {
      const latest = await account.send([packet], (message, link) => {
        report(message);
        if (link) {
          run.href = link;
          run.hidden = false;
        }
      });
      const updated = latest.records.find((row) => row.section === packet.section && row.slug === packet.slug);
      if (local) {
        try {
          const saved = JSON.parse(localStorage.getItem(key));
          if (saved?.slug === packet.slug && JSON.stringify(saved.changes) === JSON.stringify(packet.changes)) {
            localStorage.removeItem(key);
          }
        } catch { /* Browser storage can be unavailable. */ }
      }
      catalog = latest;
      config = latest.config;
      review.close();
      switchMode("edit", updated);
      notice("已发布并核对官网内容。");
    } catch (error) {
      if (run.hidden) run.href = runsURL;
      run.hidden = false;
      report(error instanceof TypeError || error.name === "TimeoutError" ?
        "连接中断，改稿已保留。请先查看发布记录再决定是否重试。" : error.message, true);
    } finally {
      button.textContent = "一键发布";
      for (const item of controls) item.disabled = false;
    }
  };
}

async function start() {
  const response = await fetch("content.json", { cache: "no-store" });
  if (!response.ok) throw new Error();
  catalog = await response.json();
  if (catalog.version !== 1 || !catalog.records.length) throw new Error();
  config = catalog.config;
  for (const key of configOrder) picker.add(new Option(config.sections[key].label, key));
  connect();
  $("#loading").hidden = true;
  $("#workspace").hidden = false;
  $("#open-import").hidden = false;
  loadAddress();
  window.addEventListener("hashchange", loadAddress);
}

function loadAddress() {
  if (location.hash === "#help" && record) return;
  for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();
  const initial = location.href;
  const query = new URLSearchParams(location.hash.slice(1));
  const selected = catalog.records.find((row) => row.section + "/" + row.slug === query.get("edit"));
  const create = query.get("new");
  if (!selected && !query.has("edit")) picker.value = "home";
  const adding = !selected && Object.hasOwn(config.sections, create) && config.sections[create].create;
  switchMode(adding ? create : "edit", selected);
  if (initial.endsWith("#help")) $("#help").scrollIntoView();
  if (query.has("edit") && !selected) notice("没有找到该条目，请重新选择。", true);
  if (query.has("draft")) {
    try { importDraft(initial); }
    catch (error) { notice(error.message, true); }
  }
}

start().catch(() => {
  $("#loading").hidden = true;
  notice("暂时无法读取官网内容。请刷新重试，受邀编辑也可使用下方的 Pages CMS。", true);
});
