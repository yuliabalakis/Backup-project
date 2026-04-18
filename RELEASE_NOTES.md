# Release Notes — v1.2.0

**Release date:** 2026-04-10
**Previous version:** v1.0.0 (Initial release)

## Overview

This release delivers the full Receiving workflow for Epic 4, enabling warehouse operators to scan and assign boxes to racks, register received boxes by AWB number, place boxes to racks, and work offline with sound notification support.

---

### Epic 4: Receiving

#### New Features
- **US 4.1 — Assign boxes to rack by scanning (Receiving):** Added ability to scan box barcodes and assign them to specific rack locations during the receiving process.
- **US 4.2 — Register received boxes by AWB number:** Added ability to look up and register incoming boxes using the AWB (Air Waybill) number.
- **US 4.3 — Place boxes to the racks:** Added ability to place received boxes into designated rack positions.
- **US 4.5 — Sound notifications:** Added audible feedback (beeps) for successful and failed scanning operations.
- **US 4.6 — Offline-mode:** Added ability to continue receiving operations without network connectivity; data syncs automatically when connection is restored.

#### Bug Fixes
- **US 4.1** — Fixed issues with rack assignment workflow (#9893, #9994).
- **US 4.2** — Fixed issues with AWB box registration (#9548, #9774, #9776).
- **US 4.5** — Fixed sound notification issues(#9929).
- **US 4.6** — Fixed offline-mode issues (#10361).

---

### Upgrade Notes

No breaking changes. No additional configuration required.
