# Example: a two-parcel shortlist

Synthetic data. The IDs, dates and values are invented.

**Request.** 60 MW, first power in 2029, at least 40 contiguous acres, inside a drawn 20 km² boundary.

No parcel has confirmed power. Two pass the land and policy gates, and the utility's answer decides between them.

Funnel: 1,240 examined, 9 passed the screen, 2 shortlisted. Parcels smaller than the upland minimum were the largest group removed (1,102).

| | `example-parcel-c` | `example-parcel-d` |
| --- | --- | --- |
| Upland acres (largest piece) | 71 (68) | 88 (44) |
| Nearest substation | 230 kV, 1.9 miles | 115 kV, 0.6 miles |
| Policy | None found within 50 km | Zoning restriction proposed, 2025-11-04 |
| Large-load queue | `not_published` | `not_published` |
| Hosting capacity | `not_covered` | `not_covered` |
| Flood share | 0% | 3.1% |
| Fiber | Not checked | Not checked |

Parcel D is closer to a substation, but its buildable land is split and the county is considering a restriction. Parcel C has more contiguous land and a higher-voltage substation. Neither distance shows that 60 MW is available.

```text
Subject:      example-parcel-c, example-parcel-d, from the user's boundary
Coverage:     1,240 of 1,240 parcels screened; fiber and load capacity not covered
Sources:      FEMA NFHL, published 2025-06-02, retrieved 2026-01-10
              Substations, version unspecified, retrieved 2026-01-10
Assumptions:  user: 60 MW, 2029, 40 contiguous acres
              ours: screen defaults for slope, wetland and 115 kV within 8 km
Checks:       passed: land, flood; failed: none
              not checked: capacity, fiber, legal access
Request IDs:  req_example_3, req_example_4, req_example_5
```
