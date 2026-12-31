---
name: residential-site-selection
description: Finds and compares US land for housing, from single-family subdivisions to apartments, by zoning, density, constraints, utilities, access and demand. Use when looking for residential or multifamily development sites, or estimating how many homes a site could hold.
---

# Residential site selection

Find land where homes are allowed and can physically fit, then compare demand and access. Zoning and sewer usually decide the unit count before demand does.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

| Ask | If the user has no answer |
| --- | --- |
| Product: detached, townhome, garden or mid-rise | Stop; it sets density, slope and parking |
| Search area | Stop; a screen needs a boundary |
| Target units or acres | Report the range each site could hold |
| By right, or open to rezoning | By right |
| Market-rate or affordable | Market-rate; for LIHTC, note QCT and DDA status |

## Workflow

1. `screen_sites` — Use `project_type=residential` with `count_only=true` first; it is free. Defaults require 0.25 acres, residential or mixed-use zoning, at most 50% floodplain and 25% wetland, and mean slope up to 15%. They also exclude V zones and protected areas, and prefer vacant lots up to 50 acres. Tighten these for larger projects. Read `eliminated_summary` and `missing_criteria`, then get approval for the ranked run, which is paid and may need Pro. Set `buildability_top_n=0` unless the user approves it; on paid plans the default studies the top 10 parcels, each charged separately.
2. `get_parcel` — Free. For each finalist, request the `zoning` part and record its `base_districts`. Check use, existing buildings, and `road_frontage` with `landlocked`.
3. `lookup_flood_wetland` — Free. Confirm the parcel-wide shares and map dates.
4. `profile_location` — Paid. Send finalist `geometry` with the `residential_site_selection` and `utilities` bundles, and `zoning_district_rules` as an attribute.
5. `analyze_reachability` — Paid. Use `mode=nearest` for `school`, `grocery` and `hospital`, with the same `travel_mode` for every site.
6. `get_demographics_report` — Paid. Request only the sections that decide the question, such as `rents`, `home_prices`, `permits` or `population`. Read `measured_scope`, which names the tract or county measured.

The contract does not list the `criteria` keys. The ones used here, with `units=imperial`, are `min_lot_area` and `max_lot_area` (acres), `zoning_categories`, `max_sfha_pct`, `max_wetland_pct`, `max_mean_slope_pct`, `vacant_preferred`, `require_sewer_service` and `require_water_service`. An entry looks like `"max_sfha_pct": {"value": 5, "hard": true}`. An unknown key returns an error. A parcel with no value for a key is kept, even when the key is hard, so read `missing` before calling it a pass.

A count or screen must stay within both 25 km² and 5,000 candidate parcels. For more, split the area or, with approval, use `start_job` with `kind=site_screen`, which needs an organization and allows up to 2,500 km² and 250,000 parcels.

## Estimate units

1. Start from `upland_area`, then remove steep ground, easements, streets and stormwater. Net land is smaller than the lot; state the share you assumed.
2. Apply the cited density or minimum lot size. For apartments, also test height, coverage and parking.
3. Report a range. Without a cited rule, give no unit count.

## Read the results

- When `missing_criteria` lists `zoning_categories`, the screen kept parcels whose zoning it could not test. Report them as unverified.
- `zoning_category` groups local codes. A residential district can still prohibit apartments.
- A sewer or water service area does not show spare capacity or a tap at the lot.
- `landlocked` and `road_frontage` come from map geometry. They do not prove legal access.
- A nearby school is not the assigned school. Confirm assignment with the district.
- Describe places by housing supply, prices, rents and distances. Leave out race, religion, national origin, disability and family status when recommending an area, because fair housing law applies.

## Stop and say so

- Sewer is not covered: put it first in the open questions, because septic can cut the unit count sharply.
- No parcel passes by right: show what a rezoning would open, and name the approving body.
- Asked for returns: this evidence has no construction costs or lease-up assumptions. List what a pro forma needs.

## Result

One row per site: parcel ID, gross and usable acres, district, unit range with the rule behind it, flood and wetland shares, utilities, access, demand measures with their geography, gaps. Rank by the user's priority and state what would change the order. Close with questions for the planning department and the sewer authority.

## Final check

Check the answer against results you already have. This needs no extra calls.

1. **Subject.** Every parcel or area is the one the user confirmed. When there are several, each got the same checks.
2. **Completeness.** Units come from `meta.units`. Every page was followed, or the answer says "N of M" and is labelled partial.
3. **Sources.** Each source has its edition or observation date, retrieval date and attribution as returned. When no edition is returned, write "version unspecified".
4. **Assumptions.** The user's thresholds are listed apart from the defaults you chose.
5. **Status.** Each check is marked passed, failed or not checked. If a check that decides the answer failed or was not run, narrow the conclusion to what the evidence shows.

End the answer with these lines:

```text
Subject:      parcel IDs or area, and how each was confirmed
Coverage:     what was checked, what was not, N of M
Sources:      name, edition or observation date, retrieved date
Assumptions:  yours / the user's
Checks:       passed / failed / not checked
Request IDs:  meta.request_id, or the X-Request-Id header over REST
```
