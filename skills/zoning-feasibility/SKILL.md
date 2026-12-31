---
name: zoning-feasibility
description: Checks what a US parcel's mapped zoning, height limits, overlays and site constraints allow, and tests a building program against them. Use when asked what can be built, whether a use or density fits, or how much floor area a lot supports.
---

# Zoning feasibility

Move from district, to rule, to envelope, and keep the citation at each step. A mapped district without a digitized rule still has rules; they need to be read from the code.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- The parcel ID and the proposed program: use, units or floor area, stories, height, parking.
- Whether the user wants the by-right answer or is open to a variance, rezoning or bonus program. Default to by right.

## Workflow

1. `get_parcel` — Request the `zoning` part. Record each base district and overlay with its share, publisher link and date. Two or more base districts mean split zoning, and each part follows its own rules.
2. `lookup_height_limits` — Free. Covers Honolulu, Portland, San Francisco and Seattle; elsewhere, take height from the district rules. Read `coverage` first. Pass `parcel_id` to get each limit with its share of the lot. `stated` gives a number, `no_maximum` means the rule sets none, `may_apply` and `code_only` need the code read, `set_by_other_rule` and `base_zone_governs` point elsewhere, and `not_stated` leaves height open. Taller limits under `ways_to_build_more` carry conditions.
3. `lookup_dataset_layers` — Free. Check `special-use-districts`, `historic-districts`, `historic-landmarks` and `local-flood-zones` at the parcel. These are municipal layers with limited coverage.
4. `profile_location` — Paid. Send the parcel `geometry` with `zoning_district_rules` and `mapped_zoning`, and the `buildability` bundle when slope, flood or conservation easements could shrink the envelope.
5. `lookup_flood_wetland` — Free. Take the constrained share from the parcel result.

## Work out the envelope

Compute each limit that has a cited rule, then take the smallest:

1. Floor area ratio: lot area × FAR.
2. Coverage and height: lot area × maximum coverage × stories that fit the height limit.
3. Density: lot area ÷ minimum area per unit, or acres × units per acre. Round as the code directs.
4. Setbacks and constraints: the buildable footprint left on the lot.
5. Parking: spaces required, and the land or structure they take.

Show the inputs and arithmetic. State the floor-to-floor height you assumed. Use net lot area when the code defines density that way. If a limit has no cited rule, write "not checked" and call the result an upper bound.

## Read the rules

- `basis` of `reviewed` was checked by a person. `machine` was read from map attributes and needs confirming.
- `zoning_rules_not_digitized`, `zoning_rules_pending` and `not_covered` mean the rule was not found here.
- `ambiguous` keeps competing districts. Report them all.
- State law can override local density or parking. Ask the planning department which programs apply.

## Stop and say so

- No mapped district: give the parcel's own `zoning` code if present, label it unverified, and link the local code.
- The use table is unavailable: do not infer permission from the district name.
- Asked for a guarantee: recommend a zoning verification letter.

## Result

First sentence: the program fits, exceeds or cannot be determined, and which limit decides. Then the districts, a table of limits with rule, citation, basis and computed capacity, the overlays, and questions for the planning department.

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
