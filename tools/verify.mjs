import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { offlineHTML } from './offline.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const CK = require('../calc-kit.js');
const DESCRIPTOR = require('../calc-descriptor.js');
const { messages, detectLanguage, matchLanguage } = require('../locales.js');
const {
  LAW_META,
  getKolkataTodayIso,
  isValidIsoCalendarDate,
  isLawReviewDue,
  DEFAULT_STATE,
  fmtInrPaise,
  fmtInrRupees,
  formatPaiseForInput,
  formatMgForInput,
  parseInrPaiseStrict,
  parseMilliGramsStrict,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  evaluateRuntimeWithDrafts,
  computeInCustomsBaggage
} = require('../calc.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
});

test('HTML invariants, sibling #panelDetail tabpanel, zero inline style attrs, static traceRuleVal = —, and offline SHA-256 CSP bundle', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="hi-IN"[^>]*\bdata-region="IN"/);
  assert.match(page, /<dialog id="helpDialog"[^>]*aria-labelledby="helpDialogTitle"/);
  assert.match(page, /<strong id="helpDialogTitle"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.doesNotMatch(page, /\sstyle="/i, 'index.html must have zero inline style="..." attributes');
  assert.match(page, /role="tablist"/);
  assert.match(page, /role="tab"[^>]*aria-controls="panelResult"/);
  assert.match(page, /id="panelResult"[^>]*role="tabpanel"/);
  assert.match(page, /<\/section>\s*<section id="panelDetail"[^>]*role="tabpanel"/, '#panelDetail must be a sibling of #panelResult, NOT nested');
  assert.match(page, /<details id="versions" hidden>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(read('style.css'), /@media screen and \(max-width:\s*960px\)/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);

  const builtOffline = offlineHTML();
  assert.equal(read('offline.html'), builtOffline, 'offline.html must match tools/offline.mjs output');
  assert.doesNotMatch(builtOffline, /data-text="(?:updates|browserUpdates|downloadHelp)"/);
  assert.match(builtOffline, /http-equiv="Content-Security-Policy"/);
  assert.match(builtOffline, /script-src 'sha256-/);
  assert.match(builtOffline, /style-src 'sha256-/);
  assert.doesNotMatch(builtOffline, /unsafe-inline/i);
  assert.doesNotMatch(builtOffline, /script-src 'self'/i);
});

test('Bilingual hi + en dictionary completeness (data-text, data-aria-label, SW update keys)', () => {
  assert.deepEqual(Object.keys(messages).sort(), ['en', 'hi']);
  const hiKeys = Object.keys(messages.hi).sort();
  const enKeys = Object.keys(messages.en).sort();
  assert.deepEqual(enKeys, hiKeys);
  const page = read('index.html');
  for (const [lang, dict] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const reqKey of ['checking', 'latest', 'updated', 'updateFailed']) {
      assert.ok(dict[reqKey]?.trim(), `Missing ${lang}.${reqKey}`);
    }
    for (const field of hiKeys) assert.ok(dict[field]?.trim(), `${lang}.${field}`);
    for (const [, field] of page.matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} referenced in index.html`);
    }
    for (const [, field] of page.matchAll(/data-aria-label="([^"]+)"/g)) {
      assert.ok(dict[field], `Missing ${lang}.${field} aria-label in index.html`);
    }
  }
  assert.equal(matchLanguage('hi-IN'), 'hi');
  assert.equal(matchLanguage('en-IN'), 'en');
  assert.equal(detectLanguage(['ta-IN']), 'hi');
});

test('All 32 independent-hand-calculation Oracles match BOTH computeInCustomsBaggage AND native descriptor engine', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  assert.ok(oracleDoc.cases.length >= 32, 'Must have 32+ independent Oracles');
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    assert.ok(['statutory-scenario', 'boundary'].includes(c.kind), c.id);
    assert.ok(Array.isArray(c.sourceRefs) && c.sourceRefs.length > 0, c.id);
    assert.ok(Array.isArray(c.derivation) && c.derivation.length > 0, c.id);

    const res = computeInCustomsBaggage(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} computeInCustomsBaggage failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);

    const nat = nativeEngine.evaluate(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(nat.actionsAllowed, true, `${c.id} native engine failed: ${nat.reason}`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      const natVal = nat.snapshot.outputs[k];
      if (exp === null) {
        assert.equal(actual, null, `${c.id}.${k}`);
        assert.equal(natVal, null, `${c.id}.native.${k}`);
      } else if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
        assert.equal(natVal, exp, `${c.id}.native.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
        assert.equal(String(natVal), String(exp), `${c.id}.native.${k}`);
      }
    }
  }
});

test('Dual-layer cross-field guards, calendar date validation & strict parsers', () => {
  const nativeEngine = CK.createCalculatorEngine(DESCRIPTOR);
  const baseDefaults = Object.fromEntries(DESCRIPTOR.inputs.map(i => [i.id, i.default]));

  const contradictions = [
    { name: 'infant marked adult 18+', patch: { passengerCategory: 'infant', isAdult18Plus: '1' }, errField: 'isAdult18Plus' },
    { name: 'jewellery grams without value', patch: { jewelleryGrams: '20.000', jewelleryValueInr: '0.00' }, errField: 'jewelleryGrams' },
    { name: 'jewellery value without grams', patch: { jewelleryGrams: '0.000', jewelleryValueInr: '50000.00' }, errField: 'jewelleryGrams' },
    { name: 'tv value with type none', patch: { televisionType: 'none', televisionValueInr: '50000.00' }, errField: 'televisionType' },
    { name: 'tv type without value', patch: { televisionType: 'flat_panel_lcd_led_plasma', televisionValueInr: '0.00' }, errField: 'televisionValueInr' }
  ];
  for (const c of contradictions) {
    const r = computeInCustomsBaggage(c.patch, { evaluationDate: '2026-07-01' });
    assert.equal(r.ok, false, `calc.js must reject: ${c.name}`);
    assert.equal(r.actionsAllowed, false);
    assert.equal(r.errorField, c.errField);

    const nat = nativeEngine.evaluate({ ...baseDefaults, ...c.patch }, { evaluationDate: '2026-07-01' });
    assert.equal(nat.actionsAllowed, false, `native engine must reject: ${c.name}`);
  }

  assert.equal(isValidIsoCalendarDate('2026-02-30'), false);
  assert.equal(isValidIsoCalendarDate('2026-02-28'), true);
  assert.equal(computeInCustomsBaggage({}, { evaluationDate: '2026-02-01' }).ok, false);
  assert.equal(computeInCustomsBaggage({}, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(parseInrPaiseStrict(-0.01).ok, false);
  assert.equal(parseMilliGramsStrict(-0.001).ok, false);
  assert.equal(computeInCustomsBaggage({ generalGoodsInr: '100.00', generalGoodsPaise: 10000 }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeInCustomsBaggage({ unknownField: 1 }, { evaluationDate: '2026-07-01' }).ok, false);
  assert.equal(computeInCustomsBaggage({ [Symbol('x')]: 1 }, { evaluationDate: '2026-07-01' }).ok, false);
});

test('Scenario hash (#preset=default, invalid #bad=1, #&, #gg=% URIError-safe, duplicate params), Indian INR formatters & directory names', () => {
  assert.equal(encodeScenarioHash(DEFAULT_STATE), '#preset=default');
  assert.deepEqual(parseScenarioHash('#preset=default'), DEFAULT_STATE);

  const custom = { ...DEFAULT_STATE, passengerCategory: 'foreign_tourist', generalGoodsPaise: 4500000 };
  const h = encodeScenarioHash(custom);
  assert.deepEqual(parseScenarioHash(h), custom);

  assert.equal(parseScenarioHashStatus('#bad=1').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#&').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#gg=%').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#cat=crew&cat=infant').status, 'invalid');
  assert.equal(parseScenarioHashStatus('#cat=infant&ad=1').status, 'invalid');

  assert.equal(fmtInrPaise(12500000), '₹\u00A01,25,000');
  assert.equal(fmtInrPaise(7500449), '₹\u00A075,004.49');
  assert.equal(fmtInrRupees(45501), '₹\u00A045,501');
  assert.equal(formatPaiseForInput(7500449), '75004.49');
  assert.equal(formatMgForInput(40000), '40.000');
  assert.equal(typeof getKolkataTodayIso(new Date('2026-07-01T12:00:00Z')), 'string');
  assert.equal(isLawReviewDue(new Date('2026-12-30T12:00:00Z')), false);
  assert.equal(isLawReviewDue(new Date('2026-12-31T12:00:00Z')), true);
  assert.equal(evaluateRuntimeWithDrafts(DEFAULT_STATE, { generalGoodsInr: 'abc' }, { evaluationDate: '2026-07-01' }).ok, false);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('V2 storage lifecycle, multi-tab conflicts, pendingClear, corrupt recovery, hashchange, reload gate, sw.js & site.js', async () => {
  function bootApp({ initialStorage = {}, initialHash = '', nowIso = '2026-07-01T12:00:00Z', failSetKey = null, failRemoveKey = null, failGetKey = null, shareRejectName = null } = {}) {
    const store = new Map(Object.entries(initialStorage));
    let currentNow = new Date(nowIso);
    let throwSetKey = failSetKey;
    let throwRemoveKey = failRemoveKey;
    let throwGetKey = failGetKey;
    let clipboardWrites = 0;
    let lastCopied = '';
    let replaceStateCalls = 0;

    const nodes = new Map();
    const makeEl = id => {
      if (nodes.has(id)) return nodes.get(id);
      const listeners = new Map();
      const attrs = new Map();
      const n = {
        id,
        value: '',
        textContent: '',
        hidden: false,
        disabled: false,
        dataset: {},
        style: {},
        classList: {
          _set: new Set(),
          add(c) { this._set.add(c); },
          remove(c) { this._set.delete(c); },
          toggle(c, f) { if (f === undefined ? !this._set.has(c) : f) this._set.add(c); else this._set.delete(c); }
        },
        getAttribute: k => attrs.get(k) ?? null,
        setAttribute: (k, v) => attrs.set(k, String(v)),
        addEventListener: (ev, fn) => {
          if (!listeners.has(ev)) listeners.set(ev, []);
          listeners.get(ev).push(fn);
        },
        dispatch(ev, payload = {}) {
          for (const fn of listeners.get(ev) || []) fn({ target: n, ...payload });
        },
        click() { this.dispatch('click'); }
      };
      nodes.set(id, n);
      return n;
    };

    const FakeDate = class extends Date {
      constructor(...args) { super(...(args.length ? args : [currentNow.getTime()])); }
      static now() { return currentNow.getTime(); }
    };

    const localStorage = {
      getItem: k => {
        if (throwGetKey && k === throwGetKey) throw new Error('StorageReadBlocked');
        return store.has(k) ? store.get(k) : null;
      },
      setItem: (k, v) => {
        if (throwSetKey && k === throwSetKey) throw new Error('QuotaExceededError');
        store.set(k, String(v));
      },
      removeItem: k => {
        if (throwRemoveKey && (throwRemoveKey === '*' || k === throwRemoveKey)) throw new Error('RemoveBlocked');
        store.delete(k);
      }
    };

    const winListeners = new Map();
    const loc = { protocol: 'https:', origin: 'https://example.test', pathname: '/in-customs-baggage/', search: '', hash: initialHash };
    const ctx = {
      RELEASE: 'v001',
      Date: FakeDate,
      Intl, URLSearchParams, Math, JSON, BigInt, Object, Array, Number, String, Boolean, Map, Set, Uint8Array,
      setTimeout: fn => { void fn; return 1; },
      clearTimeout: () => {},
      setInterval: fn => { void fn; return 1; },
      clearInterval: () => {},
      crypto: { randomUUID: () => 'gen-in-1111-2222-3333' },
      location: loc,
      history: {
        state: null,
        replaceState: (_s, _t, url) => {
          replaceStateCalls++;
          loc.hash = url.includes('#') ? url.slice(url.indexOf('#')) : '';
        }
      },
      navigator: {
        languages: ['hi-IN'],
        clipboard: { writeText: async txt => { clipboardWrites++; lastCopied = txt; } },
        share: shareRejectName ? async () => { const e = new Error('abort'); e.name = shareRejectName; throw e; } : undefined
      },
      localStorage,
      document: {
        documentElement: { lang: 'hi-IN' },
        visibilityState: 'visible',
        getElementById: id => makeEl(id),
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: () => {}
      },
      window: {
        print: () => {},
        addEventListener: (ev, fn) => {
          if (!winListeners.has(ev)) winListeners.set(ev, []);
          winListeners.get(ev).push(fn);
        }
      },
      messages,
      detectLanguage,
      CalculatorKit: CK,
      CalculatorDescriptor: DESCRIPTOR,
      InCustomsBaggageCalc: require('../calc.js')
    };
    runInNewContext(read('app.js'), ctx);
    return {
      store, nodes, makeEl, ctx, winListeners,
      setFailSetKey: k => { throwSetKey = k; },
      setFailRemoveKey: k => { throwRemoveKey = k; },
      setFailGetKey: k => { throwGetKey = k; },
      getClipboardWrites: () => clipboardWrites,
      getLastCopied: () => lastCopied,
      getReplaceStateCalls: () => replaceStateCalls
    };
  }

  // 1. V2 save -> reload -> restore -> recompute
  const s1 = bootApp();
  assert.equal(s1.ctx.window.webAppCanReload(), true, 'Clean default state can reload');
  s1.makeEl('presetFlatTvBtn').click();
  assert.equal(s1.makeEl('heroTotalOut').textContent, '₹\u00A045,500');
  assert.equal(s1.ctx.window.webAppCanReload(), false, 'Unsaved dirty state must block reload');
  s1.makeEl('saveLocalBtn').click();
  assert.equal(s1.store.get('in-customs-baggage.storageOptIn'), '1');
  assert.equal(s1.ctx.window.webAppCanReload(), true, 'Saved clean state can reload');

  const savedSnapshot = Object.fromEntries(s1.store.entries());
  const s2 = bootApp({ initialStorage: savedSnapshot });
  assert.equal(s2.makeEl('heroTotalOut').textContent, '₹\u00A045,500');

  // 2. handleCrossTabRevoke() sets dirtyUnsaved = true so webAppCanReload() returns false
  s2.store.set('in-customs-baggage.state.v2', '{"v":2,"data":"sibling"}');
  for (const fn of s2.winListeners.get('storage') || []) fn({ key: 'in-customs-baggage.state.v2' });
  assert.equal(s2.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false');
  assert.equal(s2.ctx.window.webAppCanReload(), false, 'Cross-tab revoke must set dirtyUnsaved=true');

  // 3. Clearing invalid hash back to "" restores valid state & re-renders
  const sBadHash = bootApp({ initialStorage: savedSnapshot, initialHash: '#bad=1' });
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '—');
  sBadHash.ctx.location.hash = '';
  for (const fn of sBadHash.winListeners.get('hashchange') || []) fn();
  assert.equal(sBadHash.makeEl('heroTotalOut').textContent, '₹\u00A045,500', 'Clearing invalid hash restores valid state');

  // 4. pendingClear retry via saveLocalBtn returns immediately on success
  const sFailClear = bootApp({ initialStorage: savedSnapshot, failRemoveKey: 'in-customs-baggage.storageOptIn' });
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.ctx.window.webAppCanReload(), false, 'pendingClear blocks reload');
  sFailClear.setFailRemoveKey(null);
  sFailClear.makeEl('saveLocalBtn').click();
  assert.equal(sFailClear.store.size, 0, 'pendingClear retry clears all keys and returns immediately');
  assert.equal(sFailClear.makeEl('saveLocalBtn').getAttribute('aria-pressed'), 'false');

  // 5. Boot with OPTIN=1 + missing V2 enters corrupt recovery and fails closed on Clear Saved
  const sBootReadFail = bootApp({
    initialStorage: { 'in-customs-baggage.storageOptIn': '1', 'in-customs-baggage.storageOptInGen': 'g-read-fail' },
    failGetKey: 'in-customs-baggage.state.v2'
  });
  assert.equal(sBootReadFail.makeEl('heroTotalOut').textContent, '—');
  sBootReadFail.setFailGetKey(null);
  sBootReadFail.store.set('in-customs-baggage.state.v2', savedSnapshot['in-customs-baggage.state.v2']);
  sBootReadFail.makeEl('clearSavedBtn').click();
  assert.equal(sBootReadFail.store.get('in-customs-baggage.state.v2'), savedSnapshot['in-customs-baggage.state.v2']);

  // 6. AbortError silent; file:// canonical share URL
  const sAbort = bootApp({ shareRejectName: 'AbortError' });
  sAbort.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sAbort.getClipboardWrites(), 0);

  const sFileShare = bootApp();
  sFileShare.ctx.location.protocol = 'file:';
  sFileShare.ctx.location.origin = 'null';
  sFileShare.makeEl('shareBtn').click();
  await new Promise(r => setTimeout(r, 10));
  assert.equal(sFileShare.getLastCopied(), 'https://peterkuo.github.io/in-customs-baggage/');

  // 7. sw.js NEVER calls addAll/primeCache on prime-installed/prime-browser; only checks isCacheComplete(CACHE)
  {
    const swSrc = read('sw.js');
    assert.match(swSrc, /const CACHE_PREFIX = 'in-customs-baggage-'/);
    let addAllCalls = 0;
    const swListeners = new Map();
    const swCtx = {
      RELEASE: 'v001',
      importScripts: () => {},
      self: {
        location: { origin: 'https://peterkuo.github.io' },
        skipWaiting: () => Promise.resolve(),
        clients: { claim: () => Promise.resolve() },
        addEventListener: (ev, fn) => swListeners.set(ev, fn)
      },
      caches: {
        open: async () => ({
          addAll: async () => { addAllCalls++; },
          match: async () => ({ ok: true })
        }),
        keys: async () => [],
        delete: async () => true
      },
      fetch: async () => ({ ok: true, text: async () => "const RELEASE = 'v001';\n" }),
      URL, Number, Promise
    };
    runInNewContext(swSrc, swCtx);
    let posted = null;
    let pending = null;
    swListeners.get('message')({
      data: 'prime-browser',
      ports: [{ postMessage: v => { posted = v; } }],
      waitUntil: p => { pending = p; }
    });
    await pending;
    assert.equal(posted, true);
    assert.equal(addAllCalls, 0, 'prime-browser must NEVER call primeCache/addAll');
  }

  // 8. download.js aligns to in-customs-baggage-${RELEASE}
  {
    const releaseStr = read('version.js').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || 'v001';
    const offlineLink = { href: 'https://example.test/in-customs-baggage/offline.html' };
    const openedNames = [];
    const dlCtx = {
      RELEASE: releaseStr,
      window: { addEventListener: () => {} },
      document: { getElementById: id => (id === 'offline' ? offlineLink : null), addEventListener: () => {} },
      navigator: { serviceWorker: { ready: Promise.resolve({}), addEventListener: () => {} } },
      caches: {
        open: async name => {
          openedNames.push(name);
          return { match: async () => ({ ok: true, blob: async () => ({ text: async () => `const RELEASE = '${releaseStr}';` }) }) };
        }
      },
      URL: { createObjectURL: () => 'blob:in-customs-baggage-offline' },
      Promise
    };
    dlCtx.window.caches = dlCtx.caches;
    runInNewContext(read('download.js'), dlCtx);
    await new Promise(r => setTimeout(r, 20));
    assert.deepEqual(openedNames, [`in-customs-baggage-${releaseStr}`]);
    assert.equal(offlineLink.href, 'blob:in-customs-baggage-offline');
  }

  // 9. 4-mode site.js behavioral simulation (target, installing, early, other) with hi-IN lang
  for (const mode of ['target', 'installing', 'early', 'other']) {
    let reloaded = false;
    const statusEl = { dataset: {}, textContent: '', after: () => {} };
    const btnEl = { hidden: true, disabled: false, onclick: null };
    const swCtrlListeners = [];
    const activeW = {
      state: 'activated',
      postMessage: (msg, ports) => {
        if (msg === 'check-and-update' && ports?.[0]) ports[0].postMessage(2);
      }
    };
    let currentController = activeW;
    const targetW = {
      state: mode === 'installing' ? 'installing' : 'installed',
      _listeners: [],
      addEventListener(ev, fn) { if (ev === 'statechange') this._listeners.push(fn); },
      removeEventListener(ev, fn) { this._listeners = this._listeners.filter(x => x !== fn); },
      postMessage(msg) {
        if (msg && msg.type === 'SKIP_WAITING') {
          currentController = mode === 'other' ? { state: 'activated', other: true } : targetW;
          for (const fn of [...swCtrlListeners]) fn();
        }
      }
    };
    const reg = {
      active: activeW,
      waiting: mode === 'target' || mode === 'other' ? targetW : null,
      installing: mode === 'installing' ? targetW : null,
      async update() {
        if (mode === 'early') {
          const earlyW = { state: 'activated', early: true };
          reg.active = earlyW;
          currentController = earlyW;
          for (const fn of [...swCtrlListeners]) fn();
        } else if (mode === 'installing') {
          setTimeout(() => {
            targetW.state = 'installed';
            for (const fn of [...targetW._listeners]) fn();
          }, 5);
        }
      }
    };
    const FakeMC = class {
      constructor() {
        this.port1 = { onmessage: null, close: () => {} };
        this.port2 = { postMessage: d => this.port1.onmessage?.({ data: d }) };
      }
    };
    const siteCtx = {
      RELEASE: 'v1',
      messages,
      MessageChannel: FakeMC,
      setTimeout, clearTimeout,
      matchMedia: () => ({ matches: true }),
      location: { protocol: 'https:', origin: 'https://example.test', pathname: '/in-customs-baggage/', search: '', href: 'https://example.test/in-customs-baggage/', reload: () => { reloaded = true; } },
      history: { state: null, replaceState: () => {} },
      navigator: {
        standalone: true,
        onLine: false,
        serviceWorker: {
          get controller() { return currentController; },
          ready: Promise.resolve(reg),
          register: () => Promise.resolve(reg),
          addEventListener: (ev, fn) => { if (ev === 'controllerchange') swCtrlListeners.push(fn); },
          removeEventListener: (ev, fn) => {
            const idx = swCtrlListeners.indexOf(fn);
            if (idx !== -1) swCtrlListeners.splice(idx, 1);
          }
        }
      },
      document: {
        documentElement: { lang: 'hi-IN' },
        visibilityState: 'visible',
        readyState: 'complete',
        getElementById: id => (id === 'update' ? btnEl : (id === 'updateStatus' ? statusEl : null)),
        querySelector: sel => (sel === 'dialog' ? { open: true } : null),
        addEventListener: () => {}
      },
      globalThis: { webAppCanReload: () => true },
      window: { top: null, self: null },
      URL, URLSearchParams, Number, Boolean, Error, Promise, console
    };
    siteCtx.window.top = siteCtx.window;
    siteCtx.window.self = siteCtx.window;
    runInNewContext(read('site.js'), siteCtx);
    await btnEl.onclick();
    if (mode === 'other') {
      assert.equal(statusEl.dataset.text, 'updateFailed');
      assert.equal(reloaded, false);
    } else {
      assert.equal(statusEl.dataset.text, 'updated');
      assert.ok(statusEl.textContent.length > 0, 'hi-IN lang must resolve Hindi message');
      assert.equal(reloaded, true);
    }
  }
});
