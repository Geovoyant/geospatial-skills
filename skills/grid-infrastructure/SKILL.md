---
name: grid-infrastructure
description: Compare grid connections, published hosting capacity and regional power flows for a proposed site.
---

# Grid infrastructure

Confirm the load and utility territory. Separate observed flows and published hosting estimates from firm capacity. Require utility confirmation before ranking interconnection feasibility.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `query_hosting_capacity` — Check published estimates for the relevant territory and record their date, units and whether they concern generation or demand.
2. `get_large_load_context` — For a proposed load, compare the site and requested MW with local grid context. Keep connection distance separate from available capacity.
3. `get_grid_flows` — Use the relevant operator and a common UTC hour for regional exchanges. Check the import direction before comparing flows.

## Result

Return separate columns for measured exchanges, published estimates and utility-confirmed limits. State which connection questions remain unanswered. Cite sources, observation dates, units and coverage limits.
