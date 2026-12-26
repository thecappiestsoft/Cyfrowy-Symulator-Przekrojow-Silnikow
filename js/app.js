'use strict';
/**
 * Punkt startowy aplikacji: zakładki, skróty klawiszowe i pętla animacji.
 * Ładowany jako ostatni (patrz kolejność <script> w index.html).
 *
 * Kontrakt modułu w CSPS.modules[<id zakładki>] (wszystkie pola opcjonalne):
 *   sim       – obiekt symulacji { playing, step(dir), timebar } (skróty klawiszowe)
 *   frame(dt) – aktualizacja i rysowanie, wywoływane tylko gdy zakładka jest aktywna
 *   readouts()– odświeżenie odczytów liczbowych (ok. 8× na sekundę)
 *   tick(now) – wywoływane w każdej klatce, niezależnie od zakładki
 */
(() => {
  const { $, $$ } = CSPS.util;

  /* --- Zakładki --- */
  let activeTab = 'dc';
  function showTab(name) {
    activeTab = name;
    $$('.tab').forEach(b => { const on = b.dataset.tab === name; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
    $$('.tab-panel').forEach(p => { p.hidden = p.id !== 'tab-' + name; p.classList.toggle('active', p.id === 'tab-' + name); });
  }
  $$('.tab').forEach(b => b.addEventListener('click', () => showTab(b.dataset.tab)));
  // cappy-a11y v1: strzałki, Home i End zmieniają zakładkę
  $('.tabs').addEventListener('keydown', e => {
    const all = $$('.tab'), i = all.indexOf(e.target);
    const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: all.length - 1 }[e.key];
    if (i < 0 || n === undefined) return;
    e.preventDefault();
    const b = all[(n + all.length) % all.length]; showTab(b.dataset.tab); b.focus();
  });
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (g) { showTab(g.dataset.goto); $('#tab-' + g.dataset.goto).focus({ preventScroll: true }); window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  });

  /* --- Klawiatura: spacja = play/pauza, ←/→ = krok --- */
  document.addEventListener('keydown', e => {
    if (e.target.closest('input, select, textarea, [role="tab"], .table-wrap') || e.ctrlKey || e.metaKey || e.altKey) return;
    const sim = CSPS.modules[activeTab] && CSPS.modules[activeTab].sim;
    if (!sim) return;
    if (e.code === 'Space') {
      if (e.target.closest('button')) return;
      e.preventDefault(); sim.playing = !sim.playing; sim.timebar.refreshPlay();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault(); sim.playing = false; sim.timebar.refreshPlay(); sim.step(e.key === 'ArrowRight' ? 1 : -1);
    }
  });

  /* --- Pętla animacji --- */
  let lastReadout = 0;
  CSPS.i18n.onChange(() => { lastReadout = 0; });
  CSPS.i18n.apply();

  let prev = performance.now();
  function frame(now) {
    const dt = Math.min(0.1, (now - prev) / 1000); prev = now;
    const mods = CSPS.modules;
    Object.values(mods).forEach(m => m.tick && m.tick(now));
    const active = mods[activeTab];
    if (active && active.frame) active.frame(dt);
    if (active && active.readouts && now - lastReadout > 120) { lastReadout = now; active.readouts(); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
