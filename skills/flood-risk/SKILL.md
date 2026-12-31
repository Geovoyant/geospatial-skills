---
name: flood-risk
description: Checks mapped FEMA flood zones and USFWS wetlands for a US site or parcel, with coverage gaps kept separate from clear results. Use when asked whether a property is in a floodplain, how much of a parcel floods, or how two sites compare on flood risk.
---

# Flood risk

Answer three questions separately: what FEMA maps here, how much of the parcel it touches, and what the map leaves out. A parcel is confirmed outside the mapped floodplain only when a covered map says so for the whole parcel.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The parcel, not only an address. Resolve it with `lookup_parcels` and ask the user to choose when `meta.selection_required` is true.
- The decision: buying, lending, insuring or building. A building footprint matters more than the lot when a structure already exists.
- Any threshold the user has, such as "no floodplain under the pad". Do not invent one.

## Workflow

1. `lookup_flood_wetland` — Pass the parcel's address or parcel number as `q`, or a point inside it as `lat` and `lon`. Read `spatial_scope` first:
   - `polygon`: the shares describe the whole parcel. Use `flood.sfha_pct` and `flood.sfha_area`.
   - `point`: the answer describes one spot. Shares are null, so report `intersects_wetland` and the zone for that spot only. Resolve the parcel and repeat; if no parcel is on record, keep the point result.

   Then read `coverage_status` inside `flood` and inside `wetlands`. One can be covered while the other is not. Done when both are recorded with their `vintage` for every site.
2. `profile_location` — Paid. Offer it when the decision needs more than the regulatory map. Send the parcel `geometry` with the `flood_risk` bundle for map revisions, dams, surge depth and storm history.

For several sites, finish step 1 for all of them before paying for step 2 on any.

## Read the zone

| Returned | Meaning | Say |
| --- | --- | --- |
| A or V zones, `in_sfha` true | Special Flood Hazard Area, 1% annual chance flood | Inside the mapped floodplain, with the share |
| V zones, `coastal_high_hazard` true | The same, with damaging waves | Name this separately from A zones |
| `FLOODWAY` in `zone_subtype` | Channel and adjacent land reserved to carry the base flood | Development must show no rise in flood levels ([44 CFR 60.3(d)(3)](https://www.law.cornell.edu/cfr/text/44/60.3)) |
| X, 0.2% annual chance subtype | Moderate hazard, often called the 500-year floodplain | Outside the SFHA, with moderate mapped hazard |
| X, reduced risk due to levee | Dry only while the levee performs | Outside the SFHA because of a levee |
| X, minimal hazard | Outside both mapped floodplains | Outside the mapped floodplain |
| D | [Possible but undetermined hazard, no analysis done](https://www.fema.gov/glossary/zone-d) | Unknown |
| `flood.coverage_status` of `not_covered`, or null zone | No usable map | Unknown |

- Compare a base flood elevation with a ground elevation only when both state the same vertical datum. Profile terrain is not a survey and cannot settle this.
- `combined` reports the union of flood and wetland area. Use it as returned. Adding the two shares counts shared ground twice.
- Flood maps cover rivers and coasts. Local drainage and heavy-rain flooding can occur in any zone.
- The National Wetlands Inventory is a mapping product. Whether a wetland is regulated needs a field delineation.

## Stop and say so

- No parcel is confirmed, or the result covers a point and the user asked about the parcel: give the point result and leave the parcel unknown.
- One site is covered and the other is not: do not rank them. The unmapped site is unknown, and unknown is not safer.
- Insurance, lending or permit questions: refer to the lender, the local floodplain administrator, and an elevation certificate from a surveyor.

## Result

One row per site: parcel ID, geometry tested, status (inside, partly inside with the share, confirmed outside, unknown), zone and subtype, base flood elevation with datum, wetland share, map date. Follow with one sentence that answers the question asked. A [worked example](references/example.md) shows a mixed result.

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
