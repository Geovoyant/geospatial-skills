---
name: market-expansion
description: Compares US trade areas for a new store, clinic, branch or office using drive-time areas, nearby destinations, loaded competitor types and Census demographics. Use when ranking markets or locations, or describing who lives and works around a site.
---

# Market expansion

Compare every location with the same travel rule, geography and data period. Demographic reports measure a Census tract, county or place, so keep them apart from the drive-time area on the map.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- Candidate locations as points. Two to five compare well.
- The customer and how they travel. If the user has no trade area, propose a drive time for the category and label it an assumption.
- What counts as a competitor. Check the list below before promising a competitor count.
- The measure that decides: population, income, daytime jobs, access or competitor gap.

## Workflow

1. `compute_isochrones` — Paid. Use the same `travel_mode` and `durations_s` for each location. Check `method`: `road_network` follows roads, while `radial_estimate` is a circle and must not be ranked against road-based areas.
2. `analyze_reachability` — Paid. Use `mode=nearest` or `mode=matrix` for time to named destinations. `mode=counts` counts places within a straight-line radius, so describe it that way.
3. `find_establishments` — Free. Bank branches, hospitals and dialysis centers are loaded today. Other values of `kind` can return an empty list because nothing is loaded. Read `meta.source_coverage` and `missing` before using a count. Search records without coordinates by `state`.
4. `get_demographics_report` — Paid. Request only the sections that decide the question. Read `measured_scope` and `label`, which name the tract or county actually measured, whatever radius was sent.

## Compare fairly

- Use the same Census period for every location. [The Census Bureau advises](https://www.census.gov/programs-surveys/acs/guidance/comparing-acs-data.html) against comparing overlapping 5-year periods, and against mixing 1-year with 5-year estimates.
- Tract estimates come from samples. Treat small differences as ties unless margins of error show otherwise.
- A tract is a poor stand-in for a 15-minute drive. Say which one each number describes.
- For retail, hotels and restaurants, ask the user for a competitor list and measure drive times to it with `mode=matrix`.
- Drive times exclude live traffic. Rush hour can shrink a trade area.

## Stop and say so

- The competitor type is not loaded: report "competitors not covered". An empty list is not an open market.
- One location returned a different geography level from the others: do not rank on that measure.

## Result

One row per location: drive-time area with method, demographics with geography and period, competitor count or "not covered", key drive times. Rank only on measures available for every location, and state what would change the order.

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
