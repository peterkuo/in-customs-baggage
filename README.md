# India Customs Baggage & Gold Duty Calculator (2026 · CBIC)

Offline-first, zero-dependency, exact `BigInt` calculator for **India's Baggage Rules, 2026** (CBIC Notification No. `14/2026-Customs (N.T.)`, effective `2026-02-02`) in **Hindi (`hi`)** and **English (`en`)**.

## Key 2026 CBIC Statutory Features
- **General Free Allowance (GFA)**: `₹75,000` (Indian residents, NRIs/OCIs, and foreigners on valid non-tourist visas `> 6m` arriving by air/sea), `₹25,000` (foreign tourists), `₹2,500` (regular crew petty gifts), `₹0` (infants `≤ 2 yrs` & all land-border arrivals).
- **1 New Laptop Exemption**: Duty-free over and above GFA with no value cap for passengers aged `≥ 18` (excluding crew & land-border arrivals).
- **Weight-Only Jewellery Allowance (`Rule 6`)**: Legacy rupee caps abolished — `40g` (female) / `20g` (other) for residents & tourists of Indian origin residing abroad `> 1 year`, plus `SPECIAL_DUTY_REVIEW_REQUIRED` branch for possible `45/2025-Customs` / `15–16/2026-Customs` concessional excess gold/silver rates.
- **CTH `9803` Duty Rates**: Flat **`35%` BCD + `0%` SWS** (`07/2025-Customs` Sl. No. `8G`) **+ `0%` IGST** (`10/2025-IGST`) on general excess & unaccompanied baggage; **`70%` BCD** on flat-panel LCD/LED/Plasma TVs (`26/2016-Cus Para 2(vi)` & `Finance Act 2025` / `04/2025-Cus Sl. 35`), with single final **Customs Act §154A** nearest-rupee half-up rounding.
- **Red vs. Green Channel**: Strictly triggered by any dutiable, excess, restricted, or review-required item per `15/2026-Customs (N.T.) Regs. 3 & 5` (even when ₹1 excess rounds to ₹0 duty).

## Verification
```bash
node tools/verify.mjs
```
