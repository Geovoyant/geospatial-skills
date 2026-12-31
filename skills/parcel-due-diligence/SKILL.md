---
name: parcel-due-diligence
description: Runs a desktop review of one US parcel across identity, land records, zoning, permits, flood, terrain and environmental context, and lists what still needs a professional. Use before an offer, a loan or a site visit, or when asked what is known about a property.
---

# Parcel due diligence

Work from free records to paid ones and keep each finding tied to its record. A desktop review tells the user what to order and what to ask. Clear title, legal access and permit approval need documents this review cannot see.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The parcel ID. One address can cover several parcels, and stacked condominium units share one outline.
- The intended use and the decision date. They decide which findings matter.
- Any limit on spending. Steps 1 to 3 are free for current records.

## Workflow

1. `get_parcel` — Start from a confirmed ID, resolved with `lookup_parcels` if needed. Request the `zoning`, `tenancy` and `affordable` parts. Record county, parcel number, use, `assessed_value` with its year, and both `reported_area` and `calculated_area`. `tenancy` names businesses and facilities recorded on the parcel, which is not a rent roll. `affordable` rows point to rent limits; ask the seller for the agreement. Flag the parcel when those two areas differ by more than 5% (a default; state it).
2. `get_parcel_permits` — Read `meta.source_coverage` and `matching_complete` before the rows. Current permits are those issued in the last 12 months. An empty list means "none issued in that period" only when an office covers the parcel and matching is complete. Separate filed, issued and finaled dates; an issued permit without a final date is an open question. Use `count_only=true` before asking for history.
3. `lookup_flood_wetland` — Check the same parcel and keep the polygon shares with their map date.
4. `profile_location` — Paid. Send the parcel `geometry` with the `land_development` bundle, plus `environmental_due_diligence` when contamination matters and the `ssurgo_soils` attribute for soils. Done when every requested attribute is recorded as `ok`, `absent` or `unavailable`.

Add `find_sales` on Pro when the parcel is in New York City, Cook County, Illinois, or Connecticut. Elsewhere, recorded sales are not covered here.

## Read the evidence

| Topic | What the data supports | What closes the question |
| --- | --- | --- |
| Boundary and area | Assessor outline and stated acreage | ALTA/NSPS survey |
| Ownership, liens, easements | Little; names may be withheld | Title commitment |
| Access | `road_frontage` and `landlocked` from map geometry | Recorded access and driveway permit |
| Zoning | Mapped district, with split or ambiguous zoning flagged | Zoning verification letter |
| Utilities | Service area on a map | Will-serve letter with capacity |
| Contamination | Reported facilities and releases nearby | Phase I ESA by an environmental professional |
| Soils and slope | Survey map units and modelled terrain | Geotechnical study |

- Assessed value is a tax figure. It is not a price or an appraisal.
- Fields listed in `meta.withheld` exist but were not served. Report them as withheld.
- When two sources disagree, show both with their dates and name the office that can settle it.

## Stop and say so

- The match is approximate or several parcels match: show the candidates and wait for the user's choice.
- A decisive topic has no coverage: put it at the top of the open questions, ahead of the findings.

## Result

1. The parcel: ID, parcel number, county, area by both measures, use.
2. Findings that could stop the deal, each with its source and date.
3. A table of the topics above with evidence, status and next step.
4. Questions for the county, the utility, the title company and the seller, most important first.

A [worked example](references/example.md) shows how to report sources that disagree.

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
