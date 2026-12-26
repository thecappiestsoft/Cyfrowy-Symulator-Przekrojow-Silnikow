'use strict';
/** Zakładka „Scenariusz lekcji”: minutnik 3 faz (10 + 25 + 10 min) i druk arkusza. */
(() => {
  const { $, $$ } = CSPS.util;
  const { t } = CSPS.i18n;

  const timer = {
    durs: [600, 1500, 600], phase: 0, elapsed: 0, running: false, last: 0,
    toggle() { this.running = !this.running; this.last = performance.now(); this.render(); },
    next() { if (this.phase < 3) { this.phase++; this.elapsed = 0; } this.render(); this.say(); },
    reset() { this.phase = 0; this.elapsed = 0; this.running = false; this.render(); this.say(); },
    say() { announce($('#timerPhase').textContent); }, // cappy-a11y v1: zmiana fazy i koniec lekcji
    tick(now) {
      if (!this.running) return;
      const before = this.phase;
      this.elapsed += (now - this.last) / 1000; this.last = now;
      while (this.phase < 3 && this.elapsed >= this.durs[this.phase]) { this.elapsed -= this.durs[this.phase]; this.phase++; }
      if (this.phase >= 3) { this.running = false; this.elapsed = 0; }
      this.render();
      if (this.phase !== before) this.say();
    },
    render() {
      const done = this.phase >= 3;
      const rem = done ? 0 : Math.max(0, this.durs[this.phase] - this.elapsed);
      const mm = String(Math.floor(rem / 60)).padStart(2, '0'), ss = String(Math.floor(rem % 60)).padStart(2, '0');
      const clock = $('#timerClock'); if (clock.textContent !== `${mm}:${ss}`) clock.textContent = `${mm}:${ss}`;
      $('#timerPhase').textContent = done ? t('timerDone') : t('timerPhase', { n: this.phase + 1, name: t('phaseShort' + this.phase) });
      for (let i = 0; i < 3; i++) {
        const f = i < this.phase ? 1 : i === this.phase ? this.elapsed / this.durs[i] : 0;
        $('#ttFill' + i).style.width = (f * 100).toFixed(2) + '%';
      }
      $('#timerStart').textContent = this.running ? t('timerPause') : t('timerStart');
      $$('.phases li').forEach(li => { const on = +li.dataset.phase === this.phase; li.classList.toggle('current', on); if (on) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current'); });
    }
  };
  $('#timerStart').addEventListener('click', () => { if (timer.phase >= 3) timer.reset(); timer.toggle(); });
  $('#timerNext').addEventListener('click', () => timer.next());
  $('#timerReset').addEventListener('click', () => timer.reset());
  $('#printBtn').addEventListener('click', () => window.print());

  CSPS.i18n.onChange(() => timer.render());

  CSPS.modules.lesson = {
    tick: now => timer.tick(now)   // wywoływane w każdej klatce, niezależnie od aktywnej zakładki
  };
})();
