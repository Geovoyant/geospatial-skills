---
name: industrial-site-selection
description: Shortlist warehouse and industrial parcels by acreage, transport access and utility needs.
---

# Industrial site selection

Confirm use, location and acreage. Count candidates before enrichment. Rank only screened sites against stated access and utility criteria. Report exclusions and incomplete coverage.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `screen_sites` — Screen the target area using the requested use and minimum area. Preview the count before requesting site details.
2. `search_parcels` — Check parcel IDs and area against the requested filters. Deduplicate overlapping search results and preserve the filter set across pages.
3. `profile_location` — Check access and hazards for finalists. Flag access roads, permitted use and utility service that still need verification.

## Result

Rank only candidates that meet hard constraints. Give reasons for exclusions and identify facts requiring a site visit. Cite sources, observation dates, units and coverage limits.
