// Rebuild evals/catalog.json from the live API. A name that disappears from the
// API disappears here, and the next test run points to the skill that uses it.
// Usage: GEOVOYANT_API_KEY=... node evals/refresh-catalog.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { identifiers, skillFiles } from './skill-files.mjs';

const base = 'https://api.geovoyant.com/v1/';
const file = new URL('catalog.json', import.meta.url);
const previous = JSON.parse(readFileSync(file, 'utf8'));

async function get(path) {
  const response = await fetch(base + path, {
    headers: { authorization: `Bearer ${process.env.GEOVOYANT_API_KEY ?? ''}` },
  });
  if (!response.ok) throw new Error(`${path}: HTTP ${response.status}`);
  return response.json();
}

const openapi = await get('openapi.json');
const attributes = await get('locations/attributes');
const bundles = await get('locations/bundles');
const fields = await get('parcels/schema');

const operations = Object.values(openapi.paths).flatMap(path => Object.values(path));
const operationIds = new Set(operations.map(operation => operation?.operationId));
const vocabulary = new Set();
(function collect(node) {
  if (Array.isArray(node)) return node.forEach(collect);
  if (!node || typeof node !== 'object') return;
  if (node.properties) Object.keys(node.properties).forEach(key => vocabulary.add(key));
  if (typeof node.name === 'string' && node.in) vocabulary.add(node.name);
  for (const value of [...(node.enum ?? []), node.const]) vocabulary.add(value);
  Object.values(node).forEach(collect);
})(openapi);

const layers = openapi.paths['/v1/dataset-layers/{id}/features'].get.parameters
  .find(parameter => parameter.name === 'id').schema.enum;
const list = response => (Array.isArray(response.data) ? response.data : response.data.fields);
const names = response => list(response).map(item => item.name ?? item.field ?? item.id).sort();

// The contract does not publish these tool names, so each maps to its operation.
const tools = Object.fromEntries(Object.entries(previous.tools)
  .filter(([, operation]) => operationIds.has(operation)));
for (const operation of operations) {
  if (operation?.['x-tool']) tools[operation['x-tool'].name] ??= operation.operationId;
}

const catalog = {
  tools: Object.fromEntries(Object.entries(tools).sort(([a], [b]) => a.localeCompare(b))),
  bundles: names(bundles),
  layers: [...layers].sort(),
  attributes: names(attributes),
  parcelFields: [...new Set(names(fields))],
  // The contract does not list these. Review them by hand.
  criteria: previous.criteria,
  reviewed: previous.reviewed,
};
const known = new Set([
  ...Object.keys(catalog.tools),
  ...Object.values(catalog).filter(Array.isArray).flat(),
]);
const used = new Set(skillFiles().flatMap(({ text }) => identifiers(text)));
catalog.contract = [...used].filter(name => !known.has(name) && vocabulary.has(name)).sort();
writeFileSync(file, `${JSON.stringify(catalog, null, 2)}\n`);
