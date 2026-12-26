import { review } from "./review.js";
import { publisher } from "./account.js";
import { readCatalog, runsURL } from "./publish.js";
import { drafts } from "./drafts.js";
import { mount } from "./inline.js";

const $ = (selector) => document.querySelector(selector);
const frame = $("#site");
const message = $("#status");
const url = new URL(location.href);
let catalog, model, view, path, jump;
let retryTimer, pageHash = "", attempts = 0;
let pageVersion = Date.now();
let editing = true;
let account, busy = false, verified = false;
function node(name, text, cls) {
  const el = document.createElement(name);
  el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function status(text, isError = false) {
  message.textContent = text;
  message.classList.toggle("error", isError);
}
function failed(text, retry) {
  status(text, true);
  const button = node("button", "重新加载");
  button.type = "button";
  button.onclick = retry;
  message.append(" ", button);
}
function update(selected) {
  if (busy) return;
  const { items } = model.collect();
  const invalid = items.find((item) => item.error);
  $("#count").textContent = items.length;
  $("#undo").disabled = !model.canUndo && !selected;
  $("#redo").disabled = !model.canRedo || Boolean(selected);
  $("#publish").disabled = !items.length || Boolean(invalid);
  if (selected) {
    jump = selected.path;
    $("#detail").hidden = jump === path;
    $("#form").href = "../#edit=" + selected.row.section + "/" + selected.row.slug;
  }
  if (invalid) status(invalid.title + " · " + invalid.error, true);
  else if (model.stale.length) status("官网已有更新，请在「改动」中查看旧稿。", true);
  else if (!model.saved) status("浏览器无法暂存改动，请在离开前交稿。", true);
  else if (!editing) status("正在预览改动，点击链接可以浏览其他页面。");
  else if (selected) status(selected.name + " · " + (selected.rule.tip || "点空白处完成，按 Esc 取消。"));
  else status(items.length ? "改动暂存在此标签页，可继续修改其他页面。" : "点选文字直接修改，切换到预览可打开链接。");
}
function openPage(address, hash = "") {
  if (!model.links.has(address)) return;
  clearTimeout(retryTimer);
  attempts = 0;
  pageHash = hash;
  view?.finish();
  view = null;
  path = address;
  const { row, language } = model.links.get(path);
  $("#page-name").textContent = row.section === "home" ? (language === "zh" ? "首页" : "Home") :
    row.values[language].displayTitle || row.title[language];
  $("#exit").href = path;
  $("#detail").hidden = true;
  $("#form").href = "../#edit=" + row.section + "/" + row.slug;
  url.searchParams.set("page", path);
  history.replaceState(null, "", url.pathname + url.search);
  // Keep the previous public version out of sight until draft fields are applied.
  frame.setAttribute("aria-busy", "true");
  status("正在载入页面…");
  frame.src = path + "?editor=" + pageVersion + hash;
}
function mode(value) {
  view?.finish();
  editing = value;
  $("#edit").setAttribute("aria-pressed", String(value));
  $("#preview").setAttribute("aria-pressed", String(!value));
  $("#detail").hidden = true;
  view?.render();
  update();
}
function publishing(state) {
  busy = state;
  frame.inert = state;
  $("header").inert = state;
  for (const item of document.querySelectorAll(".guide :is(button, a):not(#run)")) item.inert = state;
  $("#publish").textContent = state ? "发布中…" : "一键发布";
}
async function send() {
  if (busy) return;
  view?.finish();
  const { items, packets } = model.collect();
  if (!packets.length || items.some((item) => item.error)) return update();
  if (!account.connected) return account.open();
  publishing(true);
  $("#run").hidden = true;
  try {
    const result = await account.send(packets, (text, link) => {
      status(text);
      if (link) {
        $("#run").href = link;
        $("#run").hidden = false;
      }
    });
    model.clear();
    catalog = result;
    model = drafts(catalog);
    pageVersion = Date.now();
    verified = true;
    publishing(false);
    update();
    openPage(path);
    status("已发布并核对官网内容。");
  } catch (error) {
    publishing(false);
    update();
    if ($("#run").hidden) $("#run").href = runsURL;
    $("#run").hidden = false;
    status(error instanceof TypeError || error.name === "TimeoutError" ?
      "连接中断，改稿已保留。请先查看发布记录再决定是否重试。" : error.message, true);
  }
}
function listPages() {
  const term = $("#find").value.toLowerCase().trim();
  const list = $("#results");
  list.replaceChildren();
  const { language } = model.links.get(path);
  const match = (row) => [
    row.title.zh, row.title.en, row.slug, row.doi, catalog.config.sections[row.section].label,
    row.values.zh.displayTitle, row.values.en.displayTitle
  ].join(" ").toLowerCase().includes(term);
  const priority = (row) => ({ home: 1, directories: 2, join: 3, contact: 4, admissions: 5 })[row.section] || 6;
  const rows = catalog.records.filter(match).sort((a, b) => priority(a) - priority(b));
  for (const row of rows) {
    const target = row.links[language];
    const text = row.section === "home" ? "首页" : row.values[language].displayTitle || row.title[language];
    const button = node("button", text);
    button.type = "button";
    if (target === path) button.setAttribute("aria-current", "page");
    const subtitle = row.section === "people" ? row.title[language === "zh" ? "en" : "zh"] :
      catalog.config.sections[row.section].label;
    button.append(node("small", subtitle));
    button.onclick = () => {
      $("#chooser").close();
      openPage(target);
    };
    list.append(button);
  }
  if (!rows.length) list.append(node("p", "没有找到匹配的页面，试试姓名或 DOI。"));
  list.scrollTop = 0;
}
function showChanges(text) {
  view?.finish();
  review({ catalog, model, node, text, refresh: () => { update(); view?.render(); }, openPage });
}
function connect() {
  account = publisher(status);
  $("#pages").onclick = () => {
    view?.finish();
    $("#find").value = "";
    listPages();
    $("#chooser").showModal();
    $("#find").focus();
  };
  $("#find").oninput = listPages;
  $("#review").onclick = $("#share").onclick = () => showChanges();
  $("#import").onchange = async (event) => {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 52000) { $("#result").textContent = "请选择编辑页生成的改稿文件。"; return; }
    showChanges(await file.text());
  };
  $("#publish").onclick = send;
  frame.addEventListener("load", () => {
    const doc = frame.contentDocument;
    if (!doc || !model.links.has(doc.location.pathname) || !doc.querySelector("main [data-edit]")) {
      frame.setAttribute("aria-busy", "true");
      if (attempts >= 2) {
        failed("暂时无法打开这个页面。", () => {
          pageVersion = Date.now();
          openPage(path, pageHash);
        });
        return;
      }
      status("正在重新载入页面…");
      const delay = attempts === 0 ? 450 : 1300;
      attempts++;
      retryTimer = setTimeout(() => {
        pageVersion = Date.now();
        frame.src = path + "?editor=" + pageVersion + pageHash;
      }, delay);
      return;
    }
    clearTimeout(retryTimer);
    path = doc.location.pathname;
    view = mount(doc, path, model,
      { get editing() { return editing; }, open: openPage, update });
    frame.removeAttribute("aria-busy");
    update();
    if (verified) status("已发布并核对官网内容。");
    verified = false;
  });
  $("#edit").onclick = () => mode(true);
  $("#preview").onclick = () => mode(false);
  $("#detail").onclick = () => openPage(jump);
  for (const action of ["undo", "redo"]) {
    $("#" + action).onclick = () => {
      view?.finish();
      model[action]();
      view?.render();
      update();
    };
  }
  document.querySelectorAll("[data-close]").forEach((button) => {
    button.onclick = () => button.closest("dialog").close();
  });
}
async function start() {
  if (window.top !== window.self) return status("请在独立窗口打开页面编辑。", true);
  catalog = await readCatalog();
  model = drafts(catalog);
  connect();
  const incoming = location.href;
  const page = url.searchParams.get("page");
  const home = catalog.records.find((row) => row.section === "home");
  openPage(model.links.has(page) ? page : home.links.zh);
  if (url.hash.startsWith("#draft=")) showChanges(incoming);
}
start().catch(() => failed("暂时无法读取官网内容。", () => location.reload()));
