'use strict';

(function (root) {
  const LAW_META = Object.freeze({
    region: 'IN',
    jurisdiction: 'India',
    taxYear: 2026,
    ruleSetId: 'in-cbic-baggage-2026',
    effectiveFrom: '2026-02-02',
    effectiveTo: '2026-12-31',
    reviewDue: '2026-12-31',
    timeZone: 'Asia/Kolkata',
    currency: 'INR',
    authority: 'CBIC / Ministry of Finance (Baggage Rules, 2026 — Notif. 14/2026-Cus (N.T.), 04/2026-Cus, 26/2016-Cus, 07/2025-Cus, 04/2025-Cus, 45/2025-Cus, 10/2025-IGST, Circular 04/2026-Cus, Customs Act §154A)',
    officialUrl: 'https://www.indiabudget.gov.in/doc/cen/cus1426.pdf',
    checkedAt: '2026-12-30'
  });

  const CATEGORIES = Object.freeze([
    'resident_or_indian_origin',
    'foreigner_long_term',
    'foreign_tourist',
    'crew',
    'infant'
  ]);
  const ARRIVAL_MODES = Object.freeze(['air_or_sea', 'land']);
  const YES_NO = Object.freeze(['1', '0']);
  const GENDERS = Object.freeze(['female', 'other']);
  const JEWELLERY_REGIMES = Object.freeze(['standard_35pct_confirmed', 'possible_concessional_review']);
  const TV_TYPES = Object.freeze(['none', 'flat_panel_lcd_led_plasma', 'other_eligible_35pct', 'unconfirmed']);

  const MAX_PAISE = 5000000000; // ₹5,00,00,000.00
  const MAX_MG = 10000000; // 10,000.000 g

  const DEFAULT_STATE = Object.freeze({
    passengerCategory: 'resident_or_indian_origin',
    arrivalMode: 'air_or_sea',
    isAdult18Plus: '1',
    passengerGender: 'other',
    stayedAbroadOver1Year: '0',
    jewelleryDutyRegime: 'possible_concessional_review',
    televisionType: 'none',
    generalGoodsPaise: 12500000,
    laptopValuePaise: 8500000,
    jewelleryMg: 0,
    jewelleryValuePaise: 0,
    televisionValuePaise: 0,
    unaccompaniedPaise: 0
  });

  const SCENARIO_PRESETS = Object.freeze({
    returningResident: Object.freeze({ ...DEFAULT_STATE }),
    femaleGoldDutyFree: Object.freeze({
      passengerCategory: 'resident_or_indian_origin',
      arrivalMode: 'air_or_sea',
      isAdult18Plus: '1',
      passengerGender: 'female',
      stayedAbroadOver1Year: '1',
      jewelleryDutyRegime: 'possible_concessional_review',
      televisionType: 'none',
      generalGoodsPaise: 7500000,
      laptopValuePaise: 12000000,
      jewelleryMg: 40000,
      jewelleryValuePaise: 40000000,
      televisionValuePaise: 0,
      unaccompaniedPaise: 0
    }),
    flatPanelTv70: Object.freeze({
      passengerCategory: 'resident_or_indian_origin',
      arrivalMode: 'air_or_sea',
      isAdult18Plus: '1',
      passengerGender: 'other',
      stayedAbroadOver1Year: '0',
      jewelleryDutyRegime: 'possible_concessional_review',
      televisionType: 'flat_panel_lcd_led_plasma',
      generalGoodsPaise: 5000000,
      laptopValuePaise: 0,
      jewelleryMg: 0,
      jewelleryValuePaise: 0,
      televisionValuePaise: 6000000,
      unaccompaniedPaise: 1000000
    }),
    foreignTourist: Object.freeze({
      passengerCategory: 'foreign_tourist',
      arrivalMode: 'air_or_sea',
      isAdult18Plus: '1',
      passengerGender: 'other',
      stayedAbroadOver1Year: '0',
      jewelleryDutyRegime: 'possible_concessional_review',
      televisionType: 'none',
      generalGoodsPaise: 4500000,
      laptopValuePaise: 9000000,
      jewelleryMg: 0,
      jewelleryValuePaise: 0,
      televisionValuePaise: 0,
      unaccompaniedPaise: 0
    })
  });

  function isValidIsoCalendarDate(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
    const [y, m, d] = iso.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
  }

  function getKolkataTodayIso(now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now);
    const y = parts.find(p => p.type === 'year')?.value;
    const m = parts.find(p => p.type === 'month')?.value;
    const d = parts.find(p => p.type === 'day')?.value;
    return `${y}-${m}-${d}`;
  }

  function isLawReviewDue(now = new Date()) {
    return getKolkataTodayIso(now) >= LAW_META.reviewDue;
  }

  function formatIndianGrouping(intStr) {
    if (intStr.length <= 3) return intStr;
    const last3 = intStr.slice(-3);
    const rest = intStr.slice(0, -3);
    const groupedRest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return `${groupedRest},${last3}`;
  }

  function fmtInrPaise(paise) {
    const n = typeof paise === 'bigint' ? paise : BigInt(Math.trunc(Number(paise || 0)));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    const rupees = abs / 100n;
    const rem = abs % 100n;
    const grouped = formatIndianGrouping(rupees.toString());
    const sign = neg ? '-' : '';
    return rem === 0n
      ? `${sign}₹\u00A0${grouped}`
      : `${sign}₹\u00A0${grouped}.${rem.toString().padStart(2, '0')}`;
  }

  function fmtInrRupees(rupees) {
    if (rupees === null || rupees === undefined) return '—';
    const n = typeof rupees === 'bigint' ? rupees : BigInt(Math.trunc(Number(rupees)));
    const neg = n < 0n;
    const abs = neg ? -n : n;
    return `${neg ? '-' : ''}₹\u00A0${formatIndianGrouping(abs.toString())}`;
  }

  function formatPaiseForInput(paise) {
    const n = typeof paise === 'bigint' ? paise : BigInt(Math.trunc(Number(paise || 0)));
    const rupees = n / 100n;
    const rem = n % 100n;
    return `${rupees.toString()}.${rem.toString().padStart(2, '0')}`;
  }

  function formatMgForInput(mg) {
    const n = typeof mg === 'bigint' ? mg : BigInt(Math.trunc(Number(mg || 0)));
    const g = n / 1000n;
    const rem = n % 1000n;
    return `${g.toString()}.${rem.toString().padStart(3, '0')}`;
  }

  function fmtGramsFromMg(mg) {
    const n = typeof mg === 'bigint' ? mg : BigInt(Math.trunc(Number(mg || 0)));
    const g = n / 1000n;
    const rem = n % 1000n;
    if (rem === 0n) return `${g.toString()} g`;
    const frac = rem.toString().padStart(3, '0').replace(/0+$/, '');
    return `${g.toString()}.${frac} g`;
  }

  function parseInrPaiseStrict(raw, maxPaise = MAX_PAISE) {
    if (raw === null || raw === undefined) return { ok: false, paise: null, reason: 'missing' };
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw < 0) return { ok: false, paise: null, reason: 'invalid-number' };
      const s = raw.toString();
      if (/[eE]/.test(s)) return { ok: false, paise: null, reason: 'invalid-number' };
      return parseInrPaiseStrict(s, maxPaise);
    }
    const str = String(raw).trim();
    if (!str) return { ok: false, paise: null, reason: 'empty' };
    if (!/^\d+(?:\.\d{1,2})?$/.test(str)) return { ok: false, paise: null, reason: 'invalid-format' };
    const [intPart, fracPart = ''] = str.split('.');
    const paiseBig = BigInt(intPart) * 100n + BigInt(fracPart.padEnd(2, '0'));
    if (paiseBig < 0n || paiseBig > BigInt(maxPaise)) {
      return { ok: false, paise: null, reason: 'out-of-range' };
    }
    return { ok: true, paise: Number(paiseBig), reason: null };
  }

  function parseMilliGramsStrict(raw, maxMg = MAX_MG) {
    if (raw === null || raw === undefined) return { ok: false, mg: null, reason: 'missing' };
    if (typeof raw === 'number') {
      if (!Number.isFinite(raw) || raw < 0) return { ok: false, mg: null, reason: 'invalid-number' };
      const s = raw.toString();
      if (/[eE]/.test(s)) return { ok: false, mg: null, reason: 'invalid-number' };
      return parseMilliGramsStrict(s, maxMg);
    }
    const str = String(raw).trim();
    if (!str) return { ok: false, mg: null, reason: 'empty' };
    if (!/^\d+(?:\.\d{1,3})?$/.test(str)) return { ok: false, mg: null, reason: 'invalid-format' };
    const [intPart, fracPart = ''] = str.split('.');
    const mgBig = BigInt(intPart) * 1000n + BigInt(fracPart.padEnd(3, '0'));
    if (mgBig < 0n || mgBig > BigInt(maxMg)) {
      return { ok: false, mg: null, reason: 'out-of-range' };
    }
    return { ok: true, mg: Number(mgBig), reason: null };
  }

  function statesEqual(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function encodeScenarioHash(st) {
    if (statesEqual(st, DEFAULT_STATE)) return '#preset=default';
    const params = new URLSearchParams();
    params.set('cat', st.passengerCategory);
    params.set('mode', st.arrivalMode);
    params.set('ad', st.isAdult18Plus);
    params.set('gen', st.passengerGender);
    params.set('yr1', st.stayedAbroadOver1Year);
    params.set('jr', st.jewelleryDutyRegime);
    params.set('tvt', st.televisionType);
    params.set('gg', formatPaiseForInput(st.generalGoodsPaise));
    params.set('lp', formatPaiseForInput(st.laptopValuePaise));
    params.set('jg', formatMgForInput(st.jewelleryMg));
    params.set('jv', formatPaiseForInput(st.jewelleryValuePaise));
    params.set('tvv', formatPaiseForInput(st.televisionValuePaise));
    params.set('un', formatPaiseForInput(st.unaccompaniedPaise));
    return `#${params.toString()}`;
  }

  const ALLOWED_HASH_KEYS = Object.freeze({
    preset: true, cat: true, mode: true, ad: true, gen: true, yr1: true,
    jr: true, tvt: true, gg: true, lp: true, jg: true, jv: true, tvv: true, un: true
  });

  function parseScenarioHashStatus(hashStr) {
    if (!hashStr || hashStr === '#') return { status: 'none', state: null, reason: null };
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    if (!raw) return { status: 'none', state: null, reason: null };
    const pairs = raw.split('&');
    const seen = Object.create(null);
    for (const pair of pairs) {
      if (!pair) return { status: 'invalid', state: null, reason: 'empty-param' };
      const eq = pair.indexOf('=');
      if (eq <= 0) return { status: 'invalid', state: null, reason: 'malformed-param' };
      let k;
      let v;
      try {
        k = decodeURIComponent(pair.slice(0, eq).replace(/\+/g, ' '));
        v = decodeURIComponent(pair.slice(eq + 1).replace(/\+/g, ' '));
      } catch {
        return { status: 'invalid', state: null, reason: 'uri-decode-error' };
      }
      if (!Object.prototype.hasOwnProperty.call(ALLOWED_HASH_KEYS, k)) {
        return { status: 'invalid', state: null, reason: `unknown-param:${k}` };
      }
      if (Object.prototype.hasOwnProperty.call(seen, k)) {
        return { status: 'invalid', state: null, reason: `duplicate-param:${k}` };
      }
      seen[k] = v;
    }

    if (Object.prototype.hasOwnProperty.call(seen, 'preset')) {
      if (Object.keys(seen).length === 1 && seen.preset === 'default') {
        return { status: 'valid', state: { ...DEFAULT_STATE }, reason: null };
      }
      return { status: 'invalid', state: null, reason: 'invalid-preset' };
    }

    const next = { ...DEFAULT_STATE };
    if (Object.prototype.hasOwnProperty.call(seen, 'cat')) {
      if (!CATEGORIES.includes(seen.cat)) return { status: 'invalid', state: null, reason: 'invalid-cat' };
      next.passengerCategory = seen.cat;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'mode')) {
      if (!ARRIVAL_MODES.includes(seen.mode)) return { status: 'invalid', state: null, reason: 'invalid-mode' };
      next.arrivalMode = seen.mode;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'ad')) {
      if (!YES_NO.includes(seen.ad)) return { status: 'invalid', state: null, reason: 'invalid-ad' };
      next.isAdult18Plus = seen.ad;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'gen')) {
      if (!GENDERS.includes(seen.gen)) return { status: 'invalid', state: null, reason: 'invalid-gen' };
      next.passengerGender = seen.gen;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'yr1')) {
      if (!YES_NO.includes(seen.yr1)) return { status: 'invalid', state: null, reason: 'invalid-yr1' };
      next.stayedAbroadOver1Year = seen.yr1;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'jr')) {
      if (!JEWELLERY_REGIMES.includes(seen.jr)) return { status: 'invalid', state: null, reason: 'invalid-jr' };
      next.jewelleryDutyRegime = seen.jr;
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'tvt')) {
      if (!TV_TYPES.includes(seen.tvt)) return { status: 'invalid', state: null, reason: 'invalid-tvt' };
      next.televisionType = seen.tvt;
    }

    const moneyMap = [
      ['gg', 'generalGoodsPaise'],
      ['lp', 'laptopValuePaise'],
      ['jv', 'jewelleryValuePaise'],
      ['tvv', 'televisionValuePaise'],
      ['un', 'unaccompaniedPaise']
    ];
    for (const [hk, sk] of moneyMap) {
      if (Object.prototype.hasOwnProperty.call(seen, hk)) {
        const p = parseInrPaiseStrict(seen[hk]);
        if (!p.ok) return { status: 'invalid', state: null, reason: `invalid-${hk}` };
        next[sk] = p.paise;
      }
    }
    if (Object.prototype.hasOwnProperty.call(seen, 'jg')) {
      const p = parseMilliGramsStrict(seen.jg);
      if (!p.ok) return { status: 'invalid', state: null, reason: 'invalid-jg' };
      next.jewelleryMg = p.mg;
    }

    const check = computeInCustomsBaggage(next, { evaluationDate: '2026-07-01' });
    if (!check.ok) return { status: 'invalid', state: null, reason: check.reason };
    return { status: 'valid', state: next, reason: null };
  }

  function parseScenarioHash(hashStr) {
    const r = parseScenarioHashStatus(hashStr);
    return r.status === 'valid' ? r.state : null;
  }

  function fail(reason, errorField = null) {
    return { ok: false, actionsAllowed: false, reason, errorField };
  }

  const ALLOWED_INPUT_KEYS = new Set([
    'passengerCategory', 'arrivalMode', 'isAdult18Plus', 'passengerGender',
    'stayedAbroadOver1Year', 'jewelleryDutyRegime', 'televisionType',
    'generalGoodsInr', 'generalGoodsPaise',
    'laptopValueInr', 'laptopValuePaise',
    'jewelleryGrams', 'jewelleryMg',
    'jewelleryValueInr', 'jewelleryValuePaise',
    'televisionValueInr', 'televisionValuePaise',
    'unaccompaniedInr', 'unaccompaniedPaise'
  ]);

  function resolvePaiseField(input, inrKey, paiseKey, defaultVal) {
    const hasInr = Object.prototype.hasOwnProperty.call(input, inrKey);
    const hasPaise = Object.prototype.hasOwnProperty.call(input, paiseKey);
    if (hasInr && hasPaise) return { ok: false, reason: 'conflicting-keys', field: inrKey };
    if (hasInr) {
      const p = parseInrPaiseStrict(input[inrKey]);
      if (!p.ok) return { ok: false, reason: p.reason, field: inrKey };
      return { ok: true, value: BigInt(p.paise) };
    }
    if (hasPaise) {
      const v = input[paiseKey];
      if (typeof v === 'bigint') {
        if (v < 0n || v > BigInt(MAX_PAISE)) return { ok: false, reason: 'out-of-range', field: inrKey };
        return { ok: true, value: v };
      }
      if (!Number.isSafeInteger(v) || v < 0 || v > MAX_PAISE) {
        return { ok: false, reason: 'invalid-paise', field: inrKey };
      }
      return { ok: true, value: BigInt(v) };
    }
    return { ok: true, value: BigInt(defaultVal) };
  }

  function resolveMgField(input, gramsKey, mgKey, defaultVal) {
    const hasG = Object.prototype.hasOwnProperty.call(input, gramsKey);
    const hasMg = Object.prototype.hasOwnProperty.call(input, mgKey);
    if (hasG && hasMg) return { ok: false, reason: 'conflicting-keys', field: gramsKey };
    if (hasG) {
      const p = parseMilliGramsStrict(input[gramsKey]);
      if (!p.ok) return { ok: false, reason: p.reason, field: gramsKey };
      return { ok: true, value: BigInt(p.mg) };
    }
    if (hasMg) {
      const v = input[mgKey];
      if (typeof v === 'bigint') {
        if (v < 0n || v > BigInt(MAX_MG)) return { ok: false, reason: 'out-of-range', field: gramsKey };
        return { ok: true, value: v };
      }
      if (!Number.isSafeInteger(v) || v < 0 || v > MAX_MG) {
        return { ok: false, reason: 'invalid-mg', field: gramsKey };
      }
      return { ok: true, value: BigInt(v) };
    }
    return { ok: true, value: BigInt(defaultVal) };
  }

  function computeInCustomsBaggage(rawInput = {}, options = {}) {
    if (!rawInput || typeof rawInput !== 'object' || Array.isArray(rawInput)) {
      return fail('invalid-input-object');
    }
    if (Object.getOwnPropertySymbols(rawInput).length > 0) {
      return fail('unexpected-symbol-key');
    }
    for (const k of Object.keys(rawInput)) {
      if (!ALLOWED_INPUT_KEYS.has(k)) return fail(`unknown-field:${k}`, k);
    }

    const evaluationDate = options.evaluationDate || getKolkataTodayIso(new Date());
    if (!isValidIsoCalendarDate(evaluationDate)) {
      return fail('invalid-evaluation-date');
    }
    if (evaluationDate < LAW_META.effectiveFrom || evaluationDate > LAW_META.effectiveTo) {
      return fail('out-of-effective-window');
    }

    const passengerCategory = Object.prototype.hasOwnProperty.call(rawInput, 'passengerCategory')
      ? String(rawInput.passengerCategory) : DEFAULT_STATE.passengerCategory;
    if (!CATEGORIES.includes(passengerCategory)) return fail('invalid-enum', 'passengerCategory');

    const arrivalMode = Object.prototype.hasOwnProperty.call(rawInput, 'arrivalMode')
      ? String(rawInput.arrivalMode) : DEFAULT_STATE.arrivalMode;
    if (!ARRIVAL_MODES.includes(arrivalMode)) return fail('invalid-enum', 'arrivalMode');

    const isAdult18Plus = Object.prototype.hasOwnProperty.call(rawInput, 'isAdult18Plus')
      ? String(rawInput.isAdult18Plus) : DEFAULT_STATE.isAdult18Plus;
    if (!YES_NO.includes(isAdult18Plus)) return fail('invalid-enum', 'isAdult18Plus');

    const passengerGender = Object.prototype.hasOwnProperty.call(rawInput, 'passengerGender')
      ? String(rawInput.passengerGender) : DEFAULT_STATE.passengerGender;
    if (!GENDERS.includes(passengerGender)) return fail('invalid-enum', 'passengerGender');

    const stayedAbroadOver1Year = Object.prototype.hasOwnProperty.call(rawInput, 'stayedAbroadOver1Year')
      ? String(rawInput.stayedAbroadOver1Year) : DEFAULT_STATE.stayedAbroadOver1Year;
    if (!YES_NO.includes(stayedAbroadOver1Year)) return fail('invalid-enum', 'stayedAbroadOver1Year');

    const jewelleryDutyRegime = Object.prototype.hasOwnProperty.call(rawInput, 'jewelleryDutyRegime')
      ? String(rawInput.jewelleryDutyRegime) : DEFAULT_STATE.jewelleryDutyRegime;
    if (!JEWELLERY_REGIMES.includes(jewelleryDutyRegime)) return fail('invalid-enum', 'jewelleryDutyRegime');

    const televisionType = Object.prototype.hasOwnProperty.call(rawInput, 'televisionType')
      ? String(rawInput.televisionType) : DEFAULT_STATE.televisionType;
    if (!TV_TYPES.includes(televisionType)) return fail('invalid-enum', 'televisionType');

    const ggRes = resolvePaiseField(rawInput, 'generalGoodsInr', 'generalGoodsPaise', DEFAULT_STATE.generalGoodsPaise);
    if (!ggRes.ok) return fail(ggRes.reason, ggRes.field);
    const lpRes = resolvePaiseField(rawInput, 'laptopValueInr', 'laptopValuePaise', DEFAULT_STATE.laptopValuePaise);
    if (!lpRes.ok) return fail(lpRes.reason, lpRes.field);
    const jgRes = resolveMgField(rawInput, 'jewelleryGrams', 'jewelleryMg', DEFAULT_STATE.jewelleryMg);
    if (!jgRes.ok) return fail(jgRes.reason, jgRes.field);
    const jvRes = resolvePaiseField(rawInput, 'jewelleryValueInr', 'jewelleryValuePaise', DEFAULT_STATE.jewelleryValuePaise);
    if (!jvRes.ok) return fail(jvRes.reason, jvRes.field);
    const tvRes = resolvePaiseField(rawInput, 'televisionValueInr', 'televisionValuePaise', DEFAULT_STATE.televisionValuePaise);
    if (!tvRes.ok) return fail(tvRes.reason, tvRes.field);
    const unRes = resolvePaiseField(rawInput, 'unaccompaniedInr', 'unaccompaniedPaise', DEFAULT_STATE.unaccompaniedPaise);
    if (!unRes.ok) return fail(unRes.reason, unRes.field);

    const generalGoodsPaise = ggRes.value;
    const laptopValuePaise = lpRes.value;
    const jewelleryMg = jgRes.value;
    const jewelleryValuePaise = jvRes.value;
    const televisionValuePaise = tvRes.value;
    const unaccompaniedPaise = unRes.value;

    // Cross-field guards (exact parity with descriptor.json)
    if (passengerCategory === 'infant' && isAdult18Plus === '1') {
      return fail('infant-cannot-be-adult', 'isAdult18Plus');
    }
    if ((jewelleryMg > 0n) !== (jewelleryValuePaise > 0n)) {
      return fail('jewellery-weight-value-mismatch', 'jewelleryGrams');
    }
    if ((televisionType === 'none') !== (televisionValuePaise === 0n)) {
      return fail('television-type-value-mismatch', televisionType === 'none' ? 'televisionType' : 'televisionValueInr');
    }

    // Step 1: Admissible GFA (Rule 5, Rule 11(2), Circular 04/2026 Annexure-B)
    let gfaPaise = 0n;
    if (arrivalMode === 'air_or_sea') {
      if (passengerCategory === 'resident_or_indian_origin' || passengerCategory === 'foreigner_long_term') {
        gfaPaise = 7500000n;
      } else if (passengerCategory === 'foreign_tourist') {
        gfaPaise = 2500000n;
      } else if (passengerCategory === 'crew') {
        gfaPaise = 250000n;
      }
    }

    // Step 2: 1 New Laptop Exemption (Rule 5 Proviso 3)
    const isLaptopExemptEligible = (arrivalMode === 'air_or_sea') &&
      (isAdult18Plus === '1') &&
      (passengerCategory !== 'crew') &&
      (passengerCategory !== 'infant');
    const laptopExemptPaise = isLaptopExemptEligible ? laptopValuePaise : 0n;
    const laptopToGeneralPaise = (isLaptopExemptEligible || passengerCategory === 'crew') ? 0n : laptopValuePaise;

    // Step 3: General Pool vs. GFA
    const totalGeneralPoolPaise = generalGoodsPaise + laptopToGeneralPaise;
    const gfaUsedPaise = totalGeneralPoolPaise < gfaPaise ? totalGeneralPoolPaise : gfaPaise;
    const gfaRemainingPaise = gfaPaise - gfaUsedPaise;
    const dutiableGeneralPaise = totalGeneralPoolPaise > gfaPaise ? totalGeneralPoolPaise - gfaPaise : 0n;

    // Step 4: Rule 6 Weight-Only Jewellery Allowance
    const isJewelleryAllowanceEligible = (arrivalMode === 'air_or_sea') &&
      (passengerCategory === 'resident_or_indian_origin') &&
      (stayedAbroadOver1Year === '1');
    const jewelleryAllowanceMg = isJewelleryAllowanceEligible
      ? (passengerGender === 'female' ? 40000n : 20000n)
      : 0n;
    const exemptJewelleryMg = jewelleryMg < jewelleryAllowanceMg ? jewelleryMg : jewelleryAllowanceMg;
    const excessJewelleryMg = jewelleryMg > jewelleryAllowanceMg ? jewelleryMg - jewelleryAllowanceMg : 0n;

    const dutiableJewelleryDisplayPaise = (excessJewelleryMg > 0n && jewelleryMg > 0n)
      ? (2n * jewelleryValuePaise * excessJewelleryMg + jewelleryMg) / (2n * jewelleryMg)
      : 0n;

    const dutiableTelevisionPaise = televisionValuePaise;
    const dutiableUnaccompaniedPaise = unaccompaniedPaise;
    const tvRatePct = televisionType === 'flat_panel_lcd_led_plasma'
      ? 70n
      : (televisionType === 'other_eligible_35pct' ? 35n : (televisionType === 'unconfirmed' && dutiableTelevisionPaise > 0n ? null : 0n));

    // Step 5: Review / Restriction Gates
    let assessmentStatus = 'CALCULATED';
    if (passengerCategory === 'crew' && (dutiableGeneralPaise > 0n || laptopValuePaise > 0n || jewelleryMg > 0n || dutiableTelevisionPaise > 0n || dutiableUnaccompaniedPaise > 0n)) {
      assessmentStatus = 'CREW_RESTRICTED_REVIEW';
    } else if (dutiableTelevisionPaise > 0n && televisionType === 'unconfirmed') {
      assessmentStatus = 'CUSTOMS_ASSESSMENT_REQUIRED';
    } else if (excessJewelleryMg > 0n && jewelleryDutyRegime === 'possible_concessional_review') {
      assessmentStatus = 'SPECIAL_DUTY_REVIEW_REQUIRED';
    }

    const dutyCalculable = assessmentStatus === 'CALCULATED';
    let bcdInr = null;
    let swsInr = null;
    let igstInr = null;
    let totalDutyInr = null;

    if (dutyCalculable) {
      // Single final §154A nearest-rupee half-up rounding over exact unrounded rational fraction
      const nonJewelNum = (dutiableGeneralPaise * 35n) + (dutiableUnaccompaniedPaise * 35n) + (dutiableTelevisionPaise * tvRatePct);
      let totalNum = nonJewelNum;
      let commonDen = 10000n;
      if (excessJewelleryMg > 0n && jewelleryMg > 0n) {
        totalNum = nonJewelNum * jewelleryMg + jewelleryValuePaise * excessJewelleryMg * 35n;
        commonDen = jewelleryMg * 10000n;
      }
      const roundedRupees = (2n * totalNum + commonDen) / (2n * commonDen);
      bcdInr = Number(roundedRupees);
      swsInr = 0;
      igstInr = 0;
      totalDutyInr = bcdInr;
    }

    // Step 6: Red Channel vs Green Channel (15/2026-Customs (N.T.) Regs. 3 & 5)
    const hasDeclarationTrigger = !dutyCalculable ||
      dutiableGeneralPaise > 0n ||
      excessJewelleryMg > 0n ||
      dutiableTelevisionPaise > 0n ||
      dutiableUnaccompaniedPaise > 0n;
    const channel = hasDeclarationTrigger ? 'RED_CHANNEL' : 'GREEN_CHANNEL';

    return {
      ok: true,
      actionsAllowed: true,
      reason: null,
      errorField: null,
      ruleSetId: LAW_META.ruleSetId,
      evaluationDate,
      gfaPaise: Number(gfaPaise),
      isLaptopExemptEligible,
      laptopExemptPaise: Number(laptopExemptPaise),
      totalGeneralPoolPaise: Number(totalGeneralPoolPaise),
      gfaUsedPaise: Number(gfaUsedPaise),
      gfaRemainingPaise: Number(gfaRemainingPaise),
      dutiableGeneralPaise: Number(dutiableGeneralPaise),
      isJewelleryAllowanceEligible,
      jewelleryAllowanceMg: Number(jewelleryAllowanceMg),
      exemptJewelleryMg: Number(exemptJewelleryMg),
      excessJewelleryMg: Number(excessJewelleryMg),
      dutiableJewelleryDisplayPaise: Number(dutiableJewelleryDisplayPaise),
      dutiableTelevisionPaise: Number(dutiableTelevisionPaise),
      tvRatePct: tvRatePct === null ? null : Number(tvRatePct),
      dutiableUnaccompaniedPaise: Number(dutiableUnaccompaniedPaise),
      assessmentStatus,
      dutyCalculable,
      bcdInr,
      swsInr,
      igstInr,
      totalDutyInr,
      channel,
      totalDeclaredPaise: Number(generalGoodsPaise + laptopValuePaise + jewelleryValuePaise + televisionValuePaise + unaccompaniedPaise)
    };
  }

  function evaluateRuntimeWithDrafts(runtimeState, drafts = {}, options = {}) {
    const draftKeys = Object.keys(drafts || {});
    if (draftKeys.length > 0) {
      return fail('invalid-draft', draftKeys[0]);
    }
    return computeInCustomsBaggage(runtimeState, options);
  }

  const api = Object.freeze({
    LAW_META,
    DEFAULT_STATE,
    SCENARIO_PRESETS,
    CATEGORIES,
    ARRIVAL_MODES,
    GENDERS,
    JEWELLERY_REGIMES,
    TV_TYPES,
    isValidIsoCalendarDate,
    getKolkataTodayIso,
    isLawReviewDue,
    fmtInrPaise,
    fmtInrRupees,
    formatPaiseForInput,
    formatMgForInput,
    fmtGramsFromMg,
    parseInrPaiseStrict,
    parseMilliGramsStrict,
    encodeScenarioHash,
    parseScenarioHash,
    parseScenarioHashStatus,
    computeInCustomsBaggage,
    evaluateRuntimeWithDrafts
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.InCustomsBaggageCalc = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
