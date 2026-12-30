---
name: flood-risk
description: Check mapped flood risk, coverage gaps and wetland indicators for a site or parcel.
---

# Flood risk

Check coverage and dates. Distinguish a point sample from parcel overlap. Report unmapped areas as unknown. To confirm a site is outside, require affirmative outside coverage. If none is confirmed outside, the answer is unknown. Avoid inferring insurance requirements.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `get_coverage` — Verify the layer extent and effective date before interpreting a negative result. Where coverage is missing, leave the status unknown.
2. `lookup_flood_wetland` — Use the confirmed location to check mapped hazards. Keep wetland observations separate from flood designations.
3. `profile_location` — Compare the sampled location with the site profile. Request parcel geometry before stating a parcel-wide percentage.

## Result

For each location state mapped inside, confirmed outside or unknown, with source date and geometry tested. Refer insurance and elevation decisions to the relevant authority. Cite sources, observation dates, units and coverage limits.
