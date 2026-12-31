---
name: incentive-screening
description: Checks US sites against federal place-based programs, including Opportunity Zones, HUD QCT and DDA, New Markets, energy communities, HUBZone and USDA rural housing. Use when asked which incentives a location might qualify for or to compare sites on incentives.
---

# Incentive screening

A map shows whether a location falls inside a designated area. Eligibility also depends on the project, the dates and the taxpayer. Match each program's list to the date that program tests.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The parcel or address, and the project: housing, energy, commercial or a contractor's office.
- Key dates: application, bond issue, credit allocation, construction start, placed in service.
- Which programs matter. Check all of them only if the user wants a survey.

## Workflow

1. `lookup_parcels` — Resolve the parcel. Keep its geometry for step 2 and its interior point for step 3.
2. `lookup_opportunity_zone` — Free. Send the parcel `geometry`. Read `designation.status`, `overlap_pct`, `rural_status` and `edition`.
3. `lookup_dataset_layers` — Free. Send `lat`, `lon` and the layers for the project from the table. Each source returns `match`, `no_match`, `not_covered` or `unavailable`. This checks one point, so a parcel that crosses a tract line can be partly in or out without showing it. Say so for large sites.

| Layer | Program | Check next |
| --- | --- | --- |
| `hud-qct-2026`, `hud-dda-2026` | LIHTC basis boost of up to 30% | List year against the allocation or bond date. For 9% credits, a state agency can [grant the boost elsewhere](https://www.law.cornell.edu/uscode/text/26/42), so "no" is not final |
| `nmtc-low-income-communities` | New Markets Tax Credit | An allocation from a community development entity |
| `energy-community-coal-closures`, `energy-community-statistical-areas` | Energy credit bonus | Base credit first; statistical areas also have an unemployment test |
| `hubzones` | SBA HUBZone contracting | Office location and employee residence |
| `hud-low-mod-income-block-groups` | CDBG area benefit | The grantee's own rules |
| `usda-rural-housing-ineligible-areas` | USDA rural housing | A `match` means **ineligible** |

## Match the list to the date

- **Opportunity Zones.** The tool covers the [2027 designations](https://www.irs.gov/pub/irs-drop/n-26-67.pdf), in effect from January 1, 2027 through December 31, 2036. It does not report the 2018 zones, which [stay in effect through December 31, 2028](https://www.irs.gov/pub/irs-drop/n-26-40.pdf) outside Puerto Rico. A "no" says nothing about them, so check the 2018 list for investments made under it.
- **QCT and DDA.** The layers hold HUD's 2026 lists. HUD's [2027 lists](https://public-inspection.federalregister.gov/2026-20390.pdf) apply to credit allocated after December 31, 2026, and to bond deals where the bonds are issued and the building is placed in service after that date. A complete application filed before a new list takes effect can keep the earlier status for 730 days. For a date the 2026 lists do not cover, the answer is "not checked" until the user confirms it on [HUD's page](https://www.huduser.gov/portal/datasets/qct.html).
- **Energy communities.** Annual updates change the statistical areas. Record the list's date. Brownfield sites are a third category that these layers do not check. Wind and solar facilities placed in service after 2027 get no [45Y](https://www.law.cornell.edu/uscode/text/26/45Y) or [48E](https://www.law.cornell.edu/uscode/text/26/48E) credit unless construction began by July 4, 2026.
- **Any layer.** Quote the publication date returned. If none is returned, write "version unspecified".

## Stop and say so

- The site crosses a tract line: report the overlap and refer the treatment to counsel.
- A layer returned `not_covered` or `unavailable`: write "not checked", not "no".
- Asked for a credit amount: list the inputs a tax adviser needs. Do not estimate the benefit from location alone.

## Result

One row per program: inside, outside or not checked, the list and its effective dates, the project date it must match, and the next requirement. Open with the programs that match the map, fit the project, and use a list that covers the project's date. State that this is a location check and not tax or legal advice.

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
