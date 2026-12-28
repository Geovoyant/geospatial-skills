---
name: use-geovoyant
description: Look up US parcels, check coverage, profile sites, compare travel times, read permits, sales and other property records, and run parcel searches or site screening with Geovoyant's public REST API and hosted MCP server.
---

# Use Geovoyant

Connect to `https://mcp.geovoyant.com/mcp` with OAuth 2.1 (or self-register anonymously via `https://mcp.geovoyant.com/auth.md` for immediate free lookups and metadata) and call `tools/list` to see what the current account can use. For REST, use `https://api.geovoyant.com` and read [the public OpenAPI contract](https://api.geovoyant.com/v1/openapi.json) for inputs, response fields and authentication.

Call listed tools directly. If a read below is missing and `search_tools` is listed, pass its exact name as `query` to see the input schema and billing. Then call `read_tool` with `tool` set to that name and `arguments` set to the input object. Omit the search query to browse available reads. Start and cancel jobs only through their listed tools.

Use `geo:read` for queries. Check `get_usage` (`GET /v1/me`) before paid work. Obtain permission before spending credits or starting a job. Preserve source attribution, observation dates and coverage limits in the answer.

## Identify a parcel

1. Check `get_parcel_coverage` (`GET /v1/coverage/parcels`) for local availability. For county exports, pass state and county to the same tool (`GET /v1/parcels/exportability`).
2. Call `lookup_parcels` (`GET /v1/parcels/lookup`) with `q` for a street address or parcel number (include `APN`, county, and state such as `APN 0787001, San Francisco County, CA` for fast exact matches), or with `lat` and `lon`. Check the outcome, match method and whether selection is required. Ask the user to confirm approximate or ambiguous results. Never silently substitute a nearby property.
3. `lookup_parcels` already returns the address, parcel geometry, area and an interior analysis point without an account; fields listed in `meta.withheld` need one, so never report their nulls as missing data. With a claimed account, use `get_parcel` with the confirmed ID (`GET /v1/parcels/{id}`) or a list of IDs (`POST /v1/parcels/batch`) for additional parts (`zoning`, `tenancy`, `affordable`, etc.). Use the returned interior analysis point for point queries. Personal/individual owner names and mailing addresses are always omitted on parcel records and exports; corporate or public-entity ownership requires a paid plan and excludes statutorily blocked states (`MT`, `FL`, `VT`).

## Evaluate sites

- Check `get_coverage` (`GET /v1/coverage`) and `list_location_attributes` (`GET /v1/locations/attributes`, or `view=bundles`) before choosing fields. Missing coverage leaves a question unanswered.
- Use `profile_location` (`POST /v1/locations/profile`) for a point or a batch of locations. Supply parcel geometry for supported boundary measurements. Label point samples separately from parcel-wide results.
- Use `get_grid_flows` (`GET /v1/grid/flows`) with a single operator code for its exchange partners. For estimated balances, set geography to states and supply the two-letter state code. Check the UTC hour and coverage. A path cannot tell you which circuit carried power or how much capacity is available.
- Use `estimate_site_energy` (`GET /v1/locations/energy-estimates`) for a comparable survey group given location, use and floor area. State the survey year, units and uncertainty. Confirm actual bills and current tariffs independently.
- Use `analyze_reachability` (`POST /v1/locations/reachability`) for distances and nearby destinations, or `compute_isochrones` (`POST /v1/locations/isochrones`) for travel-time contours. Report the travel mode and time budget.
- Use `lookup_opportunity_zone` for a point or address (`GET /v1/incentives/opportunity-zones/lookup`) or a polygon (`POST /v1/incentives/opportunity-zones/lookup`).

## Read property records

These records cover few places. Read `meta.source_coverage` (or `data.sources` for permits) before reporting an empty result, and say which places and dates it covers. Records listed in `meta.withheld` exist but are not served here, so never report them as absent. Show any `notice` in `meta.sources` with the data.

- Use `query_parcel_permits` (`POST /v1/dataset-layers/parcel/history`) with the confirmed parcel ID and `layer_id=building-permits`. Permits from the last 12 months are free. Older ones need a paid plan and cost 1 credit each with `enrich=true`; use `count_only=true` first. An empty `data.sources` means no permit office covers the parcel. Report when each source was last fetched.
- With Pro, use `find_sales` (`POST /v1/find/sales`), `find_tax_notices` (`POST /v1/find/tax-notices`), `find_distress_filings` (`POST /v1/find/distress-filings`) or `find_multifamily_loans` (`POST /v1/find/multifamily-loans`). Sales cover New York City, Cook County IL and Connecticut. Tax notices cover New York City tax lien sale lists and Cook County IL tax sales, last updated in December 2016. Distress filings add New York City commercial evictions; residential ones are withheld and named in `meta.withheld`, so never report them as none.
- On any plan, use `find_cre_lenders` (`POST /v1/find/lenders`), `find_affordable_housing` (`POST /v1/find/affordable-housing`) or `find_establishments` (`POST /v1/find/establishments`).
- Use `get_site_report` (`POST /v1/reports/site`) or `get_demographics_report` (`POST /v1/reports/demographics`) at 20 credits each. A demographics answer states the tract or county it measured, never the requested radius.
- Use `get_parcel_aerial_image` (`GET /v1/parcels/media/aerial`) for an overhead photo in the contiguous United States. Show the publisher's credit.

## Search and export

Check `list_parcel_fields` (`GET /v1/parcels/schema`) before choosing filters. Use `search_parcels` (`POST /v1/parcels/search`) for matching parcels or `screen_sites` (`POST /v1/sites/screen`) to rank sites. Preview the size with `count=true`. Follow returned pagination links and preserve the original filters.

Jobs require an organization. Starting or cancelling a job requires organization write access and `geo:write`.

1. Call `start_screening_job` (`POST /v1/jobs`) with `kind=parcel_search` or `kind=site_screen` and the corresponding request in `params`. Supply a unique idempotency key and reuse it only for retries of the same request.
2. Poll `get_screening_job` (`GET /v1/jobs/{id}`) with up to 60 seconds of wait time. Use `cancel_screening_job` (`POST /v1/jobs/{id}/cancel`) only when asked.
3. Fetch completed results with `download_screening_job_export` (`GET /v1/jobs/{id}/exports/{format}`). Follow the next link until all pages are accounted for.
