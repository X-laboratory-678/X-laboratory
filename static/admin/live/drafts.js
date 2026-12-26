import { decodeProposal, label, languages, prepare } from "../proposal.js";

const copy = (value) => structuredClone(value);

export function drafts(catalog) {
  const { records, config } = catalog;
  const storage = "xlab-page-draft:" + location.pathname;
  const links = new Map();
  const edits = new Map();
  const past = [], future = [];
  const stale = [];
  let saved = true;
  for (const row of records) {
    for (const language of ["zh", "en"]) {
      const path = row.links[language];
      if (!path.startsWith(new URL("../../", location.href).pathname) || !/^\/[a-z0-9/_-]*$/i.test(path) || path.includes("//")) {
        throw new Error("页面路径有误。");
      }
      links.set(path, { row, language });
    }
  }

  function collect(entries = edits) {
    const items = [], packets = [];
    for (const [row, values] of entries) {
      const { packet, errors } = prepare(row, values, config, records);
      if (!Object.keys(packet.changes).length) continue;
      packets.push(packet);
      for (const [group, set] of Object.entries(packet.changes)) {
        for (const [key, value] of Object.entries(set)) {
          const error = errors.find((e) => !e.key || (e.key === key && e.group === group))?.error;
          items.push({ row, group, key, value, original: row.values[group][key], error,
            title: languages[group] + " · " + label(row.section, key, config.fields[key]) });
        }
      }
    }
    return { items, packets };
  }
  function persist() {
    const { packets } = collect();
    try {
      const pending = [...packets, ...stale];
      if (pending.length) sessionStorage.setItem(storage, JSON.stringify(pending));
      else sessionStorage.removeItem(storage);
      saved = true;
    } catch { saved = false; }
  }
  function restore() {
    let list;
    try { list = JSON.parse(sessionStorage.getItem(storage) || "[]"); }
    catch { saved = false; return; }
    if (!Array.isArray(list)) return;
    for (const item of list) {
      try {
        const { record, values } = decodeProposal(JSON.stringify(item), catalog);
        edits.set(record, values);
      } catch { stale.push(item); }
    }
  }
  function get({ row, group, key }) { return (edits.get(row) || row.values)[group][key]; }
  function set(field, value) {
    const { row, group, key } = field;
    if (!edits.has(row)) edits.set(row, copy(row.values));
    edits.get(row)[group][key] = value;
    persist();
  }
  function remember(field, before) {
    const after = get(field);
    if (after === before) return;
    past.push({ field, before, after });
    if (past.length > 100) past.shift();
    future.length = 0;
  }
  function move(from, to, side) {
    const step = from.pop();
    if (!step) return;
    set(step.field, step[side]);
    to.push(step);
  }
  function clear() {
    edits.clear();
    past.length = future.length = 0;
    persist();
  }
  function field(path, key) {
    const source = links.get(path);
    if (!source) return;
    const { row, language } = source;
    const group = Object.hasOwn(row.values.common, key) ? "common" : language;
    if (!Object.hasOwn(row.values[group], key)) return;
    const rule = config.fields[key];
    return { row, key, path, language, group, rule, name: label(row.section, key, rule) };
  }
  restore();
  return {
    links, field, get, set, remember, collect, clear, stale,
    get saved() { return saved; },
    get canUndo() { return past.length > 0; },
    get canRedo() { return future.length > 0; },
    undo() { move(past, future, "before"); },
    redo() { move(future, past, "after"); },
    discardStale() { stale.length = 0; persist(); },
    replace(checked) {
      edits.clear();
      past.length = future.length = 0;
      for (const { record, values } of checked) edits.set(record, values);
      persist();
    }
  };
}
