---
name: solar-site-selection
description: Evaluate land for a solar farm and check published feeder hosting capacity.
---

# Solar site selection

Confirm the area and target capacity. Distinguish gross and usable acres after slope and protected land exclusions. Check grid constraints separately and disclose missing coverage.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `screen_sites` — Screen within the requested boundary and gross acreage range. Ask for target capacity and exclusion rules before ranking land.
2. `profile_location` — Review slope, hazards and land constraints. Only subtract exclusions once. If only a point is available, leave usable acreage unverified.
3. `query_hosting_capacity` — Check the serving utility and dated feeder estimates for the shortlist. Verify units and whether the estimate applies to generation.

## Result

Report gross acreage, supported usable acreage, published headroom and the next interconnection check. Never treat missing feeder data as zero. Cite sources, observation dates, units and coverage limits.
