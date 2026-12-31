---
name: hazard-screening
description: Compares US sites across natural hazards, covering flood, wildfire, earthquake, landslide, hurricane surge, tornado, hail and drought, with the limits of each source. Use for insurance, lending or portfolio reviews, or when asked which natural hazards affect a property.
---

# Hazard screening

Report hazards side by side in their own units. They measure different things over different areas, so do not add them into one score.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The sites, and what stands or will stand there: structure type, year built, value at risk.
- The use: insurance placement, lending, resilience planning or comparison.
- Any perils that matter most. Otherwise screen all of them.

## Workflow

1. `lookup_flood_wetland` — Free. Get the flood zone and parcel share for each site first.
2. `lookup_dataset_layers` — Free. Check `national-risk-index`, `earthquake-shaking`, `landslide-areas`, `leveed-areas`, `drought-conditions` and, where published, `hurricane-evacuation-zones` and `tsunami-zones`.
3. `profile_location` — Paid. Use the `insurance_underwriting` and `hazards` bundles. Send `geometry` when available. Up to 50 sites fit in one request; quote the cost first.

Run the same steps for every site before comparing any of them.

## Read each peril

| Peril | Evidence | Area it describes | Limit |
| --- | --- | --- | --- |
| Flood | FEMA zone | Parcel or point | Heavy-rain flooding is not mapped |
| Surge | `storm_surge_depth` | Point | Near-worst case by hurricane category; not a parcel estimate |
| Wildfire | `wildfire_likelihood`, `calfire_fhsz_class` in California | 30 m grid; state zone | National model uses 2020 vegetation; ignores roof and defensible space |
| Earthquake | `earthquake-shaking`, `seismic_design_asce7_22`, `nearest_quaternary_fault_distance` | Point | Site class and structure type change the result |
| Landslide | `landslide_susceptibility` | About 1 km | Regional; needs a slope study |
| Tornado, hail, wind | Event counts within 25 km since 1996 | 25 km circle | Rural events are under-reported |
| Drought | `drought-conditions` | Mapped area | Current conditions, not long-term risk |
| Evacuation | `hurricane-evacuation-zones`, `tsunami-zones` | Mapped zone | Published for few places |
| All | `national_risk_index_rating` | Census tract | Includes social vulnerability and value at risk |

- The National Risk Index is relative to other US places. A low rating is not low risk to one building, and a tract rating is the same for every parcel in it.
- Some layers, such as levees and landslides, return `no_match_means` as `not_mapped`. Report their `no_match` as "none mapped", never as "not present".
- For `absent`, read the reason. It can mean none was found in range, such as no fault within 25 km, or that the area is not covered.
- Storm counts are history, not probability. Winter storms, heat and drought recorded by zone are left out.
- `openfema_underwriting_loss_history` is a county record. It is not the property's claims history.
- `nearest_nid_dam_hazard_potential` rates the consequence of failure, not the dam's condition.

## Stop and say so

- A peril has no coverage or is `unavailable` for one site: mark it "not checked" and leave that site out of that peril's comparison.
- Asked for a premium or probable loss: that needs a catastrophe model and building details. List the inputs an insurer will ask for.

## Result

A matrix of sites by peril with the value, unit, area described and date. Below it, name the one or two perils that separate the sites, the building facts that would change the view, and the next step: elevation certificate, geotechnical study, structural review or a broker quote.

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
