---
name: parcel-due-diligence
description: Investigate a US parcel, its permit history, recorded use and site constraints.
---

# Parcel due diligence

Resolve the parcel ID and jurisdiction first. Separate dated ownership, permits and zoning records from conclusions. Missing records do not establish clear title or approval.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `get_parcel` — Start with a confirmed parcel ID. If needed, resolve an address with `lookup_parcels` and ask the user to choose among ambiguous matches. Check jurisdiction and recorded use.
2. `get_parcel_permits` — Check permit office coverage and dates before interpreting records. Distinguish applications from issued permits. Count first for historical research.
3. `profile_location` — Check site hazards at the confirmed location and identify which results require a boundary overlay.

## Result

Report the parcel ID, dated evidence, conflicting records and outstanding questions for the permitting office. A missing record is inconclusive. Cite sources, observation dates, units and coverage limits.
