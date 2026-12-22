/* extra.js · temă, bară de progres, mașina timpului */
(function () {
  'use strict';
  var root = document.documentElement, row = document.querySelector('.top-row');
  function stored() { try { return localStorage.getItem('tema'); } catch (e) { return null; } }
  if (stored()) root.setAttribute('data-theme', stored());
  if (row) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'theme-btn';
    var dark = function () {
      var t = root.getAttribute('data-theme');
      return t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
    };
    var label = function () { b.textContent = dark() ? 'Mod luminos' : 'Mod întunecat'; };
    b.addEventListener('click', function () {
      var next = dark() ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('tema', next); } catch (e) {}
      label();
    });
    label(); row.appendChild(b);
  }
  var bar = document.createElement('div'); bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  addEventListener('scroll', function () {
    var max = root.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, scrollY / max) : 0) + ')';
  }, { passive: true });

  var range = document.getElementById('tm-range'), D = window.OCTAVIA, C = window.OctaviaCar;
  if (!range || !D || !C) return;
  var G = D.gens, name = document.getElementById('tm-name'), stats = document.getElementById('tm-stats'), go = document.getElementById('tm-link');
  var maxL = Math.max.apply(null, G.map(function (g) { return g.L; }));
  var maxH = Math.max.apply(null, G.map(function (g) { return g.H; }));
  var m = C.mount(document.getElementById('tm-draw'), function () {
    var g = G[+range.value];
    return { items: [{ car: g }], common: { L: maxL, H: maxH }, pad: { l: 120, r: 120, t: 80, b: 100 }, label: g.name + ', siluetă la scară' };
  });
  function update() {
    var g = G[+range.value];
    name.textContent = g.name + ' · ' + g.years;
    range.setAttribute('aria-valuetext', name.textContent);
    stats.textContent = '';
    [['Lungime', C.fmt(g.L) + ' mm'], ['Ampatament', C.fmt(g.WB) + ' mm'], ['Putere maximă', g.hp + ' CP'],
     ['Portbagaj liftback', g.boot ? g.boot + ' l' : 'fără cifră']].forEach(function (x) {
      var d = document.createElement('div'), s = document.createElement('small'), v = document.createElement('b');
      s.textContent = x[0]; v.textContent = x[1]; d.appendChild(s); d.appendChild(v); stats.appendChild(d);
    });
    go.href = g.href; go.textContent = 'Deschide pagina ' + g.name + ' →';
    m.redraw();
  }
  range.addEventListener('input', update);
  update();
})();
