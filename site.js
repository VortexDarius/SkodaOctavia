/* site.js · desene mici, instrumentul de comparare și graficele cu bare */
/* navigarea de sus: pagina curentă se centrează în bara derulabilă */
(function () {
  'use strict';
  var nav = document.querySelector('.strip nav');
  var cur = nav && nav.querySelector('[aria-current="page"]');
  if (!cur) return;
  var touched = false;
  ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (ev) {
    nav.addEventListener(ev, function () { touched = true; }, { passive: true });
  });
  function center() {
    if (touched) return;
    var max = nav.scrollWidth - nav.clientWidth;
    if (max <= 0) return;
    var nr = nav.getBoundingClientRect(), cr = cur.getBoundingClientRect();
    var x = nav.scrollLeft + (cr.left - nr.left) - (nav.clientWidth - cr.width) / 2;
    nav.scrollLeft = Math.max(0, Math.min(max, x));
  }
  center();
  window.addEventListener('load', center);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(center);
})();

(function () {
  'use strict';
  var D = window.OCTAVIA, C = window.OctaviaCar;
  if (!D || !C) return;
  var G = D.gens, fmt = C.fmt;
  function byId(id) { for (var i = 0; i < G.length; i++) if (G[i].id === id) return G[i]; return null; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function sign(n, unit) { return (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n)) + (unit ? ' ' + unit : ''); }

  var maxL = Math.max.apply(null, G.map(function (g) { return g.L; }));
  var maxH = Math.max.apply(null, G.map(function (g) { return g.H; }));

  /* ---------- siluete mici, toate la aceeași scară ---------- */
  $$('[data-mini]').forEach(function (box) {
    var g = byId(box.getAttribute('data-mini'));
    if (!g) return;
    C.mount(box, {
      items: [{ car: g }], common: { L: maxL, H: maxH }, pad: { l: 70, r: 70, t: 60, b: 80 },
      label: g.name + ', siluetă laterală la scară'
    });
  });

  /* ---------- desen mare pe paginile generațiilor ---------- */
  $$('[data-car]').forEach(function (box) {
    var g = byId(box.getAttribute('data-car')), kind = 'body';
    if (!g) return;
    var sec = box.closest('section') || document;
    var cap = $('[data-car-cap]', sec);
    var btns = $$('[data-kind]', sec);
    function setCap() {
      if (!cap) return;
      var est = kind === 'estate' && g.combi;
      cap.textContent = (g.id === '1959' ? 'Berlină, 2 uși' : est ? 'Combi' : 'Liftback') +
        ' · schematic, la scară din dimensiunile reale. Cotele sunt cele de la lansare.';
    }
    var m = C.mount(box, function () {
      return { items: [{ car: g, kind: kind }], dims: true, label: g.name + ', siluetă laterală cu cote' };
    });
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        kind = b.getAttribute('data-kind');
        btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        setCap(); m.redraw();
      });
    });
    setCap();
  });

  /* ---------- tooltip comun ---------- */
  var tip = null;
  function showTip(el, txt) {
    if (!tip) { tip = h('div', 'tip'); tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.textContent = txt; tip.hidden = false;
    var r = el.getBoundingClientRect(), tw = tip.offsetWidth, th = tip.offsetHeight;
    var x = Math.min(Math.max(8, r.left + 10), window.innerWidth - tw - 8);
    var y = r.top - th - 6; if (y < 8) y = r.bottom + 6;
    tip.style.left = x + 'px'; tip.style.top = y + 'px';
  }
  function hideTip() { if (tip) tip.hidden = true; }

  /* ---------- grafice cu bare orizontale (+ tabel echivalent) ---------- */
  function chart(box, cfg) {
    var all = [];
    cfg.series.forEach(function (s) { s.vals.forEach(function (v) { if (v != null) all.push(v); }); });
    var max = Math.max.apply(null, all);
    box.appendChild(h('h3', null, cfg.title));
    box.appendChild(h('p', 'sub', cfg.sub));
    if (cfg.series.length > 1) {
      var lg = h('div', 'legend');
      cfg.series.forEach(function (s) {
        var sp = h('span'); var i = h('i'); i.style.background = s.cls === 'a' ? 'var(--green)' : 'var(--orange)';
        sp.appendChild(i); sp.appendChild(document.createTextNode(s.name)); lg.appendChild(sp);
      });
      box.appendChild(lg);
    }
    cfg.labels.forEach(function (lab, idx) {
      var row = h('div', 'hb'); row.appendChild(h('span', 'lab', lab));
      var tr = h('div', 'tr');
      cfg.series.forEach(function (s) {
        var v = s.vals[idx];
        var bar = h('div', 'bar ' + s.cls);
        if (v == null) {
          bar.appendChild(h('em', null, 'fără date'));
          bar.querySelector('em').style.color = 'var(--ink-3)';
        } else {
          var i = h('i'); i.style.width = 'calc((100% - 3.9rem) * ' + (v / max).toFixed(4) + ')';
          bar.appendChild(i); bar.appendChild(h('em', null, fmt(v)));
          var t = cfg.names[idx] + (cfg.series.length > 1 ? ' · ' + s.name : '') + ': ' + fmt(v) + ' ' + cfg.unit;
          bar.setAttribute('tabindex', '0'); bar.setAttribute('role', 'img'); bar.setAttribute('aria-label', t);
          bar.addEventListener('mouseenter', function () { showTip(bar, t); });
          bar.addEventListener('mouseleave', hideTip);
          bar.addEventListener('focus', function () { showTip(bar, t); });
          bar.addEventListener('blur', hideTip);
        }
        tr.appendChild(bar);
      });
      row.appendChild(tr); box.appendChild(row);
    });
    var d = h('details', 'tv'); d.appendChild(h('summary', null, 'Datele ca tabel'));
    var tb = h('table'), tr0 = h('tr'); tr0.appendChild(h('th', null, 'Generația'));
    cfg.series.forEach(function (s) { tr0.appendChild(h('th', null, s.name + ' (' + cfg.unit + ')')); });
    var th = h('thead'); th.appendChild(tr0); tb.appendChild(th);
    var body = h('tbody');
    cfg.names.forEach(function (n, idx) {
      var r = h('tr'); r.appendChild(h('td', null, n));
      cfg.series.forEach(function (s) { r.appendChild(h('td', null, s.vals[idx] == null ? '—' : fmt(s.vals[idx]))); });
      body.appendChild(r);
    });
    tb.appendChild(body); d.appendChild(tb); box.appendChild(d);
  }

  var names = G.map(function (g) { return g.name + ' (' + g.nav + ')'; });
  var labs = G.map(function (g) { return g.nav; });
  var CH = {
    length: { title: 'Lungime', sub: 'milimetri, la lansare', unit: 'mm', labels: labs, names: names,
      series: [{ name: 'Lungime', cls: 'a', vals: G.map(function (g) { return g.L; }) }] },
    wb: { title: 'Ampatament', sub: 'milimetri, distanța dintre axe', unit: 'mm', labels: labs, names: names,
      series: [{ name: 'Ampatament', cls: 'a', vals: G.map(function (g) { return g.WB; }) }] },
    boot: { title: 'Volum portbagaj', sub: 'litri, banchetă în poziție normală (fără 1959, nu există cifră comparabilă)', unit: 'l',
      labels: labs.slice(1), names: names.slice(1),
      series: [{ name: 'Liftback', cls: 'a', vals: G.slice(1).map(function (g) { return g.boot; }) },
               { name: 'Combi', cls: 'b', vals: G.slice(1).map(function (g) { return g.cboot; }) }] },
    power: { title: 'Cea mai puternică versiune', sub: 'cai putere, la finalul generației (RS sau echivalent)', unit: 'CP', labels: labs, names: names,
      series: [{ name: 'Putere maximă', cls: 'a', vals: G.map(function (g) { return g.hp; }) }] }
  };
  $$('[data-chart]').forEach(function (box) {
    var c = CH[box.getAttribute('data-chart')];
    if (c) chart(box, c);
  });

  /* ---------- instrument de comparare ---------- */
  var drawBox = document.getElementById('cmp-draw');
  if (drawBox) {
    var selA = document.getElementById('cmp-a'), selB = document.getElementById('cmp-b'), kind = 'body';
    [selA, selB].forEach(function (s) {
      G.forEach(function (g) {
        var o = document.createElement('option'); o.value = g.id; o.textContent = g.name + ' (' + g.years + ')'; s.appendChild(o);
      });
    });
    selA.value = '1996'; selB.value = '2019';
    var note = document.getElementById('cmp-note'), delta = document.getElementById('cmp-delta');
    var mnt = C.mount(drawBox, function () {
      return { items: [{ car: byId(selA.value), kind: kind, cls: 'ol-a' }, { car: byId(selB.value), kind: kind, cls: 'ol-b' }],
        mode: 'overlay', align: 'front', ruler: true, label: 'Contururile celor două generații suprapuse, la scară' };
    });
    function hOf(g) { return kind === 'estate' && g.combi ? g.combi.H : g.H; }
    function bootOf(g) { return kind === 'estate' ? g.cboot : g.boot; }
    function cell(label, a, b, unit) {
      var d = h('div'), v = (a == null || b == null) ? null : b - a;
      d.appendChild(h('small', null, label));
      d.appendChild(h('b', null, v == null ? '—' : sign(v, unit)));
      d.appendChild(h('span', null, a == null || b == null ? 'fără cifră comparabilă' : fmt(a) + ' → ' + fmt(b) + ' ' + unit));
      return d;
    }
    function update() {
      var a = byId(selA.value), b = byId(selB.value);
      delta.textContent = '';
      delta.appendChild(cell('Lungime', a.L, b.L, 'mm'));
      delta.appendChild(cell('Lățime', a.W, b.W, 'mm'));
      delta.appendChild(cell('Ampatament', a.WB, b.WB, 'mm'));
      delta.appendChild(cell('Înălțime', hOf(a), hOf(b), 'mm'));
      delta.appendChild(cell('Portbagaj', bootOf(a), bootOf(b), 'l'));
      delta.appendChild(cell('Putere maximă', a.hp, b.hp, 'CP'));
      var msg = [];
      if (kind === 'estate' && (!a.combi || !b.combi)) msg.push('Pentru 1959 se desenează berlina, fiindcă nu am cote verificate pentru Combi-ul din acea perioadă.');
      if (a.id === b.id) msg.push('Ai ales aceeași generație de două ori, deci diferențele sunt zero.');
      note.textContent = msg.join(' ');
      $$('[data-g]').forEach(function (c) {
        var id = c.getAttribute('data-g');
        c.classList.toggle('sel-a', id === a.id); c.classList.toggle('sel-b', id === b.id && id !== a.id);
      });
      var la = document.getElementById('lg-a'), lb = document.getElementById('lg-b');
      if (la) la.textContent = a.name + ' (' + a.nav + ')';
      if (lb) lb.textContent = b.name + ' (' + b.nav + ')';
      mnt.redraw();
    }
    [selA, selB].forEach(function (s) { s.addEventListener('change', update); });
    $$('[data-cmp-kind]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        kind = btn.getAttribute('data-cmp-kind');
        $$('[data-cmp-kind]').forEach(function (x) { x.setAttribute('aria-pressed', x === btn ? 'true' : 'false'); });
        update();
      });
    });
    update();
  }
})();
