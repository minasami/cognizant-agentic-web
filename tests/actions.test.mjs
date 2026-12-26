// Checks the site's actions against the real page code and the real catalogue index.
// Run: node --test "/tmp/rb/build/tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const BASE = new URL("../", import.meta.url);
const indexText = await readFile(new URL("catalog-index.json", BASE), "utf8");
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => JSON.parse(indexText) });

const { App, ingredientKey } = await import("../app.js");
const { registerActions } = await import("../site-actions.js");

/** Collect the registered actions the way the runtime does. */
function registry() {
  const actions = new Map();
  registerActions({ register: definition => actions.set(definition.name, definition) });
  return actions;
}

test("the manifest lists exactly the actions the module registers", async () => {
  const manifest = JSON.parse(await readFile(new URL("agent-manifest.json", BASE), "utf8"));
  const actions = registry();
  assert.deepEqual(
    [...actions.keys()].sort(),
    [...manifest.actions.agentTools].sort(),
    "actions.agentTools and registerActions must name the same actions",
  );
  assert.equal(manifest.networks[0].name, "meds_hub_catalog");
  assert.equal(manifest.networks[0].front_man, "meds_hub_assistant");
  assert.equal(manifest.deployment.mode, "static");
});

test("every action is a read and validates its own schema", async () => {
  for (const [name, definition] of registry()) {
    assert.equal(definition.effect, "read", `${name} must not change anything`);
    assert.equal(definition.inputSchema.type, "object");
    assert.ok(definition.description.length > 80, `${name} needs a description the model can choose from`);
  }
});

test("search returns catalogue records with their provenance", async () => {
  const answer = await registry().get("search_medicines").execute({ query: "panadol extra", limit: 5 });
  assert.equal(answer.ok, true);
  assert.ok(answer.results.length > 0, "Panadol Extra is in the catalogue");
  const top = answer.results[0];
  assert.match(top.name_en.toLowerCase(), /panadol/);
  assert.equal(typeof top.canonical_id, "number");
  assert.equal(answer.provenance.currency, "EGP");
  assert.match(answer.provenance.price_basis, /indicative/);
  assert.equal(answer.provenance.pack_size, "not recorded in this catalogue");
  assert.equal(answer.provenance.authority_price, "not recorded in this catalogue");
  assert.match(answer.provenance.catalogue_version, /^[0-9a-f]{64}$/);
});

test("search refuses input it cannot use instead of guessing", async () => {
  const actions = registry();
  const empty = await actions.get("search_medicines").execute({ query: " ", limit: 5 });
  assert.equal(empty.ok, false);
  assert.match(empty.reason, /Type a medicine/);
  const short = await actions.get("search_medicines").execute({ query: "a", limit: 5 });
  assert.equal(short.ok, false);
});

test("Arabic search finds the same record as the English name", async () => {
  const actions = registry();
  const en = await actions.get("search_medicines").execute({ query: "concor", limit: 3 });
  const ar = await actions.get("search_medicines").execute({ query: "كونكور", limit: 3 });
  assert.ok(en.results.length > 0 && ar.results.length > 0);
  const enIds = en.results.map(r => r.canonical_id);
  assert.ok(ar.results.some(r => enIds.includes(r.canonical_id)), "the Arabic name must reach the same record");
});

test("a record carries every field the catalogue holds and the ones it does not", async () => {
  const actions = registry();
  const found = await actions.get("search_medicines").execute({ query: "panadol extra", limit: 1 });
  const id = found.results[0].canonical_id;
  const answer = await actions.get("get_medicine").execute({ canonical_id: id });
  assert.equal(answer.ok, true);
  assert.equal(answer.record.canonical_id, id);
  assert.ok("verified_dataset" in answer.record);
  assert.ok("product_type" in answer.record);
  assert.match(answer.record.catalogue_link, /^https:\/\/medshub\.tech\/medicines\//);
});

test("an unknown id is refused, not invented", async () => {
  const answer = await registry().get("get_medicine").execute({ canonical_id: 999999999 });
  assert.equal(answer.ok, false);
  assert.match(answer.reason, /No catalogue record/);
});

test("alternatives match only a recorded active ingredient and sort by price", async () => {
  const actions = registry();
  const found = await actions.get("search_medicines").execute({ query: "panadol extra", limit: 1 });
  const answer = await actions.get("find_alternatives").execute({ canonical_id: found.results[0].canonical_id, limit: 6 });
  assert.equal(answer.ok, true);
  assert.ok(answer.matched_on, "the answer names the ingredient it matched on");
  const prices = answer.results.map(r => r.price_egp ?? 0);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b), "cheapest first");
  const subjectKey = ingredientKey(answer.matched_on);
  for (const row of answer.results) {
    assert.equal(ingredientKey(row.ingredient), subjectKey, "every row carries the same recorded ingredient combination");
  }
  assert.match(answer.note, /pack size is not recorded/i);
});

test("alternatives refuse a record with no recorded ingredient", async () => {
  const actions = registry();
  await App.page.load();
  const rows = App.page.prepare();
  const bare = rows.find(r => !r.ingredient);
  assert.ok(bare, "the catalogue has records without an ingredient");
  const answer = await actions.get("find_alternatives").execute({ canonical_id: bare.id, limit: 5 });
  assert.equal(answer.ok, false);
  assert.match(answer.reason, /no active ingredient recorded/);
});

test("the catalogue status reports its coverage and its limits", async () => {
  const answer = await registry().get("get_catalog_status").execute({});
  assert.equal(answer.ok, true);
  assert.equal(answer.catalogue.currency, "EGP");
  assert.ok(answer.coverage.rows > 80000);
  assert.ok(answer.coverage.with_price > 80000);
  assert.ok(answer.limits.some(line => /pack size/i.test(line)));
  assert.ok(answer.limits.some(line => /Authority/i.test(line)));
});

test("the index is the signed catalogue's, and no secret is published", async () => {
  const index = JSON.parse(indexText);
  assert.equal(index.rows.length, index.catalogue.rowCount);
  assert.match(index.catalogue.signature.alg, /Ed25519/);
  const files = ["agent-manifest.json", "meds_hub_catalog.network.json", "links.json", "site-actions.js", "app.js"];
  for (const file of files) {
    const text = await readFile(new URL(file, BASE), "utf8");
    assert.doesNotMatch(text, /sk-[A-Za-z0-9]{16,}|AIza[0-9A-Za-z_-]{30,}|Bearer\s+[A-Za-z0-9._-]{20,}/, `${file} must hold no key`);
  }
});
