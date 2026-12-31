---
name: use-geovoyant
description: Look up US parcels, check coverage, profile sites, compare travel times, read permits, sales and other property records, and run parcel searches or site screening with Geovoyant's public REST API and hosted MCP server.
---

# Use Geovoyant

Connect to `https://mcp.geovoyant.com/mcp` with OAuth 2.1 (or self-register anonymously via `https://mcp.geovoyant.com/auth.md` for immediate free lookups and metadata) and call `tools/list` to see what the current account can use. For REST, use `https://api.geovoyant.com` and read [the public OpenAPI contract](https://api.geovoyant.com/v1/openapi.json) for inputs, response fields and authentication.

Call listed tools directly. For other tools, pass the exact name as `q` to `search_tools` to check the input schema, mode and billing. Pass the name as `tool` and its input as `arguments` to `read_tool` for reads or `write_tool` for authorized changes, including starting and cancelling jobs. When a tool requests confirmation, show the user the action and cost. Retry with the confirmation token only after approval.

Lengths, areas and distances are metric, in both requests and answers. Pass `units=imperial` to send and receive acres, square feet, feet and miles. Read the unit from `meta.units`, or from `unit` beside a value, and state it in the answer.

Check `get_usage` (`GET /v1/me`) before paid work. Obtain permission before spending credits or starting a job. Preserve source attribution, observation dates and coverage limits in the answer.

## Identify a parcel

1. Check `get_parcel_coverage` (`GET /v1/coverage/parcels`) for local availability. For county exports, pass state and county to the same tool (`GET /v1/parcels/exportability`).
2. Call `lookup_parcels` (`GET /v1/parcels/lookup`) with `q` for a street address or parcel number (include `APN`, county, and state such as `APN 0787001, San Francisco County, CA` for fast exact matches), or with `lat` and `lon`. Check `meta.outcome`, `meta.selection_required` and each parcel’s match method. Ask the user to confirm approximate or ambiguous results. Never silently substitute a nearby property.
3. `lookup_parcels` already returns the address, parcel geometry, area and an interior analysis point without an account; fields listed in `meta.withheld` need one, so never report their nulls as missing data. With a claimed account, use `get_parcel` with the confirmed ID (`GET /v1/parcels/{id}`) or a list of IDs (`POST /v1/parcels/batch`) for additional parts (`zoning`, `tenancy`, `affordable`, etc.). Use the returned interior analysis point for point queries. Personal owner names are in-app only. Parcel exports omit personal names and mailing addresses. Corporate or public-entity ownership requires a paid plan and excludes statutorily blocked states (`MT`, `FL`, `VT`).

## Evaluate sites

- Check `get_coverage` (`GET /v1/coverage`), `get_analysis_coverage` (`GET /v1/coverage/analysis`), `list_location_attributes` (`GET /v1/locations/attributes`), and `list_location_bundles` (`GET /v1/locations/bundles`) before choosing fields. Missing coverage leaves a question unanswered.
- Use `profile_location` (`POST /v1/locations/profile`) for a point or a batch of locations. Supply parcel geometry for supported boundary measurements. Label point samples separately from parcel-wide results.
- Use `get_grid_flows` (`GET /v1/grid/flows`) with a single operator code for its exchange partners. For estimated balances, set geography to states and supply the two-letter state code. Check the UTC hour and coverage. A path cannot tell you which circuit carried power or how much capacity is available.
- Use `estimate_site_energy` (`GET /v1/locations/energy-estimates`) for a comparable survey group given location, use and floor area. State the survey year, units and uncertainty. Confirm actual bills and current tariffs independently.
- Use `analyze_reachability` (`POST /v1/locations/reachability`) for distances and nearby destinations, or `compute_isochrones` (`POST /v1/locations/isochrones`) for travel-time contours. Report the travel mode and time budget.
- Use `lookup_opportunity_zone` (`POST /v1/incentives/opportunity-zones/lookup`) for a point, address, or polygon.

## Read property records

These records cover few places. Read `meta.source_coverage` before reporting an empty result, and say which places and dates it covers. Records listed in `meta.withheld` exist but are not served here, so never report them as absent. Show any `notice` in `meta.sources` with the data.

- Use `get_parcel_permits` (`POST /v1/parcels/permits`) with the confirmed parcel ID. Permits from the last 12 months are free. Older ones need a paid plan and cost 1 credit each with `enrich=true`; use `count_only=true` first. An empty `meta.source_coverage` means no permit office covers the parcel. Report when each source was last fetched.
- With Pro, use `find_sales` (`POST /v1/sales/search`), `find_tax_notices` (`POST /v1/tax-notices/search`), `find_distress_filings` (`POST /v1/distress-filings/search`) or `find_multifamily_loans` (`POST /v1/multifamily-loans/search`). Sales cover New York City, Cook County IL and Connecticut. Tax notices cover New York City tax lien sale lists and Cook County IL tax sales, last updated in December 2016. Distress filings add New York City commercial evictions; residential ones are withheld and named in `meta.withheld`, so never report them as none.
- On any plan, use `find_lenders` (`POST /v1/lenders/search`), `find_affordable_housing` (`POST /v1/affordable-housing/search`) or `find_establishments` (`POST /v1/establishments/search`).
- Use `get_site_report` (`POST /v1/reports/site`) or `get_demographics_report` (`POST /v1/reports/demographics`) at 20 credits each. A demographics answer states the tract or county it measured, never the requested radius.
- Use `get_parcel_aerial_image` (`GET /v1/parcels/media/aerial`) for an overhead photo in the contiguous United States. Show the publisher's credit.
- Use `get_street_imagery` (`POST /v1/street-imagery`) for a verified exterior photo of one building. An original costs 10 credits and a reconstruction 100; repeats cost a tenth and misses are free. Send `mode=real` when the user needs evidence of what was there. Show the returned credit linked to the original photo, and label reconstructed views.

## Search and export

Check `list_parcel_fields` (`GET /v1/parcels/schema`) before choosing filters. Use `search_parcels` (`POST /v1/parcels/search`) for matching parcels or `screen_sites` (`POST /v1/sites/screen`) to rank sites. Preview the size with `count_only=true`. Follow returned pagination links and preserve the original filters.

Jobs require an organization. Starting or cancelling a job requires organization write permission.

1. Call `start_job` (`POST /v1/jobs`) with `kind=parcel_search`, `kind=site_screen`, or `kind=county_export` and the corresponding request in `params`. Supply a unique idempotency key and reuse it only for retries of the same request.
2. Poll `get_job` (`GET /v1/jobs/{id}`) and set its wait to at most 60 seconds. Use `cancel_job` (`POST /v1/jobs/{id}/cancel`) only when asked.
3. Fetch completed results with `download_job_export` (`GET /v1/jobs/{id}/exports/{format}`). Follow the next link until all pages are accounted for.
