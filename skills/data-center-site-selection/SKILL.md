---
name: data-center-site-selection
description: Screens US land for a data center on buildable acreage, grid proximity, large-load policy, water, fiber and hazards, and lists the utility questions that decide the site. Use when choosing, ranking or rejecting data center parcels for a given load in MW.
---

# Data center site selection

Power decides most sites and public data cannot confirm it. Use this procedure to remove land that cannot work, then hand the utility a short, specific list. A nearby substation is a reason to call the utility. Deliverability comes from its load study.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

| Ask | If the user has no answer |
| --- | --- |
| Load in MW, first energization date and full build-out | Stop; without a load the ranking has no meaning |
| Search area | Stop; a screen needs a boundary |
| Contiguous buildable acres | Use the screen's defaults, 25 upland acres with 20 in one piece preferred, and label them assumptions |
| Cooling approach and water limits | Report water stress without excluding on it |
| Phasing, on-site generation, fiber route needs | Record as open |

No Geovoyant tool takes the load as an input. Compare it with the evidence yourself.

## Workflow

1. `screen_sites` — Use `project_type=data_center` with `count_only=true`, which is free, and read `total`, `eliminated_summary`, `missing_criteria` and `quoted_credits`. Defaults require 25 upland acres, at most 5% floodplain and 10% wetland, mean slope up to 5%, and a substation of at least 115 kV within 8 km (5 miles). They also exclude V zones, protected areas, landlocked parcels, and land beside a military installation listed in Part 1 of the CFIUS real-estate rule, which matters to foreign buyers. Override what the user specified. An override keeps a preference a preference; add `hard: true` to make it exclude parcels. Get approval for the ranked run, which is paid and may need Pro, and use a small `limit`. Set `buildability_top_n=0` unless the user approves it; on paid plans the default studies the top 10 parcels, each charged separately.
2. `lookup_flood_wetland` — Free. Confirm the parcel-wide shares and map dates for each finalist.
3. `query_hosting_capacity` — Free (REST `GET /v1/grid/hosting-capacity/nearby`). Keep the default `direction=load`. No utility map is loaded yet, so expect `not_covered` or `withheld`. Pass on the returned `utility_followup_question`.
4. `profile_location` — Paid. Send finalist `geometry` with the `data_center_siting` bundle, which includes `data_center_pause_status` and `large_load_queue_mw_region`. Add `utilities` when water or sewer is decisive.
5. `get_large_load_context` — Paid (REST `POST /v1/grid/large-loads/context`). Call it for a finalist when step 4 reports a pause or the user needs the queue's dates and sources. Send `lat` and `lon`, one call per site. Record the grid region, the queue `status`, its edition date, and any moratorium, zoning restriction or tariff change nearby with its status and effective date.

The contract does not list the `criteria` keys. The ones used here, with `units=imperial`, are `min_upland_area` and `min_largest_upland_area` (acres), `max_sfha_pct`, `max_wetland_pct`, `max_mean_slope_pct`, `max_substation_distance` (miles), `min_substation_kv`, `exclude_landlocked` and `exclude_cfius_part1`. An entry looks like `"max_sfha_pct": {"value": 5, "hard": true}`. An unknown key returns an error. A parcel with no value for a key is kept, even when the key is hard, so read `missing` before calling it a pass.

A count or screen must stay within both 25 km² and 5,000 candidate parcels. For more, split the area or, with approval, use `start_job` with `kind=site_screen`, which needs an organization and allows up to 2,500 km² and 250,000 parcels.

## Apply the gates in order

1. **Land.** Upland acreage in one piece. Set `min_largest_upland_area` with `hard: true`, because total upland can be split by a stream.
2. **Policy.** An enacted moratorium or zoning restriction that covers the parcel removes it, unless the user wants to track its expiry. A proposed one is a risk to state.
3. **Power.** Record substation distance and voltage, transmission distance and voltage, utility, grid region and queue. Mark every site "capacity unconfirmed" until the utility answers in writing.
4. **Hazards, water and air.** Report flood, seismic, wildfire, water stress and air-quality nonattainment. Nonattainment affects permits for backup generators.
5. **Fiber.** The screen lists fiber distance as missing where no route data exists. Leave it unknown and ask the carriers.

- Scores rank parcels within one screen. They are not comparable between screens and are not a probability of success. Read `completeness_pct` with every score.
- `queue_active_mw_county` counts generation and storage requests, not data center loads.
- Boundaries of published pauses can be approximate. Confirm with the ordinance.

## Stop and say so

- Every finalist depends on unconfirmed power: say so in the first sentence and lead with the utility questions.
- No parcel passes: show which criterion removed the most parcels and what relaxing it would add. Let the user choose.

## Result

One row per parcel: ID, upland acres and largest contiguous piece, substation and line with distance and kV, large-load status, policy status, hazards, missing checks. Then give the utility, for each parcel, these questions:

- Can you serve the requested MW by the requested date, and from which substation?
- Which upgrades are needed, who pays, and what is the study timeline and deposit?
- What large-load tariff, minimum take or curtailment terms apply?

A [worked example](references/example.md) shows a finished shortlist.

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
