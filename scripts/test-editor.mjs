// Run with Node 22+ after a Hugo build. The editor itself runs in the browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { blank, decodeProposal, prepare, shareURL } from "../static/admin/proposal.js";

const catalog = JSON.parse(readFileSync(new URL("../public/admin/content.json", import.meta.url), "utf8"));
const { records, config } = catalog;
globalThis.location = new URL("https://example.org/test/site/admin/");
const member = records.find((row) => row.section === "people");
const edited = structuredClone(member.values);
edited.zh.body = "电网监测与设备诊断。\n\n研究兴趣包括负荷预测。";
edited.en.body = "Grid monitoring, diagnosis and forecasting.";
const proposal = prepare(member, edited, config);
const encoded = JSON.stringify(proposal.packet);

test("published fields round-trip as an empty edit for every bilingual record", () => {
  for (const record of records) {
    const result = prepare(record, structuredClone(record.values), config);
    assert.deepEqual(result.errors, [], record.slug);
    assert.deepEqual(result.packet.changes, {}, record.slug);
  }
});

test("editor link and file preserve precisely the edited fields, including Unicode", () => {
  assert.deepEqual(proposal.errors, []);
  assert.deepEqual(proposal.packet.changes, { zh: { body: edited.zh.body }, en: { body: edited.en.body } });
  const link = shareURL(encoded);
  assert.match(link, /^https:\/\/example\.org\/test\/site\/admin\/#draft=[\w-]+$/);
  for (const text of [encoded, link]) {
    const unpacked = decodeProposal(text, catalog);
    assert.deepEqual(unpacked.record, member);
    assert.deepEqual(unpacked.values, edited);
    assert.deepEqual(prepare(unpacked.record, unpacked.values, config), proposal);
  }
});

test("unexpected records, versions, fields and third-party draft links are refused", () => {
  const patch = (delta) => JSON.stringify({ ...proposal.packet, ...delta });
  for (const value of [patch({ version: 2 }), patch({ base: "old" }), patch({ slug: "../sample" }),
    patch({ changes: { zh: { draft: "false" } } }), patch({ changes: { common: { email: [] } } }),
    patch({ section: "other" }), patch({ path: "override" }), shareURL(encoded).replace("example.org", "example.net")]) {
    assert.throws(() => decodeProposal(value, catalog));
  }
});

test("required fields in either language and shared details are validated", () => {
  const record = blank(config, "people", "student");
  const values = structuredClone(record.values);
  values.zh.title = "李明";
  Object.assign(values.common, { group: "year1", email: "incomplete" });
  const { errors } = prepare(record, values, config);
  assert.ok(errors.some((e) => e.group === "en" && e.key === "title"));
  assert.ok(errors.some((e) => e.group === "common" && e.key === "email"));
  values.en.title = "Ming Li";
  values.common.email = "editor@example.org";
  assert.deepEqual(prepare(record, values, config).errors, []);
  for (const invalid of ["待填写", "Coming soon", "{{< figure >}}"]) {
    values.zh.body = invalid;
    assert.ok(prepare(record, values, config).errors.some((e) => e.key === "body"));
  }
});

test("a DOI in URL form cannot create a second entry for the same paper", () => {
  const paper = records.find((r) => r.section === "publications" && r.doi);
  assert.ok(paper);
  const record = blank(config, "publications", "paper");
  const values = structuredClone(record.values);
  Object.assign(values.common, { title: "Energy", authors: "A. Smith", year: "2026", venue: "Journal",
    publicationType: "journal", area: "ai-large-models", doi: "https://doi.org/" + paper.doi.toUpperCase() });
  assert.ok(prepare(record, values, config, records).errors.some((e) => e.key === "doi" && e.error.includes(paper.title.zh)));
  values.common.doi = "https://doi.org/10.1234/unique";
  const result = prepare(record, values, config, records);
  assert.deepEqual(result.errors, []);
  assert.equal(result.packet.changes.common.doi, "10.1234/unique");
});

test("every public page can open its own editable content in either language", () => {
  const live = new URL("../public/admin/live/index.html", import.meta.url);
  assert.ok(records.some(({ links }) => links.zh.endsWith("/zh/docs/home/members/")), "missing members directory");
  const root = records.find((entry) => entry.section === "home").links.en;
  for (const entry of records) {
    for (const [lang, href] of Object.entries(entry.links)) {
      const html = readFileSync(new URL("../public/" + href.slice(root.length) + "index.html", import.meta.url), "utf8");
      assert.equal(decodeURIComponent(html.match(/admin\/live\/\?page=([^" >]+)/)?.[1] || ""), href);
      assert.match(html, /data-edit=/, href);
      const other = entry.links[lang === "zh" ? "en" : "zh"];
      assert.notEqual(href, other);
      assert.ok(html.includes('href=' + other) || html.includes('href="' + other + '"'), href);
    }
  }
  assert.match(readFileSync(live, "utf8"), /noindex/);
});

test("a temporary outage retries only catalog reads and keeps the project subpath", async (t) => {
  const { readCatalog } = await import("../static/admin/live/publish.js");
  const urls = [];
  const fetched = t.mock.method(globalThis, "fetch", async (target, options) => {
    const url = new URL(target, location.href);
    assert.equal(url.pathname, "/test/site/admin/content.json");
    assert.equal(options.method || "GET", "GET");
    assert.equal(options.headers?.Authorization, undefined);
    urls.push(url.href);
    if (urls.length === 1) return new Response(null, { status: 503 });
    if (urls.length === 2) throw new TypeError("Network disconnected");
    return Response.json(catalog);
  });
  assert.deepEqual(await readCatalog(), catalog);
  assert.equal(new Set(urls).size, 3);
  fetched.mock.restore();
  const denied = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 403 }));
  await assert.rejects(readCatalog(), /无法读取/);
  assert.equal(denied.mock.callCount(), 1);
});

test("a failed dispatch is never retried automatically", async (t) => {
  const { publish } = await import("../static/admin/live/publish.js");
  let posted = 0;
  t.mock.method(globalThis, "fetch", async (target, options) => {
    if (new URL(target, location.href).origin === location.origin) return Response.json(catalog);
    assert.equal(options.method, "POST");
    posted++;
    return new Response(null, { status: 503 });
  });
  await assert.rejects(publish([proposal.packet], "test-only", () => {}), /GitHub/);
  assert.equal(posted, 1);
});

test("one click sends one versioned batch and confirms the actual published fields", async (t) => {
  const { publish, matches } = await import("../static/admin/live/publish.js");
  const home = records.find((row) => row.section === "home");
  const values = structuredClone(home.values);
  values.zh["hero.description"] = "面向电力系统的人工智能研究。";
  const packets = [proposal.packet, prepare(home, values, config).packet];
  const done = structuredClone(catalog);
  for (const packet of packets) {
    const row = done.records.find((item) => item.section === packet.section && item.slug === packet.slug);
    row.base = "updated";
    for (const [group, fields] of Object.entries(packet.changes)) Object.assign(row.values[group], fields);
  }
  assert.equal(matches(catalog, packets), false);
  assert.equal(matches(done, packets), true);
  const wrong = structuredClone(done);
  wrong.records.find((row) => row.section === "home").values.zh["hero.description"] = "别的改动";
  assert.equal(matches(wrong, packets), false);
  let posted = 0, runChecked = false;
  const fetched = t.mock.method(globalThis, "fetch", async (target, options) => {
    const address = new URL(target, location.href);
    if (address.origin === location.origin) {
      assert.equal(options.headers?.Authorization, undefined);
      return Response.json(runChecked ? done : catalog);
    }
    assert.equal(address.origin, "https://api.github.com");
    assert.equal(options.headers.Authorization, "Bearer test-only");
    assert.equal(options.redirect, "error");
    if (options.method === "POST") {
      posted++;
      assert.equal(address.pathname, "/repos/X-laboratory-678/X-laboratory/actions/workflows/pages-cms-content.yml/dispatches");
      const request = JSON.parse(options.body);
      assert.equal(request.ref, "main");
      assert.doesNotMatch(options.body, /test-only/);
      const input = JSON.parse(request.inputs.payload);
      assert.equal(input.action.name, "publish-edit");
      assert.deepEqual(JSON.parse(input.inputs.submission), { version: 2, edits: packets });
      return Response.json({ workflow_run_id: 31 });
    }
    assert.equal(address.pathname, "/repos/X-laboratory-678/X-laboratory/actions/runs/31");
    runChecked = true;
    return Response.json({ status: "completed", conclusion: "success" });
  });
  const updated = await publish(packets, "test-only", () => {});
  assert.equal(posted, 1);
  assert.equal(matches(updated, packets), true);
  await assert.rejects(publish(packets, "test-only", () => {}), /已更新/);
  assert.equal(posted, 1, "outdated drafts must never reach GitHub");
  fetched.mock.restore();
});

test("a portrait is confirmed by its content-derived path without rewriting the submission", async () => {
  const { expectedEdits } = await import("../static/admin/live/publish.js");
  const portrait = "data:image/jpeg;base64,/9j/2Q==";
  const hash = createHash("sha256").update(portrait).digest("hex").slice(0, 24);
  const original = { ...proposal.packet, changes: { common: { portrait } } };
  const [after] = await expectedEdits([original]);
  assert.equal(after.changes.common.portrait, "/uploads/portrait-" + member.slug + "-" + hash + ".jpg");
  assert.equal(original.changes.common.portrait, portrait);
});

test("new entries are verified against the published text and structured metadata", async () => {
  const { matches } = await import("../static/admin/live/publish.js");
  for (const section of ["people", "publications", "news"]) {
    const row = records.find((item) => item.section === section);
    const common = {};
    for (const key of config.sections[section].create.common) {
      common[key] = row.values.common[key] ?? row.creation?.[key];
      assert.equal(typeof common[key], "string", section + "." + key);
    }
    const request = { version: 1, base: "new", section, slug: row.slug, changes: { common } };
    assert.equal(matches(catalog, [request]), true);
    common[Object.keys(common)[0]] = "a different value";
    assert.equal(matches(catalog, [request]), false);
  }
});
