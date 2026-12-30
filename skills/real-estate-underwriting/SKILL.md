---
name: real-estate-underwriting
description: Compare recorded property sales, parcel characteristics and lender evidence for an underwriting review.
---

# Real estate underwriting

Match use, size, date and geography before comparing transactions. Separate assessed values from sale prices. Compare prices numerically in common units and identify the lower price for affordability. Give the sample size and disclose missing transactions.

Connect to [Geovoyant MCP](https://mcp.geovoyant.com/mcp) with OAuth. Use `tools/list` for available operations. For an unlisted read, pass its exact name as `q` to `search_tools`, check the schema and cost, then use `read_tool` with `tool` and `arguments`. For REST, follow the [OpenAPI contract](https://api.geovoyant.com/v1/openapi.json). Obtain approval before spending credits. Report unavailable operations and missing data explicitly.

## Workflow

1. `get_parcel` — Verify the subject parcel, use, building size and date. Record missing characteristics before choosing comparable transactions.
2. `find_sales` — Filter recorded sales by geography, use and period. Normalize currency and area units, flag atypical transactions and retain the sale dates.
3. `find_lenders` — When financing matters, check lenders in the same market and period. Do not infer loan terms from lender presence.

## Result

Report the sample size, price range, normalized values and exclusions. Explain which transaction is cheaper on the requested basis. Distinguish a sale from an assessment. Cite sources, observation dates, units and coverage limits.
