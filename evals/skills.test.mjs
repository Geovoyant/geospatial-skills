import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { identifiers, skillFiles } from './skill-files.mjs';

const skills = new URL('../skills/', import.meta.url);
const read = path => readFileSync(new URL(path, skills), 'utf8');
const catalog = JSON.parse(readFileSync(new URL('catalog.json', import.meta.url), 'utf8'));
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

// The tools each workflow uses, in order, then the cautions it must keep.
const specialists = {
  'data-center-site-selection': [
    ['screen_sites', 'lookup_flood_wetland', 'query_hosting_capacity', 'profile_location', 'get_large_load_context'],
    ['Deliverability', 'No Geovoyant tool takes the load as an input', 'capacity unconfirmed'],
  ],
  'residential-site-selection': [
    ['screen_sites', 'get_parcel', 'lookup_flood_wetland', 'profile_location', 'analyze_reachability', 'get_demographics_report'],
    ['Without a cited rule, give no unit count', 'fair housing law applies'],
  ],
  'solar-site-selection': [
    ['screen_sites', 'lookup_dataset_layers', 'query_hosting_capacity', 'profile_location'],
    ['usable acreage', 'direction=generation', 'Never write 0 MW', 'subtract those only once'],
  ],
  'industrial-site-selection': [
    ['screen_sites', 'search_parcels', 'analyze_reachability', 'profile_location'],
    ['Count candidates', 'not freight service'],
  ],
  'parcel-due-diligence': [
    ['get_parcel', 'get_parcel_permits', 'lookup_flood_wetland', 'profile_location'],
    ['Clear title', 'matching_complete'],
  ],
  'flood-risk': [
    ['lookup_flood_wetland', 'profile_location'],
    ['unknown is not safer', 'spatial_scope', 'counts shared ground twice'],
  ],
  'grid-infrastructure': [
    ['query_hosting_capacity', 'profile_location', 'get_large_load_context', 'get_grid_flows'],
    ['firm capacity', 'None of them is 0 MW', 'not the requested MW'],
  ],
  'real-estate-underwriting': [
    ['get_parcel', 'find_sales', 'find_lenders'],
    ['meta.without_coordinates', 'before looking at their prices', 'It is not an appraisal'],
  ],
  'market-expansion': [
    ['find_establishments', 'compute_isochrones', 'analyze_reachability', 'get_demographics_report'],
    ['same Census period', 'An empty list is not an open market'],
  ],
  'parcel-search': [
    ['list_parcel_fields', 'compute_isochrones', 'search_parcels', 'search_parcels', 'get_parcel'],
    ['Showing N of M', 'Do not swap in a circle'],
  ],
  'zoning-feasibility': [
    ['get_parcel', 'lookup_height_limits', 'lookup_dataset_layers', 'profile_location', 'lookup_flood_wetland'],
    ['upper bound', 'do not infer permission from the district name'],
  ],
  'incentive-screening': [
    ['lookup_parcels', 'lookup_opportunity_zone', 'lookup_dataset_layers'],
    ['means **ineligible**', 'It does not report the 2018 zones', 'December 31, 2028'],
  ],
  'environmental-screening': [
    ['lookup_parcels', 'lookup_flood_wetland', 'profile_location', 'get_parcel_permits'],
    ['does not meet the federal All Appropriate Inquiries rule', 'covers that database only'],
  ],
  'hazard-screening': [
    ['lookup_flood_wetland', 'lookup_dataset_layers', 'profile_location'],
    ['do not add them into one score', 'history, not probability', '"none mapped", never as "not present"'],
  ],
};

const section = (text, heading) => text.split(`\n## ${heading}\n`)[1]?.split('\n## ')[0];
const connect = text => text.split('\n').find(line => line.startsWith('Connect to [Geovoyant MCP]'));

test('every published skill is tested and listed in the README', () => {
  const published = readdirSync(skills).sort();
  assert.deepEqual(published, [...Object.keys(specialists), 'use-geovoyant'].sort());
  for (const name of published) assert.ok(readme.includes(`](skills/${name}/SKILL.md)`), name);
});

test('every skill has valid discovery metadata and working links', () => {
  for (const name of readdirSync(skills)) {
    const text = read(`${name}/SKILL.md`);
    const [, description] = text.match(/^---\nname: [a-z-]+\ndescription: (.+)\n---\n/) ?? [];
    assert.ok(text.startsWith(`---\nname: ${name}\n`), name);
    assert.ok(description?.length <= 1024, `${name} description`);
    // YAML reads an unquoted ": " as a nested value, which breaks discovery.
    assert.ok(!description.includes(': '), `${name} description contains ": "`);
    if (name !== 'use-geovoyant') assert.ok(description.includes('Use '), `${name} says when to use it`);
    assert.ok(text.split('\n').length < 500, `${name} length`);
    for (const [, target] of text.matchAll(/\]\((?!https?:)([^)]+)\)/g)) {
      assert.ok(existsSync(new URL(`${name}/${target}`, skills)), `${name} links to ${target}`);
    }
  }
});

test('every API name in a skill exists in the public catalog', () => {
  const known = new Set([
    ...Object.keys(catalog.tools),
    ...Object.values(catalog).filter(Array.isArray).flat(),
  ]);
  const unknown = skillFiles().flatMap(({ path, text }) =>
    identifiers(text).filter(name => !known.has(name)).map(name => `${path}: ${name}`));
  assert.deepEqual(unknown, []);
});

test('every screening skill names the criteria keys the contract omits', () => {
  for (const { path, text } of skillFiles()) {
    if (!/^\d+\. `screen_sites`/m.test(text)) continue;
    const line = text.split('\n').find(row => row.startsWith('The contract does not list the `criteria` keys.'));
    assert.ok(line, path);
    const keys = identifiers(line).filter(name => name !== 'max_sfha_pct');
    assert.ok(keys.length > 3 && keys.every(key => catalog.criteria.includes(key)), path);
  }
});

test('use-geovoyant explains discovery, usage and approval', () => {
  const text = read('use-geovoyant/SKILL.md');
  for (const phrase of ['https://mcp.geovoyant.com/mcp', 'tools/list', 'search_tools', 'read_tool', 'get_usage', 'approval']) {
    assert.ok(text.includes(phrase), phrase);
  }
});

// Each skill installs alone, so the shared passages are copied and must match.
const shared = read('flood-risk/SKILL.md');
for (const [name, [tools, cautions]] of Object.entries(specialists)) {
  test(name, () => {
    const text = read(`${name}/SKILL.md`);
    for (const heading of ['Confirm first', 'Workflow', 'Stop and say so', 'Result', 'Final check']) {
      assert.ok(section(text, heading), `missing "${heading}"`);
    }
    const steps = section(text, 'Workflow').split('\n').filter(line => /^\d+\. /.test(line));
    assert.deepEqual(steps.map(step => step.match(/^\d+\. `([^`]+)` — /)?.[1]), tools);
    for (const phrase of cautions) assert.ok(text.includes(phrase), phrase);
    assert.equal(connect(text), connect(shared), 'connection paragraph differs');
    assert.equal(section(text, 'Final check'), section(shared, 'Final check'), 'final check differs');
  });
}
