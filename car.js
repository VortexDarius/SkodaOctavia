/* car.js · siluete laterale schematice, desenate la scară din dimensiunile reale (mm).
   Nu sunt fotografii și nu reproduc un desen oficial: conturul e generat din câteva puncte de control. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function mk(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function fmt(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

  /* puncte de control: [u (0 = spate, 1 = față), v (din înălțime), rază colț în mm] */
  var BASE = {
    saloon: {
      t0: [0.000, 0.570, 60], t1: [0.040, 0.625, 100], rb: [0.225, 0.655, 200], rr: [0.385, 0.990, 280],
      rf: [0.600, 1.000, 320], cw: [0.742, 0.705, 80], h0: [0.795, 0.665, 120], h1: [0.975, 0.600, 80],
      ns: [1.000, 0.500, 60], belt: 0.740, gr: -0.070
    },
    liftback: {
      t0: [0.000, 0.630, 70], t1: [0.012, 0.700, 110], rr: [0.300, 0.995, 300], rf: [0.572, 1.000, 320],
      cw: [0.736, 0.700, 80], h0: [0.775, 0.668, 110], h1: [0.972, 0.585, 90], ns: [1.000, 0.470, 70],
      belt: 0.745, gr: -0.062
    },
    estate: {
      t0: [0.000, 0.640, 70], t1: [0.000, 0.745, 90], rr: [0.030, 0.985, 200], rf: [0.572, 1.000, 320],
      cw: [0.736, 0.700, 80], h0: [0.775, 0.668, 110], h1: [0.972, 0.585, 90], ns: [1.000, 0.470, 70],
      belt: 0.745, gr: -0.012
    }
  };
  var ORDER = ['t0', 't1', 'rb', 'rr', 'rf', 'cw', 'h0', 'h1', 'ns'];

  function kindOf(car, kind) {
    if (kind === 'estate' && car.combi) return 'estate';
    return car.style;
  }

  function shape(car, kind) {
    var base = BASE[kind], over = (kind === 'estate' ? (car.combi && car.combi.sh) : car.sh) || {}, s = {}, k;
    for (k in base) s[k] = over[k] || base[k];
    return s;
  }

  function rounded(v, steps) {
    var out = [], i, k, p, a, b, d1, d2, t, p1, p2, u, w;
    for (i = 0; i < v.length; i++) {
      p = v[i]; a = v[(i + v.length - 1) % v.length]; b = v[(i + 1) % v.length];
      d1 = Math.hypot(a[0] - p[0], a[1] - p[1]); d2 = Math.hypot(b[0] - p[0], b[1] - p[1]);
      t = Math.min(p[2] || 0, d1 * 0.46, d2 * 0.46);
      if (t < 1) { out.push([p[0], p[1]]); continue; }
      p1 = [p[0] + (a[0] - p[0]) / d1 * t, p[1] + (a[1] - p[1]) / d1 * t];
      p2 = [p[0] + (b[0] - p[0]) / d2 * t, p[1] + (b[1] - p[1]) / d2 * t];
      for (k = 0; k <= steps; k++) {
        u = k / steps; w = 1 - u;
        out.push([w * w * p1[0] + 2 * w * u * p[0] + u * u * p2[0], w * w * p1[1] + 2 * w * u * p[1] + u * u * p2[1]]);
      }
    }
    return out;
  }

  /* geometrie în mm, y în sus, x de la spate (0) spre față (L) */
  function geom(car, kind) {
    kind = kindOf(car, kind);
    var combi = kind === 'estate';
    var L = car.L, H = combi ? car.combi.H : car.H, WB = car.WB, R = car.R, yb = car.yb;
    var s = shape(car, kind);
    var cxr = (L - WB) * 0.455, cxf = cxr + WB, Ra = R + 38;
    var v = [[0, yb, 70]], A = {}, i;
    ORDER.forEach(function (k) {
      if (!s[k]) return;
      A[k] = [s[k][0] * L, s[k][1] * H];
      v.push([A[k][0], A[k][1], s[k][2]]);
    });
    v.push([L, yb, 70]);
    var pts = rounded(v, 7);

    /* arcade de roată, parcurse de la față spre spate pe muchia de jos */
    var dy = R - yb, half = Math.sqrt(Ra * Ra - dy * dy), th0 = -Math.asin(dy / Ra), n = 26, j, th;
    [cxf, cxr].forEach(function (cx) {
      for (j = 0; j <= n; j++) {
        th = th0 + (Math.PI - 2 * th0) * j / n;
        pts.push([cx + Ra * Math.cos(th), R + Ra * Math.sin(th)]);
      }
    });

    /* geamuri */
    var belt = s.belt * H, roofT = 62;
    var gTop = A.rr[1] - roofT;
    var gr = [A.rr[0] + (combi ? 70 : 90), gTop];
    var gf = [A.rf[0] - 55, A.rf[1] - roofT];
    var sl = (belt - A.cw[1]) / (A.rf[1] - A.cw[1]);
    var gfl = [A.cw[0] + sl * (A.rf[0] - A.cw[0]) - 60, belt];
    var grl = [(s.rr[0] + s.gr) * L, belt];
    var glass = rounded([[gr[0], gr[1], 60], [gf[0], gf[1], 60], [gfl[0], gfl[1], 30], [grl[0], grl[1], 30]], 4);
    function topY(x) { return gr[1] + (gf[1] - gr[1]) * (x - gr[0]) / (gf[0] - gr[0]); }
    var xB = gfl[0] - 0.38 * (gfl[0] - grl[0]);
    var pillars = [[xB, belt, xB, topY(xB)]];
    if (combi) { var xC = gfl[0] - 0.74 * (gfl[0] - grl[0]); pillars.push([xC, belt, xC, topY(xC)]); }

    return { L: L, H: H, WB: WB, R: R, yb: yb, cxr: cxr, cxf: cxf, pts: pts, glass: glass, pillars: pillars, roofX: A.rf[0] };
  }

  function path(pts, dx) {
    return 'M' + pts.map(function (p) { return r1(p[0] + (dx || 0)) + ' ' + r1(-p[1]); }).join('L') + 'Z';
  }

  function wheel(g, g0, cx, dx, parent) {
    var x = cx + dx, y = -g.R;
    mk('circle', { 'class': 'tyre', cx: r1(x), cy: r1(y), r: g.R }, parent);
    mk('circle', { 'class': 'rim', cx: r1(x), cy: r1(y), r: r1(g.R * 0.64) }, parent);
    for (var a = 0; a < 5; a++) {
      var t = a * 2 * Math.PI / 5 - Math.PI / 2;
      mk('line', { 'class': 'spk', x1: r1(x), y1: r1(y), x2: r1(x + Math.cos(t) * g.R * 0.58), y2: r1(y + Math.sin(t) * g.R * 0.58) }, parent);
    }
    mk('circle', { 'class': 'hub', cx: r1(x), cy: r1(y), r: r1(g.R * 0.13) }, parent);
  }

  function dimH(parent, x1, x2, Y, label, fs, s, ext) {
    var g = mk('g', { 'class': 'dim' }, parent), t = 8 / s;
    ext.forEach(function (e) { mk('line', { 'class': 'tick', x1: r1(e[0]), y1: r1(e[1]), x2: r1(e[0]), y2: r1(Y + t * 1.5) }, g); });
    mk('line', { x1: r1(x1), y1: Y, x2: r1(x2), y2: Y }, g);
    [x1, x2].forEach(function (x) { mk('line', { x1: r1(x - t), y1: r1(Y + t), x2: r1(x + t), y2: r1(Y - t) }, g); });
    var tx = mk('text', { x: r1((x1 + x2) / 2), y: r1(Y - fs * 0.45), 'font-size': r1(fs) }, g);
    tx.textContent = label;
  }

  function render(box, spec) {
    var items = spec.items, dims = !!spec.dims;
    var pad = { l: 220, r: dims ? 560 : 220, t: 170, b: dims ? 760 : (spec.ruler ? 330 : 120) };
    if (spec.pad) pad = spec.pad;
    var geos = items.map(function (it) { return geom(it.car, it.kind); });
    var front = Math.max.apply(null, geos.map(function (g) { return g.cxf; }));
    var offs = geos.map(function (g) { return (spec.align === 'front' && geos.length > 1) ? front - g.cxf : 0; });
    var xmax = 0, hmax = 0;
    geos.forEach(function (g, i) { xmax = Math.max(xmax, offs[i] + g.L); hmax = Math.max(hmax, g.H); });
    if (spec.common) { xmax = Math.max(xmax, spec.common.L); hmax = Math.max(hmax, spec.common.H); }
    var vx = -pad.l, vy = -(hmax + pad.t), vw = xmax + pad.l + pad.r, vh = hmax + pad.t + pad.b;
    var svg = mk('svg', { 'class': 'car', viewBox: [vx, vy, vw, vh].join(' '), role: 'img', 'aria-label': spec.label || 'Siluetă laterală la scară' });
    box.textContent = '';
    box.appendChild(svg);
    var w = svg.getBoundingClientRect().width || 600, s = w / vw, fs = (w < 520 ? 11 : 13) / s;

    mk('line', { 'class': 'ground', x1: vx + 80, y1: 0, x2: vx + vw - 80, y2: 0 }, svg);

    geos.forEach(function (g, i) {
      var it = items[i], dx = offs[i], grp = mk('g', null, svg);
      if (spec.mode === 'overlay') {
        mk('path', { 'class': it.cls, d: path(g.pts, dx) }, grp);
        [g.cxr, g.cxf].forEach(function (cx) {
          mk('circle', { 'class': it.cls === 'ol-a' ? 'wh-a' : 'wh-b', cx: r1(cx + dx), cy: r1(-g.R), r: g.R }, grp);
        });
      } else {
        wheel(g, g, g.cxr, dx, grp); wheel(g, g, g.cxf, dx, grp);
        mk('path', { 'class': 'body', d: path(g.pts, dx) }, grp);
        mk('path', { 'class': 'glass', d: path(g.glass, dx) }, grp);
        g.pillars.forEach(function (p) {
          mk('line', { 'class': 'pillar', x1: r1(p[0] + dx), y1: r1(-p[1]), x2: r1(p[2] + dx), y2: r1(-p[3]) }, grp);
        });
        /* roțile se desenează peste caroserie, în interiorul arcadelor */
        wheel(g, g, g.cxr, dx, grp); wheel(g, g, g.cxf, dx, grp);
      }
    });

    if (dims && geos.length === 1) {
      var g = geos[0];
      dimH(svg, g.cxr, g.cxf, 300, 'ampatament ' + fmt(g.WB) + ' mm', fs, s, [[g.cxr, -g.R], [g.cxf, -g.R]]);
      dimH(svg, 0, g.L, 610, 'lungime ' + fmt(g.L) + ' mm', fs, s, [[0, -g.yb], [g.L, -g.yb]]);
      var xv = g.L + 360, d = mk('g', { 'class': 'dim' }, svg), t = 8 / s;
      mk('line', { 'class': 'tick', x1: r1(g.roofX), y1: -g.H, x2: xv + t, y2: -g.H }, d);
      mk('line', { 'class': 'tick', x1: g.L + 40, y1: 0, x2: xv + t, y2: 0 }, d);
      mk('line', { x1: xv, y1: 0, x2: xv, y2: -g.H }, d);
      [0, -g.H].forEach(function (y) { mk('line', { x1: xv - t, y1: y + t, x2: xv + t, y2: y - t }, d); });
      var tv = mk('text', { x: r1(xv - fs * 0.75), y: r1(-g.H / 2), 'font-size': r1(fs), transform: 'rotate(-90 ' + r1(xv - fs * 0.75) + ' ' + r1(-g.H / 2) + ')' }, d);
      tv.textContent = 'înălțime ' + fmt(g.H) + ' mm';
    }
    if (spec.ruler) {
      var Y = vy + vh - 150, rg = mk('g', { 'class': 'dim' }, svg);
      mk('line', { x1: 0, y1: Y, x2: 1000, y2: Y }, rg);
      [0, 1000].forEach(function (x) { mk('line', { x1: x, y1: Y - 40, x2: x, y2: Y + 40 }, rg); });
      var rt = mk('text', { x: 500, y: r1(Y - fs * 0.6), 'font-size': r1(fs) }, rg);
      rt.textContent = '1 m';
    }
    return { svg: svg, vw: vw, vh: vh };
  }

  /* redesenează când se schimbă lățimea containerului */
  function mount(box, spec) {
    var lastW = 0, timer = 0;
    function draw() {
      var s = typeof spec === 'function' ? spec() : spec;
      lastW = box.clientWidth;
      if (s) render(box, s);
    }
    draw();
    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(function () {
        if (Math.abs(box.clientWidth - lastW) < 3) return;
        clearTimeout(timer); timer = setTimeout(draw, 80);
      }).observe(box);
    } else {
      window.addEventListener('resize', function () { clearTimeout(timer); timer = setTimeout(draw, 120); });
    }
    return { redraw: draw };
  }

  window.OctaviaCar = { render: render, mount: mount, geom: geom, fmt: fmt };
})();
