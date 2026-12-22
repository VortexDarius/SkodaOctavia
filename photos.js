/* photos.js · poze de pe Wikimedia Commons, cu autor și licență citite automat.
   Ca să schimbi o poză, pune aici numele exact al fișierului de pe commons.wikimedia.org. */
(function () {
  'use strict';
  var PHOTOS = {
    '1959': ['Škoda Octavia 985 IAA 2019 JM 0340.jpg', '2010-07-30 Skoda Octavia Combi (1959 - 1971) (2).jpg', 'Skoda Octavia, Ostrava March 1992.jpg'],
    '1996': ['Škoda Octavia I.JPG', 'Dark red Škoda Octavia I.JPG'],
    '2004': ['Škoda Octavia II.JPG', 'Škoda Octavia II Heck.JPG', 'Skoda Octavia II Combi Facelift.JPG'],
    '2012': ['2013 Skoda Octavia III RS (Typ 5E) 2.0 TSI Rio-Rot-Metallic Vorderansicht Nockalmstrasse.JPG', 'Skoda Octavia III..jpg', 'Skoda Octavia III Facelift 03.jpg'],
    '2019': ['Skoda Octavia IV liftback.jpg', 'Skoda Octavia IV liftback 2.jpg', 'Škoda Octavia IV Combi Facelift IMG 9434.jpg']
  };
  var NAMES = { '1959': 'Octavia clasică', '1996': 'Octavia I', '2004': 'Octavia II', '2012': 'Octavia III', '2019': 'Octavia IV' };
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function link(href, txt) { var a = el('a', null, txt); a.href = href; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function page(f) { return 'https://commons.wikimedia.org/wiki/' + encodeURIComponent(('File:' + f).replace(/ /g, '_')); }
  function plain(html) { return (new DOMParser().parseFromString(html || '', 'text/html').body.textContent || '').trim(); }

  var wanted = {};
  $$('[data-photo]').forEach(function (b) { wanted[b.getAttribute('data-photo')] = 1; });
  $$('[data-gallery]').forEach(function (b) { wanted[b.getAttribute('data-gallery')] = 1; });
  var files = [];
  Object.keys(wanted).forEach(function (g) { (PHOTOS[g] || []).forEach(function (f) { files.push(f); }); });
  if (!files.length) return;

  /* starea de bază: linkuri către Commons, înlocuite de poze când se încarcă */
  $$('[data-gallery]').forEach(function (box) {
    var g = box.getAttribute('data-gallery'), wrap = el('div', 'gallery-fallback');
    wrap.appendChild(el('p', null, 'Pozele nu s-au încărcat aici. Le poți vedea pe Wikimedia Commons:'));
    var ul = el('ul');
    (PHOTOS[g] || []).forEach(function (f, i) { var li = el('li'); li.appendChild(link(page(f), NAMES[g] + ', poza ' + (i + 1))); ul.appendChild(li); });
    wrap.appendChild(ul); box.appendChild(wrap);
  });

  function credit(p) {
    var c = el('span');
    c.appendChild(document.createTextNode('Foto: ' + (p.author || 'vezi pagina fișierului') + (p.license ? ', ' + p.license : '') + ' · '));
    c.appendChild(link(p.page, 'Wikimedia Commons'));
    return c;
  }

  var lb, lbImg, lbText, list = [], at = 0;
  function show(i) {
    at = (i + list.length) % list.length;
    var p = list[at];
    lbImg.src = p.src; lbImg.alt = p.alt;
    lbText.textContent = p.alt + '. '; lbText.appendChild(credit(p));
  }
  function open(items, i) {
    if (!lb) {
      lb = el('dialog', 'lb'); lbImg = el('img'); lb.appendChild(lbImg);
      var bar = el('div', 'lb-bar'); lbText = el('p'); bar.appendChild(lbText);
      [['← Înapoi', function () { show(at - 1); }], ['Înainte →', function () { show(at + 1); }], ['Închide', function () { lb.close(); }]].forEach(function (x) {
        var b = el('button', null, x[0]); b.type = 'button'; b.addEventListener('click', x[1]); bar.appendChild(b);
      });
      lb.appendChild(bar); document.body.appendChild(lb);
      lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') show(at - 1); if (e.key === 'ArrowRight') show(at + 1); });
      lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    }
    list = items; show(i); lb.showModal();
  }

  function paint(info) {
    function photosOf(g) {
      return (PHOTOS[g] || []).filter(function (f) { return info[f]; }).map(function (f, i) {
        var p = info[f]; p.alt = NAMES[g] + ', poza ' + (i + 1); return p;
      });
    }
    function put(box, p) {
      var img = new Image();
      img.alt = p.alt; img.decoding = 'async';
      img.onload = function () {
        box.appendChild(img);
        var fig = box.closest('figure');
        var cap = fig && fig.querySelector('figcaption');
        if (cap) { cap.textContent = ''; cap.appendChild(credit(p)); }
      };
      img.src = p.src;
    }
    $$('[data-photo]').forEach(function (box) {
      var p = photosOf(box.getAttribute('data-photo'))[0];
      if (p) put(box, p);
    });
    $$('[data-gallery]').forEach(function (box) {
      var items = photosOf(box.getAttribute('data-gallery'));
      if (!items.length) return;
      var grid = el('div', 'gallery');
      items.forEach(function (p, i) {
        var fig = el('figure', 'photo'), b = el('button'), img = el('img'), cap = el('figcaption', 'credit');
        b.type = 'button'; b.setAttribute('aria-label', 'Mărește: ' + p.alt);
        img.src = p.src; img.alt = p.alt; img.loading = 'lazy';
        b.appendChild(img); b.addEventListener('click', function () { open(items, i); });
        cap.appendChild(credit(p)); fig.appendChild(b); fig.appendChild(cap); grid.appendChild(fig);
      });
      box.textContent = ''; box.appendChild(grid);
    });
  }

  var url = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=url%7Cextmetadata&iiurlwidth=1280&titles=' +
    encodeURIComponent(files.map(function (f) { return 'File:' + f; }).join('|'));
  fetch(url).then(function (r) { return r.json(); }).then(function (data) {
    var info = {}, back = {};
    (data.query.normalized || []).forEach(function (n) { back[n.to] = n.from; });
    Object.keys(data.query.pages).forEach(function (k) {
      var pg = data.query.pages[k], ii = pg.imageinfo && pg.imageinfo[0];
      if (!ii) return;
      var name = (back[pg.title] || pg.title).replace(/^File:/, ''), m = ii.extmetadata || {};
      info[name] = { src: ii.thumburl || ii.url, page: ii.descriptionurl || page(name),
        author: plain(m.Artist && m.Artist.value), license: m.LicenseShortName && m.LicenseShortName.value };
    });
    paint(info);
  }).catch(function () { /* rămân desenele și linkurile */ });
})();
