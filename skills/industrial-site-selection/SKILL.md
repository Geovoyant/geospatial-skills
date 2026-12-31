---
name: industrial-site-selection
description: Shortlists US warehouse, logistics and manufacturing parcels by usable acreage, zoning, highway and rail access, utilities and site constraints. Use when searching for industrial land, comparing distribution sites, or testing whether a building program fits.
---

# Industrial site selection

Count candidates, remove the ones that cannot work, then pay to study the few that remain. Hold every finalist to the same criteria.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- Use: bulk distribution, last mile, cold storage, manufacturing or outdoor storage. Each has different power, parking and zoning needs.
- Search area, building size, and minimum acres. If only a building size is given, ask for site coverage, or assume 35% to 40% and label it.
- Hard limits against preferences: interstate access, rail, labor drive time, power, water and sewer.

## Workflow

1. `screen_sites` — Use `project_type=industrial` with `count_only=true` first; it is free. Defaults require 5 acres, industrial zoning, at most 25% floodplain and 25% wetland, mean slope up to 8%, and interstate access within 8 km (5 miles). They also exclude V zones and protected areas. Rail within 3 km (1.9 miles) is a preference. An override keeps a preference a preference; add `hard: true` to make it exclude parcels. Read `eliminated_summary` and `missing_criteria`, then get approval for the ranked run, which is paid and may need Pro. Set `buildability_top_n=0` unless the user approves it; on paid plans the default studies the top 10 parcels, each charged separately.
2. `search_parcels` — Free basic search. Use it when the user's criteria do not match the screen, to check area and land use, or to find similar parcels with `like`. Set `deduplicate_footprints=true`, keep the filters unchanged across `links.next`, and report `total`.
3. `analyze_reachability` — Paid. Compare finalists with the same destinations (port, customer, labor center) using `mode=matrix` and `travel_mode=car`. Drive times exclude live traffic and truck restrictions.
4. `profile_location` — Paid. Send finalist `geometry` with the `industrial_site_selection` bundle, plus `utilities` and `industrial_siting` when power, water or gas decides the site.

The contract does not list the `criteria` keys. The ones used here, with `units=imperial`, are `min_lot_area` (acres), `zoning_categories`, `max_sfha_pct`, `max_wetland_pct`, `max_mean_slope_pct`, `max_interstate_access_distance` and `max_rail_distance` (miles). An entry looks like `"max_sfha_pct": {"value": 5, "hard": true}`. An unknown key returns an error. A parcel with no value for a key is kept, even when the key is hard, so read `missing` before calling it a pass.

## Apply the gates in order

1. **Fit.** Compare usable acres with the program: building, truck courts, trailer parking, drainage and setbacks. Net acreage is smaller than the lot.
2. **Permission.** A mapped industrial district suggests the use is allowed. Confirm the specific use, outdoor storage and truck hours with the jurisdiction.
3. **Access.** `nearest_interstate_access_distance` is a straight line to a ramp or junction. Check the truck route, weight limits and turns separately. `nearest_rail_line_distance` shows track, not freight service or a siding.
4. **Ground.** Read mean and maximum slope with relief. Large floor plates make even gentle slopes expensive.
5. **Legacy uses.** Reported releases and nearby facilities call for a Phase I assessment.

## Stop and say so

- The area exceeds 25 km² or 5,000 candidate parcels, which stops counts too: split it or propose a `site_screen` job with its cost.
- Zoning is not covered: keep the parcels, flag them, and leave zoning unverified. `missing_data=exclude` would remove them without testing them.
- Fewer than three parcels pass: show which criterion removed the most and offer one change at a time.

## Result

Give the funnel first: examined, passed each gate, shortlisted. Then one row per finalist with acres, zoning, interstate and rail distance, drive times, constraints and gaps. List the reason for each rejected finalist and what a site visit must confirm.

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
