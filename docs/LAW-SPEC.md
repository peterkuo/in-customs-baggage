# LAW-SPEC — `in-customs-baggage` (`India` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `in-customs-baggage`
- **Primary Model / Region**: `M10` (L2) · `IN` (`timeZone`: `Asia/Kolkata`, `currency`: `INR / ₹`)
- **Active Law Window**: `2026-02-02` to `2026-12-31` (`reviewDue`: `2026-12-31`)
  - *Product Review Horizon vs. Statutory Expiry*: `2026-02-02` is the statutory commencement date of the **Baggage Rules, 2026** (`Notification No. 14/2026-Customs (N.T.)`, superseding Baggage Rules, 2016 which applied through `2026-02-01`). `2026-12-31` is this calculator's calendar-year product `reviewDue` horizon (the underlying notifications have no statutory sunset date unless amended in a future Union Budget).
  - *Statutory Reference (`2026`)*: Evaluates India Central Board of Indirect Taxes and Customs (**CBIC**) international passenger accompanied and unaccompanied baggage allowances, weight-only jewellery allowance (`Rule 6`), standalone adult laptop exemption (`Rule 5 Proviso 3`), Annexure-I exclusions (including `70%` LCD/LED/Plasma flat-panel TV tariff vs. `35%` general CTH `9803` concession), regular crew restriction review (`Circular 04/2026 para (viii)`), concessional excess gold/silver jewellery review (`45/2025-Customs` & `15–16/2026-Customs`), and Customs Tariff Heading (**CTH**) `9803` excess baggage duty (`35% BCD + 0% SWS + 0% IGST`) with single final **Customs Act, 1962 §154A** nearest-rupee half-up rounding.
- **R0 Status**: `R0-VERIFIED` · Checked At: `2026-12-30`
- **Rule pin**:
  - `in-cbic-baggage-2026` (`v2026.02.02`, in-force `2026-02-02`–`2026-12-31`, `Customs Act, 1962 §§77–81, §154A`, `Finance Act, 2025`, `Notification No. 14/2026-Customs (N.T.)` Baggage Rules 2026, `Notification No. 15/2026-Customs (N.T.)` Customs Baggage Declaration & Processing Regulations 2026, `Notification No. 26/2016-Customs` as amended by `Notification No. 04/2026-Customs`, `Notification No. 11/2018-Customs` Sl. No. `8G` inserted by `Notification No. 07/2025-Customs`, `Notification No. 04/2025-Customs` Sl. No. `35`, `Notification No. 45/2025-Customs`, `Notification No. 10/2025-Integrated Tax (Rate)`, `Master Circular No. 04/2026-Customs`):
    - **General Free Allowance (`Rule 5`, `Rule 11(2)`, `Circular 04/2026` Annexure-B)** — unified for all arrivals **other than by land** (air/sea), **abolishing** the legacy Nepal/Bhutan/Myanmar ₹15,000 air-route tier:
      - **Resident of India**, **Tourist of Indian Origin** (NRI/OCI), or **Foreigner with a valid visa other than tourist visa** (staying in India `> 6 months`, `Rule 2(1)(d)`): **`₹75,000`** (`7,500,000` paise).
      - **Tourist of Foreign Origin** (`Rule 2(1)(i)`): **`₹25,000`** (`2,500,000` paise).
      - **Crew Member** (not on final pay-off, `Rule 11(2)`): **`₹2,500`** (`250,000` paise) petty gift allowance ONLY. Per `Circular 04/2026 para (viii)`, import of articles **beyond** this `₹2,500` entitlement (or any laptop, jewellery, television, or unaccompanied baggage) by regular crew is **unauthorised and liable to confiscation** under the Customs Act, 1962 → calculator returns `assessmentStatus = 'CREW_RESTRICTED_REVIEW'`, `dutyCalculable = false`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`.
      - **Infant** (child `≤ 2 years`, `Rule 2(1)(e)`): **`₹0`** GFA (used personal effects & travel souvenirs under `Rule 3` only).
      - **Land Border Arrivals** (`Rule 5 Proviso 2`, `Circular 04/2026 para (x)`): **`₹0`** GFA for **all** passenger categories — only used personal effects required for daily necessities of life are allowed duty-free.
      - **No Pooling** (`Rule 5 Explanation`): Free allowance of one passenger **cannot be pooled** with any other passenger.
    - **1 New Laptop / Notepad Exemption (`Rule 5 Proviso 3`)**: One new laptop (including notepad) is duty-free with **no value cap**, over and above GFA, for any passenger aged **`≥ 18 years`**, **other than a crew member**, arriving other than by land. Any 2nd+ laptop or laptop brought by an under-18 passenger or land-border passenger is added to general new articles (consumes GFA if any; excess taxed at `35%`).
    - **Weight-Only Special Jewellery Allowance (`Rule 6`, `Rule 2(1)(f)`, `Circular 04/2026 para (iv)`)**: Legacy rupee value caps (`₹50,000` / `₹1,00,000`) were **abolished**. Eligible **residents** or **tourists of Indian origin** residing abroad **`> 1 year`** arriving other than by land receive a **pure weight-based** duty-free allowance for bona fide jewellery ornaments:
      - **Female passenger**: up to **`40 grams`** (`40,000` mg).
      - **Passenger other than female** (male / other): up to **`20 grams`** (`20,000` mg).
      - **Excess / Non-Exempt Jewellery Valuation & Concessional Review (`45/2025-Customs` & `15–16/2026-Customs`)**:
        - Used personal jewellery for daily necessities is separately duty-free under `Rule 3`. Non-daily-wear jewellery exceeding `40g`/`20g` or brought by passengers ineligible for `Rule 6` is NOT offset against GFA (`Circular 04/2026 para (iv)(b)(i)` & `(iv)(c)`).
        - *Estimator Assumption*: Excess jewellery value is apportioned pro-rata by average value per gram (`jewelleryValuePaise × excessMg / totalMg` kept in exact unrounded rational form until final §154A rounding); actual airport customs assessment uses officer valuation of specific excess pieces.
        - *Concessional Gold/Silver Branch (`jewelleryDutyRegime`)*: Eligible passengers of Indian origin / Indian passport holders residing abroad **`≥ 6 months`** importing non-studded gold/silver ornaments and paying duty in convertible foreign exchange may qualify for concessional duty under `Notification No. 45/2025-Customs` (as updated by `15/2026-Customs` / `16/2026-Customs`). When `excessJewelleryMg > 0` and `jewelleryDutyRegime === 'possible_concessional_review'`, the calculator returns `assessmentStatus = 'SPECIAL_DUTY_REVIEW_REQUIRED'`, `dutyCalculable = false`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`. When `jewelleryDutyRegime === 'standard_35pct_confirmed'` (e.g., studded jewellery, stay `< 6 months`, foreign national, or INR payment), standard CTH `9803` `35%` BCD applies.
    - **Television (`Annexure-I Item 6` & `26/2016-Customs Para 2(vi)` & `Finance Act, 2025` / `04/2025-Customs Sl. No. 35`)**:
      - Televisions are excluded from GFA (`₹0` GFA) outside Transfer of Residence (`Rule 7`, `Annexure-II` Item 9).
      - `Notification No. 26/2016-Customs Para 2(vi)` explicitly excludes **flat panel (LCD / LED / Plasma) televisions** from the `35%` concessional rate; under `Finance Act, 2025` and `Notification No. 04/2025-Customs` Sl. No. `35`, the statutory CTH `9803` tariff rate is **`70%`** (with `0%` SWS under `07/2025-Customs` Sl. No. `8G` and `0%` IGST under `10/2025-Integrated Tax (Rate)`).
      - `televisionType` branches: `'none'` (`value = 0`), `'flat_panel_lcd_led_plasma'` (**`70%`** BCD, `0%` GFA), `'other_eligible_35pct'` (**`35%`** BCD, `0%` GFA), or `'unconfirmed'` → returns `assessmentStatus = 'CUSTOMS_ASSESSMENT_REQUIRED'`, `dutyCalculable = false`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`.
    - **Unaccompanied Baggage (`Rule 10`, `Circular 04/2026 para (vii)(a)`, `26/2016-Customs` Table Row 2)**: User enters dutiable value after any separately eligible non-GFA exemptions (filed separately on Form CBD-II); receives `₹0` GFA and is assessed at **`35%`** BCD (`0%` SWS, `0%` IGST).
    - **Excess Baggage Duty Rates (`CTH 9803`) & Single Final `§154A` Rounding**:
      - General excess baggage & unaccompanied baggage: **`35%` BCD** (`26/2016-Customs` amended by `04/2026-Customs`) + **`0%` SWS** (`11/2018-Customs` Sl. No. `8G` via `07/2025-Customs`) + **`0%` IGST** (`10/2025-Integrated Tax (Rate)`).
      - Flat-panel LCD/LED/Plasma television: **`70%` BCD** (`Finance Act, 2025` / `04/2025-Customs` Sl. No. `35`) + **`0%` SWS** + **`0%` IGST**.
      - **Zero Double-Rounding**: All monetary inputs remain in exact integer **paise** (`1 INR = 100 paise`) and excess jewellery remains an exact unrounded BigInt rational fraction until the **single final `Customs Act, 1962 §154A` nearest-rupee half-up rounding** (`≥ 50 paise` rounded up, `< 50 paise` ignored).
    - **Red Channel vs. Green Channel (`Notification No. 15/2026-Customs (N.T.) Regs. 3 & 5`)**: Determined strictly by the **presence of ANY dutiable, restricted, excess, or review-required item** (NEVER by rounded duty `> 0`). Even a `₹1` excess over `₹75,000` (`₹75,001`, whose `₹0.35` duty rounds to `₹0` under `§154A`) triggers **`RED_CHANNEL`** declaration.
  - **Scope Exclusions**: Transfer of Residence (`Rule 7`, Appendices I & II: `₹1.5L` / `₹3L` / `₹7.5L`), firearms / `> 50` cartridges / excess tobacco (`> 100` cigarettes, `> 25` cigars, `> 125g` tobacco) / `> 2L` alcohol (excluded from `26/2016-Customs` 35% cap), gold/silver **bars, coins, or bullion**, commercial quantities (`Circular 04/2026 para (v)`), pets (`Rule 9`), currency declarations (`Rule 8`, FEMA), temporary import/export certificates (`Rule 4`, Forms CBD-III/IV), and diplomatic baggage.
  - **Input Validation**: Reject negative or non-numeric monetary/weight inputs; reject `passengerCategory === 'infant'` with `isAdult18Plus === '1'`; reject one-sided jewellery (`(jewelleryMg > 0) !== (jewelleryValuePaise > 0)`); reject `televisionType === 'none'` with `televisionValuePaise > 0` or `televisionType !== 'none'` with `televisionValuePaise === 0`.
- **Review**: Independently audited by Codex Phase R0 (`session 01a2c817-6e01-7892-8691-bc5986f7f0e4`); all 3 P0, 4 P1, and 3 P2 findings resolved and verified on `2026-12-30`.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Ministry of Finance / CBIC (`indiabudget.gov.in`) — **Notification No. 14/2026-Customs (N.T.)** dated `2026-02-01`: **Baggage Rules, 2026** (`Rules 1–11`, `Annexure-I`, `Annexure-II`, `Appendix-I & II`) | `2026-02-02` – `2026-12-31` | `in-force` | https://www.indiabudget.gov.in/doc/cen/cus1426.pdf |
| S2 | Ministry of Finance / CBIC (`indiabudget.gov.in`) — **Notification No. 04/2026-Customs** dated `2026-02-01` (amending `Notification No. 26/2016-Customs` to reference *Baggage Rules, 2026*) | `2026-02-02` – `2026-12-31` | `in-force` | https://www.indiabudget.gov.in/doc/cen/cus0426.pdf |
| S3 | Ministry of Finance / CBIC (`cbic.gov.in`) — **Notification No. 26/2016-Customs** dated `2016-03-31` (as amended by `04/2026-Customs`: **35% ad valorem** BCD on CTH `9803` excess accompanied & unaccompanied baggage; Para 2(vi) LCD/LED/Plasma TV exclusion) | `2016-04-01` – `2026-12-31` | `in-force` | https://www.cbic.gov.in/resources/htdocs-cbec/26-2016_cus_baggage_rate_of_duty.pdf |
| S4 | Ministry of Finance / CBIC (`indiabudget.gov.in`) — **Notification No. 07/2025-Customs** dated `2025-02-01` (amending `Notification No. 11/2018-Customs` to insert **Sl. No. `8G`**: *"All goods falling under heading 9803"* exempt from Social Welfare Surcharge) | `2025-02-02` – `2026-12-31` | `in-force` | https://www.indiabudget.gov.in/doc/cen/cus0725.pdf |
| S5 | CBIC / Kolkata Customs (`kolkatacustoms.gov.in`) — **Master Circular No. 04/2026-Customs** dated `2026-02-01` (*Guidelines for uniform implementation of Baggage Rules, 2026*: para `(iv)` Jewellery, para `(vii)` Unaccompanied Baggage, para `(viii)` Crew, para `(x)` Land Borders, `Annexure-B`) | `2026-02-02` – `2026-12-31` | `in-force` | https://kolkatacustoms.gov.in/storage/uploads/forms_letter_status/20260206163228.pdf |
| S6 | Ministry of Finance / CBIC (`indiabudget.gov.in`) — **Notification No. 15/2026-Customs (N.T.)** dated `2026-02-01`: **Customs Baggage (Declaration and Processing) Regulations, 2026** (`Regs. 3 & 5` Red/Green Channel & ATITHI / ICEGATE Forms CBD-I..V) | `2026-02-02` – `2026-12-31` | `in-force` | https://www.indiabudget.gov.in/doc/cen/cus1526.pdf |
| S7 | Press Information Bureau (`pib.gov.in`) — Official Release on **Baggage Rules, 2026** (`PRID=2222384`, ₹75,000 / ₹25,000 / ₹2,500 GFA, weight-only jewellery, 1 laptop, TR slabs) | `2026-02-02` – `2026-12-31` | `in-force` | https://www.pib.gov.in/PressReleasePage.aspx?PRID=2222384&reg=3&lang=1 |
| S8 | India Code / Parliament of India (`indiacode.nic.in`) — **Customs Act, 1962** (`§§77–81` Baggage; **`§154A`** rounding off of duty to the nearest rupee: `≥ 50 paise` rounded up, `< 50 paise` ignored) | `1962-12-13` – `2026-12-31` | `in-force` | https://www.indiacode.nic.in/handle/123456789/15359 |
| S9 | Ministry of Finance (`indiabudget.gov.in`) — **Finance Act, 2025 / Finance Bill Tariff Schedule** & **Notification No. 04/2025-Customs** Sl. No. `35` (rationalising CTH `9803` statutory tariff rate from 100% to **`70%`**) | `2025-02-02` – `2026-12-31` | `in-force` | https://www.indiabudget.gov.in/doc/Finance_Bill.pdf |
| S10 | CBIC Tax Information Portal (`taxinformation.cbic.gov.in`) — **Notification No. 45/2025-Customs** dated `2025-10-24` (consolidated customs exemptions incl. eligible passenger gold/silver bullion & ornament concessional rates, as updated by `15/2026-Customs` & `16/2026-Customs`) & **Notification No. 10/2025-Integrated Tax (Rate)** dated `2025-09-17` (Nil IGST on CTH `9803` baggage) | `2025-11-01` – `2026-12-31` | `in-force` | https://taxinformation.cbic.gov.in/ |
| S11 | CBIC (`cbic.gov.in`) — **Notification No. 15/2026-Customs (N.T.)** mirror PDF (*Customs Baggage Declaration and Processing Regulations, 2026*) | `2026-02-02` – `2026-12-31` | `in-force` | https://www.cbic.gov.in/resources/htdocs-cbec/Not_No_15_2026_Cus_n_t_.pdf |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 General Free Allowance & Eligibility Matrix (`Baggage Rules, 2026`, eff. `2026-02-02`)

| Passenger Category (`passengerCategory`) | Air / Sea GFA (`arrivalMode = air_or_sea`) | Land Border GFA (`arrivalMode = land`) | 1 New Laptop (`≥ 18 yrs`, Air/Sea) | Rule 6 Jewellery (`> 1 yr` abroad, Air/Sea) | Statutory Basis |
|---|---|---|---|---|---|
| **Resident / Tourist of Indian Origin (NRI / OCI)** (`resident_or_indian_origin`) | **`₹75,000`** (`7,500,000` paise) | **`₹0`** (`0` paise) | **Yes** (no value cap) | **Yes**: `40g` Female / `20g` Other (no value cap) | S1 (`Rules 5, 6`), S5 (`Annexure-B`) |
| **Foreigner with Valid Non-Tourist Visa (`> 6m`)** (`foreigner_long_term`) | **`₹75,000`** (`7,500,000` paise) | **`₹0`** (`0` paise) | **Yes** (no value cap) | **No** (`0g`) | S1 (`Rules 2(1)(d), 5`), S5 (`Annexure-B`) |
| **Tourist of Foreign Origin** (`foreign_tourist`) | **`₹25,000`** (`2,500,000` paise) | **`₹0`** (`0` paise) | **Yes** (no value cap) | **No** (`0g`) | S1 (`Rules 2(1)(i), 5`), S5 (`Annexure-B`) |
| **Crew Member** (not on final pay-off, `crew`) | **`₹2,500`** (`250,000` paise) petty gifts ONLY; excess → `CREW_RESTRICTED_REVIEW` | **`₹0`** (`0` paise) | **No** (excluded) | **No** (`0g`) | S1 (`Rule 5 Proviso 3, Rule 11(2)`), S5 (`para (viii)`) |
| **Infant (`≤ 2 years`)** (`infant`) | **`₹0`** (`0` paise) | **`₹0`** (`0` paise) | **No** (`age < 18`) | **No** (`0g`) | S1 (`Rules 2(1)(e), 3, 5`) |

### 3.2 Excess Baggage Duty Rates (`CTH 9803`, `2026`)

| Duty Component / Category | `2026` Statutory Rate | Exact Basis Points / Numerator | Statutory Basis |
|---|---|---|---|
| **General Excess Baggage & Unaccompanied Baggage (`BCD`)** | **`35%`** ad valorem | `35` per `100` (`3,500` bps) | S2 (`04/2026-Cus`), S3 (`26/2016-Cus`) |
| **Flat-Panel LCD / LED / Plasma Television (`BCD`, `0%` GFA)** | **`70%`** ad valorem | `70` per `100` (`7,000` bps) | S1 (`Annexure-I`), S3 (`Para 2(vi)`), S9 (`Finance Act 2025` / `04/2025-Cus Sl. 35`) |
| **Other Television Eligible for `26/2016-Cus` (`BCD`, `0%` GFA)** | **`35%`** ad valorem | `35` per `100` (`3,500` bps) | S1 (`Annexure-I`), S3 (`26/2016-Cus`) |
| **Social Welfare Surcharge (`SWS`, CTH `9803`)** | **`0%` (Exempt / Nil)** | `0` bps | S4 (`07/2025-Cus` Sl. No. `8G` in `11/2018-Cus`) |
| **Integrated GST (`IGST`, CTH `9803` baggage)** | **`0%` (Exempt / Nil)** | `0` bps | S10 (`10/2025-Integrated Tax (Rate)`) |
| **Final Duty Rounding** | **Single Nearest-Rupee Half-Up** (`≥ 50 paise` → `+₹1`) | `(2n * totalNum + commonDen) / (2n * commonDen)` | S8 (`Customs Act, 1962 §154A`) |

### 3.3 Exact Formula, Calculation Order & `BigInt` Rational Arithmetic

All monetary inputs (`generalGoodsInr`, `laptopValueInr`, `jewelleryValueInr`, `televisionValueInr`, `unaccompaniedInr`) are parsed into exact integer **paise** (`1 INR = 100 paise`, `0..5,000,000,000` paise). `jewelleryGrams` is parsed into exact integer **milligrams** (`1g = 1,000 mg`, `0..10,000,000` mg).

1. **Cross-Field Validation Guards**:
   - Reject negative, non-numeric, or out-of-range monetary or gram inputs.
   - Reject `passengerCategory === 'infant'` when `isAdult18Plus === '1'`.
   - Reject one-sided jewellery declaration: `(jewelleryMg > 0n) !== (jewelleryValuePaise > 0n)`.
   - Reject inconsistent television type/value: `(televisionType === 'none') !== (televisionValuePaise === 0n)`.
2. **Step 1 — Admissible General Free Allowance (`gfaPaise`)**:
   - If `arrivalMode === 'land'` → `gfaPaise = 0n`.
   - Else (`arrivalMode === 'air_or_sea'`):
     - `'resident_or_indian_origin'` or `'foreigner_long_term'` → `7500000n` (`₹75,000.00`)
     - `'foreign_tourist'` → `2500000n` (`₹25,000.00`)
     - `'crew'` → `250000n` (`₹2,500.00`)
     - `'infant'` → `0n`
3. **Step 2 — 1-Laptop Exemption (`Rule 5 Proviso 3`)**:
   - `isLaptopExemptEligible = (arrivalMode === 'air_or_sea') && (isAdult18Plus === '1') && (passengerCategory !== 'crew') && (passengerCategory !== 'infant')`
   - `laptopExemptPaise = isLaptopExemptEligible ? laptopValuePaise : 0n`
   - `laptopToGeneralPaise = (isLaptopExemptEligible || passengerCategory === 'crew') ? 0n : laptopValuePaise` *(crew members' ₹2,500 allowance is restricted solely to petty gifts under Rule 11(2); any laptop declared by crew bypasses the petty-gift pool and immediately triggers `CREW_RESTRICTED_REVIEW` + `RED_CHANNEL`)*
4. **Step 3 — General Articles vs. GFA**:
   - `totalGeneralPoolPaise = generalGoodsPaise + laptopToGeneralPaise`
   - `gfaUsedPaise = totalGeneralPoolPaise < gfaPaise ? totalGeneralPoolPaise : gfaPaise`
   - `gfaRemainingPaise = gfaPaise - gfaUsedPaise`
   - `dutiableGeneralPaise = totalGeneralPoolPaise > gfaPaise ? totalGeneralPoolPaise - gfaPaise : 0n`
5. **Step 4 — Special Jewellery Allowance (`Rule 6` & `Circular 04/2026 para (iv)`)**:
   - `isJewelleryAllowanceEligible = (arrivalMode === 'air_or_sea') && (passengerCategory === 'resident_or_indian_origin') && (stayedAbroadOver1Year === '1')`
   - `jewelleryAllowanceMg = isJewelleryAllowanceEligible ? (passengerGender === 'female' ? 40000n : 20000n) : 0n`
   - `exemptJewelleryMg = jewelleryMg < jewelleryAllowanceMg ? jewelleryMg : jewelleryAllowanceMg`
   - `excessJewelleryMg = jewelleryMg > jewelleryAllowanceMg ? jewelleryMg - jewelleryAllowanceMg : 0n`
   - For display breakdown ONLY: `dutiableJewelleryDisplayPaise = (excessJewelleryMg > 0n && jewelleryMg > 0n) ? (2n * jewelleryValuePaise * excessJewelleryMg + jewelleryMg) / (2n * jewelleryMg) : 0n`. Duty calculation uses the **unrounded** exact rational fraction `jewelleryValuePaise * excessJewelleryMg / jewelleryMg`.
6. **Step 5 — Review / Restriction Status Gates**:
   - If `passengerCategory === 'crew'` AND (`dutiableGeneralPaise > 0n` || `laptopValuePaise > 0n` || `jewelleryMg > 0n` || `televisionValuePaise > 0n` || `unaccompaniedPaise > 0n`):
     - `assessmentStatus = 'CREW_RESTRICTED_REVIEW'`, `dutyCalculable = false`, `bcdInr = null`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`.
   - Else if `televisionValuePaise > 0n && televisionType === 'unconfirmed'`:
     - `assessmentStatus = 'CUSTOMS_ASSESSMENT_REQUIRED'`, `dutyCalculable = false`, `tvRatePct = null`, `bcdInr = null`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`.
   - Else if `excessJewelleryMg > 0n && jewelleryDutyRegime === 'possible_concessional_review'`:
     - `assessmentStatus = 'SPECIAL_DUTY_REVIEW_REQUIRED'`, `dutyCalculable = false`, `bcdInr = null`, `totalDutyInr = null`, `channel = 'RED_CHANNEL'`.
   - Else (`assessmentStatus = 'CALCULATED'`, `dutyCalculable = true`):
     - `tvRatePct = (televisionType === 'flat_panel_lcd_led_plasma') ? 70n : ((televisionType === 'other_eligible_35pct') ? 35n : 0n)`
     - `nonJewelNum = (dutiableGeneralPaise * 35n) + (unaccompaniedPaise * 35n) + (televisionValuePaise * tvRatePct)`
     - `commonDen = (excessJewelleryMg > 0n && jewelleryMg > 0n) ? (jewelleryMg * 10000n) : 10000n`
     - `totalNum = (excessJewelleryMg > 0n && jewelleryMg > 0n) ? (nonJewelNum * jewelleryMg + jewelleryValuePaise * excessJewelleryMg * 35n) : nonJewelNum`
     - `bcdInr = (2n * totalNum + commonDen) / (2n * commonDen)` *(single final §154A nearest-rupee half-up rounding)*
     - `swsInr = 0n`, `igstInr = 0n`, `totalDutyInr = bcdInr`
7. **Step 6 — Red Channel vs. Green Channel (`15/2026-Customs (N.T.) Regs. 3 & 5`)**:
   - `hasDeclarationTrigger = (assessmentStatus !== 'CALCULATED') || (dutiableGeneralPaise > 0n) || (excessJewelleryMg > 0n) || (televisionValuePaise > 0n) || (unaccompaniedPaise > 0n)`
   - `channel = hasDeclarationTrigger ? 'RED_CHANNEL' : 'GREEN_CHANNEL'`

---

## 4. Independent Ground-Truth Spot Checks（17 Independently Derived Test Cases）

> Derived directly from Section 2–3 primary statutory instruments (`14/2026-Customs (N.T.)`, `04/2026-Customs`, `26/2016-Customs`, `07/2025-Customs`, `04/2025-Customs`, `45/2025-Customs`, `Circular No. 04/2026-Customs`, `15/2026-Customs (N.T.)`, and `Customs Act, 1962 §154A`):

1. **Case 1 (Exact ₹75,000 GFA Boundary — Resident Arriving by Air)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹75,000.00`, `laptop=₹0`, `jewellery=0g/₹0`, `tv=none/₹0`, `unaccompanied=₹0` → `GFA=₹75,000.00`, `dutiableGeneral=₹0`, `assessmentStatus=CALCULATED`, **`BCD=₹0`, `SWS=₹0`, `IGST=₹0`, `totalDuty=₹0`**, `channel=GREEN_CHANNEL`.
2. **Case 2 (Excess Over ₹75,000 GFA — Flat 35% BCD, 0% SWS via `07/2025-Cus`)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹1,25,000.00` → `GFA=₹75,000.00`, `dutiableGeneral=₹50,000.00`, `50,000 × 35% = ₹17,500` → **`totalDuty=₹17,500`**, `channel=RED_CHANNEL`.
3. **Case 3 (18+ Standalone Laptop Exemption Over & Above ₹75,000 GFA)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹75,000.00`, `laptop=₹1,50,000.00` → `laptopExempt=₹1,50,000.00`, `GFA=₹75,000.00`, `dutiableGeneral=₹0` → **`totalDuty=₹0`**, `channel=GREEN_CHANNEL`.
4. **Case 4 (Under-18 Passenger Bringing Laptop — Ineligible for Laptop Exemption, Consumes GFA)**: `resident_or_indian_origin`, `air_or_sea`, `adult=0`, `general=₹20,000.00`, `laptop=₹80,000.00` → `laptopExempt=₹0`, `totalGeneralPool=₹1,00,000.00`, `dutiableGeneral=₹25,000.00`, `25,000 × 35% = ₹8,750` → **`totalDuty=₹8,750`**, `channel=RED_CHANNEL`.
5. **Case 5 (Female Resident > 1 Year Abroad — Exact 40g Jewellery Worth ₹4,00,000, Weight-Only 2026 Reform)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `female`, `stayedAbroadOver1Year=1`, `jewellery=40g / ₹4,00,000.00` → `allowance=40g`, `excess=0g` → **`totalDuty=₹0`**, `channel=GREEN_CHANNEL`.
6. **Case 6 (Male / Other Resident > 1 Year Abroad — 30g Jewellery Worth ₹3,00,000, Confirmed Standard 35%)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `other`, `stayedAbroadOver1Year=1`, `jewelleryDutyRegime=standard_35pct_confirmed`, `jewellery=30g / ₹3,00,000.00` → `allowance=20g`, `excess=10g`, `3,00,000 × (10/30) × 35% = ₹35,000` → **`totalDuty=₹35,000`**, `channel=RED_CHANNEL`.
7. **Case 7 (Resident Stayed Abroad ≤ 1 Year — No Rule 6 Jewellery Allowance, Confirmed Standard 35%)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `female`, `stayedAbroadOver1Year=0`, `jewelleryDutyRegime=standard_35pct_confirmed`, `jewellery=15g / ₹1,50,000.00` → `allowance=0g`, `excess=15g`, `1,50,000 × 35% = ₹52,500` → **`totalDuty=₹52,500`**, `channel=RED_CHANNEL`.
8. **Case 8 (Foreign Tourist Arriving by Air — ₹25,000 GFA + 18+ Laptop Exempt)**: `foreign_tourist`, `air_or_sea`, `adult=1`, `general=₹45,000.00`, `laptop=₹90,000.00` → `GFA=₹25,000.00`, `laptopExempt=₹90,000.00`, `dutiableGeneral=₹20,000.00`, `20,000 × 35% = ₹7,000` → **`totalDuty=₹7,000`**, `channel=RED_CHANNEL`.
9. **Case 9 (Foreigner on Valid Non-Tourist Visa > 6m — ₹75,000 GFA, No Rule 6 Jewellery, Confirmed Standard 35%)**: `foreigner_long_term`, `air_or_sea`, `adult=1`, `female`, `stayedAbroadOver1Year=1`, `jewelleryDutyRegime=standard_35pct_confirmed`, `general=₹75,000.00`, `laptop=₹1,00,000.00`, `jewellery=10g / ₹1,00,000.00` → `GFA=₹75,000.00`, `dutiableGeneral=₹0`, `excess=10g`, `1,00,000 × 35% = ₹35,000` → **`totalDuty=₹35,000`**, `channel=RED_CHANNEL`.
10. **Case 10 (Land Border Arrival — ₹0 GFA for All Categories, Rule 5 Proviso 2 & Circular 04/2026 para `(x)`)**: `resident_or_indian_origin`, `land`, `adult=1`, `general=₹20,000.00` → `GFA=₹0`, `dutiableGeneral=₹20,000.00`, `20,000 × 35% = ₹7,000` → **`totalDuty=₹7,000`**, `channel=RED_CHANNEL`.
11. **Case 11 (Regular Crew Exceeding ₹2,500 Limit — `CREW_RESTRICTED_REVIEW` per Circular 04/2026 para `(viii)`)**: `crew`, `air_or_sea`, `adult=1`, `general=₹2,500.00`, `laptop=₹50,000.00` → `GFA=₹2,500.00`, `laptopExempt=₹0`, `dutiableGeneral=₹0.00` → **`assessmentStatus=CREW_RESTRICTED_REVIEW`, `dutyCalculable=false`, `totalDuty=null`, `channel=RED_CHANNEL`**.
12. **Case 12 (Flat-Panel LCD/LED/Plasma TV `70%` + Unaccompanied Baggage `35%` — Unused GFA Cannot Offset Either)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹50,000.00`, `televisionType=flat_panel_lcd_led_plasma`, `televisionValueInr=₹60,001.00`, `unaccompaniedInr=₹10,000.00` → `GFA=₹75,000.00` (`gfaUsed=₹50,000.00`), `TV = 60,001 × 70% = ₹42,000.70`, `Unaccompanied = 10,000 × 35% = ₹3,500.00`, exact sum `₹45,500.70` → single §154A round half-up = **`totalDuty=₹45,501`**, `channel=RED_CHANNEL`.
13. **Case 13 (Customs Act §154A Exact 50-Paise Half-Up Boundary)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹85,010.00` → `dutiableGeneral=₹10,010.00`, `10,010 × 35% = ₹3,503.50` → single §154A round half-up = **`totalDuty=₹3,504`**, `channel=RED_CHANNEL`.
14. **Case 14 (Zero Double-Rounding — Exact Paise Input `₹75,004.49` Over `₹75,000` GFA)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹75,004.49` → `dutiableGeneral=₹4.49` (`449` paise), `4.49 × 35% = ₹1.5715` → single §154A round half-up = **`totalDuty=₹2`** (NOT `₹1`!), `channel=RED_CHANNEL`.
15. **Case 15 (Zero Double-Rounding — Exact Rational Jewellery Pro-Rata `30g` Worth `₹1,00,007`)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `other`, `stayedAbroadOver1Year=1`, `jewelleryDutyRegime=standard_35pct_confirmed`, `jewellery=30g / ₹1,00,007.00` → `excess=10g`, exact rational duty `1,00,007 × (10/30) × 35% = ₹11,667.4833...` → single §154A round half-up = **`totalDuty=₹11,667`** (NOT `₹11,668`!), `channel=RED_CHANNEL`.
16. **Case 16 (₹1 Excess Rounding to ₹0 Duty Still Requires `RED_CHANNEL` per `15/2026-Customs (N.T.) Regs. 3 & 5`)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `general=₹75,001.00` → `dutiableGeneral=₹1.00`, `1 × 35% = ₹0.35` → single §154A round half-up = **`totalDuty=₹0`**, **`channel=RED_CHANNEL`**!
17. **Case 17 (Excess Gold Jewellery Possible Concessional Review under `45/2025-Customs` & `15–16/2026-Customs`)**: `resident_or_indian_origin`, `air_or_sea`, `adult=1`, `other`, `stayedAbroadOver1Year=1`, `jewelleryDutyRegime=possible_concessional_review`, `jewellery=30g / ₹3,00,000.00` → `excess=10g` → **`assessmentStatus=SPECIAL_DUTY_REVIEW_REQUIRED`, `dutyCalculable=false`, `totalDuty=null`, `channel=RED_CHANNEL`**.

---

## 5. Uncertainties & Open Questions

- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 statutory research verifying India **Baggage Rules, 2026** (`14/2026-Customs (N.T.)`, eff. `2026-02-02`: ₹75,000 / ₹25,000 / ₹2,500 GFA, abolition of Nepal/Bhutan/Myanmar ₹15,000 air tier, weight-only 40g/20g jewellery allowance with no rupee cap, 1 laptop for 18+ non-crew), `04/2026-Customs` amending `26/2016-Customs` (35% BCD), and `07/2025-Customs` Sl. No. `8G` exempting CTH `9803` from SWS (0% SWS → flat 35% effective rate) | `verified-enacted-in-force` | S1–S7 | Drafted `docs/LAW-SPEC.md` (`R0 Status: DRAFT`) |
| `2026-12-30` | Codex Phase R0 audit (`session 01a2c817-6e01-7892-8691-bc5986f7f0e4`): resolved P0-01 (flat-panel LCD/LED/Plasma TV `70%` tariff via `Finance Act 2025` / `04/2025-Cus Sl. 35` & `televisionType` branches), P0-02 (`jewelleryDutyRegime` concessional review branch via `45/2025-Cus` & `15–16/2026-Cus`, `≥ 6 months`), P0-03 (regular crew excess → `CREW_RESTRICTED_REVIEW`), P1-01..04 (exact paise + unrounded BigInt rational fractions until single §154A rounding, average-per-gram assumption, CBD-II unaccompanied note, Red Channel triggered by any excess even at ₹0 rounded duty), and P2-01..03 (S8–S11 official URLs & 17 test cases) | `verified-enacted-in-force` | S1–S11 | Updated `docs/LAW-SPEC.md`, cleared Section 5 to `- None.`, promoted to `R0-VERIFIED` |
