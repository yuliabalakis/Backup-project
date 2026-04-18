# Performance Test Scenarios — Box Scanning & Processing (WMS)

## 1. Client Baseline Data

| Metric | Value |
|---|---|
| Daily inbound (receive) | ~3,000 boxes |
| Total daily volume | ~5,300 boxes |
| Processing window | 6 hours (06:00–12:00) |
| Concurrent scanners (max) | 7 people |
| Concurrent inventory shooters (max) | 5 people |
| Required throughput | ~880 boxes/hour total |
| Per-user throughput | ~7–8 scans/min |
| High season multiplier | 2x–3x of normal volume |

---

## 2. API Endpoints Under Test

### Scan Session Management

| # | Method | Endpoint | Purpose |
|---|---|---|---|
| S1 | GET | `/scan-session` | Get current/active scan sessions |
| S2 | POST | `/scan-session` | Create a new scan session |
| S3 | PATCH | `/scan-session` | Update scan session |
| S4 | DELETE | `/scan-session` | Close/delete a scan session |

### Scanning Operations

| # | Method | Endpoint | Purpose |
|---|---|---|---|
| S5 | GET | `/scan/session-info` | Get detailed info for active session |
| S6 | POST | `/scan/rack-position` | Scan rack position barcode |
| S7 | POST | `/scan/box` | Scan individual box barcode |

### Inventory Shoot

| # | Method | Endpoint | Purpose |
|---|---|---|---|
| I1 | POST | `/scan/inventory-shoot/rack-position` | Scan rack position during inventory |
| I2 | POST | `/scan/inventory-shoot/boxes` | Scan boxes during inventory shoot |

---

## 3. Load Profiles

### Scanning Profiles (max 7 concurrent users)

| Profile | Label | Total Boxes | Concurrent Users | Total Boxes/Hour | Per-User Boxes/Hour | Duration |
|---|---|---|---|---|---|---|
| Normal Low | `NORMAL_LOW` | 5,300 | 3 | 880 | 295 | 6h |
| Normal Mid | `NORMAL_MID` | 5,300 | 5 | 880 | 176 | 6h |
| Normal High | `NORMAL_HIGH` | 5,300 | 7 | 880 | 126 | 6h |
| Peak 2x | `PEAK_2X` | 10,600 | 7 | 1,770 | 253 | 6h |
| Peak 3x | `PEAK_3X` | 15,900 | 7 | 2,650 | 379 | 6h |
| Stress 5x | `STRESS_5X` | 26,500 | 7 | 4,420 | 631 | 6h |

### Inventory Shoot Profiles (max 5 concurrent users)

| Profile | Label | Concurrent Users | Racks/User/Hour | Duration |
|---|---|---|---|---|
| Normal | `INV_NORMAL` | 3 | 50 | 4h |
| High | `INV_HIGH` | 5 | 50 | 4h |

---

## 4. Think Time Model

Each scan cycle represents the physical actions of a warehouse worker:

| Action | Think Time | Distribution |
|---|---|---|
| Pick up box from pallet | 2–4s | Uniform |
| Position box for scanner | 1–2s | Uniform |
| Scan barcode (device response) | 0.5–1s | Uniform |
| Wait for API response | measured (SLA) | — |
| Confirm on screen / put box down | 1–3s | Uniform |
| **Total cycle (excl. API wait)** | **4.5–10s** | — |

Effective rate: **~7–8 scans/min per user** (matches client observation).

> **Implementation note:** Use randomized think times within stated ranges (uniform distribution). Never use fixed delays.

---

## 5. Scenarios

---

### Scenario 1: Inbound Scanning — Sustained Load

**Goal:** Validate system handles continuous box receiving at expected throughput without degradation.

**Load profiles to run:** `NORMAL_MID` (5 VUs), `NORMAL_HIGH` (7 VUs), `PEAK_2X` (7 VUs), `PEAK_3X` (7 VUs)

#### API Call Sequence (per virtual user, per box)

| Step | Endpoint | Method | Frequency | Notes |
|---|---|---|---|---|
| 1 | `/scan-session` | POST | 1x per session | Create session at start of shift. 1 call per VU total. |
| 2 | `/scan/session-info` | GET | 1x per session | Verify session is active. 1 call per VU total. |
| 3 | `/scan/rack-position` | POST | 1x per rack change | Scan rack position. ~1 per 20–30 boxes (new rack). |
| 4 | `/scan/box` | POST | 1x per box | **Primary load driver.** ~7–8 calls/min per VU. |
| 5 | `/scan-session` | PATCH | 1x per session | Update session on completion. 1 call per VU total. |
| 6 | `/scan-session` | DELETE | 1x per session | Close session at end of shift. 1 call per VU total. |

#### Request Volume Calculation (Normal Mid — 5 VUs, 6h)

| Endpoint | Calls per VU | Total Calls | Calls/Min |
|---|---|---|---|
| POST `/scan-session` | 1 | 5 | negligible |
| GET `/scan/session-info` | 1 | 5 | negligible |
| POST `/scan/rack-position` | ~35 | ~175 | ~0.5 |
| **POST `/scan/box`** | **~1,060** | **~5,300** | **~14.7** |
| PATCH `/scan-session` | 1 | 5 | negligible |
| DELETE `/scan-session` | 1 | 5 | negligible |

#### Request Volume Calculation (Normal High — 7 VUs, 6h)

| Endpoint | Calls per VU | Total Calls | Calls/Min |
|---|---|---|---|
| POST `/scan-session` | 1 | 7 | negligible |
| GET `/scan/session-info` | 1 | 7 | negligible |
| POST `/scan/rack-position` | ~25 | ~175 | ~0.5 |
| **POST `/scan/box`** | **~757** | **~5,300** | **~14.7** |
| PATCH `/scan-session` | 1 | 7 | negligible |
| DELETE `/scan-session` | 1 | 7 | negligible |

#### Request Volume Calculation (Peak 3x — 7 VUs, 6h)

| Endpoint | Calls per VU | Total Calls | Calls/Min |
|---|---|---|---|
| POST `/scan-session` | 1 | 7 | negligible |
| GET `/scan/session-info` | 1 | 7 | negligible |
| POST `/scan/rack-position` | ~75 | ~525 | ~1.5 |
| **POST `/scan/box`** | **~2,271** | **~15,900** | **~44.2** |
| PATCH `/scan-session` | 1 | 7 | negligible |
| DELETE `/scan-session` | 1 | 7 | negligible |

#### Pass Criteria

| Metric | Threshold |
|---|---|
| POST `/scan/box` — p50 response time | < 200ms |
| POST `/scan/box` — p95 response time | < 500ms |
| POST `/scan/box` — p99 response time | < 1,000ms |
| POST `/scan/rack-position` — p95 response time | < 500ms |
| Error rate (all endpoints) | < 0.1% |
| Timeout errors (> 5s) | 0 |
| Throughput degradation over 6h | < 5% |

---

### Scenario 2: Inventory Shoot — Sustained Load

**Goal:** Validate inventory shoot endpoints under realistic stock-counting load.

**Context:** Inventory shoot is a periodic operation (not daily) where workers scan every rack position and its boxes for stock verification. Max 5 people participate simultaneously.

#### API Call Sequence (per virtual user)

| Step | Endpoint | Method | Frequency | Notes |
|---|---|---|---|---|
| 1 | `/scan-session` | POST | 1x | Create inventory session |
| 2 | `/scan/session-info` | GET | 1x | Verify session |
| 3 | `/scan/inventory-shoot/rack-position` | POST | 1x per rack | Scan rack position barcode |
| 4 | `/scan/inventory-shoot/boxes` | POST | 1x per rack | Scan all boxes at that rack (batch) |
| 5 | Repeat steps 3–4 | — | per rack | ~50–100 racks per user per hour |
| 6 | `/scan-session` | PATCH | 1x | Complete session |
| 7 | `/scan-session` | DELETE | 1x | Close session |

#### Load Parameters

| Parameter | Normal | High |
|---|---|---|
| Virtual users | 3 | 5 |
| Racks per user per hour | 50 | 50 |
| Boxes per rack (avg) | 5–15 | 5–15 |
| Duration | 4h | 4h |
| Total rack scans | 600 | 1,000 |
| Total box batch requests | 600 | 1,000 |

#### Request Volume (Normal — 3 VUs, 4h)

| Endpoint | Calls per VU | Total Calls | Calls/Min |
|---|---|---|---|
| POST `/scan/inventory-shoot/rack-position` | ~200 | ~600 | ~2.5 |
| POST `/scan/inventory-shoot/boxes` | ~200 | ~600 | ~2.5 |

#### Request Volume (High — 5 VUs, 4h)

| Endpoint | Calls per VU | Total Calls | Calls/Min |
|---|---|---|---|
| POST `/scan/inventory-shoot/rack-position` | ~200 | ~1,000 | ~4.2 |
| POST `/scan/inventory-shoot/boxes` | ~200 | ~1,000 | ~4.2 |

#### Pass Criteria

| Metric | Threshold |
|---|---|
| POST `/scan/inventory-shoot/rack-position` — p95 | < 500ms |
| POST `/scan/inventory-shoot/boxes` — p95 | < 1,000ms (batch operation) |
| POST `/scan/inventory-shoot/boxes` — p99 | < 2,000ms |
| Error rate | < 0.1% |

---

### Scenario 4: Spike Test — Morning Shift Start

**Goal:** Validate system handles simultaneous session creation and first scans when all 7 scanning workers start at once.

#### Phases

| Phase | Time | Description | VUs Active |
|---|---|---|---|
| 1 — Spike | 0:00–0:02 | All users create sessions + first scans | 7 (instant) |
| 2 — Sustained | 0:02–2:00 | Full rate scanning | 7 |
| 3 — Break | 2:00–2:05 | All users pause (no requests) | 0 |
| 4 — Resume spike | 2:05–2:07 | All users GET session-info + resume scanning | 7 |
| 5 — Sustained | 2:07–6:00 | Full rate scanning to end of shift | 7 |

#### Spike-Specific API Sequence (Phase 1, first 2 min)

| Second | User 1 | User 2 | User 3 | User 4 | User 5 | User 6 | User 7 |
|---|---|---|---|---|---|---|---|
| 0s | POST `/scan-session` | POST `/scan-session` | POST `/scan-session` | POST `/scan-session` | POST `/scan-session` | POST `/scan-session` | POST `/scan-session` |
| 1s | GET `/scan/session-info` | GET `/scan/session-info` | GET `/scan/session-info` | GET `/scan/session-info` | GET `/scan/session-info` | GET `/scan/session-info` | GET `/scan/session-info` |
| 2s | POST `/scan/rack-position` | POST `/scan/rack-position` | POST `/scan/rack-position` | POST `/scan/rack-position` | POST `/scan/rack-position` | POST `/scan/rack-position` | POST `/scan/rack-position` |
| 3–7s | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` |
| 8–12s | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` | POST `/scan/box` |
| ... | continues at 7–8/min | continues at 7–8/min | continues at 7–8/min | continues at 7–8/min | continues at 7–8/min | continues at 7–8/min | continues at 7–8/min |

#### Pass Criteria

| Metric | Threshold |
|---|---|
| POST `/scan-session` at spike — p99 | < 2,000ms |
| POST `/scan/box` during first 2 min — p95 | < 1,000ms (2x steady-state SLA) |
| Errors during spike | 0 |
| Time to reach steady-state latency after spike | < 60s |

---

### Scenario 5: Endurance / Soak Test

**Goal:** Detect memory leaks, connection pool exhaustion, or gradual performance degradation.

#### Parameters

| Parameter | Value |
|---|---|
| Profile | `NORMAL_HIGH` |
| Scanning VUs | 7 |
| Duration | **12 hours** (2x normal processing window) |
| Total POST `/scan/box` calls | ~18,500 |
| Total POST `/scan/rack-position` calls | ~630 |
| Session lifecycle | Create at start, keep alive for 12h, close at end |

#### Measurement Windows

Compare metrics between these windows:

| Window | Time Range |
|---|---|
| Baseline | Hour 1 |
| Mid | Hour 6 |
| End | Hour 12 |

#### Pass Criteria

| Metric | Threshold |
|---|---|
| POST `/scan/box` p95 drift (Hour 12 vs Hour 1) | < 10% |
| Memory growth (app server) | Non-linear (no leak) |
| DB connection pool utilization (end vs start) | < 5% increase |
| Error rate over 12h | < 0.1% |
| Session kept alive for 12h | No timeout / forced close |
| GC pauses | < 500ms |

---

### Scenario 6: Stress / Breaking Point

**Goal:** Find the system's maximum throughput capacity and failure threshold.

#### Step-Up Profile

| Step | Duration | Scanning VUs | Inventory VUs | Total VUs | POST `/scan/box` Calls/Min | Load Level |
|---|---|---|---|---|---|---|
| 1 | 15 min | 3 | 0 | 3 | ~22 | Baseline |
| 2 | 15 min | 5 | 3 | 8 | ~37 | Normal |
| 3 | 15 min | 7 | 5 | 12 | ~52 | Max real users |
| 4 | 15 min | 10 | 5 | 15 | ~74 | 1.5x max |
| 5 | 15 min | 14 | 7 | 21 | ~103 | 2x max |
| 6 | 15 min | 21 | 10 | 31 | ~155 | 3x max |
| 7 (cooldown) | 15 min | 3 | 0 | 3 | ~22 | Recovery |

Each VU follows the full session lifecycle: POST session -> scan rack -> scan boxes -> close session.

#### Record at Each Step

| Metric | How |
|---|---|
| POST `/scan/box` — p50, p95, p99 | Per-step aggregation |
| POST `/scan/rack-position` — p50, p95, p99 | Per-step aggregation |
| POST `/scan/inventory-shoot/boxes` — p50, p95, p99 | Per-step aggregation |
| GET `/scan/session-info` — p50, p95 | Per-step aggregation |
| Error count and types | Per-step count |
| Throughput (successful requests/sec) | Per-step average |
| Server CPU % | Per-step average |
| Server memory MB | Per-step snapshot |

---

## Session Lifecycle Model

All scenarios share this session model. Each virtual user follows this lifecycle:

```
+---------------------------------------------------------+
|  SHIFT START                                            |
|  POST /scan-session          -> create session          |
|  GET  /scan/session-info     -> verify session active   |
|                                                         |
|  +---- SCAN LOOP (repeat for each box) ---------------+ |
|  |  POST /scan/rack-position   (every ~25 boxes)      | |
|  |  POST /scan/box             (every ~8s)            | |
|  |  [think time: 4.5-10s]                             | |
|  +----------------------------------------------------+ |
|                                                         |
|  SHIFT END                                              |
|  PATCH  /scan-session        -> finalize session        |
|  DELETE /scan-session        -> close session           |
+---------------------------------------------------------+
```

For inventory shoot scenarios, replace the scan loop with:

```
+---- INVENTORY LOOP (repeat for each rack) -------------+
|  POST /scan/inventory-shoot/rack-position              |
|  POST /scan/inventory-shoot/boxes                      |
|  [think time: 10-20s per rack]                         |
+--------------------------------------------------------+
```

---

## Test Data Requirements

| Data Item | Normal (7 scanning / 5 inventory) | Peak 3x | Notes |
|---|---|---|---|
| Unique box barcodes | 5,300 | 15,900 | Pre-generated, unique per run |
| Rack position barcodes | 200 | 600 | Mapped to valid warehouse locations |
| Scanner user accounts | 7 | 7 | Each VU = unique user |
| Inventory user accounts | 5 | 5 | Each VU = unique user |
| Inventory racks (Scenario 2) | 600 | 1,000 | With pre-populated box data |

> Do NOT reuse box barcodes across iterations within the same run (unless testing duplicate-scan handling).

---

## Request/Response Validation

For every API call, validate:

| Check | What to Verify |
|---|---|
| Status code | 200/201 for success, fail test on 4xx/5xx |
| Response body | Contains expected fields (session ID, box info, etc.) |
| Response size | Flag if response > 10KB (unexpected payload) |
| Content-Type | `application/json` |
| Correlation | Session ID from POST `/scan-session` is used in all subsequent calls |

---

## Monitoring Checklist

Collect during all scenarios:

**Application layer:**
- [ ] Response time percentiles per endpoint (p50, p90, p95, p99)
- [ ] Throughput (requests/sec per endpoint)
- [ ] Error rate per endpoint and HTTP status code breakdown
- [ ] Active sessions count

**Infrastructure layer:**
- [ ] CPU utilization (app server, DB server)
- [ ] Memory usage (heap, RSS)
- [ ] Database connection pool (active/idle/waiting)
- [ ] Active DB queries and slow query log (> 500ms)
- [ ] Network I/O (bandwidth, packet loss)
- [ ] Disk I/O and queue depth

---

## Environment & Prerequisites

| Item | Requirement |
|---|---|
| Test environment | Dedicated performance environment (UAT) |
| Data seeding | Run data setup scripts before each scenario |
| Data cleanup | Truncate scan sessions + boxes between runs |
| Warm-up | 2-min warm-up at 50% load before measurement begins |
| Cool-down | 2-min cool-down at end of stress tests |
| Clock sync | NTP-synced between load generator and server |
| Network | Load generator in same region as app server |

---

## Suggested Tools

| Tool | Fit for These Scenarios |
|---|---|
| **k6** | Best for scripting session lifecycle, think times, step-up profiles |
| **JMeter** | Good for correlation (session IDs), CSV data feeders |
| **Gatling** | Strong reporting, Scala DSL for complex flows |
| **Locust** | Python-based, easy think time modeling |
| **Grafana + Prometheus** | Real-time dashboards during runs |
| **InfluxDB + k6** | k6 native output for time-series analysis |

All scenarios are **tool-agnostic** — the API sequences, think times, and pass criteria apply regardless of tool choice.
