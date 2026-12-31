---
name: grid-infrastructure
description: Reviews public evidence on US grid connections for a proposed load or generator, covering nearby lines and substations, published hosting capacity, large-load queues, policy and regional power flows. Use when asked whether a site can get power or where to connect.
---

# Grid infrastructure

Sort evidence into three kinds and never merge them: what is nearby, what a utility or grid operator has published, and what the utility has confirmed in writing. Only the last is firm capacity.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- Direction: taking power (load) or delivering it (generation). It changes every step.
- MW, voltage if known, and the energization date.
- The site as a point, and the utility if the user knows it. Service territories can overlap.

## Workflow

1. `query_hosting_capacity` — Free (REST `GET /v1/grid/hosting-capacity/nearby`). Set `direction` to `load` or `generation`. No utility map is loaded yet, so read `meta.coverage_status` first. When it is `not_covered` or `withheld`, pass on `utility_followup_question` and move on.
2. `profile_location` — Paid. Use the `power` bundle for the nearest substation and lines, voltage, utility, rates, queue and outage history. For a load, read `data_center_pause_status` and `large_load_queue_mw_region`. Also request `nearest_transmission_line_inferred` as an attribute.
3. `get_large_load_context` — Paid, for loads only (REST `POST /v1/grid/large-loads/context`). Call it when step 2 reports a pause or the user needs the queue's dates and sources. It takes `lat` and `lon`, not the requested MW. Record the grid region, queue `status` with edition date, and pauses with their status and dates.
4. `get_grid_flows` — Free. Use it for regional questions only, with one operator `code` and one UTC hour. Positive `total_interchange_mw` means net exports.

Use `get_plant_operations` when the question concerns generation near the site, and `estimate_site_energy` for a comparable building's annual use.

## Read the evidence

| Evidence | Supports | Leaves open |
| --- | --- | --- |
| Distance and kV of a line or substation | Which utility to ask, and rough connection length | Capacity, available bays, right of way |
| Hosting capacity | A dated screening estimate for one feeder | Upgrades, queue position, transmission limits |
| Generation queue MW | Competing generator requests | Most withdraw; says nothing about load |
| Large-load queue MW | Demand growth in the region | Whether one project is served |
| Hourly flows | How regions traded power in that hour | Any circuit's spare capacity |

- `not_published`, `not_covered` and `withheld` are three different answers. None of them is 0 MW.
- An inferred line voltage (`nearest_transmission_line_inferred`) needs checking before it is quoted.
- Average industrial rates are averages. A large load is served under its own tariff.

## Stop and say so

- Asked "can this site get N MW": answer that public data cannot confirm it, then give the evidence and the request to send.
- Nothing is published for the utility: return the nearby assets and the follow-up question. Do not rank interconnection feasibility.

## Result

Three labelled groups: nearby assets, published estimates with dates, and utility-confirmed limits (usually "none yet"). End with the request to the utility: site, MW, ramp schedule, date, preferred voltage and redundancy, asking for study steps, cost and timeline.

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
