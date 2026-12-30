---
name: market-expansion
description: Compare trade areas using travel times, competing establishments and demographic coverage.
---

# Market expansion

Define comparable trade areas and travel assumptions. Compare demographics for the same period. Identify gaps in competitor coverage before ranking markets.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `analyze_reachability` — Apply the same travel mode and time limit to each origin. Compare reachable destinations and flag unreachable or missing routes.
2. `find_establishments` — Use a consistent business category and geography. Deduplicate locations and check coverage before interpreting sparse results.
3. `get_demographics_report` — Check which census geography and vintage the report actually measures. Get approval before ordering a paid report.

## Result

Return a market comparison with population geography, competitor counts and reachable destinations. Avoid attributing tract totals to a travel-time polygon. Cite sources, observation dates, units and coverage limits.
