'use strict';
/** Pasek kontroli czasu (play/pauza, krok, slow motion) – wspólny dla modułów symulacji. */
(() => {
  const { $, $$, TAU, DEG, clamp, lerp, mixRGB, rgba, mod, setR } = CSPS.util;
  const { t, fmt } = CSPS.i18n;

  const ICON = {
    play: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>',
    pause: '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="4.5" width="4" height="15" rx="1" fill="currentColor"/><rect x="14" y="4.5" width="4" height="15" rx="1" fill="currentColor"/></svg>',
    back: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M6 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M19 5.5v13L9 12z" fill="currentColor"/></svg>',
    fwd: '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M18 5v14" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M5 5.5v13L15 12z" fill="currentColor"/></svg>'
  };
  const timebars = [];
  /**
   * cappy-a11y v1: opis rysunku (role=img) i komunikat dla czytnika.
   * W czasie ruchu opis się nie zmienia i nic nie jest czytane; po pauzie i po kroku czytnik słyszy stan.
   */
  function describe(sim, canvas, running, state, short) {
    const s = sim.playing ? running : state;
    if (canvas.getAttribute('aria-label') !== s) canvas.setAttribute('aria-label', s);
    const now = sim.playing ? '' : short, before = sim.a11yState;
    if (before === now) return;
    sim.a11yState = now;
    if (now && before !== undefined) announce(now);
  }

  /**
   * Suwak slow motion: pozycja 100 = czas rzeczywisty (1:1),
   * pozycja 0 = skrajne zwolnienie (1 pełny obrót na 10 sekund).
   * Skala logarytmiczna pomiędzy tymi końcami.
   */
  function timeScale(sim, omegaRef) {
    const tsMin = Math.min(1, (TAU / 10) / Math.max(Math.abs(omegaRef), 1e-9));
    return Math.pow(tsMin, 1 - sim.speedPos / 100);
  }

  function buildTimebar(el, sim) {
    const id = el.id;
    el.innerHTML = `
      <div class="tb-group">
        <button class="btn icon" data-act="back">${ICON.back}</button>
        <button class="btn icon primary" data-act="play"></button>
        <button class="btn icon" data-act="fwd">${ICON.fwd}</button>
        <label class="tb-step"><span data-k="stepSize"></span>
          <select data-act="step">
            <option value="1">1°</option><option value="5" selected>5°</option>
            <option value="15">15°</option><option value="45">45°</option>
          </select>
        </label>
      </div>
      <div class="tb-speed">
        <label class="tb-label" for="${id}-speed" data-k="slowMotion"></label>
        <input type="range" id="${id}-speed" min="0" max="100" step="1" value="${sim.speedPos}">
        <div class="tb-ends"><span data-k="slowest"></span><span data-k="realTime"></span></div>
        <output class="tb-readout" aria-live="off"></output>
      </div>
      <button class="btn" data-act="reset" data-k="reset"></button>`;
    const playBtn = $('[data-act="play"]', el);
    const out = $('.tb-readout', el);
    // cappy-a11y v1: suwak tempa podaje czytnikowi opis tempa, a nie samą liczbę 0–100
    const speed = $('input[type=range]', el);
    const speedValue = () => setTimeout(() => speed.setAttribute('aria-valuetext', out.textContent), 200);
    const tb = {
      sim,
      refreshLabels() {
        $$('[data-k]', el).forEach(n => { n.textContent = t(n.dataset.k); });
        $('[data-act="back"]', el).title = t('stepBack');
        $('[data-act="fwd"]', el).title = t('stepFwd');
        $('[data-act="back"]', el).setAttribute('aria-label', t('stepBack'));
        $('[data-act="fwd"]', el).setAttribute('aria-label', t('stepFwd'));
        this.refreshPlay(); speedValue();
      },
      refreshPlay() {
        playBtn.innerHTML = sim.playing ? ICON.pause : ICON.play;
        playBtn.title = sim.playing ? t('pause') : t('play');
        playBtn.setAttribute('aria-label', playBtn.title);
      },
      setReadout(s) { if (out.textContent !== s) out.textContent = s; }
    };
    playBtn.addEventListener('click', () => { sim.playing = !sim.playing; tb.refreshPlay(); });
    $('[data-act="back"]', el).addEventListener('click', () => { sim.playing = false; tb.refreshPlay(); sim.step(-1); });
    $('[data-act="fwd"]', el).addEventListener('click', () => { sim.playing = false; tb.refreshPlay(); sim.step(1); });
    $('[data-act="step"]', el).addEventListener('change', e => { sim.stepDeg = +e.target.value; });
    $('input[type=range]', el).addEventListener('input', e => { sim.speedPos = +e.target.value; speedValue(); });
    $('[data-act="reset"]', el).addEventListener('click', () => {
      sim.reset();
      $('input[type=range]', el).value = sim.speedPos;
      $('[data-act="step"]', el).value = sim.stepDeg;
      tb.refreshPlay(); speedValue();
    });
    sim.timebar = tb;
    timebars.push(tb);
    return tb;
  }

  function speedText(ts, omegaVis, omegaReal) {
    if (Math.abs(omegaReal) < 1e-3) return t('speedStopped');
    const period = TAU / Math.max(Math.abs(omegaVis), 1e-9);
    const pd = period >= 1 ? 1 : period >= 0.1 ? 2 : 3;
    if (ts > 0.995) {
      let s = t('speedReal', { period: fmt(period, pd) });
      if (Math.abs(omegaReal) > 2 * TAU * 8) s += ' ' + t('strobe');
      return s;
    }
    const ratio = 1 / ts;
    return t('speedSlow', { ratio: fmt(ratio, ratio < 10 ? 1 : 0), period: fmt(period, pd) });
  }

  CSPS.i18n.onChange(() => timebars.forEach(tb => tb.refreshLabels()));
  CSPS.time = { describe, timeScale, buildTimebar, speedText, ICON };
})();
