---
name: environmental-screening
description: Runs a desktop environmental screen of a US site for nearby contamination records, wetlands, habitat, protected land and air-quality status, to scope a Phase I ESA. Use before buying land, or when asked about contamination or environmental constraints.
---

# Environmental screening

Use mapped records to decide what a professional should look at first. This screen does not meet the federal All Appropriate Inquiries rule and gives no liability protection.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The parcel, and its past and planned uses if known. Dry cleaners, fuel, plating, landfills and rail yards deserve attention even with no nearby record.
- The closing date, because Phase I components expire.
- Whether the user needs contamination, natural resources, or both.

## Workflow

1. `lookup_parcels` — Confirm the parcel and keep its geometry and interior point.
2. `lookup_flood_wetland` — Free. Record the wetland share and types for the parcel.
3. `profile_location` — Paid. Send `geometry` with the `environmental_due_diligence` bundle for contamination and air. Use `environment` instead when wetlands, habitat, protected land and easements matter too.
4. `get_parcel_permits` — Free for recent records. Where an office covers the parcel, look for tank, demolition and remediation permits.

## Read the records

| Attribute | Source and limit | Phase I search distance ([40 CFR 312.26](https://www.law.cornell.edu/cfr/text/40/312.26)) |
| --- | --- | --- |
| `superfund_sites_within_5km` | EPA SEMS | 1 mile (1.6 km) for National Priorities List sites |
| `ust_releases_within_1km` | EPA UST Finder, a 2018–2021 national snapshot | 0.5 mile (0.8 km) for leaking tanks |
| `brownfield_sites_within_2km` | EPA ACRES, federally funded sites only | 0.5 mile for registered cleanup sites |
| `tri_facilities_within_2km` | Facilities that report toxic releases | No set distance |
| `rmp_facilities_within_5km` | Sites that store hazardous chemicals | No set distance |
| `echo_noncompliance_within_2km` | Facilities with serious violations on record | No set distance |
| `orphaned_wells_within_5km` | Wells plugged with federal funds only | No set distance |

- These radii are wider than the Phase I distances. The counts cannot be narrowed to those distances, so do not present one as a Phase I result.
- A count of zero covers that database only. State programs hold many tank and cleanup records that federal files lack.
- Direction matters. A release uphill or up-gradient is a greater concern than a closer one downhill. This data does not give groundwater flow.
- A wetland on the inventory is not a jurisdictional finding, and an unmapped one can still be regulated.
- `in_critical_habitat` false does not rule out protected species. Request a USFWS IPaC list.
- Nonattainment status affects permits for boilers, generators and other emission sources.

## Set the follow-up

| Finding | Next step |
| --- | --- |
| Commercial purchase, or any count above zero | Phase I ESA under ASTM E1527-21 |
| Known release or suspect past use on the site | Ask the environmental professional about Phase II sampling |
| Mapped wetland or stream in the work area | Field delineation; ask the Army Corps about jurisdiction |
| Critical habitat or protected land | USFWS or land manager consultation |

Under [40 CFR 312.20](https://www.law.cornell.edu/cfr/text/40/312.20), the inquiry must be done within one year before acquisition. Interviews, lien searches, records review, site inspection and the professional's declaration must be within 180 days. Compare both with the closing date.

## Stop and say so

- Attributes return `unavailable`: name the databases that were not checked.
- Asked whether a site is clean: say records cannot show that, then give what was found.

## Result

Findings ranked by concern, each with database, distance or share, and date. Then databases not checked, the follow-up table filled in for this site, and the date by which Phase I components would expire if a closing date was given.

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
