# `in-customs-baggage` — India 2026 CBIC Baggage & Gold Duty Calculator

- **Primary Model**: `M10` (L2, `calculator-kit v1.1.0`) · **Region**: `IN` (`Asia/Kolkata`, `INR / ₹`) · **Languages**: Hindi (`hi`, `lang="hi-IN"`) + English (`en`).
- **Statutory Basis**: [docs/LAW-SPEC.md](docs/LAW-SPEC.md) (`R0-VERIFIED`, Baggage Rules 2026 eff. `2026-02-02` via Notification No. `14/2026-Customs (N.T.)`, `04/2026-Customs`, `26/2016-Customs`, `07/2025-Customs`, `04/2025-Customs`, `45/2025-Customs`, `10/2025-IGST`, `Master Circular No. 04/2026-Customs`, `15/2026-Customs (N.T.)`, and `Customs Act, 1962 §154A`).
- **Key Guardrails**:
  - `tools/calculator-kit/descriptor.json` and `calc-descriptor.js` MUST stay byte-for-byte semantically identical.
  - All monetary arithmetic uses exact `BigInt` paise (`1 INR = 100 paise`) and exact rational fractions until the single final `§154A` nearest-rupee half-up rounding.
  - Run `node tools/verify.mjs` and `node ../webapp-kit/tools/verify-calc-app.mjs in-customs-baggage --smoke --require-law-spec` after any edit.
