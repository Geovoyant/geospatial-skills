---
name: real-estate-underwriting
description: Builds a comparable-sales and lender evidence file for a US property from recorded sales, parcel records and bank filings. Use when checking a price, choosing comps, normalizing price per square foot or acre, or finding active commercial real estate lenders.
---

# Real estate underwriting

Choose comparables by rule before looking at their prices, then show every sale you dropped. The result is evidence for an underwriter. It is not an appraisal.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth and call `tools/list`. For a tool that is not listed, pass its exact name as `q` to `search_tools`, read its inputs, plan and cost, then run it through `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json), where `x-tool` gives the tool name for most operations. Pass `units=imperial` for acres, feet and miles; the default is metric. Get approval before any call that spends credits or starts a job. Send requests one at a time. On `429` or `503`, wait for `Retry-After`, or 5 seconds without one, and stop after three tries.

## Confirm first

- Subject parcel, property type, and the date the value should apply to.
- The basis for comparison: price per building square foot, per unit or per land acre.
- Location. Recorded sales cover New York City, Cook County, Illinois, and Connecticut, on Pro. Elsewhere, say so now and offer steps 1 and 3 only.

## Workflow

1. `get_parcel` — Verify the subject's use, land area, `building_area`, `unit_count` and `year_built`. Record what is missing; a missing building area rules out price per square foot.
2. `find_sales` — Search a `bbox` around the subject with `from`, `to` and `arms_length_only=true`. Follow every page. Read `meta.source_coverage` for the dates held and `meta.without_coordinates` for sales the box could not place, and report both. There is no filter for use or size, so narrow by `property_class` first, then fetch the rest with `get_parcel`. List a sale without a `parcel_id` as unverified.
3. `find_lenders` — When debt matters, search by bank home `state`. Read `cre_to_capital_pct`, `construction_to_capital_pct` and `report_date`.

`find_multifamily_loans` on Pro lists HUD-insured loans. `find_affordable_housing` shows subsidized properties whose rents are restricted.

## Choose comparables

1. Start with sales closed in the 12 months before the valuation date, the same use, and a similar size. Label the size range you chose; half to double the subject's area is a reasonable start.
2. If fewer than three remain, widen one rule at a time: time, then distance, then size. Record each change. Cook County sales go back 24 months from the newest record and Connecticut 36, so time cannot widen past that. An older sale of a truly similar property can beat a recent poor match.
3. Remove, and list, sales with:
   - `price_status` other than `disclosed`
   - `partial_interest` or `portfolio_sale` true
   - `parcel_count` above 1, unless you total the land and buildings for all of them
   - `arms_length` false or unknown
4. Compute the chosen basis for each sale. Report the count, median and range. With fewer than five sales, list them and skip the statistics.

- Use `sale_date` for market timing. `recorded_date` can be months later.
- Assessed value, asking price and sale price stay in separate columns.
- State adjustments for time, condition or size as judgments, with the reason. This data does not supply rates.
- A bank's concentration ratio describes its balance sheet. It does not show appetite, terms or that it lends in this market. Lender searches cover FDIC-insured banks only, so debt funds, insurers and agencies are absent.

## Stop and say so

- Fewer than three usable sales: report them as individual data points and give no value range.
- The search was truncated: label the median partial, or finish the pages.
- Asked for a value: give the evidence range and refer the opinion of value to a licensed appraiser.

## Result

The subject, the selection rules, a table of comparables (parcel, date, price, area, price per unit of area, source), a table of excluded sales with reasons, then the count, median and range. Add lenders with their reporting quarter if asked.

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
