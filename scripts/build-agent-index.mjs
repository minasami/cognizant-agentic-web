#!/usr/bin/env node
// Builds the compact agent index for the MedS Hub agentic site from the signed
// catalogue distribution. Reads only the parts named in the signed manifest.
import fs from 'node:fs';
import path from 'node:path';

const catalogDir = process.argv[2] || '/tmp/rb/msh/apps/web/public/data/catalog';
const outFile = process.argv[3] || '/tmp/rb/build/catalog-index.json';

const manifest = JSON.parse(fs.readFileSync(path.join(catalogDir, 'manifest.json'), 'utf8'));
const JUNK_INGREDIENT = /^(active ingredient|ingredients?|n\/a|none|unknown|-+|\.+)$/i;
const cleanIngredient = value => {
  const text = String(value || '').trim();
  return JUNK_INGREDIENT.test(text) ? '' : text;
};
const rows = [];
const categories = [];
const catIdx = new Map();
const ptypes = [];
const ptIdx = new Map();
let noArabic = 0, noIngredient = 0, noStrength = 0, noMfr = 0, verified = 0, toll = 0;

function idx(map, arr, value) {
  if (!value) return -1;
  if (!map.has(value)) { map.set(value, arr.length); arr.push(value); }
  return map.get(value);
}

for (const part of manifest.snapshot.parts) {
  const file = path.join(catalogDir, part.url);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const r of data.medicines) {
    const ar = r.name_ar || '';
    if (!ar) noArabic++;
    const ingredient = cleanIngredient(r.scientific_name);
    if (!ingredient) noIngredient++;
    if (!r.strength) noStrength++;
    if (!r.manufacturer) noMfr++;
    if (r.has_verified_dataset) verified++;
    if (r.is_medcare_toll) toll++;
    rows.push([
      r.canonical_id,
      r.name_en || '',
      ar,
      ingredient,
      r.manufacturer || '',
      r.strength || '',
      Number(r.current_price_egp) || 0,
      r.has_verified_dataset ? 1 : 0,
      idx(ptIdx, ptypes, r.product_type || ''),
      idx(catIdx, categories, r.category || ''),
      r.is_medcare_toll ? 1 : 0,
    ]);
  }
}

rows.sort((a, b) => a[1].localeCompare(b[1], 'en'));

const out = {
  schemaVersion: 1,
  note: 'Compact agent index derived from the signed MedS Hub catalogue distribution. Prices are indicative catalogue values, not Authority prices. Pack size is not recorded.',
  catalogue: {
    version: manifest.version,
    publishedAt: manifest.publishedAt,
    dataAsOf: manifest.dataAsOf,
    rowCount: manifest.rowCount,
    signature: { alg: manifest.signature.alg, kid: manifest.signature.kid },
    snapshotSha256: manifest.snapshot.sha256,
  },
  coverage: {
    rows: rows.length,
    withPrice: rows.filter(r => r[6] > 0).length,
    verifiedDataset: verified,
    medcareToll: toll,
    withoutArabicName: noArabic,
    withoutIngredient: noIngredient,
    withoutStrength: noStrength,
    withoutManufacturer: noMfr,
    priceBasis: 'indicative',
    authorityPrice: 'not recorded',
    packSize: 'not recorded',
  },
  productTypes: ptypes,
  categories,
  fields: ['canonical_id','name_en','name_ar','ingredient','manufacturer','strength','price_egp','verified_dataset','product_type','category','medcare_toll'],
  rows,
};

fs.writeFileSync(outFile, JSON.stringify(out));
const bytes = fs.statSync(outFile).size;
console.log(JSON.stringify({ out: outFile, bytes, mb: +(bytes / 1048576).toFixed(2), rows: rows.length, productTypes: ptypes, categories: categories.length, coverage: out.coverage }, null, 1));
