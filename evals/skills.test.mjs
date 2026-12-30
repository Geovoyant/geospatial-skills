import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

const skills = new URL('../skills/', import.meta.url);
const cases = {
  'use-geovoyant': ['tools/list', 'search_tools', 'get_usage', 'approval'],
  'data-center-site-selection': ['screen_sites', 'get_large_load_context', 'profile_location', 'deliverability'],
  'solar-site-selection': ['screen_sites', 'profile_location', 'query_hosting_capacity', 'usable acres'],
  'industrial-site-selection': ['screen_sites', 'search_parcels', 'profile_location', 'Count candidates'],
  'parcel-due-diligence': ['get_parcel', 'get_parcel_permits', 'profile_location', 'clear title'],
  'flood-risk': ['get_coverage', 'lookup_flood_wetland', 'profile_location', 'unmapped areas as unknown'],
  'grid-infrastructure': ['query_hosting_capacity', 'get_large_load_context', 'get_grid_flows', 'firm capacity'],
  'real-estate-underwriting': ['get_parcel', 'find_sales', 'find_lenders', 'common units'],
  'market-expansion': ['analyze_reachability', 'find_establishments', 'get_demographics_report', 'same period'],
};

test('every published skill has a case', () => {
  assert.deepEqual(readdirSync(skills).sort(), Object.keys(cases).sort());
});

for (const [name, required] of Object.entries(cases)) {
  test(name, () => {
    const text = readFileSync(new URL(name + '/SKILL.md', skills), 'utf8');
    assert.ok(text.startsWith('---\nname: ' + name + '\ndescription: '));
    assert.ok(text.includes('https://mcp.geovoyant.com/mcp'));
    assert.ok(text.includes('search_tools') && text.includes('read_tool'));
    assert.ok(text.includes('approval') || text.includes('permission'));
    for (const phrase of required) assert.ok(text.includes(phrase), phrase);
    if (name !== 'use-geovoyant') {
      const steps = text.split('## Workflow\n\n')[1].split('\n\n')[0].split('\n');
      assert.deepEqual(steps.map(step => step.split('`')[1]), required.slice(0, 3));
      assert.ok(text.includes('## Result'));
    }
  });
}
