# Example: comparing two parcels

Synthetic data. The IDs, dates and values are invented.

**Question.** Which of these two parcels can you confirm lies outside the mapped floodplain?

| Parcel | Tested | Status | Zone | Wetland share | Map date |
| --- | --- | --- | --- | --- | --- |
| `example-parcel-a` | Whole parcel, 12.4 acres | Partly inside, 6.0% (0.74 acres) | AE and X | 1.2% | 2025-03-14 |
| `example-parcel-b` | Whole parcel, 9.8 acres | **Unknown** | None returned | 0% | Flood not covered |

Neither parcel can be confirmed outside. Parcel A has a mapped floodplain on 6% of its area. Parcel B has no usable FEMA map here, so its flood status is unknown and it cannot be ranked against A. Its 0% wetland result is a separate inventory and does not answer the flood question.

Next: ask the county floodplain administrator for the effective map or any local study covering Parcel B.

```text
Subject:      example-parcel-a, example-parcel-b; exact parcel-number matches
Coverage:     flood 1 of 2 parcels; wetlands 2 of 2
Sources:      FEMA NFHL, published 2025-03-14, retrieved 2026-01-10
              USFWS NWI, version unspecified, retrieved 2026-01-10
Assumptions:  none
Checks:       passed: parcel match, wetlands, flood (A)
              not checked: flood (B), base flood elevation, local drainage
Request IDs:  req_example_1, req_example_2
```
