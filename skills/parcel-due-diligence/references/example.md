# Example: sources that disagree

Synthetic data. The IDs, dates and values are invented.

**Request.** Review `example-parcel-e` for a small warehouse before an offer.

Two findings need answers before an offer: the stated area does not match the drawn boundary, and one building permit has no final inspection.

| Topic | Evidence | Status | Next step |
| --- | --- | --- | --- |
| Area | Assessor 6.10 acres (2025); drawn outline 5.42 acres | Conflict, 11% | ALTA/NSPS survey |
| Zoning | M-1 on 100% of the parcel, city map 2025-08-19 | Passed for district only | Confirm warehouse use and outdoor storage |
| Permits | One issued 2023-05-02, no final date; office covered, matching complete | Open question | Ask the building department |
| Flood | 0% in the SFHA, map dated 2024-10-03 | Passed | None |
| Liens and easements | Not available here | Not checked | Title commitment |

Both area figures stay in the report. The survey decides which one is right, and price per acre should wait for it.

```text
Subject:      example-parcel-e; parcel number confirmed by the user
Coverage:     area, zoning, permits and flood checked; the rest not checked
Sources:      county assessor, 2025 roll, retrieved 2026-01-10
              city zoning, 2025-08-19, retrieved 2026-01-10
              city permits, version unspecified, retrieved 2026-01-10
              FEMA NFHL, published 2024-10-03, retrieved 2026-01-10
Assumptions:  ours: flag area differences above 5%
Checks:       passed: match, zoning district, flood; failed: area agreement
              not checked: title, access, utilities, contamination, soils
Request IDs:  req_example_6, req_example_7, req_example_8
```
