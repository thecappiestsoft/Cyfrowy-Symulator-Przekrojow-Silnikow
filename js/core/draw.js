'use strict';
/** Pomocnicze funkcje rysowania na canvasie i osi wykresów. */
(() => {
  const { $, $$, TAU, DEG, clamp, lerp, mixRGB, rgba, mod, setR } = CSPS.util;
  const { t, fmt } = CSPS.i18n;
  const P = CSPS.theme.palette;   // obiekt aktualizowany przy zmianie motywu

  function prep(canvas) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const W = Math.max(1, Math.round(w * dpr)), H = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function arrow(ctx, x1, y1, x2, y2, color, lw = 3, head = 11) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    const a = Math.atan2(y2 - y1, x2 - x1);
    head = Math.min(head, len * 0.7);
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x2 - Math.cos(a) * head * 0.7, y2 - Math.sin(a) * head * 0.7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
    ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function text(ctx, s, x, y, o = {}) {
    ctx.save();
    ctx.font = `${o.weight || 600} ${o.size || 13}px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = o.align || 'center';
    ctx.textBaseline = o.base || 'middle';
    if (o.bg) {
      const m = ctx.measureText(s), pw = m.width + 8, ph = (o.size || 13) + 6;
      let bx = x - (ctx.textAlign === 'center' ? pw / 2 : ctx.textAlign === 'right' ? pw - 4 : 4);
      ctx.fillStyle = o.bg; ctx.globalAlpha = 0.85;
      roundRect(ctx, bx, y - ph / 2, pw, ph, 5); ctx.fill(); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = o.color || P.text;
    ctx.fillText(s, x, y);
    ctx.restore();
  }

  function roundRect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function poly(ctx, pts, close = true) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    if (close) ctx.closePath();
  }

  /* Wspólne rysowanie osi wykresu */
  function chartFrame(ctx, w, h, o) {
    const m = { l: 54, r: 14, t: 14, b: 40 };
    const pw = w - m.l - m.r, ph = h - m.t - m.b;
    const X = x => m.l + (x - o.x0) / (o.x1 - o.x0) * pw;
    const Y = y => m.t + ph - (y - o.y0) / (o.y1 - o.y0) * ph;
    ctx.save();
    ctx.strokeStyle = P.grid; ctx.lineWidth = 1;
    ctx.font = `500 11px ${getComputedStyle(document.body).fontFamily}`;
    ctx.fillStyle = P.muted;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    for (const xv of o.xt) {
      ctx.beginPath(); ctx.moveTo(X(xv), m.t); ctx.lineTo(X(xv), m.t + ph); ctx.stroke();
      ctx.fillText(o.xf ? o.xf(xv) : fmt(xv, 0), X(xv), m.t + ph + 5);
    }
    ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (const yv of o.yt) {
      ctx.beginPath(); ctx.moveTo(m.l, Y(yv)); ctx.lineTo(m.l + pw, Y(yv)); ctx.stroke();
      ctx.fillText(o.yf ? o.yf(yv) : fmt(yv, 0), m.l - 6, Y(yv));
    }
    ctx.strokeStyle = P.muted; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(m.l, m.t); ctx.lineTo(m.l, m.t + ph); ctx.lineTo(m.l + pw, m.t + ph); ctx.stroke();
    ctx.fillStyle = P.text; ctx.font = `600 12px ${getComputedStyle(document.body).fontFamily}`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(o.xl, m.l + pw / 2, h - 3);
    ctx.save(); ctx.translate(13, m.t + ph / 2); ctx.rotate(-Math.PI / 2);
    ctx.textBaseline = 'middle'; ctx.fillText(o.yl, 0, 0); ctx.restore();
    ctx.restore();
    return { X, Y, m, pw, ph };
  }

  function niceStep(span, n) {
    const raw = (span || 1) / n, mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return [1, 2, 2.5, 5, 10].map(k => k * mag).find(s => s >= raw) || 10 * mag;
  }
  const niceMax = (v, n = 4) => { const st = niceStep(v, n); return Math.ceil(v / st - 1e-9) * st; };
  function niceTicks(lo, hi, n = 5) {
    const step = niceStep(hi - lo, n);
    const out = [];
    for (let v = Math.ceil(lo / step) * step; v <= hi + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }


  CSPS.draw = { prep, arrow, text, roundRect, poly, chartFrame, niceStep, niceMax, niceTicks };
})();
