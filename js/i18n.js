/* ============================================================
 * i18n.js — small dependency-free language layer
 *
 * Locale files live in data/locales/<code>.json. English is the
 * fallback language. Static text is marked with data-i18n,
 * data-i18n-title, data-i18n-placeholder or data-i18n-aria-label.
 * Dynamic UI calls SkyI18n.t(key, vars).
 * ============================================================ */
(function () {
  'use strict';

  const SUPPORTED = ['en', 'de', 'zh-CN'];
  const FALLBACK = 'en';
  const STORAGE_KEY = 'sky-wardrobe-language';
  const listeners = new Set();
  const dicts = new Map();

  let current = FALLBACK;
  let english = {};

  function normalize(value) {
    const raw = String(value || '').toLowerCase();
    if (raw.startsWith('zh')) return 'zh-CN';
    if (raw.startsWith('de')) return 'de';
    if (raw.startsWith('en')) return 'en';
    return '';
  }

  function detectLanguage() {
    try {
      const requested = normalize(new URLSearchParams(location.search).get('lang'));
      if (SUPPORTED.includes(requested)) return requested;
    } catch (_) { /* URLSearchParams is unavailable in very old browsers */ }
    try {
      const stored = normalize(localStorage.getItem(STORAGE_KEY));
      if (SUPPORTED.includes(stored)) return stored;
    } catch (_) { /* localStorage may be unavailable */ }

    const candidates = Array.isArray(navigator.languages) && navigator.languages.length
      ? navigator.languages
      : [navigator.language];
    for (const candidate of candidates) {
      const lang = normalize(candidate);
      if (SUPPORTED.includes(lang)) return lang;
    }
    return FALLBACK;
  }

  async function loadLocale(code) {
    if (dicts.has(code)) return dicts.get(code);
    const response = await fetch(`data/locales/${code}.json`, { cache: 'no-cache' });
    if (!response.ok) throw new Error(`locale ${code}: HTTP ${response.status}`);
    const data = await response.json();
    dicts.set(code, data);
    return data;
  }

  function format(text, vars) {
    if (!vars) return text;
    return String(text).replace(/\{([A-Za-z0-9_.-]+)\}/g, (match, key) => (
      Object.prototype.hasOwnProperty.call(vars, key) ? String(vars[key]) : match
    ));
  }

  function t(key, vars) {
    const own = dicts.get(current);
    const value = own && Object.prototype.hasOwnProperty.call(own, key)
      ? own[key]
      : (Object.prototype.hasOwnProperty.call(english, key) ? english[key] : key);
    return format(value, vars);
  }

  function applyStatic(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(el => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    scope.querySelectorAll('[data-i18n-title]').forEach(el => {
      el.title = t(el.getAttribute('data-i18n-title'));
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = t(el.getAttribute('data-i18n-placeholder'));
    });
    scope.querySelectorAll('[data-i18n-aria-label]').forEach(el => {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria-label')));
    });
    document.title = t('app.htmlTitle');
    document.documentElement.lang = current;
  }

  function syncSelect() {
    const select = document.getElementById('langSelect');
    if (select) select.value = current;
  }

  function syncUrl() {
    try {
      const url = new URL(location.href);
      url.searchParams.set('lang', current);
      history.replaceState(null, '', url);
    } catch (_) { /* history/URL may be restricted */ }
  }

  async function setLang(code, options) {
    const target = normalize(code) || FALLBACK;
    const lang = SUPPORTED.includes(target) ? target : FALLBACK;
    current = lang;
    try {
      await loadLocale(lang);
    } catch (error) {
      console.error('[i18n]', error);
    }
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) { /* ignore */ }
    syncUrl();
    applyStatic();
    syncSelect();
    listeners.forEach(callback => {
      try { callback(lang); } catch (error) { console.error('[i18n listener]', error); }
    });
    if (!options || options.silent !== true) {
      document.dispatchEvent(new CustomEvent('sky-language-changed', {
        detail: { lang },
      }));
    }
    return lang;
  }

  function onChange(callback) {
    if (typeof callback === 'function') listeners.add(callback);
    return () => listeners.delete(callback);
  }

  async function init() {
    if (document.readyState === 'loading') {
      await new Promise(resolve => {
        document.addEventListener('DOMContentLoaded', resolve, { once: true });
      });
    }
    english = await loadLocale(FALLBACK);
    current = detectLanguage();
    if (current !== FALLBACK) {
      try { await loadLocale(current); } catch (error) { console.error('[i18n]', error); current = FALLBACK; }
    }
    syncSelect();
    applyStatic();
    return current;
  }

  const ready = init();

  window.SkyI18n = {
    ready,
    supported: SUPPORTED.slice(),
    t,
    translate: t,
    setLang,
    getLang: () => current,
    onChange,
    applyStatic,
    detectLanguage,
  };
})();
