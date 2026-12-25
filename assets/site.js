{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seg = (p, a, b) => clamp((p - a) / (b - a));
const eo = t => 1 - (1 - t) ** 3;
const eio = t => t < .5 ? 4 * t ** 3 : 1 - ((-2 * t + 2) ** 3) / 2;
const nf = (n, d = 0) => n.toLocaleString('pt-BR', {minimumFractionDigits: d, maximumFractionDigits: d});
const brl = n => 'R$ ' + nf(Math.round(n));
const cn = v => { const n = Math.round(v); return n >= 1e6 ? nf(n / 1e6, n >= 1e7 ? 1 : 2).replace(/,?0+$/, '') + ' mi' : n >= 1e5 ? nf(Math.round(n / 1e3)) + ' mil' : nf(n); };
const mil = n => n >= 1000 ? nf(n / 1000, n % 1000 ? 1 : 0) + ' mil' : nf(n);
const rmQ = matchMedia('(prefers-reduced-motion: reduce)');
const narQ = matchMedia('(max-width: 767px)');
const mobQ = matchMedia('(max-width: 767px), (max-aspect-ratio: 4/5)');
const html = document.documentElement;
let vh = innerHeight;
const isStatic = () => rmQ.matches || mobQ.matches;
// Celular e tela em pé: nada fica preso na tela, mas cada bloco anima quando aparece.
const lite = () => mobQ.matches && !rmQ.matches;
const now = () => performance.now();
const LT = new Map(), seen = new Set();
let busy = false;
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
  let hit = false;
  for (const e of es) if (e.isIntersecting && !LT.has(e.target)) { LT.set(e.target, now()); hit = true; }
  if (hit && lite()) kick();
}, {rootMargin: '0px 0px -8% 0px'}) : null;
function liteT(el, dur, delay = 0) {
  if (!el || !io) return 1;
  if (!seen.has(el)) { seen.add(el); io.observe(el); }
  const t0 = LT.get(el);
  if (t0 === undefined) return 0;
  const k = clamp((now() - t0 - delay) / dur);
  if (k < 1) busy = true;
  return k;
}
const fp = el => { const r = el.getBoundingClientRect(); return clamp((vh * .62 - r.top) / Math.max(1, r.height)); };
const NS = 'http://www.w3.org/2000/svg';

function rel(el, anc) {
  let x = 0, y = 0, e = el;
  while (e && e !== anc) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
  return {x, y, w: el.offsetWidth, h: el.offsetHeight};
}

// Retângulos do texto de fato desenhado (linha a linha) e dos botões e selos.
function textRects(els, anc) {
  const a = anc.getBoundingClientRect(), out = [], rg = document.createRange();
  const push = r => { if (r.width > 1 && r.height > 1) out.push({x: r.left - a.left, y: r.top - a.top, w: r.width, h: r.height}); };
  for (const el of els) {
    if (!el || !el.getClientRects().length) continue;
    const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.nodeValue.trim()) continue;
      rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) push(r);
    }
    el.querySelectorAll('a,button,.kind,.ilus').forEach(e => push(e.getBoundingClientRect()));
  }
  return out;
}
// Trilha vertical no centro que contorna, com dobras de 45°, o texto que cruzaria.
// stops: alturas das vias, onde ela deve estar no centro. Devolve {pts, vias}.
function dodge(W, y0, y1, rects, stops) {
  const cx = W / 2, M = 18, G = 28, C = 12, pts = [[cx, y0]];
  stops = (stops || []).slice().sort((a, b) => a - b);
  const cl = [];
  rects.filter(r => r.x < cx + C && r.x + r.w > cx - C && r.y + r.h > y0 && r.y < y1).sort((a, b) => a.y - b.y).forEach(r => {
    const c = cl[cl.length - 1];
    if (c && r.y - c.bot < 2 * M + 24) { c.bot = Math.max(c.bot, r.y + r.h); c.right = Math.max(c.right, r.x + r.w); }
    else cl.push({top: r.y, bot: r.y + r.h, right: r.x + r.w});
  });
  const grow = c => { for (let k = 0; k < 4; k++) {
    let grew = false;
    for (const r of rects) if (r.y < c.bot + M && r.y + r.h > c.top - M && r.x < c.right + G + C && r.x + r.w > cx - C) {
      if (r.y < c.top) { c.top = r.y; grew = true; }
      if (r.y + r.h > c.bot) { c.bot = r.y + r.h; grew = true; }
      if (r.x + r.w > c.right) { c.right = r.x + r.w; grew = true; }
    }
    if (!grew) break;
  } };
  cl.forEach(grow);
  // dois desvios colados viram um só, se não houver via entre eles
  for (let i = 1; i < cl.length; i++) {
    const a = cl[i - 1], b = cl[i], gap = (b.top - M) - (a.bot + M);
    if (gap < (a.right - cx) + (b.right - cx) + 2 * G && !stops.some(y => y > a.bot && y < b.top)) {
      a.bot = Math.max(a.bot, b.bot); a.right = Math.max(a.right, b.right); grow(a); cl.splice(i--, 1);
    }
  }
  let cur = y0;
  for (const c of cl) {
    const right = Math.min(c.right + G, W - 16), d = right - cx;
    if (d <= 0) continue;
    const top = Math.max(cur, c.top - M), bot = Math.max(top, c.bot + M);
    const above = stops.filter(y => y <= top), below = stops.filter(y => y > bot);
    const s = Math.max(cur, above.length ? above[above.length - 1] : y0, top - d);
    if (s < top) pts.push([cx, s], [right, top]); else pts.push([right, s]);
    pts.push([right, bot]);
    const next = Math.min(y1, below.length ? below[0] : y1), room = next - bot;
    if (room >= d) { pts.push([cx, bot + d]); cur = bot + d; }
    else if (room >= 12) { pts.push([cx + room, bot], [cx, next]); cur = next; }
    else {
      pts.push([right, next]);
      if (next < y1) { pts.push([cx, Math.min(y1, next + d)]); cur = Math.min(y1, next + d); } else cur = y1;
    }
  }
  if (cur < y1) pts.push([cx, y1]);
  const rp = route(pts), xAt = y => {
    for (let i = 1; i < rp.length; i++) {
      const [ax, ay] = rp[i - 1], [bx, by] = rp[i];
      if (ay !== by && (ay - y) * (by - y) <= 0) return ax + (bx - ax) * (y - ay) / (by - ay);
    }
    return cx;
  };
  return {pts: rp, vias: stops.map(y => [xAt(y), y])};
}
function route(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x1, y1] = out[out.length - 1], [x2, y2] = pts[i];
    const dx = x2 - x1, dy = y2 - y1;
    if (Math.abs(dx) < .5 || Math.abs(dy) < .5) { out.push([x2, y2]); continue; }
    const d = Math.min(Math.abs(dx), Math.abs(dy)), sx = Math.sign(dx), sy = Math.sign(dy);
    const y0 = Math.abs(dy) > d ? y1 + (dy - sy * d) / 2 : y1;
    if (y0 !== y1) out.push([x1, y0]);
    out.push([x1 + sx * d, y0 + sy * d]);
    if (Math.abs(dx) > d) out.push([x2, y0 + sy * d]);
    out.push([x2, y2]);
  }
  return out;
}

class Trace {
  constructor(svg, fn) { this.svg = svg; this.fn = fn; this.lines = []; this.vias = []; this.t = 0; }
  layout() {
    this.svg.innerHTML = '';
    this.lines = []; this.vias = [];
    const r = this.fn();
    if (!r) return;
    for (const raw of r.lines) {
      const pts = route(raw), cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      const L = cum[cum.length - 1], d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
      const mk = (c) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); this.svg.append(p); return p; };
      const tk = mk('tk'), gl = mk('gl'), co = mk('co');
      gl.style.strokeDasharray = co.style.strokeDasharray = L + ' ' + (L + 1);
      const hd = document.createElementNS(NS, 'circle'); hd.setAttribute('r', 4.5); hd.setAttribute('class', 'hd'); this.svg.append(hd);
      this.lines.push({pts, cum, L, gl, co, hd});
    }
    for (const [x, y] of (r.vias || [])) {
      const c = document.createElementNS(NS, 'circle');
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 7); c.setAttribute('class', 'via');
      this.svg.append(c);
      this.vias.push({el: c, at: this.at(this.lines[0], x, y)});
    }
    this.draw(this.t);
  }
  at(ln, x, y) {
    let best = 0, bd = Infinity;
    for (let i = 1; i < ln.pts.length; i++) {
      const [ax, ay] = ln.pts[i - 1], [bx, by] = ln.pts[i], vx = bx - ax, vy = by - ay, l2 = vx * vx + vy * vy || 1;
      const k = clamp(((x - ax) * vx + (y - ay) * vy) / l2), px = ax + vx * k, py = ay + vy * k, dd = Math.hypot(x - px, y - py);
      if (dd < bd) { bd = dd; best = ln.cum[i - 1] + Math.sqrt(l2) * k; }
    }
    return best;
  }
  point(ln, l) {
    for (let i = 1; i < ln.pts.length; i++) if (ln.cum[i] >= l) {
      const k = (l - ln.cum[i - 1]) / ((ln.cum[i] - ln.cum[i - 1]) || 1), a = ln.pts[i - 1], b = ln.pts[i];
      return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
    }
    return ln.pts[ln.pts.length - 1];
  }
  draw(t) {
    this.t = t;
    for (const ln of this.lines) {
      const l = ln.L * t;
      ln.gl.style.strokeDashoffset = ln.co.style.strokeDashoffset = ln.L - l;
      const [x, y] = this.point(ln, l);
      ln.hd.setAttribute('cx', x.toFixed(1)); ln.hd.setAttribute('cy', y.toFixed(1));
      ln.hd.style.opacity = t > .003 && t < .997 ? 1 : 0;
    }
    const l0 = this.lines[0] ? this.lines[0].L * t : 0;
    for (const v of this.vias) v.el.classList.toggle('on', l0 >= v.at - 1);
  }
  keyed(p, keys) {
    if (!this.lines[0]) return;
    const L = this.lines[0].L;
    let l = 0;
    for (let i = 1; i < keys.length; i++) {
      const [p0, l0] = keys[i - 1], [p1, l1] = keys[i];
      if (p <= p1) { l = l0 + (l1 - l0) * seg(p, p0, p1); break; }
      l = l1;
    }
    this.draw(clamp(l / L));
  }
}

const scenes = [];
const add = (el, mode, update, layout) => scenes.push({el, mode, update, layout, p: -1});
function prog(s) {
  const r = s.el.getBoundingClientRect();
  if (s.mode === 'sticky') { const range = r.height - vh; return range > 1 ? clamp(-r.top / range) : clamp((vh - r.top) / vh); }
  if (s.mode === 'block') return clamp((vh * .88 - r.top) / (Math.min(r.height, vh) * .8));
  return clamp((vh * .62 - r.top) / Math.max(1, r.height));
}

/* ---------- Ato 1: hero ---------- */
const hero = $('#topo'), hStage = $('#topo .stage'), hLogo = $('#heroLogo'), hH1 = $('#heroH1'), hF1 = $$('#topo .f1');
const hFoot = $('#hfoot'), hHint = $('#hint'), hCaos = $('#caos'), pcb = $('#topo .pcb');
const heroTr = new Trace($('#topo svg.trace'), () => {
  if (narQ.matches) return null;
  const W = hStage.offsetWidth, H = hStage.offsetHeight, lg = rel(hLogo, hStage), s = lg.w / 88.5;
  const nL = [lg.x + 31 * s, lg.y + 7.5 * s], nR = [lg.x + 81 * s, lg.y + 7.5 * s];
  const side = Math.max(26, (W - 1240) / 2 + 22), top = Math.max(80, nL[1] - 30), yb = H - 92;
  return {lines: [
    [nL, [nL[0], top], [side, top], [side, yb], [W / 2, yb + 48], [W / 2, H]],
    [nR, [nR[0], top], [W - side, top], [W - side, yb], [W / 2, yb + 48], [W / 2, H]]
  ]};
});
add(hero, 'sticky', p => {
  if (isStatic()) {
    hH1.style.transform = ''; hH1.style.opacity = 1;
    hF1.forEach(e => { e.style.opacity = 1; e.style.transform = ''; });
    hFoot.style.opacity = 1; hCaos.style.opacity = 0;
    if (lite()) {
      pcb.style.transform = `translate3d(0,${(-clamp(scrollY / Math.max(1, hero.offsetHeight)) * 80).toFixed(1)}px,0)`;
      heroTr.draw(eio(liteT(hStage, 1500, 1100)));
      return;
    }
    pcb.style.transform = '';
    heroTr.draw(1); return;
  }
  /* o título nunca sobe em direção ao logo: some no lugar, descendo de leve, antes do "Do caos ao controle" entrar */
  const f = seg(p, .06, .3), h = seg(p, .26, .52);
  hF1.forEach(e => { e.style.opacity = 1 - f; e.style.transform = `translate3d(0,${(eo(f) * 14).toFixed(1)}px,0)`; });
  hH1.style.opacity = 1 - h;
  hH1.style.transform = `translate3d(0,${(eo(h) * 22).toFixed(1)}px,0) scale(${(1 - .05 * eo(h)).toFixed(4)})`;
  hFoot.style.opacity = 1 - seg(p, .04, .25);
  hHint.style.opacity = 1 - seg(p, 0, .06);
  pcb.style.transform = `translate3d(0,${(-p * 70).toFixed(1)}px,0)`;
  const c = eo(seg(p, .6, .8));
  hCaos.style.opacity = c * (1 - seg(p, .96, 1));
  hCaos.style.transform = `translate3d(0,${((1 - c) * 24).toFixed(1)}px,0)`;
  heroTr.draw(eio(seg(p, .08, .97)));
});

/* ---------- Ato 2: o problema ---------- */
const pr = $('#problema'), pStage = $('#problema .stage'), frags = $$('#problema .frag'), leaks = $$('#problema .leak'), fecho = $('#fecho');
const fragRot = [-7, 5, 3, -5];
let fragVec = [];
const A2 = i => .1 + .19 * i;
const prTr = new Trace($('#problema svg.trace'), () => {
  if (narQ.matches) return null;
  const W = pStage.offsetWidth, H = pStage.offsetHeight;
  return {lines: [[[W / 2, 0], [W / 2, H]]], vias: leaks.map(l => { const r = rel(l, pStage); return [W / 2, r.y + r.h / 2]; })};
});
add(pr, 'sticky', p => {
  const mob = narQ.matches;
  if (lite()) {
    const qs = leaks.map((l, i) => liteT(l, mob ? 700 : 1150, mob ? 0 : 170 * i));
    leaks.forEach((l, i) => {
      const c = eo(mob ? qs[i] : seg(qs[i], .32, 1));
      l.style.opacity = c;
      l.style.transform = `translate3d(${((1 - c) * (mob ? 14 : 28)).toFixed(1)}px,${((1 - c) * 10).toFixed(1)}px,0) rotate(${((1 - c) * 1.2).toFixed(2)}deg)`;
      l.style.setProperty('--stub', seg(qs[i], .8, 1).toFixed(3));
    });
    frags.forEach((f, i) => {
      if (mob) {
        const k = eo(liteT(f.parentNode, 650, 110 * i));
        f.style.opacity = k;
        f.style.transform = `translate3d(0,${((1 - k) * 20).toFixed(1)}px,0) rotate(${(fragRot[i] * (2 - k)).toFixed(2)}deg) scale(${(.85 + .15 * k).toFixed(3)})`;
      } else {
        const k = eio(seg(qs[i], 0, .5)), v = fragVec[i] || [0, 0];
        f.style.transform = `translate3d(${(v[0] * k).toFixed(1)}px,${(v[1] * k).toFixed(1)}px,0) rotate(${(fragRot[i] * (1 - k)).toFixed(2)}deg) scale(${(1 - .82 * k).toFixed(3)})`;
        f.style.opacity = 1 - seg(qs[i], .32, .5);
      }
    });
    const fc = eo(liteT(fecho, 650, 120));
    fecho.style.opacity = fc; fecho.style.transform = `translate3d(0,${((1 - fc) * 18).toFixed(1)}px,0)`;
    if (prTr.lines[0]) {
      let l = 0, prev = 0;
      prTr.vias.forEach((v, i) => { if (qs[i] > 0) l = Math.max(l, prev + (v.at - prev) * eio(seg(qs[i], 0, .55))); prev = v.at; });
      if (fc > 0) l = Math.max(l, prev + (prTr.lines[0].L - prev) * fc);
      prTr.draw(clamp(l / prTr.lines[0].L));
    }
    return;
  }
  if (isStatic()) {
    frags.forEach((f, i) => { f.style.opacity = mob ? 1 : 0; f.style.transform = mob ? `rotate(${fragRot[i]}deg)` : ''; });
    leaks.forEach(l => { l.style.opacity = 1; l.style.transform = ''; l.style.setProperty('--stub', 1); });
    fecho.style.opacity = 1; fecho.style.transform = ''; prTr.draw(1); return;
  }
  frags.forEach((f, i) => {
    const a = A2(i), k = eio(seg(p, a, a + .12)), v = fragVec[i] || [0, 0];
    const fl = Math.sin(p * 9 + i * 1.7) * 7 * (1 - k);
    f.style.transform = `translate3d(${(v[0] * k).toFixed(1)}px,${(v[1] * k + fl).toFixed(1)}px,0) rotate(${(fragRot[i] * (1 - k)).toFixed(2)}deg) scale(${(1 - .82 * k).toFixed(3)})`;
    f.style.opacity = 1 - seg(p, a + .07, a + .12);
  });
  leaks.forEach((l, i) => {
    const a = A2(i), c = eo(seg(p, a + .04, a + .16));
    l.style.opacity = c;
    l.style.transform = `translate3d(${((1 - c) * 60).toFixed(1)}px,0,0) rotate(${((1 - c) * 1.8).toFixed(2)}deg)`;
    l.style.setProperty('--stub', seg(p, a + .13, a + .18).toFixed(3));
  });
  const fc = eo(seg(p, .85, .95));
  fecho.style.opacity = fc; fecho.style.transform = `translate3d(0,${((1 - fc) * 18).toFixed(1)}px,0)`;
  const keys = [[0, 0]];
  prTr.vias.forEach((v, i) => keys.push([A2(i) + .17, v.at]));
  keys.push([.95, prTr.lines[0] ? prTr.lines[0].L : 0]);
  prTr.keyed(p, keys);
}, () => {
  fragVec = frags.map((f, i) => {
    const fr = rel(f, pStage), lr = rel(leaks[i], pStage);
    return [pStage.offsetWidth / 2 - (fr.x + fr.w / 2), lr.y + lr.h / 2 - (fr.y + fr.h / 2)];
  });
});

/* ---------- Ato 3: as soluções ---------- */
const so = $('#solucoes'), sStage = $('#solucoes .stage'), mods = $$('#mods .mod'), pvs = $$('#screen .pv');
const STEP = [.04, .36, .68];
let cur = -1, rmPick = 0;
const p1bars = $$('.pv[data-i="0"] .trk i'), p1nums = $$('.pv[data-i="0"] em[data-c]'), spark = $('.pv[data-i="0"] .spark path');
const tks = $$('.pv[data-i="1"] .tickets li'), p2num = $('.pv[data-i="1"] em[data-c]');
const files = $$('#p3track .file'), p3n = $('#p3n'), logs = $$('.pv[data-i="2"] .log li'), track = $('#p3track');
let sparkL = 0, trackW = 0;
const pvUpd = [
  q => {
    p1bars.forEach((b, i) => { b.style.transform = `scaleX(${(+b.dataset.v * eo(seg(q, .05 + .1 * i, .45 + .1 * i))).toFixed(4)})`; });
    p1nums.forEach((n, i) => { n.textContent = Math.round(+n.dataset.c * eo(seg(q, .05 + .1 * i, .45 + .1 * i))) + '%'; });
    if (sparkL) spark.style.strokeDashoffset = (sparkL * (1 - eo(seg(q, .2, .85)))).toFixed(1);
  },
  q => {
    tks.forEach((t, i) => { const c = eo(seg(q, .04 + .13 * i, .2 + .13 * i)); t.style.opacity = c; t.style.transform = `translate3d(${((1 - c) * 40).toFixed(1)}px,0,0)`; });
    p2num.textContent = Math.round(94 * eo(seg(q, .1, .8)));
  },
  q => {
    let done = 0;
    files.forEach((f, i) => {
      const k = eio(seg(q, .04 + .2 * i, .5 + .2 * i));
      f.style.transform = `translate3d(${(k * Math.max(0, trackW - f.offsetWidth)).toFixed(1)}px,0,0)`;
      f.style.opacity = k > 0 ? 1 : .85;
      const ok = k >= 1; f.classList.toggle('done', ok); logs[i].classList.toggle('on', ok); if (ok) done++;
    });
    p3n.textContent = done;
  }
];
function setStep(k) {
  if (k === cur) return;
  cur = k;
  mods.forEach((m, i) => { m.classList.toggle('on', i === k); m.setAttribute('aria-pressed', i === k); });
  pvs.forEach((v, i) => v.classList.toggle('on', i === k));
}
const soTr = new Trace($('#solucoes svg.trace'), () => {
  if (mobQ.matches) return null;
  const W = sStage.offsetWidth, H = sStage.offsetHeight, list = rel($('#mods'), sStage);
  const rail = Math.max(14, list.x - 30), m = mods.map(b => rel(b, sStage)), hd = rel($('#solucoes .s3h'), sStage);
  const last = m[m.length - 1], hb = hd.y + hd.h + 4, y1 = last.y + last.h + 30;
  const tr = textRects([$('#solucoes .s3h > div')], sStage), lg = textRects([$('#solucoes .s3k')], sStage);
  const tR = Math.max(0, ...tr.map(r => r.x + r.w)), tB = Math.max(0, ...tr.map(r => r.y + r.h));
  const beside = lg.filter(r => r.y < tB), lL = beside.length ? Math.min(...beside.map(r => r.x)) : W;
  let x = W / 2;
  if (tR > x - 14 || lL < x + 14) x = lL - tR >= 40 ? (tR + lL) / 2 : Math.min(W - 16, Math.max(tR, ...lg.map(r => r.x + r.w)) + 28);
  const top = Math.max(0, hd.y - 14), d = Math.abs(x - W / 2);
  const head = d < 1 ? [[W / 2, 0], [W / 2, hb]] : [[W / 2, 0], [W / 2, Math.max(0, top - d)], [x, top], [x, hb]];
  return {lines: [[...head, [rail, m[0].y - 12], [rail, y1], [W / 2, y1 + 36], [W / 2, H]]], vias: m.map(r => [rail, r.y + 27])};
});
const soClear = () => [...mods, ...pvs].forEach(e => { e.style.opacity = ''; e.style.transform = ''; });
add(so, 'sticky', p => {
  if (mobQ.matches) {
    mods.forEach(m => m.classList.add('on')); pvs.forEach(v => v.classList.add('on')); cur = -1;
    if (lite()) {
      mods.forEach(m => { const k = eo(liteT(m, 600)); m.style.opacity = k; m.style.transform = `translate3d(0,${((1 - k) * 24).toFixed(1)}px,0)`; });
      pvs.forEach((v, i) => { const t = liteT(v, 2400, 120), k = eo(seg(t, 0, .22)); v.style.opacity = k; v.style.transform = `translate3d(0,${((1 - k) * 24).toFixed(1)}px,0)`; pvUpd[i](seg(t, .12, 1)); });
    } else { soClear(); pvUpd.forEach(f => f(1)); }
    soTr.draw(1); return;
  }
  soClear();
  if (rmQ.matches) { pvUpd.forEach(f => f(1)); soTr.draw(1); cur = -1; setStep(rmPick); return; }
  let k = 0;
  STEP.forEach((s, i) => { if (p >= s) k = i; });
  setStep(k);
  pvUpd[k](seg(p, STEP[k], k < STEP.length - 1 ? STEP[k + 1] - .02 : .97));
  const keys = [[0, 0]];
  soTr.vias.forEach((v, i) => keys.push([STEP[i] + .02, v.at]));
  keys.push([.98, soTr.lines[0] ? soTr.lines[0].L : 0]);
  soTr.keyed(p, keys);
}, () => {
  sparkL = spark.getTotalLength();
  spark.style.strokeDasharray = sparkL + ' ' + (sparkL + 1);
  trackW = track.offsetWidth;
});
mods.forEach((m, i) => m.addEventListener('click', () => {
  if (mobQ.matches) return;
  if (rmQ.matches) { rmPick = i; cur = -1; setStep(i); return; }
  const r = so.getBoundingClientRect(), range = so.offsetHeight - vh;
  const target = scrollY + r.top + range * (STEP[i] + .12);
  scrollTo({top: target, behavior: rmQ.matches ? 'auto' : 'smooth'});
}));

/* ---------- Ato 4: indicadores ---------- */
const ind = $('#indicadores .scrolly'), iStage = $('#indicadores .stage'), dash = $('#dash');
const rows = $$('#dash .rrow').map(r => ({f: +r.dataset.f, c: +r.dataset.c, bar: $('i', r), num: $('strong', r), sp: $$('.rnum span', r)}));
const k1 = $('#k1'), k2 = $('#k2'), k3 = $('#k3');
const indTr = new Trace($('#indicadores .stage svg.trace'), () => {
  if (narQ.matches) return null;
  const W = iStage.offsetWidth, d = rel(dash, iStage);
  const r = dodge(W, 0, d.y - 18, textRects([$('#indicadores .sh')], iStage), [d.y - 18]);
  return {lines: [r.pts], vias: r.vias};
});
add(ind, 'sticky', p => {
  const L = lite(), lq = L ? liteT(dash, 2600, 200) : 0;
  const st = isStatic() && !L, t = L ? eo(seg(lq, 0, .42)) : st ? 1 : eo(seg(p, 0, .5)), e = L ? eio(seg(lq, .3, 1)) : st ? 1 : eio(seg(p, .32, .82));
  dash.style.transform = st || (L && t >= 1) ? '' : `rotateX(${((1 - t) * 26).toFixed(2)}deg) translate3d(0,${((1 - t) * 60).toFixed(1)}px,0) scale(${(.92 + .08 * t).toFixed(4)})`;
  dash.style.opacity = st ? 1 : (.35 + .65 * t).toFixed(3);
  let tot = 0;
  rows.forEach(r => {
    const c = r.c * e; tot += c;
    r.bar.style.transform = `scaleX(${(r.c / r.f * e).toFixed(4)})`;
    r.num.textContent = nf(Math.round(c));
    r.sp[0].textContent = nf(c / r.f * 100, 1) + '%';
    r.sp[1].textContent = nf(Math.round(r.f - c));
  });
  k1.textContent = nf(Math.round(tot));
  k2.textContent = Math.round(tot / 200000 * 100) + '%';
  k3.textContent = Math.round(58 * e) + ' de 60';
  indTr.draw(L ? eio(liteT(iStage, 1000)) : st ? 1 : seg(p, 0, .42));
});
const kp = $('#kpis'), kbs = $$('#kpis .kb');
const kpTr = new Trace($('#kpis svg.trace'), () => {
  if (narQ.matches) return null;
  return {lines: [[[kp.offsetWidth / 2, 0], [kp.offsetWidth / 2, kp.offsetHeight]]]};
});
add(kp, 'flow', p => {
  const L = lite(), st = isStatic() && !L;
  kbs.forEach((b, i) => {
    const c = L ? eo(liteT(b, 650, narQ.matches ? 0 : 110 * i)) : st ? 1 : eo(seg(p, .0 + .06 * i, .28 + .06 * i));
    b.style.opacity = c; b.style.transform = st ? '' : `translate3d(0,${((1 - c) * (L ? 30 : 50)).toFixed(1)}px,0)`;
  });
  kpTr.draw(L ? fp(kp) : st ? 1 : p);
});

/* ---------- Ato 5: simulações ---------- */
const S = {F: 200000, U: .75, P: .10, D: 150, M: 3, H: 30};
const DEF = {...S};
const ids = {s1F: 'F', s1U: 'U', s1P: 'P', s2D: 'D', s2M: 'M', s2H: 'H'};
function calc1() {
  const custo = S.F * S.P, uso = S.F * S.U, sem = S.F - uso, aj = Math.min(S.F, uso * 1.1), eco = (S.F - aj) * S.P;
  return {custo, uso, sem, semR: sem * S.P, aj, eco, ecoAno: eco * 12, pct: custo ? eco / custo : 0};
}
function calc2() {
  const hMes = S.D * S.M * 20 / 60, hRobo = hMes * .1, dev = hMes - hRobo;
  return {hMes, hRobo, dev, ano: dev * S.H * 12, err: S.D * 20 * .02, fte: dev / 176};
}
const q = id => document.getElementById(id);
const sim1 = q('sim1'), sim2 = q('sim2');
function texts() {
  const a = calc1(), b = calc2();
  q('s1Fo').textContent = nf(S.F) + ' págs'; q('s1Uo').textContent = Math.round(S.U * 100) + '%'; q('s1Po').textContent = 'R$ ' + nf(S.P, 2);
  q('s1prem').innerHTML = `Contrato de <b>${mil(S.F)} págs/mês</b> a <b>R$ ${nf(S.P, 2)}</b> cada: <b>${brl(a.custo)}/mês</b>.`;
  q('s1uso').textContent = `${mil(Math.round(a.uso))} págs (${Math.round(S.U * 100)}%)`;
  q('s1sem').textContent = `${mil(Math.round(a.sem))} págs`;
  q('s1hatch').style.left = (S.U * 100).toFixed(2) + '%';
  q('s1mark').style.left = (a.aj / S.F * 100).toFixed(2) + '%';
  q('s1aj').textContent = `${mil(Math.round(a.aj))} págs`;
  q('s1b').textContent = mil(Math.round(a.aj));
  q('s1a2').textContent = `${brl(a.semR * 12)} por ano`;
  q('s1c2').textContent = `${nf(a.pct * 100, 1)}% da conta de impressão`;
  q('s2Do').textContent = nf(S.D); q('s2Mo').textContent = nf(S.M, S.M % 1 ? 1 : 0) + ' min'; q('s2Ho').textContent = 'R$ ' + nf(S.H);
  q('s2prem').innerHTML = `<b>${nf(S.D)} documentos</b> por dia, <b>${nf(S.M, S.M % 1 ? 1 : 0)} min</b> cada, 20 dias úteis e hora a <b>R$ ${nf(S.H)}</b> com encargos.`;
  q('s2a2').textContent = Math.abs(b.fte - .75) < .05 ? 'cerca de 3/4 de uma pessoa em tempo integral' : `cerca de ${nf(b.fte, 1)} ${b.fte >= 1.95 ? 'pessoas' : 'pessoa'} em tempo integral`;
  q('s2e0').textContent = nf(Math.round(b.err));
}
const s1bar = $('#sim1 .dbar'), s1res = $('#sim1 .res3'), s2bar = $('#sim2 .hbar'), s2res = $('#sim2 .res3');
add(sim1, 'block', p => {
  const L = lite(), st = isStatic() && !L, a = calc1(), qb = L ? liteT(s1bar, 1500, 100) : 0, qr = L ? liteT(s1res, 1700, 150) : 0;
  const g = (x, y, lq, la, lb) => L ? seg(lq, la, lb) : st ? 1 : seg(p, x, y);
  q('s1fill').style.transform = `scaleX(${(S.U * eio(g(.04, .32, qb, 0, .5))).toFixed(4)})`;
  q('s1pct').textContent = Math.round(S.U * 100 * eio(g(.04, .32, qb, 0, .5))) + '%';
  q('s1hatch').style.opacity = g(.3, .42, qb, .45, .7);
  q('s1mark').style.opacity = q('s1mlab').style.opacity = g(.52, .64, qb, .7, 1);
  q('s1a').textContent = cn(a.semR * eo(g(.36, .55, qr, 0, .45)));
  q('s1c').textContent = cn(a.ecoAno * eo(g(.62, .9, qr, .35, 1)));
});
add(sim2, 'block', p => {
  const L = lite(), st = isStatic() && !L, b = calc2(), qb = L ? liteT(s2bar, 1600, 100) : 0, qr = L ? liteT(s2res, 1800, 150) : 0;
  const g = (x, y, lq, la, lb) => L ? seg(lq, la, lb) : st ? 1 : seg(p, x, y);
  q('s2b1').style.transform = `scaleX(${eio(g(.04, .26, qb, 0, .4)).toFixed(4)})`;
  const sh = eio(g(.28, .56, qb, .45, 1)), r2 = b.hMes ? b.hRobo / b.hMes : .1;
  q('s2b2').style.transform = `scaleX(${(eio(g(.04, .26, qb, 0, .4)) * (1 - (1 - r2) * sh)).toFixed(4)})`;
  q('s2h').textContent = nf(Math.round(b.hMes)) + ' h/mês';
  q('s2r').textContent = nf(Math.round(b.hMes - (b.hMes - b.hRobo) * sh)) + ' h/mês';
  q('s2a').textContent = nf(Math.round(b.dev * eo(g(.5, .72, qr, 0, .45)))) + ' h/mês';
  q('s2e1').textContent = nf(Math.round(b.err * (1 - eo(g(.56, .78, qr, .15, .6)))));
  q('s2c').textContent = cn(b.ano * eo(g(.64, .92, qr, .35, 1)));
});
Object.keys(ids).forEach(id => q(id).addEventListener('input', e => {
  const k = ids[id]; S[k] = k === 'U' ? +e.target.value / 100 : +e.target.value;
  texts(); refresh([sim1, sim2]);
}));
$$('.tog').forEach(b => b.addEventListener('click', () => {
  const open = b.getAttribute('aria-expanded') !== 'true', panel = q(b.getAttribute('aria-controls'));
  b.setAttribute('aria-expanded', open); panel.hidden = !open;
}));
$$('.rst').forEach(b => b.addEventListener('click', () => {
  const keys = b.dataset.sim === '1' ? ['F', 'U', 'P'] : ['D', 'M', 'H'];
  keys.forEach(k => { S[k] = DEF[k]; });
  Object.entries(ids).forEach(([id, k]) => { if (keys.includes(k)) q(id).value = k === 'U' ? DEF[k] * 100 : DEF[k]; });
  texts(); refresh([sim1, sim2]);
}));
const smTr = new Trace($('#simulacoes svg.trace'), () => {
  if (narQ.matches) return null;
  const sec = $('#simulacoes'), W = sec.offsetWidth, a = rel(sim1, sec), b = rel(sim2, sec);
  const r = dodge(W, 0, sec.offsetHeight, textRects([$('#simulacoes .sh')], sec), [a.y - 22, b.y - 22]);
  return {lines: [r.pts], vias: r.vias};
});
add($('#simulacoes'), 'flow', p => smTr.draw(lite() ? fp($('#simulacoes')) : isStatic() ? 1 : p));

/* ---------- Sua dor ---------- */
const dr = $('#dores'), dtabs = $$('#dores [role=tab]');
const drTr = new Trace($('#dores svg.trace'), () => {
  if (narQ.matches) return null;
  const W = dr.offsetWidth, g = rel($('#dores .dpanel:not([hidden]) .dgrid'), dr);
  const r = dodge(W, 0, dr.offsetHeight, textRects([$('#dores .sh'), $('#dores .dtabs'), $('#dores .dmore')], dr), [g.y - 22]);
  return {lines: [r.pts], vias: r.vias};
});
const dcards = $$('#dores .dcard');
add(dr, 'flow', p => {
  if (lite()) {
    dcards.forEach((c, i) => { const k = eo(liteT(c, 600, narQ.matches ? 0 : (i % 3) * 90)); c.style.opacity = k; c.style.transform = `translate3d(0,${((1 - k) * 28).toFixed(1)}px,0)`; });
    drTr.draw(eio(liteT(dr, 1700, 100)));
    return;
  }
  dcards.forEach(c => { c.style.opacity = ''; c.style.transform = ''; });
  drTr.draw(isStatic() ? 1 : p);
});
const pickTab = (b, focus) => {
  dtabs.forEach(x => { const on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; q(x.getAttribute('aria-controls')).hidden = !on; });
  if (focus) b.focus();
  drTr.layout();
  b.scrollIntoView({block: 'nearest', inline: 'nearest'});
};
dtabs.forEach((b, i) => {
  b.addEventListener('click', () => pickTab(b));
  b.addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) { e.preventDefault(); pickTab(dtabs[(i + d + dtabs.length) % dtabs.length], true); }
  });
});

/* ---------- Ato 6: cases ---------- */
const cs = $('#cases'), cards = $$('#cgrid .case'), ba = $('#ba'), baR = $('#baR');
let baTouched = false;
const setBA = v => { ba.style.setProperty('--x', v.toFixed(2) + '%'); };
baR.addEventListener('input', () => { baTouched = true; setBA(+baR.value); });
const csTr = new Trace($('#cases svg.trace'), () => {
  if (narQ.matches) return null;
  const W = cs.offsetWidth, g = rel($('#cgrid'), cs);
  const r = dodge(W, 0, cs.offsetHeight, textRects([$('#cases .sh')], cs), [g.y - 24]);
  return {lines: [r.pts], vias: r.vias};
});
add(cs, 'flow', p => {
  const L = lite(), st = isStatic() && !L;
  cards.forEach((c, i) => {
    const k = L ? eo(liteT(c, 700)) : st ? 1 : eo(seg(p, .02 + .05 * i, .2 + .05 * i));
    c.style.opacity = k; c.style.transform = st || (L && k >= 1) ? '' : `translate3d(0,${((1 - k) * 60).toFixed(1)}px,0) scale(${(.96 + .04 * k).toFixed(4)})`;
  });
  csTr.draw(L ? fp(cs) : st ? 1 : p);
});
add(ba, 'block', p => { if (baTouched) return; const v = lite() ? 88 - 76 * eio(liteT(ba, 1900, 250)) : isStatic() ? 50 : 88 - 76 * eio(seg(p, .1, .8)); setBA(v); baR.value = Math.round(v); });

/* ---------- Ato 7: contato ---------- */
const ct = $('#contato'), steps = $$('#steps li'), wa = $('#wa'), wm = $('#wm');
const ctTr = new Trace($('#contato svg.trace'), () => {
  if (window.matchMedia('(max-width: 900px)').matches) return null;
  const W = ct.offsetWidth, sr = steps.map(s => rel($('i', s), ct)), w = rel(wa, ct);
  const rail = sr[0].x + sr[0].w / 2;
  return {lines: [[[W / 2, 0], [W / 2, sr[0].y - 60], [rail, sr[0].y - 30], [rail, w.y - 34], [w.x + 30, w.y - 4]]], vias: sr.map(r => [rail, r.y + r.h / 2])};
});
add(ct, 'flow', p => {
  const lt = lite(), st = isStatic() && !lt, pp = lt ? fp(ct) : p, t = st ? 1 : lt ? eio(liteT(ct, 2200, 150)) : clamp(pp / .78);
  wm.style.transform = st ? '' : `translate3d(0,${((1 - pp) * 90).toFixed(1)}px,0) rotate(${((1 - pp) * -4).toFixed(2)}deg)`;
  ctTr.draw(t);
  const L = ctTr.lines[0] ? ctTr.lines[0].L * t : 0;
  steps.forEach((s, i) => s.classList.toggle('on', st || (ctTr.vias[i] ? L >= ctTr.vias[i].at - 1 : lt ? liteT(s, 1, 260 * i) >= 1 : pp > .3 + .15 * i)));
  wa.classList.toggle('live', st || (lt && !ctTr.lines[0] ? liteT(wa, 1, 300) >= 1 : t >= .995));
});

/* ---------- header, menu, ciclo ---------- */
const hd = $('#hd'), nav = $('#nav'), menu = $('#menu');
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); menu.setAttribute('aria-label', o ? 'Fechar menu' : 'Abrir menu'); header(); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
document.addEventListener('click', e => { if (nav.classList.contains('open') && !e.target.closest('#hd')) setMenu(false); });
const tones = $$('main > section');
function header() {
  hd.classList.toggle('glass', scrollY > 24 || nav.classList.contains('open'));
  let tone = 'dark';
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= 36 && r.bottom > 36) { tone = s.classList.contains('light') ? 'light' : 'dark'; break; } }
  if (hd.dataset.tone !== tone) hd.dataset.tone = tone;
}
function refresh(list) {
  for (const s of scenes) {
    if (list && !list.includes(s.el)) continue;
    s.p = isStatic() ? 1 : prog(s);
    s.update(s.p);
  }
  if (lite()) kick();
}
let raf = 0;
function kick() { if (!raf) raf = requestAnimationFrame(frame); }
function frame() {
  raf = 0; busy = false;
  const lt = lite();
  for (const s of scenes) {
    const r = s.el.getBoundingClientRect();
    if (r.bottom < -40 || r.top > vh + 40) continue;
    const p = isStatic() ? 1 : prog(s);
    if (lt || Math.abs(p - s.p) > 1e-4) { s.p = p; s.update(p); }
  }
  header();
  if (lt && busy) kick();
}
const traces = [heroTr, prTr, drTr, soTr, indTr, kpTr, smTr, csTr, ctTr];
function layout() {
  vh = innerHeight;
  html.classList.toggle('rm', rmQ.matches);
  html.classList.toggle('lite', lite());
  scenes.forEach(s => s.layout && s.layout());
  traces.forEach(t => t.layout());
  refresh();
  header();
}
addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(frame); }, {passive: true});
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layout, 120); });
rmQ.addEventListener('change', layout); mobQ.addEventListener('change', layout); narQ.addEventListener('change', layout);
texts();
layout();
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(layout); document.fonts.addEventListener('loadingdone', () => { clearTimeout(rz); rz = setTimeout(layout, 60); }); }
addEventListener('load', layout);
}
