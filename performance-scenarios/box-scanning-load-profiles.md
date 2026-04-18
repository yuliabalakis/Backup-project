# Box Scanning — Load Profiles Summary

## Endpoints

| ID | Method | Endpoint | Type |
|---|---|---|---|
| S1 | POST | `/scan-session` | Session create |
| S2 | GET | `/scan/session-info` | Session verify |
| S3 | POST | `/scan/rack-position` | Rack scan |
| S4 | POST | `/scan/box` | Box scan |
| S5 | PATCH | `/scan-session` | Session update |
| S6 | DELETE | `/scan-session` | Session close |
| I1 | POST | `/scan/inventory-shoot/rack-position` | Inventory rack scan |
| I2 | POST | `/scan/inventory-shoot/boxes` | Inventory box batch |

---

## Think Time

| Action | Time | Distribution |
|---|---|---|
| Pick up box | 2–4s | Uniform |
| Position for scanner | 1–2s | Uniform |
| Scan barcode | 0.5 | Uniform |
| Confirm / put down | 1–3s | Uniform |
| **Total cycle (excl. API)** | **4.5–10s** | Uniform |
| Inventory: per rack cycle | 10–20s | Uniform |

---

## Request Distribution

### Scanning (per session)

| Endpoint | Frequency | % of total requests |
|---|---|---|
| POST `/scan/box` | 1x per box | ~97% |
| POST `/scan/rack-position` | 1x per ~25 boxes | ~3% |
| POST/GET/PATCH/DELETE `/scan-session` | 1x each per session | <0.1% |

### Inventory Shoot (per session)

| Endpoint | Frequency | % of total requests |
|---|---|---|
| POST `/scan/inventory-shoot/rack-position` | 1x per rack | ~50% |
| POST `/scan/inventory-shoot/boxes` | 1x per rack | ~50% |
| POST/GET/PATCH/DELETE `/scan-session` | 1x each per session | <0.1% |

---

## Load Profiles

### Scenario 1: Inbound Scanning — Sustained Load

| Profile | VUs | Duration | Total Boxes | TPS (box scan) | TPS (rack scan) |
|---|---|---|---|---|---|
| NORMAL_MID | 5 | 6h | 5,300 | 0.24 | 0.01 |
| NORMAL_HIGH | 7 | 6h | 5,300 | 0.24 | 0.01 |
| PEAK_3X | 7 | 6h | 15,900 | 0.74 | 0.03 |
| STRESS_5X | 7 | 6h | 26,500 | 1.23 | 0.05 |

### Scenario 2: Inventory Shoot — Sustained Load

| Profile | VUs | Duration | Racks/User/Hour | TPS (rack scan) | TPS (box batch) |
|---|---|---|---|---|---|
| INV_NORMAL | 3 | 4h | 50 | 0.04 | 0.04 |
| INV_HIGH | 5 | 4h | 50 | 0.07 | 0.07 |

### Scenario 3: Spike — Morning Shift Start

| Phase | Time | VUs | Description |
|---|---|---|---|
| Spike | 0:00–0:02 | 7 | All VUs create sessions + first scans simultaneously |
| Sustained | 0:02–2:00 | 7 | Full rate scanning (NORMAL_HIGH TPS) |
| Break | 2:00–2:05 | 0 | No requests |
| Resume spike | 2:05–2:07 | 7 | All VUs GET session-info + resume scanning |
| Sustained | 2:07–6:00 | 7 | Full rate scanning to end of shift |

### Scenario 4: Endurance / Soak Test

| Parameter | Value |
|---|---|
| Profile | NORMAL_HIGH |
| VUs | 7 |
| Duration | 12h (2x normal window) |
| TPS (box scan) | 0.24 |
| Total box scans | ~18,500 |
| Measurement windows | Hour 1, Hour 6, Hour 12 |

