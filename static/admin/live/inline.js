import { choosePortrait } from "./photo.js";

// The visitor site stays fully functional inside the frame. Only explicit Hugo
// bindings can produce a patch, even when the same entry appears on many pages.
function bodyPreview(el, text) {
  const doc = el.ownerDocument;
  const blocks = text.split(/\n{2,}/).filter(Boolean);
  el.replaceChildren();
  for (const block of blocks) {
    const heading = block.match(/^(#{2,4})\s+/);
    const node = doc.createElement(heading ? "h" + heading[1].length : "p");
    const content = block.slice(heading?.[0].length || 0);
    for (const [i, part] of content.split(/\*([^*\n]+)\*/g).entries()) {
      if (i % 2) {
        const em = doc.createElement("em");
        em.textContent = part;
        node.append(em);
      } else node.append(part);
    }
    el.append(node);
  }
}

function present(binding, value) {
  const { el, field, originalNodes, href } = binding;
  const { key, row, group, language, rule } = field;
  const original = row.values[group][key];
  el.classList.toggle("changed", value !== original);
  const link = el.closest("a");
  const copy = el.closest(".contact-action")?.querySelector("[data-contact-copy]");
  const phone = rule.kind === "tel" ? value.replaceAll(" ", "") : "";
  if (copy) copy.dataset.copyValue = phone || value;
  if (value === original) {
    el.replaceChildren(...originalNodes.map((node) => node.cloneNode(true)));
    if (link && href) link.setAttribute("href", href);
    return;
  }
  if (key === "portrait") {
    if (!/^data:image\/jpeg;base64,\/9j\//.test(value) || value.length > rule.limit) return;
    const img = el.ownerDocument.createElement("img");
    img.alt = row.title[language];
    img.src = value;
    el.replaceChildren(img);
    return;
  }
  if (key === "body" && el.tagName !== "SPAN") return bodyPreview(el, value);
  if (key === "researchInterests") {
    const interests = value.split("\n").map((i) => i.trim()).filter(Boolean);
    if (el.tagName !== "UL") el.textContent = interests.slice(0, 3).join(language === "zh" ? "、" : ", ");
    else {
      el.replaceChildren(...interests.map((entry) => {
        const li = el.ownerDocument.createElement("li");
        li.textContent = entry;
        return li;
      }));
    }
    return;
  }
  if (rule.kind === "email" && el.closest(".member-card__links")) {
    el.replaceChildren(...originalNodes.map((node) => node.cloneNode(true)));
    el.href = "mailto:" + value;
    el.title = value;
    el.setAttribute("aria-label", field.name + " · " + value);
    return;
  }
  if (rule.kind === "url") {
    el.replaceChildren(...originalNodes.map((node) => node.cloneNode(true)));
    if (/^https:\/\/[^/\s]/i.test(value)) el.setAttribute("href", value);
    else el.removeAttribute("href");
    return;
  }
  el.textContent = key === "displayTitle" && !value ? row.title[language] : value;
  if (link && rule.kind === "email") link.href = "mailto:" + value;
  if (link && rule.kind === "tel") link.href = "tel:" + phone;
}

export function mount(doc, path, model, ui) {
  const sheet = doc.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = new URL("./fields.css", import.meta.url).href;
  doc.head.append(sheet);
  const targets = new Map();
  let active = null;
  function render() {
    doc.documentElement.classList.toggle("editing", ui.editing);
    for (const [el, binding] of targets) {
      if (active?.el === el) continue;
      const { field, tab, title, label } = binding;
      if (ui.editing) {
        el.tabIndex = 0;
        el.title = "点击编辑" + field.name;
        el.setAttribute("aria-label", "编辑" + field.name);
      } else {
        if (tab === null) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", tab);
        if (title === null) el.removeAttribute("title");
        else el.title = title;
        if (label === null) el.removeAttribute("aria-label");
        else el.setAttribute("aria-label", label);
      }
      present(binding, model.get(field));
    }
  }
  for (const el of doc.querySelectorAll("main [data-edit]")) {
    const address = el.closest("[data-record]")?.getAttribute("data-record") || path;
    const field = model.field(address, el.dataset.edit);
    if (!field) continue;
    el.dataset.live = "";
    if (field.rule.kind === "url") el.dataset.link = "";
    targets.set(el, {
      field, el, originalNodes: [...el.childNodes].map((node) => node.cloneNode(true)),
      href: el.closest("a")?.getAttribute("href"), tab: el.getAttribute("tabindex"), title: el.getAttribute("title"),
      label: el.getAttribute("aria-label")
    });
  }
  function finish(cancel = false) {
    if (!active) return;
    const { el, field, before } = active;
    active = null;
    if (cancel) model.set(field, before);
    else model.remember(field, before);
    el.classList.remove("typing");
    render();
    ui.update();
  }
  function start(el, clicked) {
    if (active?.el === el) return;
    finish();
    const { field } = targets.get(el);
    if (field.key === "portrait") {
      choosePortrait(field, model, () => { render(); ui.update(); });
      return;
    }
    const before = model.get(field);
    const { key, row, language, rule } = field;
    let text = before;
    let apply = (value) => value;
    let host = el;
    // A paragraph on a long profile can be changed without exposing the
    // surrounding headings or requiring the editor to reconstruct the page.
    if (key === "body") {
      const blocks = before.split(/\n{2,}/);
      const part = [...el.children].findIndex((node) => node.contains(clicked));
      if (part !== -1 && blocks.length === el.children.length && /^(H[2-4]|P)$/.test(el.children[part].tagName)) {
        host = el.children[part];
        const prefix = blocks[part].match(/^#{2,4}\s+/)?.[0] || "";
        text = blocks[part].slice(prefix.length);
        apply = (value) => blocks.map((block, i) => i === part ? (value ? prefix + value : "") : block).filter(Boolean).join("\n\n");
      }
    } else if (key === "displayTitle") {
      text = before || row.title[language];
      apply = (value) => value === row.title[language] && !before ? "" : value;
    }
    active = { el, field, before };
    const multi = rule.rows || key === "displayTitle" || key === "title" && text.length > 34;
    const input = doc.createElement(multi ? "textarea" : "input");
    input.setAttribute("aria-label", field.name);
    input.className = "live-input";
    if (["email", "tel", "url"].includes(rule.kind)) input.inputMode = rule.kind;
    input.maxLength = rule.limit;
    input.autocomplete = "off";
    input.value = text;
    el.classList.add("typing");
    if (multi) input.rows = 1;
    host.replaceChildren(input);
    function size() {
      if (!multi) return;
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight + 3, Math.max(160, doc.documentElement.clientHeight * 0.6)) + "px";
    }
    input.addEventListener("input", () => {
      model.set(field, apply(input.value));
      size();
      ui.update(field);
    });
    input.addEventListener("keydown", (e) => {
      if (e.isComposing) return;
      if (e.key === "Escape" || (e.key === "Enter" && (!multi || e.ctrlKey || e.metaKey))) {
        e.preventDefault();
        finish(e.key === "Escape");
        el.focus({ preventScroll: true });
      }
    });
    input.addEventListener("blur", () => finish(), { once: true });
    size();
    input.focus({ preventScroll: true });
    const bounds = input.getBoundingClientRect();
    if (bounds.top < 0 || bounds.bottom > doc.documentElement.clientHeight) input.scrollIntoView({ block: "center" });
    ui.update(field);
  }
  doc.addEventListener("keydown", (e) => {
    if (!ui.editing || e.key !== "Enter" || !targets.has(e.target)) return;
    e.preventDefault();
    start(e.target, e.target);
  }, true);
  doc.addEventListener("click", (e) => {
    if (e.target.closest(".live-input")) return;
    const target = e.target.closest("[data-live]");
    if (ui.editing && targets.has(target)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      start(target, e.target);
      return;
    }
    const a = e.target.closest("a[href]");
    if (!a) return;
    const url = new URL(a.href);
    if (url.origin === location.origin && model.links.has(url.pathname)) {
      e.preventDefault();
      if (url.hash && url.pathname === path) doc.location.hash = url.hash;
      else ui.open(url.pathname, url.hash);
    } else if (!a.hasAttribute("download")) {
      e.preventDefault();
      if (["https:", "mailto:", "tel:"].includes(url.protocol)) window.open(url.href, "_blank", "noopener,noreferrer");
    }
  }, true);
  render();
  return { render, finish };
}
