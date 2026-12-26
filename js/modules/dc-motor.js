'use strict';
/**
 * Moduł A – silnik elektryczny prądu stałego (DC).
 * Model: ramka w jednorodnym polu B, komutator z przerwami, SEM indukcji wstecznej, tarcie.
 * Rysunek: rzut ukośny 3D (x w prawo, y w górę, z do obserwatora) + widok od strony komutatora + wykres M(φ).
 */
(() => {
  const { $, $$, TAU, DEG, clamp, lerp, mixRGB, rgba, mod, setR } = CSPS.util;
  const { t, fmt } = CSPS.i18n;
  const P = CSPS.theme.palette;   // obiekt aktualizowany przy zmianie motywu
  const { prep, arrow, text, roundRect, poly, chartFrame, niceTicks, niceMax } = CSPS.draw;
  const { timeScale, buildTimebar, speedText, describe } = CSPS.time;

  const DC = {
    U: 6, N: 20, pol: 1,
    phi: 25 * DEG, omega: 0,
    playing: !matchMedia('(prefers-reduced-motion: reduce)').matches, speedPos: 20, stepDeg: 5,
    // Stałe fizyczne modelu
    k1: 0.0008,          // 2·r·L·B dla jednego zwoju [N·m/A] (r = 2 cm, L = 4 cm, B = 0,5 T)
    b: 2e-5,             // tarcie lepkie [N·m·s/rad]
    tauC: 0.004,         // tarcie statyczne / kulombowskie [N·m]
    gap: 10 * DEG,       // połowa szerokości przerwy w komutatorze
    flow: 0,             // faza animacji przepływu prądu
    R() { return 0.5 + 0.05 * this.N; },
    kN() { return this.k1 * this.N; },
    // Zwrot obrotów dla dodatniego prądu wynikający z F = I·L × B (−1 = zgodnie z ruchem wskazówek zegara)
    dirSign() { return -this.pol; },
    conducting(phi) { return Math.abs(Math.cos(phi)) > Math.sin(this.gap); },
    commSign(phi) { return this.conducting(phi) ? (Math.cos(phi) > 0 ? 1 : -1) : 0; },
    emf(phi, omega) {
      if (!this.conducting(phi)) return 0;
      return this.dirSign() * this.kN() * omega * Math.abs(Math.cos(phi));
    },
    current(phi, omega) {
      if (!this.conducting(phi)) return 0;
      return (this.U - this.emf(phi, omega)) / this.R();
    },
    // Moment napędowy (dodatni = w kierunku naturalnego obrotu silnika)
    driveTorque(phi, omega) { return this.kN() * this.current(phi, omega) * Math.abs(Math.cos(phi)); },
    A1: 0, A2: 0,
    initAverages() {
      const n = 7200; let a1 = 0, a2 = 0;
      for (let i = 0; i < n; i++) {
        const p = i / n * TAU;
        if (this.conducting(p)) { const c = Math.abs(Math.cos(p)); a1 += c; a2 += c * c; }
      }
      this.A1 = a1 / n; this.A2 = a2 / n;
    },
    // Ustalona prędkość kątowa (bilans średniego momentu elektrodynamicznego i tarcia)
    omegaSS() {
      const kN = this.kN(), R = this.R();
      const drive = kN * this.U * this.A1 / R;
      if (drive <= this.tauC) return 0;
      return this.dirSign() * (drive - this.tauC) / (this.b + kN * kN * this.A2 / R);
    },
    step(dir) {
      const s = Math.sign(this.omega) || this.dirSign();
      this.phi = mod(this.phi + dir * s * this.stepDeg * DEG, TAU);
    },
    reset() {
      this.phi = 25 * DEG; this.omega = this.omegaSS(); this.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches; this.speedPos = 20; this.stepDeg = 5;
    },
    update(dtWall) {
      const target = this.omegaSS();
      // Rozpędzanie / hamowanie wirnika (wygładzone w czasie rzeczywistym ekranu)
      this.omega += (target - this.omega) * (1 - Math.exp(-dtWall / 0.6));
      if (Math.abs(this.omega) < 1e-3 && target === 0) this.omega = 0;
      this.ts = timeScale(this, Math.max(Math.abs(target), Math.abs(this.omega)));
      if (this.playing) {
        this.phi = mod(this.phi + this.omega * this.ts * dtWall, TAU);
        this.flow += this.current(this.phi, this.omega) * dtWall * 6;
      }
    }
  };
  DC.initAverages();
  DC.omega = DC.omegaSS();

  const dcCanvas = $('#dcCanvas'), dcChart = $('#dcChart');
  function updateDCInputs() {
    $('#dcUOut').textContent = fmt(DC.U, 1) + ' V';
    $('#dcNOut').textContent = DC.N;
    $('#dcPolText').textContent = DC.pol > 0 ? t('polNormal') : t('polReversed');
  }
  $('#dcU').addEventListener('input', e => { DC.U = +e.target.value; updateDCInputs(); });
  $('#dcN').addEventListener('input', e => { DC.N = +e.target.value; updateDCInputs(); });
  $('#dcPol').addEventListener('click', () => { DC.pol *= -1; updateDCInputs(); announce($('#dcPolText').textContent); });

  function drawDC() {
    const { ctx, w, h } = prep(dcCanvas);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);

    const S = Math.min(w / 9.2, h / 5.2);
    const cx = w * 0.37, cy = h * 0.42;
    // Rzut ukośny; oś z skierowana do obserwatora (układ prawoskrętny: x w prawo, y w górę, z do nas)
    const ox = Math.cos(35 * DEG) * 0.42, oy = Math.sin(35 * DEG) * 0.42;
    const P3 = (x, y, z) => [cx + S * (x - z * ox), cy - S * (y - z * oy)];

    const phi = DC.phi, c = Math.cos(phi), s = Math.sin(phi);
    const I = DC.current(phi, DC.omega);
    const sc = DC.commSign(phi);
    const Bx = DC.pol;
    const L2 = 1.35, zc = 2.35, rc = 0.32;

    // --- Magnesy (prostopadłościany) ---
    function box(x0, x1, y0, y1, z0, z1, col, lbl) {
      const front = [P3(x0, y0, z1), P3(x1, y0, z1), P3(x1, y1, z1), P3(x0, y1, z1)];
      const top = [P3(x0, y1, z1), P3(x1, y1, z1), P3(x1, y1, z0), P3(x0, y1, z0)];
      const side = [P3(x1, y0, z1), P3(x1, y0, z0), P3(x1, y1, z0), P3(x1, y1, z1)];
      ctx.save();
      ctx.globalAlpha = 0.92;
      ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 1;
      ctx.fillStyle = col; poly(ctx, side); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; poly(ctx, top); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = col; poly(ctx, front); ctx.fill(); ctx.stroke();
      ctx.restore();
      const fc = P3((x0 + x1) / 2, (y0 + y1) / 2, z1);
      text(ctx, lbl, fc[0], fc[1], { size: Math.round(S * 0.42), weight: 800, color: '#fff' });
    }
    const leftLbl = DC.pol > 0 ? 'N' : 'S', rightLbl = DC.pol > 0 ? 'S' : 'N';
    // Prawy magnes rysujemy najpierw (dalej od widza na rzucie)
    box(1.65, 2.55, -1.35, 1.35, -1.6, 1.6, rightLbl === 'N' ? P.magN : P.magS, rightLbl);

    // --- Linie pola B (tylne) ---
    function fieldLines(zList, alpha) {
      ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = P.B; ctx.lineWidth = 1.4; ctx.setLineDash([6, 5]);
      for (const z of zList) for (const y of [-1.05, -0.52, 0, 0.52, 1.05]) {
        const a = P3(-1.65, y, z), b = P3(1.65, y, z);
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
      ctx.setLineDash([]);
      for (const z of zList) for (const y of [-1.05, 0, 1.05]) {
        const m = P3(0.9 * Bx, y, z), m0 = P3(0.6 * Bx, y, z);
        arrow(ctx, m0[0], m0[1], m[0], m[1], P.B, 1.4, 7);
      }
      ctx.restore();
    }
    fieldLines([-1.2, 0], 0.45);

    // --- Wał ---
    ctx.save(); ctx.lineCap = 'round';
    let a = P3(0, 0, -L2 - 0.5), b = P3(0, 0, zc + 0.35);
    ctx.strokeStyle = P.metalDark; ctx.lineWidth = Math.max(4, S * 0.09);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.restore();

    // --- Ramka (uzwojenie) ---
    const c1 = [c, s], c2 = [-c, -s];
    const lw = 2 + DC.N / 7;
    const pA = [rc * Math.cos(phi), rc * Math.sin(phi)], pB = [-pA[0], -pA[1]];
    // Ścieżka przewodu: półpierścień A → bok 1 (od przodu do tyłu) → tył → bok 2 → półpierścień B
    const path = [
      P3(pA[0], pA[1], zc - 0.15), P3(pA[0] * 1.6, pA[1] * 1.6, L2 + 0.35), P3(c1[0], c1[1], L2),
      P3(c1[0], c1[1], -L2), P3(c2[0], c2[1], -L2), P3(c2[0], c2[1], L2),
      P3(pB[0] * 1.6, pB[1] * 1.6, L2 + 0.35), P3(pB[0], pB[1], zc - 0.15)
    ];
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = lw + 2; poly(ctx, path, false); ctx.stroke();
    ctx.strokeStyle = P.copper; ctx.lineWidth = lw; poly(ctx, path, false); ctx.stroke();
    // Animowany przepływ prądu (kierunek umowny)
    if (sc !== 0 && Math.abs(I) > 0.01) {
      ctx.setLineDash([4, 14]);
      ctx.lineDashOffset = -DC.flow * 10 * sc;
      ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = Math.max(2, lw * 0.45);
      poly(ctx, path, false); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    // Kierunek prądu w boku 1 wzdłuż z: od przodu (z>0) do tyłu → −z, jeśli półpierścień A dotyka szczotki „+”
    const dz1 = -sc * Math.sign(I || 0);
    const Fy1 = dz1 * Bx; // F = I·L × B → składowa y
    const Imag = Math.abs(I);
    const Fscale = clamp(Imag / 6, 0, 1);

    // Wektory I (czerwone) na bokach ramki
    if (sc !== 0 && Imag > 0.01) {
      for (const [cc, sgn] of [[c1, 1], [c2, -1]]) {
        const d = dz1 * sgn;
        const p0 = P3(cc[0], cc[1], -0.55 * d), p1 = P3(cc[0], cc[1], 0.55 * d);
        arrow(ctx, p0[0], p0[1], p1[0], p1[1], P.I, 4, 13);
        const lp = P3(cc[0], cc[1], 0.75 * d);
        text(ctx, 'I', lp[0] + 10, lp[1] + 4, { color: P.I, size: 15, weight: 800 });
      }
    }
    // Wektory F (niebieskie) w środkach boków
    if (sc !== 0 && Imag > 0.01) {
      for (const [cc, sgn] of [[c1, 1], [c2, -1]]) {
        const fy = Fy1 * sgn;
        const len = 0.45 + 0.75 * Fscale;
        const p0 = P3(cc[0], cc[1], 0), p1 = P3(cc[0], cc[1] + fy * len, 0);
        arrow(ctx, p0[0], p0[1], p1[0], p1[1], P.F, 4.5, 14);
        text(ctx, 'F', p1[0] + 14, p1[1], { color: P.F, size: 15, weight: 800 });
      }
    }

    // --- Lewy magnes (bliżej widza na rzucie) i przednie linie pola ---
    box(-2.55, -1.65, -1.35, 1.35, -1.6, 1.6, leftLbl === 'N' ? P.magN : P.magS, leftLbl);
    fieldLines([1.2], 0.35);
    // Główny wektor B
    {
      const p0 = P3(-0.95 * Bx, 1.62, 1.2), p1 = P3(0.95 * Bx, 1.62, 1.2);
      arrow(ctx, p0[0], p0[1], p1[0], p1[1], P.B, 4.5, 15);
      text(ctx, 'B', (p0[0] + p1[0]) / 2, p0[1] - 13, { color: P.Bt, size: 16, weight: 800 });
    }

    // --- Komutator (pierścień rozcięty) ---
    const cc0 = P3(0, 0, zc);
    const R0 = rc * S;
    ctx.save(); ctx.lineCap = 'butt';
    for (const [center, isA] of [[phi, true], [phi + Math.PI, false]]) {
      const pts = [];
      for (let k = 0; k <= 30; k++) {
        const ang = center - Math.PI / 2 + DC.gap + (Math.PI - 2 * DC.gap) * k / 30;
        pts.push([cc0[0] + R0 * Math.cos(ang), cc0[1] - R0 * Math.sin(ang)]);
      }
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = S * 0.16; poly(ctx, pts, false); ctx.stroke();
      ctx.strokeStyle = P.copper; ctx.lineWidth = S * 0.12; poly(ctx, pts, false); ctx.stroke();
      // Wyróżnienie półpierścienia połączonego ze szczotką „+”
      const touchingPlus = (isA && sc > 0) || (!isA && sc < 0);
      if (touchingPlus) { ctx.strokeStyle = 'rgba(214,47,47,.35)'; ctx.lineWidth = S * 0.12; poly(ctx, pts, false); ctx.stroke(); }
    }
    ctx.restore();

    // --- Szczotki i obwód zasilania ---
    const dead = sc === 0;
    const bw = S * 0.24, bh = S * 0.18;
    const batY = -1.55;
    const brushR = [cc0[0] + R0 + S * 0.06, cc0[1]], brushL = [cc0[0] - R0 - S * 0.06 - bw, cc0[1]];
    const wireX = 0.95;
    ctx.save();
    ctx.lineWidth = 2; ctx.strokeStyle = P.text; ctx.lineJoin = 'round';
    const wr = [brushR[0] + bw, brushR[1]], wl = [brushL[0], brushL[1]];
    const pR1 = [cc0[0] + wireX * S, cc0[1]], pR2 = [cc0[0] + wireX * S, cc0[1] - batY * S];
    const pL1 = [cc0[0] - wireX * S, cc0[1]], pL2 = [cc0[0] - wireX * S, cc0[1] - batY * S];
    const batPlus = [cc0[0] + 0.08 * S, pR2[1]], batMinus = [cc0[0] - 0.08 * S, pL2[1]];
    poly(ctx, [wr, pR1, pR2, batPlus], false); ctx.stroke();
    poly(ctx, [wl, pL1, pL2, batMinus], false); ctx.stroke();
    if (!dead && DC.U > 0) {
      ctx.setLineDash([4, 12]); ctx.lineDashOffset = -DC.flow * 10;
      ctx.strokeStyle = P.I; ctx.lineWidth = 2.5;
      poly(ctx, [batPlus, pR2, pR1, wr], false); ctx.stroke();
      poly(ctx, [wl, pL1, pL2, batMinus], false); ctx.stroke();
      ctx.setLineDash([]);
    }
    // Ogniwo
    ctx.strokeStyle = P.text; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(batPlus[0], batPlus[1] - 0.26 * S); ctx.lineTo(batPlus[0], batPlus[1] + 0.26 * S); ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(batMinus[0], batMinus[1] - 0.13 * S); ctx.lineTo(batMinus[0], batMinus[1] + 0.13 * S); ctx.stroke();
    ctx.restore();
    text(ctx, '+', batPlus[0] + 12, batPlus[1] - 0.3 * S, { color: P.I, size: 15, weight: 800 });
    text(ctx, '−', batMinus[0] - 12, batMinus[1] - 0.3 * S, { size: 15, weight: 800 });
    text(ctx, `U = ${fmt(DC.U, 1)} V`, cc0[0], batPlus[1] + 0.48 * S, { size: 13 });

    // Szczotki grafitowe
    for (const [bx, sign] of [[brushR[0], '+'], [brushL[0], '−']]) {
      ctx.save();
      ctx.fillStyle = P.dark ? '#2a2e33' : '#3b4047';
      roundRect(ctx, bx, cc0[1] - bh / 2, bw, bh, 3); ctx.fill();
      ctx.lineWidth = dead ? 3 : 1; ctx.strokeStyle = dead ? '#f0a020' : 'rgba(255,255,255,.25)'; ctx.stroke();
      ctx.restore();
      text(ctx, sign, bx + bw / 2, cc0[1] - bh / 2 - 9, { size: 13, weight: 800, color: sign === '+' ? P.I : P.text });
    }
    text(ctx, t('commutator'), cc0[0], cc0[1] + R0 + 16, { size: 12, color: P.muted, bg: P.bg });
    text(ctx, t('brushes'), brushL[0] - 6, cc0[1] + 18, { size: 12, color: P.muted, align: 'right', bg: P.bg });

    // Strzałka kierunku obrotów (z tyłu ramki)
    if (Math.abs(DC.omega) > 0.5) {
      const dir = Math.sign(DC.omega);
      const cen = P3(0, 0, -L2 - 0.5), rr = 0.42 * S;
      ctx.save(); ctx.strokeStyle = P.muted; ctx.lineWidth = 2;
      const a0 = 200 * DEG, a1 = 340 * DEG;
      ctx.beginPath();
      for (let k = 0; k <= 20; k++) {
        const ang = lerp(a0, a1, k / 20);
        const x = cen[0] + rr * Math.cos(ang), y = cen[1] - rr * Math.sin(ang);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke(); ctx.restore();
      const endA = dir > 0 ? a1 : a0, prevA = dir > 0 ? a1 - 0.25 : a0 + 0.25;
      arrow(ctx, cen[0] + rr * Math.cos(prevA), cen[1] - rr * Math.sin(prevA),
        cen[0] + rr * Math.cos(endA), cen[1] - rr * Math.sin(endA), P.muted, 2, 9);
    }

    // Linia martwego punktu
    if (dead) {
      const p0 = P3(0, -1.3, -L2), p1 = P3(0, 1.3, -L2);
      ctx.save(); ctx.setLineDash([5, 5]); ctx.strokeStyle = '#f0a020'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke(); ctx.restore();
      text(ctx, t('deadPoint'), p1[0], p1[1] - 12, { color: P.dark ? '#d98a00' : '#8a4b00', size: 13, weight: 700, bg: P.bg });
    }

    // --- Wstawka: widok od strony komutatora (przekrój) ---
    drawDCInset(ctx, w, h, S, phi, sc, I, dz1, Fy1, Fscale);
  }

  function drawDCInset(ctx, w, h, S, phi, sc, I, dz1, Fy1, Fscale) {
    const size = Math.min(S * 2.4, w * 0.26);
    const narrow = w < 560;
    const x0 = w - size - 10, y0 = narrow ? h - size - 44 : 10;
    const fsT = Math.min(11, (size - 10) / (0.56 * t('frontView').length)), fsL = clamp(size / 19, 7, 10);
    ctx.save();
    roundRect(ctx, x0, y0, size, size + 38, 10);
    ctx.fillStyle = P.panel; ctx.fill(); ctx.strokeStyle = P.border; ctx.lineWidth = 1; ctx.stroke();
    ctx.restore();
    text(ctx, t('frontView'), x0 + size / 2, y0 + 13, { size: fsT, color: P.muted });
    const cx = x0 + size / 2, cy = y0 + 22 + size / 2, R = size * 0.32;
    // Linie pola
    ctx.save(); ctx.globalAlpha = 0.5;
    for (const k of [-2, -1, 0, 1, 2]) {
      const y = cy + k * R * 0.5;
      arrow(ctx, cx - (size / 2 - 8) * DC.pol, y, cx + (size / 2 - 8) * DC.pol, y, P.B, 1.2, 6);
    }
    ctx.restore();
    // Ślad ramki
    const ex = Math.cos(phi) * R, ey = -Math.sin(phi) * R;
    ctx.save(); ctx.strokeStyle = P.copper; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - ex, cy - ey); ctx.lineTo(cx + ex, cy + ey); ctx.stroke(); ctx.restore();
    ctx.fillStyle = P.metalDark; ctx.beginPath(); ctx.arc(cx, cy, 3, 0, TAU); ctx.fill();
    // Przewodniki
    const r = Math.max(7, size * 0.06);
    for (const [px, py, sgn] of [[cx + ex, cy + ey, 1], [cx - ex, cy - ey, -1]]) {
      ctx.save();
      ctx.fillStyle = P.panel; ctx.strokeStyle = P.copper; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill(); ctx.stroke();
      const d = dz1 * sgn;
      ctx.strokeStyle = ctx.fillStyle = P.I; ctx.lineWidth = 2;
      if (sc !== 0 && Math.abs(I) > 0.01) {
        if (d > 0) { ctx.beginPath(); ctx.arc(px, py, r * 0.3, 0, TAU); ctx.fill(); }
        else {
          const q = r * 0.55;
          ctx.beginPath(); ctx.moveTo(px - q, py - q); ctx.lineTo(px + q, py + q);
          ctx.moveTo(px + q, py - q); ctx.lineTo(px - q, py + q); ctx.stroke();
        }
        const fy = Fy1 * sgn;
        arrow(ctx, px, py - fy * (r + 2), px, py - fy * (r + 6 + size * 0.16 * (0.4 + 0.6 * Fscale)), P.F, 3, 9);
      }
      ctx.restore();
    }
    text(ctx, t('outOfPage'), cx, y0 + size + 16, { size: fsL, color: P.muted, weight: 500 });
    text(ctx, t('intoPage'), cx, y0 + size + 28, { size: fsL, color: P.muted, weight: 500 });
  }

  function drawDCChart() {
    const { ctx, w, h } = prep(dcChart);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const om = DC.omega;
    const pts = [];
    let maxT = 0;
    for (let i = 0; i <= 720; i++) {
      const ph = i / 2 * DEG;
      const tq = DC.driveTorque(ph, om) * 1000;
      pts.push([i / 2, tq]); maxT = Math.max(maxT, Math.abs(tq));
    }
    const stall = DC.kN() * DC.U / DC.R() * 1000;
    const yMax = niceMax(Math.max(maxT, stall * 0.25, 1) * 1.1, 4);
    const yMin = Math.min(0, ...pts.map(p => p[1])) < -0.01 ? -yMax * 0.3 : 0;
    const f = chartFrame(ctx, w, h, {
      x0: 0, x1: 360, y0: yMin, y1: yMax, xt: [0, 45, 90, 135, 180, 225, 270, 315, 360],
      yt: niceTicks(yMin, yMax, 4), xl: t('angleAxis'), yl: t('torqueAxis'),
      yf: v => fmt(v, yMax < 5 ? 1 : 0)
    });
    // Strefy martwych punktów
    ctx.save(); ctx.fillStyle = 'rgba(240,160,32,.15)';
    for (const c of [90, 270]) {
      const g = DC.gap / DEG;
      ctx.fillRect(f.X(c - g), f.m.t, f.X(c + g) - f.X(c - g), f.ph);
    }
    ctx.restore();
    for (const c of [90, 270]) text(ctx, t('deadPoint'), f.X(c), f.m.t + 10, { size: 10, color: P.dark ? '#d98a00' : '#8a4b00', bg: P.bg });
    // Średni moment
    const mean = pts.reduce((a, p) => a + p[1], 0) / pts.length;
    dcChart.a11y = { max: fmt(maxT, 1), mean: fmt(mean, 1) };
    ctx.save(); ctx.setLineDash([6, 4]); ctx.strokeStyle = P.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(f.X(0), f.Y(mean)); ctx.lineTo(f.X(360), f.Y(mean)); ctx.stroke(); ctx.restore();
    text(ctx, `${t('meanLine')}: ${fmt(mean, 1)}`, f.X(360) - 4, f.Y(mean) - 9, { size: 10, align: 'right', color: P.muted, bg: P.bg });
    // Krzywa
    ctx.save(); ctx.strokeStyle = P.F; ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach((p, i) => { const x = f.X(p[0]), y = f.Y(p[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
    ctx.stroke(); ctx.restore();
    // Punkt bieżący
    const cur = mod(DC.phi / DEG, 360), tq = DC.driveTorque(DC.phi, om) * 1000;
    ctx.save(); ctx.fillStyle = P.I; ctx.strokeStyle = P.panel; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(f.X(cur), f.Y(tq), 6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }

  /* --- Odczyty liczbowe i komunikat stanu --- */
  function readoutsDC() {
    const root = $('#dcReadouts');
    const I = DC.current(DC.phi, DC.omega), E = DC.emf(DC.phi, DC.omega);
    setR(root, 'angle', fmt(mod(DC.phi / DEG, 360), 0) + '°');
    setR(root, 'R', fmt(DC.R(), 2) + ' Ω');
    setR(root, 'I', fmt(I, 2) + ' A');
    setR(root, 'E', fmt(E, 2) + ' V');
    setR(root, 'tau', fmt(DC.driveTorque(DC.phi, DC.omega) * 1000, 1) + ' mN·m');
    setR(root, 'rpm', fmt(Math.abs(DC.omega) * 60 / TAU, 0) + ' ' + t('rpmUnit'));
    setR(root, 'dir', Math.abs(DC.omega) < 0.5 ? t('dirNone') : DC.omega < 0 ? t('dirCW') : t('dirCCW'));
    const badge = $('#dcBadge');
    let cls, msg;
    if (DC.U === 0) { cls = 'stop'; msg = t('stateNoVoltage'); }
    else if (DC.omegaSS() === 0 && Math.abs(DC.omega) < 0.5) { cls = 'stop'; msg = t('stateStopped'); }
    else if (!DC.conducting(DC.phi)) { cls = 'dead'; msg = t('stateDead'); }
    else { cls = 'ok'; msg = t('stateContact'); }
    badge.className = 'badge ' + cls; if (badge.textContent !== msg) badge.textContent = msg;
    // cappy-a11y v1: opisy rysunków
    const rd = k => $(`[data-r="${k}"]`, root).textContent;
    describe(DC, dcCanvas, t('cvDCRun'), t('cvDC', { state: msg, angle: rd('angle'), I: rd('I'), dir: rd('dir') }), rd('angle') + '. ' + msg);
    if (dcChart.a11y) { const s = t('cvTorque', dcChart.a11y); if (dcChart.getAttribute('aria-label') !== s) dcChart.setAttribute('aria-label', s); }
    DC.timebar.setReadout(speedText(DC.ts, DC.omega * DC.ts, DC.omega));
  }

  buildTimebar($('#dcTime'), DC);
  CSPS.i18n.onChange(updateDCInputs);

  CSPS.modules.dc = {
    sim: DC,
    frame(dt) { DC.update(dt); drawDC(); drawDCChart(); },
    readouts: readoutsDC
  };
})();
