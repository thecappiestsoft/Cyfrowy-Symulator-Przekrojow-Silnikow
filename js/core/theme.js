'use strict';
/**
 * Motyw jasny/ciemny. Kolory rysunków na canvasie są czytane ze zmiennych CSS (css/base.css),
 * więc zmiana koloru wymaga edycji tylko w CSS.
 */
(() => {
  const { $$, store } = CSPS.util;
  const palette = {};
  function readPalette() {
    const cs = getComputedStyle(document.documentElement);
    const g = n => cs.getPropertyValue('--' + n).trim();
    Object.assign(palette, {
      dark: document.documentElement.dataset.theme === 'dark',
      bg: g('canvas'), panel: g('panel'), text: g('text'), muted: g('muted'), grid: g('grid'), border: g('border'),
      metal: g('metal'), metalDark: g('metal-dark'), metalLight: g('metal-light'), metalEdge: g('metal-edge'),
      copper: g('copper'), B: g('vec-b'), Bt: g('vec-b-text'), I: g('vec-i'), F: g('vec-f'), accent: g('accent'),
      magN: g('mag-n'), magS: g('mag-s'), st: [g('st0'), g('st1'), g('st2'), g('st3')]
    });
  }
  function setTheme(th) {
    document.documentElement.dataset.theme = th;
    store.set('csps-theme', th);
    $$('[data-theme-btn]').forEach(b => { const on = b.dataset.themeBtn === th; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    readPalette();
  }
  $$('[data-theme-btn]').forEach(b => b.addEventListener('click', () => setTheme(b.dataset.themeBtn)));
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');

  CSPS.theme = { palette, setTheme, readPalette };
})();
