---
name: solar-site-selection
description: Screens US land for utility-scale solar or battery storage by usable acreage, slope, flood, wetland, sunlight, grid proximity and local siting rules. Use when finding solar land, estimating how many MW a parcel could hold, or comparing solar sites.
---

# Solar site selection

Turn gross acreage into usable acreage, turn that into a MW range, then test grid access separately. Interconnection cost and timing end more projects than sunlight does.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- Search area, target MWac, and whether storage is included.
- Fixed-tilt or tracking, which changes the acres needed.
- Exclusions the user already applies, such as prime farmland, wetlands buffers or a slope limit.
- Lease or purchase, and the latest acceptable operation date.

## Workflow

1. `screen_sites` — Use `project_type=solar_bess` with `count_only=true` first; it is free. Defaults require 55 upland acres, at most 15% floodplain and 15% wetland, mean slope up to 10%, and a 69 kV or higher substation within 10 km (6.2 miles). They also exclude V zones, protected areas and landlocked parcels. Set `min_solar_mwac` from the user's target. An override keeps a preference a preference; add `hard: true` to make it exclude parcels. Get approval for the ranked run, which is paid and may need Pro. Set `buildability_top_n=0` unless the user approves it; on paid plans the default studies the top 10 parcels, each charged separately.
2. `lookup_dataset_layers` — Free. Check `solar-siting-rules` at each finalist for published setback, acreage or permit rules, and `energy-community-coal-closures` with `energy-community-statistical-areas` when tax credits matter.
3. `query_hosting_capacity` — Free (REST `GET /v1/grid/hosting-capacity/nearby`). Set `direction=generation`; the default is load. Record the feeder, MW, edition date and distance. No utility map is loaded yet, so expect `not_covered` or `withheld` and pass on `utility_followup_question`.
4. `profile_location` — Paid. Send the parcel `geometry` with the `solar_siting` bundle for slope, sunlight, constraints, lines and queue. Request `ssurgo_soils` as an attribute when farmland class matters.

The contract does not list the `criteria` keys. The ones used here, with `units=imperial`, are `min_upland_area` and `min_largest_upland_area` (acres), `min_solar_mwac`, `max_sfha_pct`, `max_wetland_pct`, `max_mean_slope_pct`, `max_substation_distance` (miles), `min_substation_kv` and `exclude_landlocked`. An entry looks like `"max_sfha_pct": {"value": 5, "hard": true}`. An unknown key returns an error. A parcel with no value for a key is kept, even when the key is hard, so read `missing` before calling it a pass.

A count or screen must stay within both 25 km² and 5,000 candidate parcels. For more, split the area or, with approval, use `start_job` with `kind=site_screen`, which needs an organization and allows up to 2,500 km² and 250,000 parcels.

## Estimate capacity

- Start from `upland_area` or `developable_area_proxy`. Both already remove mapped flood and wetland, and the second also removes protected land, so subtract those only once.
- `solar_estimated_mwac` applies 7.5 acres per MWac to the largest contiguous upland area. It ignores slope, so lower it on uneven ground.
- As a cross-check, the [Berkeley Lab study of plants built through 2019](https://www.energy.gov/sites/default/files/2022-01/lbnl_ieee-land-requirements-for-utility-scale-pv.pdf) found medians of 0.18 MWac per acre for tracking (about 5.6 acres per MWac) and 0.28 for fixed-tilt (about 3.6). Those count the array area, so setbacks, roads and buffers need more land.
- Report a range and state which density each end uses.

## Read the results

- Use `parcel_slope_p90_pct` with the mean. A low mean can hide a steep corner.
- Compare sunlight between sites as yield. It does not rule a site out, and shading is not included.
- Distance to a line or substation says nothing about available capacity. Queue MW are requests, and most are never built.
- Local rules can be missing or replaced. Read the ordinance before relying on one.
- Tax credits: wind and solar facilities placed in service after 2027 get no [45Y](https://www.law.cornell.edu/uscode/text/26/45Y) or [48E](https://www.law.cornell.edu/uscode/text/26/48E) credit unless construction began by July 4, 2026. Settle the base credit with tax counsel before counting an energy community bonus. Storage has different terms.

## Stop and say so

- Only a point is available: leave usable acreage unverified and give no MW figure.
- Hosting capacity is missing: write "not published here". Never write 0 MW.
- The target needs several parcels: say whether they are adjacent, and that control of each is needed.

## Result

One row per site: gross acres, usable acres and how they were found, MWac range, 90th-percentile slope, sunlight, nearest line and substation with kV, published headroom, local rule, gaps. Close with the next interconnection step: a pre-application report from the utility for a distribution-level project, or the transmission provider's next cluster study window for a larger one.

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
