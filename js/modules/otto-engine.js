'use strict';
/**
 * Moduł B – czterosuwowy silnik spalinowy (cykl Otto).
 * Model: mechanizm korbowy, gaz doskonały, spalanie wg funkcji Wiebego, całkowanie I zasady termodynamiki.
 * Rysunek: przekrój cylindra + wykres p-V + tabela suwów + pasek cyklu.
 */
(() => {
  const { $, $$, TAU, DEG, clamp, lerp, mixRGB, rgba, mod, setR } = CSPS.util;
  const { t, fmt } = CSPS.i18n;
  const P = CSPS.theme.palette;   // obiekt aktualizowany przy zmianie motywu
  const { prep, arrow, text, roundRect, poly, chartFrame, niceTicks, niceMax } = CSPS.draw;
  const { timeScale, buildTimebar, speedText, describe } = CSPS.time;

  const OT = {
    eps: 10, adv: 25, rpm: 800,
    theta: 30,                 // kąt obrotu wału [°], 0 = ZZ na początku ssania, cykl 0–720°
    playing: !matchMedia('(prefers-reduced-motion: reduce)').matches, speedPos: 20, stepDeg: 5,
    Vd: 500,                   // pojemność skokowa [cm³]
    gamma: 1.4, pIn: 0.9, pEx: 1.1, Q: 14,  // Q – ciepło spalania [bar·Vd]
    burn: 50, T1: 320, lam: 0.5 / 1.6,
    cyc: null,
    sFrac(thDeg) {   // przemieszczenie tłoka od ZZ jako ułamek skoku (mechanizm korbowy)
      const th = thDeg * DEG, r = 0.5, l = 1.6;
      const x = r * Math.cos(th) + Math.sqrt(l * l - r * r * Math.sin(th) * Math.sin(th));
      return (r + l - x) / (2 * r);
    },
    xb(thDeg, adv = this.adv) {      // udział spalonej mieszanki – funkcja Wiebego
      const th0 = 360 - adv;
      if (thDeg <= th0) return 0;
      const u = (thDeg - th0) / this.burn;
      if (u >= 1) return 1;
      return (1 - Math.exp(-5 * u * u * u)) / (1 - Math.exp(-5));
    },
    /* Całkowanie sprężania, spalania i rozprężania (180°–540°) co 0,05°:
       dp = −γ·p·dV/V + (γ−1)·dQ/V  (I zasada termodynamiki dla gazu doskonałego) */
    integrate(adv, out) {
      const vc = 1 / (this.eps - 1), g = this.gamma, sub = 10;
      let pc = this.pIn, peak = pc, W = 0;
      if (out) out[360] = pc;
      for (let i = 360; i < 1080; i++) {
        for (let k = 0; k < sub; k++) {
          const a0 = i / 2 + k / (2 * sub), a1 = a0 + 1 / (2 * sub);
          const v0 = vc + this.sFrac(a0), v1 = vc + this.sFrac(a1);
          const dQ = this.Q * (this.xb(a1, adv) - this.xb(a0, adv));
          const p0 = pc;
          pc = pc * Math.pow(v0 / v1, g) + (g - 1) * dQ / v1;
          W += 0.5 * (p0 + pc) * (v1 - v0);
        }
        if (out) out[i + 1] = pc;
        peak = Math.max(peak, pc);
      }
      return { W, peak, pEnd: pc };
    },
    compute() {
      const vc = 1 / (this.eps - 1), g = this.gamma;
      const N = 1440;                     // co 0,5°
      const p = new Float64Array(N + 1), V = new Float64Array(N + 1), T = new Float64Array(N + 1);
      for (let i = 0; i <= N; i++) V[i] = vc + this.sFrac(i / 2);
      // Ssanie (lekkie podciśnienie)
      for (let i = 0; i < 360; i++) p[i] = this.pIn;
      const res = this.integrate(this.adv, p);
      this.pBlow = res.pEnd;
      // Wydech: po otwarciu zaworu ciśnienie spada do ok. 1,1 bar
      for (let i = 1080; i <= N; i++) p[i] = this.pEx;
      // Temperatura z równania Clapeyrona: pV/T = const dla ładunku w cylindrze
      const v1 = vc + 1;
      for (let i = 0; i <= N; i++) {
        if (i < 360) T[i] = this.T1;
        else if (i < 1080) T[i] = this.T1 * (p[i] * V[i]) / (this.pIn * v1);
        else T[i] = lerp(950, 700, (i - 1080) / 360);
      }
      // Praca netto = ∮ p dV  (praca w pętli wysokociśnieniowej + pętla wymiany ładunku)
      const pump = (this.pIn - this.pEx) * 1;
      const W = res.W + pump;
      // Optymalne wyprzedzenie zapłonu (szukane w zakresie suwaka) – przeliczane tylko przy zmianie ε
      if (this.optFor !== this.eps) {
        let best = -Infinity, bestA = 0;
        for (let a = 0; a <= 45; a++) { const w = this.integrate(a).W; if (w > best) { best = w; bestA = a; } }
        this.optAdv = bestA; this.optFor = this.eps;
      }
      const Vd_m3 = this.Vd * 1e-6;
      const W_J = W * 1e5 * Vd_m3, Q_J = this.Q * 1e5 * Vd_m3;
      this.cyc = {
        p, V, T, vc, pBlow: res.pEnd, peak: res.peak, W, W_J, Q_J,
        eta: W_J / Q_J,
        etaOtto: 1 - Math.pow(this.eps, 1 - g),
        torque: W_J / (4 * Math.PI),
        power: W_J * this.rpm / 120,
        early: this.adv > this.optAdv + 12,
        late: this.adv < this.optAdv - 10
      };
    },
    at(th) {
      const c = this.cyc, x = mod(th, 720) * 2;
      const i = Math.floor(x), f = x - i;
      const j = Math.min(i + 1, 1440);
      const pick = arr => (i === 1079 ? arr[i] : lerp(arr[i], arr[j], f));
      return { p: pick(c.p), V: pick(c.V), T: pick(c.T) };
    },
    omegaReal() { return this.rpm * TAU / 60; },
    step(dir) { this.theta = mod(this.theta + dir * this.stepDeg, 720); },
    reset() { this.theta = 30; this.playing = !matchMedia('(prefers-reduced-motion: reduce)').matches; this.speedPos = 20; this.stepDeg = 5; },
    update(dtWall) {
      const om = this.omegaReal();
      this.ts = timeScale(this, om);
      if (this.playing || !matchMedia('(prefers-reduced-motion: reduce)').matches) this.anim = (this.anim || 0) + dtWall;
      if (this.playing) this.theta = mod(this.theta + om * this.ts * dtWall / DEG, 720);
    }
  };
  OT.compute();

  const ottoCanvas = $('#ottoCanvas'), pvChart = $('#pvChart');
  function updateOttoInputs() {
    $('#otEpsOut').textContent = fmt(OT.eps, 1) + ' : 1';
    $('#otAdvOut').textContent = OT.adv + '°';
    $('#otRpmOut').textContent = OT.rpm + ' ' + t('rpmUnit');
    const sp = $('#cbSpark');
    if (sp) sp.style.left = ((360 - OT.adv) / 720 * 100) + '%';
  }
  $('#otEps').addEventListener('input', e => { OT.eps = +e.target.value; OT.compute(); updateOttoInputs(); });
  $('#otAdv').addEventListener('input', e => { OT.adv = +e.target.value; OT.compute(); updateOttoInputs(); });
  $('#otRpm').addEventListener('input', e => { OT.rpm = +e.target.value; OT.compute(); updateOttoInputs(); });

  const C_MIX = [110, 190, 255], C_MIX_HOT = [28, 70, 160], C_FLAME = [255, 236, 140], C_HOT = [255, 140, 40],
    C_BURNT = [170, 90, 60], C_EXH = [130, 132, 138];

  function gasColor(th) {
    const st = Math.floor(mod(th, 720) / 180);
    const { p } = OT.at(th);
    const xb = OT.xb(mod(th, 720));
    const pc2 = OT.pIn * Math.pow(OT.eps, OT.gamma);
    if (st === 0) return { c: C_MIX, a: 0.75 };
    if (st === 3) {
      const f = (mod(th, 720) - 540) / 180;
      return { c: mixRGB(C_BURNT, C_EXH, 0.5 + f * 0.5), a: lerp(0.85, 0.6, f) };
    }
    // Sprężanie: gaz ciemnieje wraz ze wzrostem ciśnienia
    const comp = mixRGB(C_MIX, C_MIX_HOT, (Math.log(Math.max(p, OT.pIn)) - Math.log(OT.pIn)) / (Math.log(pc2) - Math.log(OT.pIn)));
    if (xb <= 0) return { c: comp, a: 0.85 };
    // Spalanie i rozprężanie
    const since = mod(th, 720) - (360 - OT.adv);
    const flame = since < OT.burn ? mixRGB(C_FLAME, C_HOT, since / OT.burn) : mixRGB(C_HOT, C_BURNT, (since - OT.burn) / (540 - 360 + OT.adv - OT.burn));
    return { c: mixRGB(comp, flame, Math.min(1, xb * 1.3)), a: 0.9 };
  }

  function drawOtto() {
    const { ctx, w, h } = prep(ottoCanvas);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const th = OT.theta, thr = th * DEG, stroke = Math.floor(th / 180);
    const u = Math.min(h / 5.15, w / 3.4);
    const cx = w * 0.5;
    const crankY = h - 1.0 * u;
    const rc = 0.5, l = 1.6, Bw = 1.15 * u, wall = 0.13 * u;
    const pinY = crankY - u * (rc * Math.cos(thr) + Math.sqrt(l * l - rc * rc * Math.sin(thr) ** 2));
    const crown = pinY - 0.35 * u;
    const crownTDC = crankY - u * (rc + l + 0.35);
    const crownBDC = crankY - u * (l - rc + 0.35);
    const hc = 1 / (OT.eps - 1);
    const headB = crownTDC - hc * u;          // dolna płaszczyzna głowicy
    const headT = headB - 0.48 * u;
    const crankP = [cx + u * rc * Math.sin(thr), crankY - u * rc * Math.cos(thr)];

    // Skrzynia korbowa
    ctx.save();
    ctx.fillStyle = P.dark ? '#1b222c' : '#e3e8ef'; ctx.strokeStyle = P.metalDark; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - Bw / 2 - wall, crownBDC + 0.7 * u);
    ctx.lineTo(cx - Bw / 2 - wall - 0.25 * u, crankY - 0.2 * u);
    ctx.arc(cx, crankY, 0.95 * u, Math.PI * 0.95, Math.PI * 0.05, true);
    ctx.lineTo(cx + Bw / 2 + wall, crownBDC + 0.7 * u);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Gaz w cylindrze
    const g = gasColor(th);
    ctx.fillStyle = rgba(g.c, g.a);
    ctx.fillRect(cx - Bw / 2, headB, Bw, crown - headB);
    // Kula ognia podczas spalania
    const xb = OT.xb(th);
    if (stroke >= 1 && stroke <= 2 && xb > 0 && xb < 1) {
      const rad = Math.max(4, xb * Bw * 0.9);
      const gr = ctx.createRadialGradient(cx, headB, 0, cx, headB, rad);
      gr.addColorStop(0, 'rgba(255,255,230,0.95)'); gr.addColorStop(0.5, 'rgba(255,200,60,0.7)'); gr.addColorStop(1, 'rgba(255,120,20,0)');
      ctx.save(); ctx.beginPath(); ctx.rect(cx - Bw / 2, headB, Bw, crown - headB); ctx.clip();
      ctx.fillStyle = gr; ctx.fillRect(cx - Bw / 2, headB, Bw, crown - headB); ctx.restore();
    }
    // Cząsteczki gazu (ruch chaotyczny, szybszy w wyższej temperaturze)
    {
      const { T } = OT.at(th);
      const vT = Math.sqrt(T / 300);
      ctx.save(); ctx.beginPath(); ctx.rect(cx - Bw / 2, headB, Bw, crown - headB); ctx.clip();
      ctx.fillStyle = P.dark ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.75)';
      const n = 26;
      for (let i = 0; i < n; i++) {
        const ph1 = i * 12.9898, ph2 = i * 78.233;
        const fx = (Math.sin(ph1 + OT.anim * 1.3 * vT + i) * 0.5 + 0.5);
        const fy = (Math.sin(ph2 + OT.anim * 1.1 * vT * (1 + i % 3 * 0.2)) * 0.5 + 0.5);
        ctx.beginPath(); ctx.arc(cx - Bw / 2 + 4 + fx * (Bw - 8), headB + 3 + fy * Math.max(1, crown - headB - 6), 1.8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }

    // Korbowód
    ctx.save(); ctx.lineCap = 'round';
    ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 0.2 * u;
    ctx.beginPath(); ctx.moveTo(cx, pinY); ctx.lineTo(crankP[0], crankP[1]); ctx.stroke();
    ctx.strokeStyle = P.metalDark; ctx.lineWidth = 0.16 * u;
    ctx.beginPath(); ctx.moveTo(cx, pinY); ctx.lineTo(crankP[0], crankP[1]); ctx.stroke();
    ctx.restore();

    // Ściany cylindra
    ctx.save();
    ctx.fillStyle = P.metal; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1;
    const wallBottom = crownBDC + 0.62 * u;
    for (const x of [cx - Bw / 2 - wall, cx + Bw / 2]) {
      ctx.fillRect(x, headB, wall, wallBottom - headB);
      ctx.strokeRect(x, headB, wall, wallBottom - headB);
      // Kanały chłodzące
      ctx.fillStyle = P.dark ? 'rgba(60,140,220,.25)' : 'rgba(80,150,230,.25)';
      ctx.fillRect(x + wall * 0.3, headB + 0.15 * u, wall * 0.4, (wallBottom - headB) * 0.55);
      ctx.fillStyle = P.metal;
    }
    ctx.restore();

    // Tłok
    ctx.save();
    const pg = ctx.createLinearGradient(cx - Bw / 2, 0, cx + Bw / 2, 0);
    pg.addColorStop(0, P.metalDark); pg.addColorStop(0.45, P.metalLight); pg.addColorStop(1, P.metalDark);
    ctx.fillStyle = pg; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1.5;
    roundRect(ctx, cx - Bw / 2 + 1, crown, Bw - 2, 0.62 * u, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = P.dark ? '#2b323b' : '#58626e'; ctx.lineWidth = 2;
    for (let k = 0; k < 3; k++) {
      const yy = crown + 0.07 * u + k * 0.07 * u;
      ctx.beginPath(); ctx.moveTo(cx - Bw / 2 + 1, yy); ctx.lineTo(cx + Bw / 2 - 1, yy); ctx.stroke();
    }
    ctx.fillStyle = P.metalEdge; ctx.beginPath(); ctx.arc(cx, pinY, 0.07 * u, 0, TAU); ctx.fill();
    ctx.restore();

    // Wał korbowy z przeciwwagą
    ctx.save();
    ctx.fillStyle = P.metalDark; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1.5;
    // przeciwwaga po przeciwnej stronie czopa korbowego
    const cwA = Math.atan2(crankP[1] - crankY, crankP[0] - cx) + Math.PI;
    ctx.beginPath(); ctx.moveTo(cx, crankY);
    ctx.arc(cx, crankY, 0.45 * u, cwA - 0.9, cwA + 0.9);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'round'; ctx.strokeStyle = P.metalDark; ctx.lineWidth = 0.22 * u;
    ctx.beginPath(); ctx.moveTo(cx, crankY); ctx.lineTo(crankP[0], crankP[1]); ctx.stroke();
    ctx.fillStyle = P.metalLight; ctx.beginPath(); ctx.arc(cx, crankY, 0.1 * u, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.metalEdge; ctx.beginPath(); ctx.arc(crankP[0], crankP[1], 0.075 * u, 0, TAU); ctx.fill();
    // Okrąg drogi czopa
    ctx.setLineDash([3, 4]); ctx.strokeStyle = P.muted; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, crankY, rc * u, 0, TAU); ctx.stroke();
    ctx.restore();

    // Głowica
    const headW = Bw + 2 * wall + 0.5 * u;
    ctx.save();
    ctx.fillStyle = P.metal; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1.2;
    ctx.fillRect(cx - headW / 2, headT, headW, headB - headT);
    ctx.strokeRect(cx - headW / 2, headT, headW, headB - headT);
    ctx.restore();

    // Kanały dolotowy i wylotowy
    const xi = cx - 0.27 * Bw, xe = cx + 0.27 * Bw, portW = 0.3 * Bw;
    const intakeOpen = stroke === 0, exhaustOpen = stroke === 3;
    const portEndL = cx - headW / 2 - 0.55 * u, portEndR = cx + headW / 2 + 0.55 * u;
    const portY = headT + 0.16 * u;
    const intakePath = [[portEndL, portY], [cx - headW / 2 + 0.05 * u, portY], [xi, headB - 0.2 * u], [xi, headB]];
    const exhaustPath = [[xe, headB], [xe, headB - 0.2 * u], [cx + headW / 2 - 0.05 * u, portY], [portEndR, portY]];
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'butt';
    for (const [pth, col] of [[intakePath, rgba(C_MIX, 0.8)], [exhaustPath, exhaustOpen ? rgba(C_EXH, 0.9) : rgba(C_EXH, 0.55)]]) {
      ctx.strokeStyle = P.metalEdge; ctx.lineWidth = portW + 3; poly(ctx, pth, false); ctx.stroke();
      ctx.strokeStyle = P.bg; ctx.lineWidth = portW; poly(ctx, pth, false); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = portW; poly(ctx, pth, false); ctx.stroke();
    }
    // Przepływ gazu przez otwarty zawór
    const flowPath = intakeOpen ? intakePath : exhaustOpen ? exhaustPath : null;
    if (flowPath) {
      ctx.setLineDash([5, 9]);
      ctx.lineDashOffset = -OT.anim * 40;
      ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
      poly(ctx, flowPath, false); ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    text(ctx, t('lblIntake'), portEndL + 4, portY - portW / 2 - 9, { size: 11, align: 'left', color: P.muted });
    text(ctx, t('lblExhaust'), portEndR - 4, portY - portW / 2 - 9, { size: 11, align: 'right', color: P.muted });
    arrow(ctx, portEndL - 4, portY, portEndL + 0.3 * u, portY, intakeOpen ? '#2a8cff' : P.muted, 2, 7);
    arrow(ctx, portEndR - 0.3 * u, portY, portEndR + 4, portY, exhaustOpen ? '#7a7f88' : P.muted, 2, 7);

    // Zawory
    const lift = (open, st) => open ? 0.13 * u * Math.sin(Math.PI * clamp((th - st * 180) / 180, 0, 1)) + 0.02 * u : 0;
    for (const [x, isOpen, st] of [[xi, intakeOpen, 0], [xe, exhaustOpen, 3]]) {
      const L = lift(isOpen, st);
      const dw = portW * 1.15;
      const yb = headB + L;
      ctx.save();
      ctx.fillStyle = P.metalLight; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1.2;
      // trzonek
      ctx.fillRect(x - 0.035 * u, headT - 0.32 * u + L, 0.07 * u, yb - (headT - 0.32 * u + L));
      ctx.strokeRect(x - 0.035 * u, headT - 0.32 * u + L, 0.07 * u, yb - (headT - 0.32 * u + L));
      // grzybek
      poly(ctx, [[x - dw / 2, yb], [x + dw / 2, yb], [x + 0.06 * u, yb - 0.09 * u], [x - 0.06 * u, yb - 0.09 * u]]);
      ctx.fill(); ctx.stroke();
      // sprężyna
      ctx.strokeStyle = P.muted; ctx.lineWidth = 1.5;
      ctx.beginPath();
      const s0 = headT - 0.3 * u + L, s1 = headT;
      for (let k = 0; k <= 8; k++) {
        const yy = lerp(s0, s1, k / 8), xx = x + (k % 2 ? 1 : -1) * 0.1 * u;
        k ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
      ctx.fillStyle = P.metalDark; ctx.fillRect(x - 0.13 * u, s0 - 0.04 * u, 0.26 * u, 0.04 * u);
      ctx.restore();
      text(ctx, isOpen ? t('open') : t('closed'), x, headT - 0.45 * u, { size: 10, weight: 800, color: isOpen ? P.Bt : P.muted });
    }

    // Świeca zapłonowa
    ctx.save();
    ctx.fillStyle = P.dark ? '#d9dde3' : '#f4f5f7'; ctx.strokeStyle = P.metalEdge; ctx.lineWidth = 1.2;
    roundRect(ctx, cx - 0.07 * u, headT - 0.42 * u, 0.14 * u, 0.36 * u, 3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = P.metalDark; ctx.fillRect(cx - 0.1 * u, headT - 0.08 * u, 0.2 * u, 0.1 * u);
    ctx.fillStyle = P.metalEdge; ctx.fillRect(cx - 0.02 * u, headT, 0.04 * u, headB - headT + 0.05 * u);
    ctx.restore();
    // Iskra
    const ign = 360 - OT.adv;
    const sinceIgn = th - ign;
    if (sinceIgn >= 0 && sinceIgn < 12) {
      const k = 1 - sinceIgn / 12;
      ctx.save();
      const gl = ctx.createRadialGradient(cx, headB + 0.06 * u, 0, cx, headB + 0.06 * u, 0.5 * u * (0.5 + k));
      gl.addColorStop(0, `rgba(255,255,200,${0.95 * k})`); gl.addColorStop(1, 'rgba(255,220,80,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(cx, headB + 0.06 * u, 0.5 * u * (0.5 + k), 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, headB + 0.03 * u);
      for (let z = 1; z <= 4; z++) ctx.lineTo(cx + (z % 2 ? 1 : -1) * 0.05 * u, headB + 0.03 * u + z * 0.035 * u);
      ctx.stroke(); ctx.restore();
      text(ctx, t('lblSparkNow'), cx, headB + 0.45 * u, { size: 14, weight: 800, color: P.dark ? '#e8a400' : '#8a5a00', bg: P.bg });
    }

    // Znaczniki ZZ / ZW
    ctx.save(); ctx.setLineDash([4, 4]); ctx.strokeStyle = P.muted; ctx.lineWidth = 1;
    const mx0 = cx + Bw / 2 + wall + 4, mx1 = mx0 + 0.32 * u;
    for (const yy of [crownTDC, crownBDC]) { ctx.beginPath(); ctx.moveTo(mx0, yy); ctx.lineTo(mx1, yy); ctx.stroke(); }
    ctx.restore();
    text(ctx, t('TDC'), mx1 + 4, crownTDC, { size: 12, weight: 700, align: 'left', color: P.muted });
    text(ctx, t('BDC'), mx1 + 4, crownBDC, { size: 12, weight: 700, align: 'left', color: P.muted });

    // Opisy elementów
    const lblX = cx - Bw / 2 - wall - 0.35 * u;
    const leader = (x1, y1, x2, y2, s) => {
      ctx.save(); ctx.strokeStyle = P.muted; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
      text(ctx, s, x1 - 4, y1, { size: 12, align: 'right', color: P.text, weight: 600 });
    };
    leader(lblX, crown + 0.3 * u, cx - Bw / 2 + 4, crown + 0.3 * u, t('lblPiston'));
    const rodMid = [(cx + crankP[0]) / 2, (pinY + crankP[1]) / 2];
    leader(lblX, rodMid[1], rodMid[0] - 0.08 * u, rodMid[1], t('lblRod'));
    leader(lblX, crankY + 0.55 * u, cx - 0.3 * u, crankY + 0.3 * u, t('lblCrank'));
    text(ctx, t('lblIntakeValve'), xi - 0.1 * u, headT - 0.62 * u, { size: 11, align: 'right', color: P.muted });
    text(ctx, t('lblExhaustValve'), xe + 0.1 * u, headT - 0.62 * u, { size: 11, align: 'left', color: P.muted });
    text(ctx, t('lblSpark'), cx, headT - 0.82 * u, { size: 11, color: P.muted });

    // Nagłówek suwu
    text(ctx, `${stroke + 1}. ${t('s' + stroke)}`, w - 14, 22, { size: 18, weight: 800, align: 'right', color: P.dark ? ['#4aa3f0', '#a08ae8', '#f08a24', '#a3acb7'][stroke] : ['#1a66b0', '#6a4bc4', '#9a5200', '#59626d'][stroke] });
    text(ctx, `θ = ${fmt(th, 0)}°`, w - 14, 44, { size: 13, align: 'right', color: P.muted });
    if (!OT.playing) text(ctx, t('paused'), w - 14, 64, { size: 11, align: 'right', color: P.muted, weight: 800 });
  }

  function drawPV() {
    const { ctx, w, h } = prep(pvChart);
    ctx.fillStyle = P.bg; ctx.fillRect(0, 0, w, h);
    const c = OT.cyc, Vd = OT.Vd;
    const vMax = (c.vc + 1) * Vd;
    const pMax = c.peak;
    const yTop = niceMax(pMax * 1.05, 5);
    const f = chartFrame(ctx, w, h, {
      x0: 0, x1: vMax * 1.05, y0: 0, y1: yTop,
      xt: niceTicks(0, vMax * 1.05, 6).filter(v => v <= vMax * 1.05), yt: niceTicks(0, yTop, 5),
      xl: t('vAxis'), yl: t('pAxis')
    });
    // Pętla pokolorowana suwami
    ctx.save(); ctx.lineWidth = 2.4; ctx.lineJoin = 'round';
    for (let s = 0; s < 4; s++) {
      ctx.strokeStyle = P.st[s];
      ctx.beginPath();
      for (let i = s * 360; i <= (s === 2 ? 1079 : (s + 1) * 360); i++) {
        const x = f.X(c.V[i] * Vd), y = f.Y(c.p[i]);
        i === s * 360 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      if (s === 2) ctx.lineTo(f.X(c.V[1080] * Vd), f.Y(c.pBlow));
      ctx.stroke();
    }
    // Spadek ciśnienia po otwarciu zaworu wydechowego (izochora przy ZW)
    ctx.strokeStyle = P.st[3]; ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(f.X(c.V[1080] * Vd), f.Y(c.pBlow)); ctx.lineTo(f.X(c.V[1080] * Vd), f.Y(OT.pEx)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // Punkt zapłonu
    const ii = Math.round((360 - OT.adv) * 2);
    const ix = f.X(c.V[ii] * Vd), iy = f.Y(c.p[ii]);
    ctx.save(); ctx.fillStyle = '#ffd23a'; ctx.strokeStyle = '#b07d00'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(ix, iy, 5, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
    text(ctx, '⚡ ' + t('ignition'), ix + 8, iy - 10, { size: 11, align: 'left', color: P.text, bg: P.bg });
    // Etykiety ZZ / ZW
    text(ctx, t('TDC'), f.X(c.vc * Vd), f.m.t + f.ph - 10, { size: 10, color: P.muted, bg: P.bg });
    text(ctx, t('BDC'), f.X(vMax), f.m.t + f.ph - 10, { size: 10, color: P.muted, bg: P.bg });
    // Punkt bieżący
    const cur = OT.at(OT.theta);
    const st = Math.floor(OT.theta / 180);
    ctx.save(); ctx.fillStyle = P.st[st]; ctx.strokeStyle = P.text; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(f.X(cur.V * Vd), f.Y(cur.p), 7, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
  }


  /* --- Odczyty liczbowe, ostrzeżenia, podświetlenie tabeli suwów --- */
  function readoutsOtto() {
    const root = $('#otReadouts'), c = OT.cyc;
    const th = OT.theta, st = Math.floor(th / 180), cur = OT.at(th);
    const pct = Math.round(OT.sFrac(th) * 100);
    setR(root, 'stroke', `${st + 1}. ${t('s' + st)}`);
    setR(root, 'crank', fmt(th, 0) + '°');
    setR(root, 'piston', t(st % 2 === 0 ? 'pistonDown' : 'pistonUp', { pct }));
    setR(root, 'p', fmt(cur.p, 1) + ' bar');
    setR(root, 'V', fmt(cur.V * OT.Vd, 0) + ' cm³');
    setR(root, 'T', fmt(cur.T - 273.15, 0) + ' °C');
    setR(root, 'peak', fmt(c.peak, 1) + ' bar');
    setR(root, 'W', fmt(c.W_J, 0) + ' J');
    setR(root, 'eff', fmt(c.eta * 100, 1) + ' %');
    setR(root, 'effOtto', fmt(c.etaOtto * 100, 1) + ' %');
    setR(root, 'tq', fmt(c.torque, 1) + ' N·m');
    setR(root, 'P', fmt(c.power / 1000, 2) + ' kW');
    const warn = $('#otWarn');
    const msg = c.peak > 100 ? t('knockWarn') : c.early ? t('earlyWarn', { opt: OT.optAdv }) : c.late ? t('lateWarn', { opt: OT.optAdv }) : '';
    warn.hidden = !msg; if (warn.textContent !== msg) warn.textContent = msg;
    $$('#strokeTable tbody tr').forEach(tr => tr.classList.toggle('active', +tr.dataset.stroke === st));
    $$('#cycleBar .cb-seg').forEach((s, i) => s.classList.toggle('active', i === st));
    const badge = $('#ottoBadge');
    const m = `${st + 1}. ${t('s' + st)} · ${t('thIntake')}: ${st === 0 ? t('open') : t('closed')} · ${t('thExhaust')}: ${st === 3 ? t('open') : t('closed')}`;
    badge.className = 'badge'; if (badge.textContent !== m) badge.textContent = m;
    // cappy-a11y v1: opisy rysunków
    describe(OT, ottoCanvas, t('cvOttoRun'), t('cvOtto', { state: m, angle: fmt(th, 0) + '°', piston: t(st % 2 === 0 ? 'pistonDown' : 'pistonUp', { pct }) }), fmt(th, 0) + '°. ' + m);
    const pv = t('cvPV', { peak: fmt(c.peak, 1), adv: OT.adv, work: fmt(c.W_J, 0) });
    if (pvChart.getAttribute('aria-label') !== pv) pvChart.setAttribute('aria-label', pv);
    if (warn.a11y !== msg) { if (warn.a11y !== undefined && msg) announce(msg); warn.a11y = msg; }
    OT.timebar.setReadout(speedText(OT.ts, OT.omegaReal() * OT.ts, OT.omegaReal()));
  }

  buildTimebar($('#ottoTime'), OT);
  CSPS.i18n.onChange(updateOttoInputs);

  CSPS.modules.otto = {
    sim: OT,
    frame(dt) {
      OT.update(dt); drawOtto(); drawPV();
      $('#cbMarker').style.left = (OT.theta / 720 * 100) + '%';
    },
    readouts: readoutsOtto
  };
})();
