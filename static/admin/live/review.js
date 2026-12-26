import { decodeProposal, readProposal, shareURL } from "../proposal.js";
import { submission } from "./publish.js";

const $ = (selector) => document.querySelector(selector);

function unpack(text, catalog) {
  const data = readProposal(text);
  const packets = data?.version === 2 ? data.edits : [data];
  if (!Array.isArray(packets) || !packets.length || packets.length > 70) throw new Error("无法读取这份改稿。");
  const seen = new Set();
  return packets.map((packet) => {
    if (packet?.base === "new") throw new Error("新增条目请在表单编辑页导入。");
    const draft = decodeProposal(JSON.stringify(packet), catalog);
    if (seen.has(draft.record)) throw new Error("改稿中有重复的页面，请拆分后再交稿。");
    seen.add(draft.record);
    return draft;
  });
}

export function review(options) {
  const { catalog, model, text, node, refresh, openPage } = options;
  const dialog = $("#changes"), diff = $("#diff"), actions = $("#handoff"), feedback = $("#result");
  function button(parent, title, click, cls = "secondary") {
    const el = node("button", title, cls);
    el.type = "button";
    el.onclick = click;
    parent.append(el);
    return el;
  }
  function save(value, file) {
    const a = node("a", file);
    a.href = URL.createObjectURL(new Blob([value], { type: "application/json" }));
    a.download = file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("#review-title").textContent = text ? "核对收到的改稿" : "本次改动";
  diff.replaceChildren();
  actions.replaceChildren();
  feedback.textContent = "";
  if (!dialog.open) dialog.showModal();
  let incoming;
  if (text) {
    try { incoming = unpack(text, catalog); }
    catch (error) { feedback.textContent = error.message; return; }
  }
  const { packets, items } = model.collect(incoming?.map(({ record, values }) => [record, values]));
  if (!items.length) diff.append(node("p", "还没有修改。点选官网中的文字，修改后在这里核对。"));
  for (const item of items) {
    const { row, group, title, original, value, error } = item;
    const section = node("section", "", "revision");
    const heading = node("div", "", "row");
    const destination = row.links[group === "en" ? "en" : "zh"];
    const description = (row.section === "home" ? "首页" : row.title.zh) + " · " + title;
    if (incoming) heading.append(node("h3", description));
    else {
      button(heading, description, () => {
        dialog.close();
        openPage(destination);
      }, "jump");
      button(heading, "还原此项", () => {
        model.set(item, original);
        model.remember(item, value);
        refresh();
        review(options);
      });
    }
    section.append(heading);
    const prior = original || (item.key === "displayTitle" ? row.title[group] : "原来为空");
    if (item.key === "portrait") {
      if (!error) {
        const img = document.createElement("img");
        img.src = value;
        img.alt = "新头像 · " + row.title.zh;
        section.append(img);
      }
    } else section.append(node("p", prior, "before"), node("p", value || "清空此项", "after"));
    if (error) section.append(node("p", error, "error"));
    diff.append(section);
  }
  if (model.stale.length && !incoming) {
    diff.append(node("p", "这些旧稿对应的官网内容已更新。请对照官网重新填写要保留的部分。", "error"));
    for (const packet of model.stale) {
      const edits = JSON.stringify(packet?.changes || {}, (key, value) =>
        key === "portrait" ? "头像图片，下载旧稿可保留" : value, 2);
      diff.append(node("pre", edits));
    }
    button(diff, "下载旧稿", () => save(JSON.stringify(model.stale), "X-Laboratory-previous.json"));
    button(diff, "清除本标签页旧稿", () => {
      model.discardStale();
      refresh();
      review(options);
    });
  }
  if (!items.length || items.some(({ error }) => error)) return;
  if (incoming) {
    if (model.collect().items.length) {
      feedback.textContent = "当前还有未发布的改动。请先交稿，或在另一个标签页打开收到的链接。";
      return;
    }
    button(actions, "在官网预览改动", () => {
      model.replace(incoming);
      dialog.close();
      refresh();
      const first = items[0];
      openPage(first.row.links[first.group === "en" ? "en" : "zh"]);
    }, "primary").id = "accept";
    return;
  }
  let body;
  try { body = submission(packets); }
  catch (error) { feedback.textContent = error.message; return; }
  const link = shareURL(body);
  const row = node("div", "", "row");
  if (link.length < 6000) {
    const input = node("input", "");
    input.id = "link";
    input.readOnly = true;
    input.value = link;
    input.setAttribute("aria-label", "改稿链接");
    actions.append(input);
    button(row, "复制改稿链接", async () => {
      try {
        await navigator.clipboard.writeText(link);
        feedback.textContent = "已复制，发给维护者即可。";
      } catch {
        input.select();
        feedback.textContent = "请复制已选中的链接。";
      }
    }, "primary");
  } else actions.append(node("p", "这份改稿较长，请下载文件交稿。"));
  button(row, "下载改稿文件", () => save(body, "X-Laboratory-changes.json")).id = "save-file";
  actions.append(row, node("p", "把链接或文件发给维护者。收到的人能看到改动内容，发布需要单独授权。"));
}
