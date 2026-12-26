'use strict';
/**
 * Obsługa języków. Słowniki: js/i18n/<kod>.js  →  CSPS.translations[<kod>].
 * Elementy HTML tłumaczone atrybutami: data-i18n, data-i18n-html, data-i18n-title, data-i18n-aria.
 * Moduły mogą reagować na zmianę języka przez CSPS.i18n.onChange(fn).
 */
(() => {
  const { $$, store } = CSPS.util;
  const DICT = CSPS.translations;
  const DEFAULT_LANG = 'pl';
  const LOCALES = { pl: 'pl-PL', en: 'en-GB' };
  const listeners = [];

  let lang = store.get('csps-lang', DEFAULT_LANG);
  if (!DICT[lang]) lang = DEFAULT_LANG;

  function t(key, vars) {
    let s = DICT[lang][key];
    if (s === undefined) s = DICT[DEFAULT_LANG][key];
    if (s === undefined) return key;
    if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
    return s;
  }
  function fmt(x, d = 1) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString(LOCALES[lang] || lang, { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function apply() {
    document.documentElement.lang = lang;
    ['a11y-polite', 'a11y-alert'].forEach(id => { document.getElementById(id).textContent = ''; }); // cappy-a11y v1: bez starego komunikatu w poprzednim języku
    document.title = t('docTitle');
    $$('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-title]').forEach(el => { const s = t(el.dataset.i18nTitle); el.title = s; el.setAttribute('aria-label', s); });
    $$('[data-i18n-aria]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    $$('[data-lang]').forEach(b => { const on = b.dataset.lang === lang; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    listeners.forEach(fn => fn(lang));
  }
  function setLang(code) {
    if (!DICT[code]) return;
    lang = code; store.set('csps-lang', lang); apply();
  }
  $$('[data-lang]').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));

  CSPS.i18n = { t, fmt, apply, setLang, getLang: () => lang, onChange: fn => listeners.push(fn) };
})();
