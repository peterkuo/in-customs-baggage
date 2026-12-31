'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof InCustomsBaggageCalc !== 'undefined' ? InCustomsBaggageCalc : null);
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);

if (!calcMod || !CK) {
  throw new Error('InCustomsBaggageCalc (calc.js) and CalculatorKit (calc-kit.js) must be loaded before app.js');
}

const {
  LAW_META,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  CATEGORIES,
  ARRIVAL_MODES,
  GENDERS,
  JEWELLERY_REGIMES,
  TV_TYPES,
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
  parseScenarioHashStatus,
  computeInCustomsBaggage,
  evaluateRuntimeWithDrafts
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const OPTIN_KEY = 'in-customs-baggage.storageOptIn';
  const OPTIN_GEN_KEY = 'in-customs-baggage.storageOptInGen';
  const STORAGE_V2_KEY = 'in-customs-baggage.state.v2';
  const STORAGE_V1_KEY = 'in-customs-baggage.state.v1';
  const STORAGE_MIRROR_KEY = 'in-customs-baggage.state.v2.mirror';
  const LANG_KEY = 'in-customs-baggage.language';

  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroTotalOut', 'heroSubOut',
    'barDeclaredVal', 'barExemptVal', 'barDutiableVal', 'barDutyVal',
    'gfaOut', 'gfaSub',
    'laptopOut', 'laptopSub',
    'jewelOut', 'jewelSub',
    'dutyBreakOut', 'dutyBreakSub',
    'rowGfaOut', 'rowGeneralDutiableOut', 'rowLaptopExemptOut',
    'rowJewelAllowanceOut', 'rowJewelExcessOut', 'rowTvOut',
    'rowUnaccOut', 'rowChannelOut',
    'traceRuleVal'
  ]);

  const YES_NO = ['0', '1'];

  // Strict V2 schema: int types only (enum indices + paise/mg integers)
  const SCHEMA_SPEC = Object.freeze({
    catIdx: { type: 'int', min: 0, max: CATEGORIES.length - 1, default: 0 },
    modeIdx: { type: 'int', min: 0, max: ARRIVAL_MODES.length - 1, default: 0 },
    adultIdx: { type: 'int', min: 0, max: 1, default: 1 },
    genderIdx: { type: 'int', min: 0, max: GENDERS.length - 1, default: 1 },
    stay1YrIdx: { type: 'int', min: 0, max: 1, default: 0 },
    jewelRegimeIdx: { type: 'int', min: 0, max: JEWELLERY_REGIMES.length - 1, default: 0 },
    tvTypeIdx: { type: 'int', min: 0, max: TV_TYPES.length - 1, default: 0 },
    generalGoodsPaise: { type: 'int', min: 0, max: 5000000000, default: DEFAULT_STATE.generalGoodsPaise, v2String: true },
    laptopValuePaise: { type: 'int', min: 0, max: 5000000000, default: DEFAULT_STATE.laptopValuePaise, v2String: true },
    jewelleryMg: { type: 'int', min: 0, max: 10000000, default: DEFAULT_STATE.jewelleryMg, v2String: true },
    jewelleryValuePaise: { type: 'int', min: 0, max: 5000000000, default: DEFAULT_STATE.jewelleryValuePaise, v2String: true },
    televisionValuePaise: { type: 'int', min: 0, max: 5000000000, default: DEFAULT_STATE.televisionValuePaise, v2String: true },
    unaccompaniedPaise: { type: 'int', min: 0, max: 5000000000, default: DEFAULT_STATE.unaccompaniedPaise, v2String: true }
  });
  const stateSchema = CK.createStrictStateSchema(SCHEMA_SPEC);

  function toSchemaState(st) {
    return {
      catIdx: Math.max(0, CATEGORIES.indexOf(st.passengerCategory)),
      modeIdx: Math.max(0, ARRIVAL_MODES.indexOf(st.arrivalMode)),
      adultIdx: st.isAdult18Plus === '1' ? 1 : 0,
      genderIdx: Math.max(0, GENDERS.indexOf(st.passengerGender)),
      stay1YrIdx: st.stayedAbroadOver1Year === '1' ? 1 : 0,
      jewelRegimeIdx: Math.max(0, JEWELLERY_REGIMES.indexOf(st.jewelleryDutyRegime)),
      tvTypeIdx: Math.max(0, TV_TYPES.indexOf(st.televisionType)),
      generalGoodsPaise: st.generalGoodsPaise,
      laptopValuePaise: st.laptopValuePaise,
      jewelleryMg: st.jewelleryMg,
      jewelleryValuePaise: st.jewelleryValuePaise,
      televisionValuePaise: st.televisionValuePaise,
      unaccompaniedPaise: st.unaccompaniedPaise
    };
  }

  function fromSchemaState(sc) {
    return {
      passengerCategory: CATEGORIES[sc.catIdx] || DEFAULT_STATE.passengerCategory,
      arrivalMode: ARRIVAL_MODES[sc.modeIdx] || DEFAULT_STATE.arrivalMode,
      isAdult18Plus: YES_NO[sc.adultIdx] || DEFAULT_STATE.isAdult18Plus,
      passengerGender: GENDERS[sc.genderIdx] || DEFAULT_STATE.passengerGender,
      stayedAbroadOver1Year: YES_NO[sc.stay1YrIdx] || DEFAULT_STATE.stayedAbroadOver1Year,
      jewelleryDutyRegime: JEWELLERY_REGIMES[sc.jewelRegimeIdx] || DEFAULT_STATE.jewelleryDutyRegime,
      televisionType: TV_TYPES[sc.tvTypeIdx] || DEFAULT_STATE.televisionType,
      generalGoodsPaise: sc.generalGoodsPaise,
      laptopValuePaise: sc.laptopValuePaise,
      jewelleryMg: sc.jewelleryMg,
      jewelleryValuePaise: sc.jewelleryValuePaise,
      televisionValuePaise: sc.televisionValuePaise,
      unaccompaniedPaise: sc.unaccompaniedPaise
    };
  }

  function validateV2StorageStrict(parsed) {
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false;
    if (!stateSchema.isValidV2(parsed)) return false;
    const payload = (parsed.data && typeof parsed.data === 'object') ? parsed.data : parsed;
    const expectedKeys = Object.keys(SCHEMA_SPEC);
    const actualKeys = Object.keys(payload).filter(k => k !== 'v' && k !== 'schemaVersion');
    if (actualKeys.length !== expectedKeys.length) return false;
    for (const k of expectedKeys) {
      if (!Object.prototype.hasOwnProperty.call(payload, k)) return false;
    }
    return true;
  }

  let currentLang = typeof detectLanguage === 'function'
    ? detectLanguage(typeof navigator !== 'undefined' ? (navigator.languages || [navigator.language]) : ['hi'])
    : 'hi';
  let storageOptIn = false;
  let optInGen = null;
  let knownOptInGen = null;
  let lastKnownV2Known = false;
  let lastKnownV2Raw = null;
  let pendingClear = false;
  let clearedV2Known = false;
  let pendingClearExpectedV2Raw = null;
  let storageCorruptError = false;
  let corruptSeenGen = null;
  let corruptSeenRawKnown = false;
  let corruptSeenRaw = null;
  let storageBannerMode = 'none';
  let shareIncludeScenario = false;
  let state = { ...DEFAULT_STATE };
  let cleanSnapshotState = { ...DEFAULT_STATE };
  let dirtyUnsaved = false;
  let drafts = {};
  let editingDomId = null;
  let activeHashError = null;
  let lastValidResult = null;
  let toastUndoSnapshot = null;
  let toastTimer = null;
  let midnightTimer = null;
  let lastEvaluatedDate = null;
  let printDetailsState = null;

  function statesMatch(a, b) {
    for (const k of Object.keys(DEFAULT_STATE)) {
      if (a[k] !== b[k]) return false;
    }
    return true;
  }

  function recomputeDirtyUnsaved() {
    dirtyUnsaved = !storageOptIn && !statesMatch(state, cleanSnapshotState);
  }

  function todayEvaluationDate() {
    return getKolkataTodayIso(new Date());
  }

  function t(key) {
    const dict = (typeof messages !== 'undefined' && (messages[currentLang] || messages.hi)) || {};
    return dict[key] ?? '';
  }

  function applyLocaleTexts() {
    document.documentElement.lang = currentLang === 'hi' ? 'hi-IN' : 'en';
    for (const node of document.querySelectorAll('[data-text]')) {
      const k = node.getAttribute('data-text');
      if (k) node.textContent = t(k);
    }
    for (const node of document.querySelectorAll('[data-aria-label]')) {
      const k = node.getAttribute('data-aria-label');
      if (k) node.setAttribute('aria-label', t(k));
    }
    if (storageBannerMode !== 'none') updateStorageBanner(storageBannerMode);
  }

  function safeGetStorageItem(key) {
    try {
      return { ok: true, value: localStorage.getItem(key) };
    } catch {
      return { ok: false, value: null };
    }
  }

  function newGenToken() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const b = new Uint8Array(16);
      crypto.getRandomValues(b);
      b[6] = (b[6] & 0x0f) | 0x40;
      b[8] = (b[8] & 0x3f) | 0x80;
      const hex = [...b].map(x => x.toString(16).padStart(2, '0')).join('');
      return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    }
    return '00000000-0000-4000-8000-000000000000';
  }

  function updateStorageBanner(mode) {
    storageBannerMode = mode;
    const banner = el('storageBanner');
    const txt = el('storageBannerText');
    const btn = el('recoverStorageBtn');
    if (!banner) return;
    if (mode === 'none') {
      banner.hidden = true;
      return;
    }
    if (mode === 'corrupt') {
      if (txt) txt.textContent = t('storageRecoveryMsg');
      if (btn) btn.textContent = t('storageRecoverBtn');
      banner.hidden = false;
    } else if (mode === 'conflict') {
      if (txt) txt.textContent = t('storageConflictMsg');
      if (btn) btn.textContent = t('storageDismissBtn');
      banner.hidden = false;
    }
  }

  // Fail-Fast clearAllAppStorage(): delete data keys FIRST; update pendingClearExpectedV2Raw = null immediately after V2 removal succeeds!
  function clearAllAppStorage() {
    try {
      localStorage.removeItem(STORAGE_V2_KEY);
      clearedV2Known = true;
      pendingClearExpectedV2Raw = null;
    } catch {
      const postV2 = safeGetStorageItem(STORAGE_V2_KEY);
      clearedV2Known = postV2.ok;
      pendingClearExpectedV2Raw = postV2.ok ? postV2.value : null;
      return false;
    }
    for (const k of [STORAGE_V1_KEY, STORAGE_MIRROR_KEY, LANG_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    for (const k of [OPTIN_KEY, OPTIN_GEN_KEY]) {
      try {
        localStorage.removeItem(k);
      } catch {
        return false;
      }
    }
    return true;
  }

  function createGatedAdapter(ctrlGen) {
    return {
      writeV2(v2Obj) {
        if (!ctrlGen || pendingClear) return { ok: false, reason: 'blocked-write' };
        const liveOptRes = safeGetStorageItem(OPTIN_KEY);
        const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
        if (!liveOptRes.ok || !liveGenRes.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (liveOptRes.value !== '1' || liveGenRes.value !== ctrlGen) {
          return { ok: false, reason: 'stale-gen' };
        }
        const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
        if (!liveV2Res.ok) {
          return { ok: false, reason: 'storage-read-error' };
        }
        if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
          return { ok: false, reason: 'stale-v2-conflict' };
        }
        try {
          const serialized = JSON.stringify(v2Obj);
          localStorage.setItem(STORAGE_V2_KEY, serialized);
          lastKnownV2Known = true;
          lastKnownV2Raw = serialized;
          return { ok: true, reason: null };
        } catch (err) {
          return { ok: false, reason: 'quota-error', err };
        }
      }
    };
  }

  let historyStack = null;

  function syncUndoButtons() {
    if (!historyStack) return;
    if (el('undoStepBtn')) el('undoStepBtn').disabled = !historyStack.canUndo();
    if (el('redoStepBtn')) el('redoStepBtn').disabled = !historyStack.canRedo();
  }

  function clearAllHistory(cleanState = state) {
    toastUndoSnapshot = null;
    if (el('undoBtn')) el('undoBtn').hidden = true;
    if (historyStack) historyStack.clear({ state: { ...cleanState }, drafts: {} });
    syncUndoButtons();
  }

  // Retain baseline knownOptInGen & lastKnownV2Known/lastKnownV2Raw even after revocation, and mark dirtyUnsaved = true!
  function handleCrossTabRevoke() {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (liveGenRes.ok) knownOptInGen = liveGenRes.value;
    if (liveV2Res.ok) {
      lastKnownV2Known = true;
      lastKnownV2Raw = liveV2Res.value;
    } else {
      lastKnownV2Known = false;
      lastKnownV2Raw = null;
    }
    storageOptIn = false;
    optInGen = null;
    pendingClear = false;
    clearedV2Known = false;
    pendingClearExpectedV2Raw = null;
    dirtyUnsaved = true;
    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
    clearAllHistory(state);
    updateStorageBanner('conflict');
  }

  function saveStateIfOptIn() {
    if (!storageOptIn || !optInGen || pendingClear || !lastValidResult || !lastValidResult.ok || activeHashError || storageCorruptError || Object.keys(drafts).length > 0) return true;
    const adapter = createGatedAdapter(optInGen);
    const res = adapter.writeV2(stateSchema.runtimeToV2(toSchemaState(state)));
    if (!res.ok && (res.reason === 'stale-gen' || res.reason === 'stale-v2-conflict')) {
      handleCrossTabRevoke();
      return false;
    }
    if (!res.ok) {
      storageOptIn = false;
      dirtyUnsaved = true;
      if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', 'false');
      showToast(t('toastSaveFailed'));
      return false;
    }
    cleanSnapshotState = { ...state };
    dirtyUnsaved = false;
    return true;
  }

  function enterBootCorruptRecovery(genVal, rawVal, rawKnown) {
    storageCorruptError = true;
    corruptSeenGen = genVal;
    corruptSeenRawKnown = Boolean(rawKnown);
    corruptSeenRaw = rawKnown ? rawVal : null;
    lastKnownV2Known = Boolean(rawKnown);
    lastKnownV2Raw = rawKnown ? rawVal : null;
    knownOptInGen = genVal;
    storageOptIn = false;
    optInGen = genVal;
    updateStorageBanner('corrupt');
  }

  function loadInitialStorageAndHash() {
    const optRes = safeGetStorageItem(OPTIN_KEY);
    const initGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const initRawRes = safeGetStorageItem(STORAGE_V2_KEY);
    // Retain baseline even when unopted-in
    if (initGenRes.ok) knownOptInGen = initGenRes.value;
    if (initRawRes.ok) {
      lastKnownV2Known = true;
      lastKnownV2Raw = initRawRes.value;
    }

    if (!optRes.ok) {
      enterBootCorruptRecovery(null, null, false);
    } else if (optRes.value === '1') {
      if (!initGenRes.ok || !initRawRes.ok || !initGenRes.value || initRawRes.value === null) {
        enterBootCorruptRecovery(initGenRes.ok ? initGenRes.value : null, initRawRes.ok ? initRawRes.value : null, initRawRes.ok);
      } else {
        const bootGen = initGenRes.value;
        const langRes = safeGetStorageItem(LANG_KEY);
        if (langRes.ok && (langRes.value === 'hi' || langRes.value === 'en')) {
          currentLang = langRes.value;
        }
        try {
          const parsed = JSON.parse(initRawRes.value);
          if (validateV2StorageStrict(parsed)) {
            const candidate = fromSchemaState(stateSchema.v2ToRuntime(parsed));
            if (computeInCustomsBaggage(candidate, { evaluationDate: '2026-07-01' }).ok) {
              state = candidate;
              cleanSnapshotState = { ...candidate };
              storageOptIn = true;
              optInGen = bootGen;
              knownOptInGen = bootGen;
              lastKnownV2Known = true;
              lastKnownV2Raw = initRawRes.value;
            } else {
              enterBootCorruptRecovery(bootGen, initRawRes.value, true);
            }
          } else {
            enterBootCorruptRecovery(bootGen, initRawRes.value, true);
          }
        } catch {
          enterBootCorruptRecovery(bootGen, initRawRes.value, true);
        }
      }
    }

    const initHash = parseScenarioHashStatus(location.hash);
    if (initHash.status === 'invalid') {
      activeHashError = initHash.reason || 'invalid-hash';
      state = { ...DEFAULT_STATE };
    } else if (initHash.status === 'valid' && initHash.state) {
      state = { ...initHash.state };
    }
    recomputeDirtyUnsaved();
  }

  loadInitialStorageAndHash();

  historyStack = CK.createHistoryStack({
    limit: 50,
    initial: { state: { ...state }, drafts: {} }
  });

  function showToast(msg, { withUndo = false } = {}) {
    const toast = el('toast');
    const txt = el('toastText');
    const uBtn = el('undoBtn');
    if (!toast || !txt) return;
    txt.textContent = String(msg ?? '');
    if (uBtn) uBtn.hidden = !withUndo;
    if (typeof toast.showPopover === 'function') {
      try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, 3000);
  }

  function clearStaleHashOnUserAction() {
    if (activeHashError) activeHashError = null;
    if (typeof history !== 'undefined' && typeof history.replaceState === 'function' && location.hash) {
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch {}
    }
  }

  const PRESET_BTN_MAP = [
    ['returningResident', 'presetResidentBtn'],
    ['femaleGoldDutyFree', 'presetFemaleGoldBtn'],
    ['flatPanelTv70', 'presetFlatTvBtn'],
    ['foreignTourist', 'presetTouristBtn']
  ];

  function syncControlsFromState(errorField = null) {
    const syncSelect = (domId, key, val) => {
      const sel = el(domId);
      if (!sel) return;
      sel.value = String(val);
      const isBad = errorField === key;
      sel.classList.toggle('is-invalid', isBad);
      sel.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    const syncMoney = (domId, draftKey, paiseVal) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey) || errorField === draftKey;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatPaiseForInput(paiseVal);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    const syncMg = (domId, draftKey, mgVal) => {
      const inp = el(domId);
      if (!inp) return;
      const isBad = Object.prototype.hasOwnProperty.call(drafts, draftKey) || errorField === draftKey;
      if (editingDomId !== domId && !Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatMgForInput(mgVal);
      }
      inp.classList.toggle('is-invalid', isBad);
      inp.setAttribute('aria-invalid', isBad ? 'true' : 'false');
    };

    syncSelect('passengerCategoryIn', 'passengerCategory', state.passengerCategory);
    syncSelect('arrivalModeIn', 'arrivalMode', state.arrivalMode);
    syncSelect('isAdult18PlusIn', 'isAdult18Plus', state.isAdult18Plus);
    syncSelect('passengerGenderIn', 'passengerGender', state.passengerGender);
    syncSelect('stayedAbroadOver1YearIn', 'stayedAbroadOver1Year', state.stayedAbroadOver1Year);
    syncSelect('jewelleryDutyRegimeIn', 'jewelleryDutyRegime', state.jewelleryDutyRegime);
    syncSelect('televisionTypeIn', 'televisionType', state.televisionType);

    syncMoney('generalGoodsIn', 'generalGoodsInr', state.generalGoodsPaise);
    syncMoney('laptopValueIn', 'laptopValueInr', state.laptopValuePaise);
    syncMg('jewelleryGramsIn', 'jewelleryGrams', state.jewelleryMg);
    syncMoney('jewelleryValueIn', 'jewelleryValueInr', state.jewelleryValuePaise);
    syncMoney('televisionValueIn', 'televisionValueInr', state.televisionValuePaise);
    syncMoney('unaccompaniedIn', 'unaccompaniedInr', state.unaccompaniedPaise);

    if (el('saveLocalBtn')) el('saveLocalBtn').setAttribute('aria-pressed', storageOptIn ? 'true' : 'false');
    if (el('shareIncludeScenarioBtn')) el('shareIncludeScenarioBtn').setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');

    const hasDraft = Object.keys(drafts).length > 0;
    for (const [presetKey, btnId] of PRESET_BTN_MAP) {
      el(btnId)?.classList.toggle('is-active', !activeHashError && !hasDraft && statesMatch(state, SCENARIO_PRESETS[presetKey]));
    }
  }

  function setRetracted(message, errorField = null) {
    lastValidResult = null;
    syncControlsFromState(errorField);
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    const pill = el('statusPill');
    if (pill) {
      pill.textContent = t('statusInvalid');
      pill.dataset.status = 'error';
    }
    for (const id of ['barDeclaredFill', 'barExemptFill', 'barDutiableFill', 'barDutyFill']) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    const msgEl = el('validationMsg');
    if (msgEl) {
      msgEl.textContent = message;
      msgEl.hidden = false;
    }
    if (el('policyNotice')) el('policyNotice').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = true;
    }
  }

  function errorMessageForReason(reason) {
    switch (reason) {
      case 'infant-cannot-be-adult': return t('errInfantAdult');
      case 'jewellery-weight-value-mismatch': return t('errJewelPair');
      case 'television-type-value-mismatch': return t('errTvPair');
      case 'out-of-effective-window':
      case 'no-matching-rule-set':
      case 'date-outside-all-rulesets': return t('errOutOfWindow');
      default: return t('errInvalidInput');
    }
  }

  function render() {
    try {
      if (el('lawReview')) el('lawReview').hidden = !isLawReviewDue(new Date());
      if (el('version') && typeof RELEASE !== 'undefined') el('version').textContent = RELEASE;
    } catch { /* ignore */ }

    if (storageCorruptError) {
      setRetracted(t('errCorruptStorage'));
      return false;
    }
    if (activeHashError) {
      setRetracted(t('errInvalidHash'));
      return false;
    }

    const liveDate = todayEvaluationDate();
    lastEvaluatedDate = liveDate;
    const res = evaluateRuntimeWithDrafts(state, drafts, { evaluationDate: liveDate });
    if (!res.ok || !res.actionsAllowed) {
      setRetracted(errorMessageForReason(res.reason), res.errorField);
      return false;
    }

    syncControlsFromState(null);
    lastValidResult = res;
    if (el('validationMsg')) el('validationMsg').hidden = true;
    for (const id of ['copySummaryBtn', 'exportCsvBtn', 'printBtn', 'shareBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = false;
    }

    const dutiableTotalPaise = res.dutiableGeneralPaise + res.dutiableJewelleryDisplayPaise +
      res.dutiableTelevisionPaise + res.dutiableUnaccompaniedPaise;
    const exemptJewelPaise = Math.max(0, state.jewelleryValuePaise - res.dutiableJewelleryDisplayPaise);
    const totalExemptPaise = res.gfaUsedPaise + res.laptopExemptPaise + exemptJewelPaise;

    const pill = el('statusPill');
    const pNotice = el('policyNotice');

    if (res.dutyCalculable) {
      if (el('heroTotalOut')) el('heroTotalOut').textContent = fmtInrRupees(res.totalDutyInr);
      if (el('heroSubOut')) {
        el('heroSubOut').textContent = currentLang === 'hi'
          ? `BCD ${fmtInrRupees(res.bcdInr)} · SWS ₹ 0 · IGST ₹ 0 · कर-योग्य ${fmtInrPaise(dutiableTotalPaise)}`
          : `BCD ${fmtInrRupees(res.bcdInr)} · SWS ₹ 0 · IGST ₹ 0 · Dutiable ${fmtInrPaise(dutiableTotalPaise)}`;
      }
      if (pill) {
        if (res.channel === 'GREEN_CHANNEL') {
          pill.textContent = t('statusGreen');
          pill.dataset.status = 'ok';
          if (pNotice) { pNotice.textContent = t('policyNoticeGreen'); pNotice.hidden = false; }
        } else if (res.totalDutyInr === 0) {
          pill.textContent = t('statusRedZeroDuty');
          pill.dataset.status = 'info';
          if (pNotice) { pNotice.textContent = t('policyNoticeRedZero'); pNotice.hidden = false; }
        } else {
          pill.textContent = t('statusRedTax');
          pill.dataset.status = 'warn';
          if (pNotice) { pNotice.textContent = t('policyNoticeRed'); pNotice.hidden = false; }
        }
      }
    } else {
      if (el('heroTotalOut')) el('heroTotalOut').textContent = currentLang === 'hi' ? 'समीक्षा आवश्यक' : 'Review Required';
      if (el('heroSubOut')) {
        el('heroSubOut').textContent = `${res.assessmentStatus} · ${res.channel}`;
      }
      if (pill) {
        pill.dataset.status = 'error';
        if (res.assessmentStatus === 'CREW_RESTRICTED_REVIEW') {
          pill.textContent = t('statusCrewReview');
          if (pNotice) { pNotice.textContent = t('policyNoticeCrew'); pNotice.hidden = false; }
        } else if (res.assessmentStatus === 'SPECIAL_DUTY_REVIEW_REQUIRED') {
          pill.textContent = t('statusSpecialReview');
          if (pNotice) { pNotice.textContent = t('policyNoticeSpecialJewel'); pNotice.hidden = false; }
        } else {
          pill.textContent = t('statusTvReview');
          if (pNotice) { pNotice.textContent = t('policyNoticeTvReview'); pNotice.hidden = false; }
        }
      }
    }

    const dutyPaiseForBar = res.dutyCalculable ? res.totalDutyInr * 100 : 0;
    const maxBar = Math.max(res.totalDeclaredPaise, totalExemptPaise, dutiableTotalPaise, dutyPaiseForBar, 1);
    const pct = v => `${Math.min(100, Math.round((v / maxBar) * 100))}%`;
    if (el('barDeclaredFill')) el('barDeclaredFill').style.width = pct(res.totalDeclaredPaise);
    if (el('barExemptFill')) el('barExemptFill').style.width = pct(totalExemptPaise);
    if (el('barDutiableFill')) el('barDutiableFill').style.width = pct(dutiableTotalPaise);
    if (el('barDutyFill')) el('barDutyFill').style.width = pct(dutyPaiseForBar);

    if (el('barDeclaredVal')) el('barDeclaredVal').textContent = fmtInrPaise(res.totalDeclaredPaise);
    if (el('barExemptVal')) el('barExemptVal').textContent = fmtInrPaise(totalExemptPaise);
    if (el('barDutiableVal')) el('barDutiableVal').textContent = fmtInrPaise(dutiableTotalPaise);
    if (el('barDutyVal')) el('barDutyVal').textContent = res.dutyCalculable ? fmtInrRupees(res.totalDutyInr) : '—';

    if (el('gfaOut')) el('gfaOut').textContent = fmtInrPaise(res.gfaPaise);
    if (el('gfaSub')) {
      el('gfaSub').textContent = currentLang === 'hi'
        ? `उपयोग: ${fmtInrPaise(res.gfaUsedPaise)} · शेष: ${fmtInrPaise(res.gfaRemainingPaise)}`
        : `Used: ${fmtInrPaise(res.gfaUsedPaise)} · Left: ${fmtInrPaise(res.gfaRemainingPaise)}`;
    }

    if (el('laptopOut')) el('laptopOut').textContent = fmtInrPaise(res.laptopExemptPaise);
    if (el('laptopSub')) {
      el('laptopSub').textContent = res.isLaptopExemptEligible
        ? (currentLang === 'hi' ? 'नियम 5 · GFA के अतिरिक्त' : 'Rule 5 · Over & above GFA')
        : (currentLang === 'hi' ? 'अपात्र (<18 / क्रू / भूमि सीमा)' : 'Ineligible (<18 / crew / land)');
    }

    if (el('jewelOut')) el('jewelOut').textContent = fmtGramsFromMg(res.exemptJewelleryMg);
    if (el('jewelSub')) {
      el('jewelSub').textContent = currentLang === 'hi'
        ? `सीमा: ${fmtGramsFromMg(res.jewelleryAllowanceMg)} · अतिरिक्त: ${fmtGramsFromMg(res.excessJewelleryMg)}`
        : `Cap: ${fmtGramsFromMg(res.jewelleryAllowanceMg)} · Excess: ${fmtGramsFromMg(res.excessJewelleryMg)}`;
    }

    if (el('dutyBreakOut')) el('dutyBreakOut').textContent = res.dutyCalculable ? fmtInrRupees(res.totalDutyInr) : '—';
    if (el('dutyBreakSub')) {
      el('dutyBreakSub').textContent = res.dutyCalculable
        ? (res.tvRatePct === 70 ? '35% / 70% BCD · 0% SWS · 0% IGST' : '35% BCD · 0% SWS · 0% IGST')
        : res.assessmentStatus;
    }

    if (el('rowGfaOut')) el('rowGfaOut').textContent = fmtInrPaise(res.gfaPaise);
    if (el('rowGeneralDutiableOut')) el('rowGeneralDutiableOut').textContent = fmtInrPaise(res.dutiableGeneralPaise);
    if (el('rowLaptopExemptOut')) el('rowLaptopExemptOut').textContent = fmtInrPaise(res.laptopExemptPaise);
    if (el('rowJewelAllowanceOut')) el('rowJewelAllowanceOut').textContent = `${fmtGramsFromMg(res.exemptJewelleryMg)} / ${fmtGramsFromMg(res.jewelleryAllowanceMg)}`;
    if (el('rowJewelExcessOut')) el('rowJewelExcessOut').textContent = fmtInrPaise(res.dutiableJewelleryDisplayPaise);
    if (el('rowTvOut')) {
      const tvRateLabel = res.tvRatePct === null ? (currentLang === 'hi' ? 'कस्टम मूल्यांकन' : 'Customs Review') : `${res.tvRatePct}%`;
      el('rowTvOut').textContent = `${fmtInrPaise(res.dutiableTelevisionPaise)} (${tvRateLabel})`;
    }
    if (el('rowUnaccOut')) el('rowUnaccOut').textContent = fmtInrPaise(res.dutiableUnaccompaniedPaise);
    if (el('rowChannelOut')) el('rowChannelOut').textContent = res.channel;
    if (el('traceRuleVal')) el('traceRuleVal').textContent = `${res.ruleSetId} (${liveDate})`;

    return true;
  }

  function commitState(nextState, { pushHistory = true } = {}) {
    state = { ...nextState };
    recomputeDirtyUnsaved();
    if (pushHistory && historyStack) {
      historyStack.push({ state: { ...state }, drafts: { ...drafts } });
      syncUndoButtons();
    }
    const ok = render();
    if (ok) saveStateIfOptIn();
    return ok;
  }

  const bindSelect = (domId, key) => {
    const sel = el(domId);
    if (!sel) return;
    sel.addEventListener('change', () => {
      clearStaleHashOnUserAction();
      const next = { ...state, [key]: sel.value };
      // Convenience UX: if user switches to infant, auto-set isAdult18Plus to '0'; if TV type set to 'none', reset TV value to 0
      if (key === 'passengerCategory' && sel.value === 'infant') {
        next.isAdult18Plus = '0';
      }
      if (key === 'televisionType' && sel.value === 'none') {
        next.televisionValuePaise = 0;
        delete drafts.televisionValueInr;
      }
      commitState(next);
    });
  };

  const bindMoney = (domId, draftKey, paiseKey) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatPaiseForInput(state[paiseKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnUserAction();
      const raw = inp.value;
      const parsed = parseInrPaiseStrict(raw);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [paiseKey]: parsed.paise });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  const bindMg = (domId, draftKey, mgKey) => {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('focus', () => { editingDomId = domId; });
    inp.addEventListener('blur', () => {
      editingDomId = null;
      if (!Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = formatMgForInput(state[mgKey]);
      }
    });
    inp.addEventListener('input', () => {
      clearStaleHashOnUserAction();
      const raw = inp.value;
      const parsed = parseMilliGramsStrict(raw);
      if (parsed.ok) {
        delete drafts[draftKey];
        commitState({ ...state, [mgKey]: parsed.mg });
      } else {
        drafts[draftKey] = raw;
        render();
      }
    });
  };

  bindSelect('passengerCategoryIn', 'passengerCategory');
  bindSelect('arrivalModeIn', 'arrivalMode');
  bindSelect('isAdult18PlusIn', 'isAdult18Plus');
  bindSelect('passengerGenderIn', 'passengerGender');
  bindSelect('stayedAbroadOver1YearIn', 'stayedAbroadOver1Year');
  bindSelect('jewelleryDutyRegimeIn', 'jewelleryDutyRegime');
  bindSelect('televisionTypeIn', 'televisionType');

  bindMoney('generalGoodsIn', 'generalGoodsInr', 'generalGoodsPaise');
  bindMoney('laptopValueIn', 'laptopValueInr', 'laptopValuePaise');
  bindMg('jewelleryGramsIn', 'jewelleryGrams', 'jewelleryMg');
  bindMoney('jewelleryValueIn', 'jewelleryValueInr', 'jewelleryValuePaise');
  bindMoney('televisionValueIn', 'televisionValueInr', 'televisionValuePaise');
  bindMoney('unaccompaniedIn', 'unaccompaniedInr', 'unaccompaniedPaise');

  for (const [presetKey, btnId] of PRESET_BTN_MAP) {
    el(btnId)?.addEventListener('click', () => {
      clearStaleHashOnUserAction();
      drafts = {};
      editingDomId = null;
      commitState({ ...SCENARIO_PRESETS[presetKey] });
    });
  }

  function performReset() {
    clearStaleHashOnUserAction();
    toastUndoSnapshot = { state: { ...state }, drafts: { ...drafts } };
    drafts = {};
    editingDomId = null;
    state = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    if (historyStack) {
      historyStack.push({ state: { ...state }, drafts: {} });
      syncUndoButtons();
    }
    const ok = render();
    const savedOk = ok ? saveStateIfOptIn() : true;
    if (savedOk) showToast(t('toastReset'), { withUndo: true });
  }
  el('resetBtn')?.addEventListener('click', performReset);
  el('errorReset')?.addEventListener('click', () => {
    if (el('errorBanner')) el('errorBanner').hidden = true;
    performReset();
  });

  el('undoBtn')?.addEventListener('click', () => {
    if (!toastUndoSnapshot) return;
    clearStaleHashOnUserAction();
    state = { ...toastUndoSnapshot.state };
    drafts = {};
    editingDomId = null;
    toastUndoSnapshot = null;
    recomputeDirtyUnsaved();
    if (el('undoBtn')) el('undoBtn').hidden = true;
    render();
    saveStateIfOptIn();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canUndo()) return;
    clearStaleHashOnUserAction();
    const prev = historyStack.undo();
    if (prev) {
      state = { ...prev.state };
      drafts = {};
      editingDomId = null;
      recomputeDirtyUnsaved();
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!historyStack || !historyStack.canRedo()) return;
    clearStaleHashOnUserAction();
    const next = historyStack.redo();
    if (next) {
      state = { ...next.state };
      drafts = {};
      editingDomId = null;
      recomputeDirtyUnsaved();
      syncUndoButtons();
      render();
      saveStateIfOptIn();
    }
  });

  el('langToggleBtn')?.addEventListener('click', () => {
    currentLang = currentLang === 'hi' ? 'en' : 'hi';
    applyLocaleTexts();
    render();
    if (storageOptIn && optInGen && !pendingClear && !storageCorruptError) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      if (liveOptRes.ok && liveGenRes.ok && liveOptRes.value === '1' && liveGenRes.value === optInGen) {
        try { localStorage.setItem(LANG_KEY, currentLang); } catch { /* ignore */ }
      }
    }
  });

  // Accessible mobile tablist with roving tabindex and ArrowLeft/ArrowRight navigation
  const tabBtns = [...document.querySelectorAll('.tab-btn')];
  function activateTab(btn, { focus = false } = {}) {
    const tab = btn.dataset.tab || 'result';
    const grid = document.querySelector('.workbench-grid');
    if (grid) grid.dataset.activeTab = tab;
    for (const b of tabBtns) {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
    }
    if (focus && typeof btn.focus === 'function') btn.focus();
  }
  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(btn));
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + tabBtns.length) % tabBtns.length;
        activateTab(tabBtns[nextIdx], { focus: true });
      }
    });
  });

  function ensureFreshValidResult() {
    const ok = render();
    return ok && lastValidResult && lastValidResult.ok && lastValidResult.actionsAllowed ? lastValidResult : null;
  }

  function buildSummaryText(r) {
    return [
      `${t('appTitle')} (2026 · CBIC)`,
      `Rule: ${r.ruleSetId} (${r.evaluationDate})`,
      `${t('heroLabel')}: ${r.dutyCalculable ? fmtInrRupees(r.totalDutyInr) : r.assessmentStatus}`,
      `${t('rowGfaLabel')}: ${fmtInrPaise(r.gfaPaise)}`,
      `${t('rowGeneralDutiableLabel')}: ${fmtInrPaise(r.dutiableGeneralPaise)}`,
      `${t('rowLaptopExemptLabel')}: ${fmtInrPaise(r.laptopExemptPaise)}`,
      `${t('rowJewelAllowanceLabel')}: ${fmtGramsFromMg(r.exemptJewelleryMg)} / ${fmtGramsFromMg(r.jewelleryAllowanceMg)}`,
      `${t('rowChannelLabel')}: ${r.channel}`
    ].join('\n');
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch { /* fallback */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  el('copySummaryBtn')?.addEventListener('click', async () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const ok = await copyText(buildSummaryText(r));
    showToast(ok ? t('copied') : t('shareFailed'));
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    const rows = [
      ['Metric', 'Value', 'RuleSet', 'EvaluationDate'],
      ['Admissible_GFA_INR', formatPaiseForInput(r.gfaPaise), r.ruleSetId, r.evaluationDate],
      ['Dutiable_General_INR', formatPaiseForInput(r.dutiableGeneralPaise), r.ruleSetId, r.evaluationDate],
      ['Laptop_Exempt_INR', formatPaiseForInput(r.laptopExemptPaise), r.ruleSetId, r.evaluationDate],
      ['Jewellery_Allowance_g', formatMgForInput(r.jewelleryAllowanceMg), r.ruleSetId, r.evaluationDate],
      ['Jewellery_Excess_g', formatMgForInput(r.excessJewelleryMg), r.ruleSetId, r.evaluationDate],
      ['Jewellery_Excess_Est_INR', formatPaiseForInput(r.dutiableJewelleryDisplayPaise), r.ruleSetId, r.evaluationDate],
      ['Television_INR', formatPaiseForInput(r.dutiableTelevisionPaise), r.ruleSetId, r.evaluationDate],
      ['Television_Rate_Pct', r.tvRatePct === null ? 'REVIEW_REQUIRED' : String(r.tvRatePct), r.ruleSetId, r.evaluationDate],
      ['Unaccompanied_INR', formatPaiseForInput(r.dutiableUnaccompaniedPaise), r.ruleSetId, r.evaluationDate],
      ['Assessment_Status', r.assessmentStatus, r.ruleSetId, r.evaluationDate],
      ['Total_Duty_INR', r.dutyCalculable ? String(r.totalDutyInr) : 'REVIEW_REQUIRED', r.ruleSetId, r.evaluationDate],
      ['Channel', r.channel, r.ruleSetId, r.evaluationDate]
    ];
    const csv = CK.serializeCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `in-customs-baggage-2026-${r.evaluationDate}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast(t('csvDownloaded'));
  });

  el('printBtn')?.addEventListener('click', () => {
    const r = ensureFreshValidResult();
    if (!r) return;
    window.print();
  });

  el('shareIncludeScenarioBtn')?.addEventListener('click', () => {
    shareIncludeScenario = !shareIncludeScenario;
    el('shareIncludeScenarioBtn')?.setAttribute('aria-pressed', shareIncludeScenario ? 'true' : 'false');
  });

  async function handleShare(withScenario) {
    const r = ensureFreshValidResult();
    if (!r) return;
    const base = (typeof location !== 'undefined' && location.protocol === 'file:')
      ? 'https://peterkuo.github.io/in-customs-baggage/'
      : `${location.origin}${location.pathname}${location.search}`;
    const url = withScenario ? `${base}${encodeScenarioHash(state)}` : base;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: t('appTitle'), url });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    const ok = await copyText(url);
    showToast(ok ? t('shareCopied') : t('shareFailed'));
  }

  el('shareBtn')?.addEventListener('click', () => handleShare(shareIncludeScenario));
  el('share')?.addEventListener('click', () => handleShare(false));

  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('closeHelpBtn')?.addEventListener('click', () => helpDialog?.close());

  function verifyCanClearOwnedStorage() {
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      return { ok: false, reason: 'read-error' };
    }
    if (!liveGenRes.value && liveV2Res.value === null) {
      return { ok: true, reason: null };
    }
    const expectedGen = optInGen !== null ? optInGen : knownOptInGen;
    const genOk = expectedGen !== null && liveGenRes.value === expectedGen;
    if (!genOk) return { ok: false, reason: 'conflict' };
    if (pendingClear) {
      if (!clearedV2Known || liveV2Res.value !== pendingClearExpectedV2Raw) {
        return { ok: false, reason: 'conflict' };
      }
    } else if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
      return { ok: false, reason: 'conflict' };
    }
    return { ok: true, reason: null };
  }

  // Opt-in / opt-out with 2-phase commit, fail-fast clearAllAppStorage, pendingClear retry return, and cleanSnapshotState reset
  el('saveLocalBtn')?.addEventListener('click', () => {
    if (storageOptIn) {
      const check = verifyCanClearOwnedStorage();
      if (!check.ok) {
        if (check.reason === 'conflict') handleCrossTabRevoke();
        else showToast(t('toastClearFailed'));
        return;
      }
      const removedOk = clearAllAppStorage();
      if (!removedOk) {
        storageOptIn = false;
        pendingClear = true;
        dirtyUnsaved = true;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        updateStorageBanner('conflict');
        showToast(t('toastClearFailed'));
        return;
      }
      storageOptIn = false;
      optInGen = null;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      pendingClear = false;
      clearedV2Known = false;
      pendingClearExpectedV2Raw = null;
      cleanSnapshotState = { ...DEFAULT_STATE };
      recomputeDirtyUnsaved();
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    if (pendingClear) {
      const check = verifyCanClearOwnedStorage();
      if (!check.ok) {
        if (check.reason === 'conflict') handleCrossTabRevoke();
        else showToast(t('toastClearFailed'));
        return;
      }
      const retried = clearAllAppStorage();
      if (!retried) {
        showToast(t('toastClearFailed'));
        return;
      }
      pendingClear = false;
      clearedV2Known = false;
      pendingClearExpectedV2Raw = null;
      optInGen = null;
      knownOptInGen = null;
      lastKnownV2Known = true;
      lastKnownV2Raw = null;
      cleanSnapshotState = { ...DEFAULT_STATE };
      recomputeDirtyUnsaved();
      updateStorageBanner('none');
      showToast(t('toastSavedClear'));
      return;
    }

    const fresh = ensureFreshValidResult();
    if (!fresh || Object.keys(drafts).length > 0 || activeHashError || storageCorruptError) {
      showToast(t('errInvalidInput'));
      return;
    }

    const liveOptRes = safeGetStorageItem(OPTIN_KEY);
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    if (liveOptRes.value === '1' && liveGenRes.value && liveGenRes.value !== optInGen) {
      handleCrossTabRevoke();
      return;
    }
    if (!lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
      handleCrossTabRevoke();
      return;
    }

    const isOwnedRetry = optInGen !== null && liveOptRes.value === '1' && liveGenRes.value === optInGen;
    if (isOwnedRetry) {
      const prevStateRaw = liveV2Res.value;
      const nextRaw = JSON.stringify(stateSchema.runtimeToV2(toSchemaState(state)));
      let wroteV2 = false;
      try {
        localStorage.setItem(STORAGE_V2_KEY, nextRaw);
        wroteV2 = true;
        localStorage.setItem(LANG_KEY, currentLang);
        lastKnownV2Known = true;
        lastKnownV2Raw = nextRaw;
        storageOptIn = true;
        cleanSnapshotState = { ...state };
        dirtyUnsaved = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
        updateStorageBanner('none');
      } catch {
        if (wroteV2) {
          const curGen = safeGetStorageItem(OPTIN_GEN_KEY);
          const curV2 = safeGetStorageItem(STORAGE_V2_KEY);
          if (!curGen.ok || curGen.value !== optInGen || !curV2.ok || curV2.value !== nextRaw) {
            handleCrossTabRevoke();
            return;
          }
          try {
            if (prevStateRaw !== null) localStorage.setItem(STORAGE_V2_KEY, prevStateRaw);
            else localStorage.removeItem(STORAGE_V2_KEY);
          } catch {
            lastKnownV2Known = false;
            lastKnownV2Raw = null;
          }
        }
        storageOptIn = false;
        el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
        showToast(t('toastQuotaFail'));
      }
      return;
    }

    // 2-phase commit with per-key pre-write snapshot + ownership-verified rollback (NEVER calls clearAllAppStorage()!)
    const prevLangRes = safeGetStorageItem(LANG_KEY);
    if (!prevLangRes.ok) {
      showToast(t('toastQuotaFail'));
      return;
    }
    const prevOptIn = liveOptRes.value;
    const prevGen = liveGenRes.value;
    const prevV2 = liveV2Res.value;
    const prevLang = prevLangRes.value;
    const nextGen = newGenToken();
    const nextRaw = JSON.stringify(stateSchema.runtimeToV2(toSchemaState(state)));
    let wroteGen = false;
    let wroteV2 = false;
    let wroteLang = false;
    let wroteOptIn = false;
    try {
      localStorage.setItem(OPTIN_GEN_KEY, nextGen);
      wroteGen = true;
      localStorage.setItem(STORAGE_V2_KEY, nextRaw);
      wroteV2 = true;
      localStorage.setItem(LANG_KEY, currentLang);
      wroteLang = true;
      localStorage.setItem(OPTIN_KEY, '1');
      wroteOptIn = true;
      lastKnownV2Known = true;
      lastKnownV2Raw = nextRaw;
      storageOptIn = true;
      optInGen = nextGen;
      knownOptInGen = nextGen;
      cleanSnapshotState = { ...state };
      dirtyUnsaved = false;
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'true');
      updateStorageBanner('none');
    } catch {
      const restoreKey = (k, writtenVal, prevVal) => {
        if (wroteGen) {
          const g = safeGetStorageItem(OPTIN_GEN_KEY);
          if (!g.ok || g.value !== nextGen) return 'conflict';
        }
        const cur = safeGetStorageItem(k);
        if (!cur.ok || cur.value !== writtenVal) return 'conflict';
        try {
          if (prevVal !== null) localStorage.setItem(k, prevVal);
          else localStorage.removeItem(k);
          return 'ok';
        } catch {
          return 'error';
        }
      };
      let v2Restored = true;
      let genRestored = true;
      if (wroteOptIn && restoreKey(OPTIN_KEY, '1', prevOptIn) === 'conflict') { handleCrossTabRevoke(); return; }
      if (wroteLang && restoreKey(LANG_KEY, currentLang, prevLang) === 'conflict') { handleCrossTabRevoke(); return; }
      if (wroteV2) {
        const vr = restoreKey(STORAGE_V2_KEY, nextRaw, prevV2);
        if (vr === 'conflict') { handleCrossTabRevoke(); return; }
        v2Restored = vr === 'ok';
      }
      if (wroteGen) {
        const gr = restoreKey(OPTIN_GEN_KEY, nextGen, prevGen);
        if (gr === 'conflict') { handleCrossTabRevoke(); return; }
        genRestored = gr === 'ok';
      }
      storageOptIn = false;
      optInGen = genRestored ? null : nextGen;
      knownOptInGen = genRestored ? prevGen : nextGen;
      if (v2Restored) {
        lastKnownV2Known = true;
        lastKnownV2Raw = prevV2;
      } else {
        lastKnownV2Known = false;
        lastKnownV2Raw = null;
      }
      el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
      showToast(t('toastQuotaFail'));
    }
  });

  el('clearSavedBtn')?.addEventListener('click', () => {
    const check = verifyCanClearOwnedStorage();
    if (!check.ok) {
      if (check.reason === 'conflict') handleCrossTabRevoke();
      else showToast(t('toastClearFailed'));
      return;
    }
    const deleted = clearAllAppStorage();
    if (!deleted) {
      pendingClear = true;
      dirtyUnsaved = true;
      showToast(t('toastClearFailed'));
      return;
    }
    const wasCorrupt = storageCorruptError;
    storageOptIn = false;
    optInGen = null;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    pendingClearExpectedV2Raw = null;
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    cleanSnapshotState = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    el('saveLocalBtn')?.setAttribute('aria-pressed', 'false');
    updateStorageBanner('none');
    if (wasCorrupt) render();
    showToast(t('toastSavedClear'));
  });

  el('recoverStorageBtn')?.addEventListener('click', () => {
    if (storageBannerMode === 'conflict') {
      updateStorageBanner('none');
      return;
    }
    const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
    const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
    if (!liveGenRes.ok || !liveV2Res.ok) {
      showToast(t('toastClearFailed'));
      return;
    }
    const sameGen = !liveGenRes.value || (corruptSeenGen !== null && liveGenRes.value === corruptSeenGen);
    const sameRaw = corruptSeenRawKnown && liveV2Res.value === corruptSeenRaw;
    if (sameGen && sameRaw) {
      const deleted = clearAllAppStorage();
      if (!deleted) {
        showToast(t('toastClearFailed'));
        return;
      }
    } else {
      storageCorruptError = false;
      corruptSeenGen = null;
      corruptSeenRawKnown = false;
      corruptSeenRaw = null;
      handleCrossTabRevoke();
      render();
      return;
    }
    storageCorruptError = false;
    corruptSeenGen = null;
    corruptSeenRawKnown = false;
    corruptSeenRaw = null;
    storageOptIn = false;
    optInGen = null;
    knownOptInGen = null;
    lastKnownV2Known = true;
    lastKnownV2Raw = null;
    pendingClear = false;
    clearedV2Known = false;
    pendingClearExpectedV2Raw = null;
    cleanSnapshotState = { ...DEFAULT_STATE };
    recomputeDirtyUnsaved();
    updateStorageBanner('none');
    render();
  });

  window.addEventListener('storage', e => {
    if (!e.key || e.key === OPTIN_KEY || e.key === OPTIN_GEN_KEY || e.key === STORAGE_V2_KEY) {
      const liveOptRes = safeGetStorageItem(OPTIN_KEY);
      const liveGenRes = safeGetStorageItem(OPTIN_GEN_KEY);
      const liveV2Res = safeGetStorageItem(STORAGE_V2_KEY);
      if (storageOptIn) {
        if (!liveOptRes.ok || !liveGenRes.ok || !liveV2Res.ok ||
            liveOptRes.value !== '1' || liveGenRes.value !== optInGen ||
            !lastKnownV2Known || liveV2Res.value !== lastKnownV2Raw) {
          handleCrossTabRevoke();
        }
      } else {
        if (liveGenRes.ok) knownOptInGen = liveGenRes.value;
        if (liveV2Res.ok) {
          lastKnownV2Known = true;
          lastKnownV2Raw = liveV2Res.value;
        }
      }
    }
  });

  // Safe reload gate for site.js SW updates
  window.webAppCanReload = () => {
    if (pendingClear || storageCorruptError || activeHashError || dirtyUnsaved) return false;
    if (!lastValidResult || !lastValidResult.ok || Object.keys(drafts).length > 0) return false;
    if (typeof location !== 'undefined' && location.hash) return false;
    if (!storageOptIn && !statesMatch(state, cleanSnapshotState)) return false;
    return true;
  };

  window.addEventListener('beforeprint', () => {
    printDetailsState = [];
    for (const d of document.querySelectorAll('details.sub-section')) {
      printDetailsState.push([d, Boolean(d.open)]);
      d.open = true;
    }
    render();
  });
  window.addEventListener('afterprint', () => {
    if (Array.isArray(printDetailsState)) {
      for (const [d, wasOpen] of printDetailsState) d.open = wasOpen;
      printDetailsState = null;
    }
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') render();
  });
  window.addEventListener('focus', () => render());

  // Asia/Kolkata 60s date rollover watcher (cleared on pagehide, restarted on pageshow)
  function startDateRolloverWatcher() {
    clearInterval(midnightTimer);
    midnightTimer = setInterval(() => {
      const today = todayEvaluationDate();
      if (lastEvaluatedDate && today !== lastEvaluatedDate) {
        render();
      }
    }, 60000);
  }
  startDateRolloverWatcher();
  window.addEventListener('pagehide', () => {
    clearInterval(midnightTimer);
    midnightTimer = null;
  });
  window.addEventListener('pageshow', () => {
    startDateRolloverWatcher();
    const today = todayEvaluationDate();
    if (lastEvaluatedDate && today !== lastEvaluatedDate) {
      render();
    }
  });

  window.addEventListener('hashchange', () => {
    const h = parseScenarioHashStatus(location.hash);
    if (h.status === 'invalid') {
      activeHashError = h.reason || 'invalid-hash';
      drafts = {};
      editingDomId = null;
      state = { ...DEFAULT_STATE };
      clearAllHistory(state);
    } else if (h.status === 'valid' && h.state) {
      activeHashError = null;
      drafts = {};
      editingDomId = null;
      state = { ...h.state };
      recomputeDirtyUnsaved();
      clearAllHistory(state);
    } else {
      // Clearing invalid hash back to "" restores valid state & re-renders
      const hadError = Boolean(activeHashError);
      activeHashError = null;
      if (hadError) {
        drafts = {};
        editingDomId = null;
        state = { ...cleanSnapshotState };
        recomputeDirtyUnsaved();
        clearAllHistory(state);
      }
    }
    render();
  });

  applyLocaleTexts();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
