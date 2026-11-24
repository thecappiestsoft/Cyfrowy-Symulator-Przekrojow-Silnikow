'use strict';
/**
 * Narzędzia wspólne + przestrzeń nazw aplikacji.
 * Wszystkie moduły zapisują się w window.CSPS (bez bundlera, działa też z file://).
 */
window.CSPS = window.CSPS || {};
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const TAU = Math.PI * 2, DEG = Math.PI / 180;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const mixRGB = (c1, c2, t) => c1.map((v, i) => Math.round(lerp(v, c2[i], clamp(t, 0, 1))));
  const rgba = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  const mod = (a, m) => ((a % m) + m) % m;

  const store = {
    get(k, d) { try { return localStorage.getItem(k) ?? d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* brak dostępu */ } }
  };

  /** Ustawia tekst elementu [data-r="key"] wewnątrz root (tylko gdy się zmienił). */
  function setR(root, key, val) { const el = $(`[data-r="${key}"]`, root); if (el && el.textContent !== val) el.textContent = val; }

  CSPS.util = { $, $$, TAU, DEG, clamp, lerp, mixRGB, rgba, mod, store, setR };
  CSPS.modules = {};   // rejestr modułów symulacji (patrz js/app.js)
})();
