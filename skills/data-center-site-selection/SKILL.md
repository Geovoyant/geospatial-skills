---
name: data-center-site-selection
description: Screen US land for a data center against power demand, acreage and access requirements.
---

# Data center site selection

Confirm load in MW, acreage and geography. Screen land first, compare power and access on the shortlist, then flag unverified utility capacity. Proximity alone does not establish deliverability.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `screen_sites` — Set a search boundary, minimum acres and target load. Preview counts before ranking a small set of candidate parcels.
2. `get_large_load_context` — Use each shortlisted location and the requested load to check nearby grid infrastructure and published large-load constraints.
3. `profile_location` — Check the same sites for access and hazard constraints. Mark missing layers explicitly.

## Result

Return one row per parcel with acreage, grid evidence, access, exclusions and the utility question still open. A nearby substation is insufficient to promise a connection. Cite sources, observation dates, units and coverage limits.
