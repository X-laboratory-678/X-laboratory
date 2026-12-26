// Run with Node 22+ after a Hugo build. The editor itself runs in the browser.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
