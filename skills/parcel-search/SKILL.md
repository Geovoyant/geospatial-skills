---
name: parcel-search
description: Finds US parcels that match criteria such as size, land use, zoning, flood limits or road frontage inside a city, a drawn boundary, or a walk, bike or drive time from a place. Use when asked to find land, list matching properties, or search within minutes of a location.
---

# Parcel search

Fix the area, test the filters with a free count, then page through every match. Each parcel in the answer must be inside the area the user asked for and must have been checked against every filter.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The area: a boundary, a map extent, or a travel time with a mode and minutes. "Walkable" needs minutes; propose 10 and label it.
- Each criterion as a field, a comparison and a unit. Sort them into must-have and nice-to-have.
- How many results are useful, and what the user will do with them.

## Workflow

1. `list_parcel_fields` — Free. Find the field, operators and unit for each criterion, and `filled_pct` for the state; null there means unmeasured. Tell the user when a criterion has no field.
2. `compute_isochrones` — Only for travel-time areas, and paid. Resolve the origin with `lookup_parcels` or use the user's coordinates, then send `travel_mode` and one value in `durations_s`. Continue only when `method` is `road_network`. If it is `radial_estimate`, tell the user the area is a circle and ask before using it.
3. `search_parcels` — Send a rectangle as `bbox`, or any other boundary or contour as `geometry`. Each filter has a `field`, an `op` and a `value`. Set `deduplicate_footprints=true` here and in step 4 so the counts agree, and start with `count_only=true`, which is free. Choose `geometry_op=within` for parcels fully inside or `intersects` for any overlap, and say which. Read `total`, `examined_count`, `eliminated_summary` and `missing`.
4. `search_parcels` — Run the same search with `limit` up to 100. Repeat the same body at each `links.next` until there is none. Basic search is free; `profile_filters` and `enrich` are paid per parcel.
5. `get_parcel` — Verify the parcels the user will act on. Request the `zoning` part and read its `base_districts`, because the top-level zoning fields can be null.

## Tune the count

- **Zero.** Read `eliminated_summary` before loosening anything. Its counts include parcels whose field was blank. `missing` and `remarks` mark those as `field_unavailable`: they were not tested, so do not report them as failures.
- **Too many.** Add a must-have or a `ranking`. Avoid cutting the list by page.
- **Uncovered filter.** `skip_uncovered_filters=true` drops filters with no local data and logs them. Name every skipped filter in the answer.

## Read the results

- `zoning_category` is a grouping of local codes. Confirm the code for a decision.
- `landlocked` and `road_frontage` come from map geometry. They do not prove legal access.
- `area` can come from the assessor. Near a size cutoff, compare `reported_area` with `calculated_area`, which is measured from the drawn outline.
- A `parcel_search` job keeps at most 100 matches, so page the search when the user needs every one.

## Stop and say so

- The origin is ambiguous: ask. Never search around the wrong place.
- No parcel coverage in the county: say so. Check with `get_parcel_coverage`.
- Travel-time data failed: report that. Do not swap in a circle or drop the area limit.

## Result

State the area, the filters and the count: "Showing N of M parcels that match". Then one row per parcel with ID, address, area, use, the value for each criterion, and unknowns. List untested criteria separately.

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
