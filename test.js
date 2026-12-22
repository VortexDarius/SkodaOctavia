/* test.js · „Ce Octavia ți se potrivește?” */
(function () {
  'use strict';
  var box = document.getElementById('test');
  if (!box) return;
  var IDS = ['1959', '1996', '2004', '2012', '2019'];
  /* fiecare răspuns: [text, puncte pentru 1959, 1996, 2004, 2012, 2019, etichetă] */
  var Q = [
    ['Pentru ce ai folosi mașina?', [
      ['Plimbări de weekend și întâlniri de mașini clasice', 5, 1, 0, 0, 0],
      ['Drumuri zilnice, cu cheltuieli mici', 0, 3, 3, 1, 0],
      ['Drumuri lungi, cu familia', 0, 0, 2, 3, 2],
      ['Mai mult prin oraș', 0, 0, 1, 2, 3]]],
    ['Ce buget ai, cu aproximație?', [
      ['Cât mai mic', 0, 4, 2, 0, 0],
      ['Mediu', 0, 0, 3, 3, 0],
      ['Mare, vreau ceva nou', 0, 0, 0, 1, 5],
      ['Contează povestea, nu prețul', 4, 1, 0, 0, 0]]],
    ['Ce contează cel mai mult pentru tine?', [
      ['Simplitatea, să fie ușor de reparat', 3, 4, 1, 0, 0],
      ['Spațiul din portbagaj', 0, 0, 1, 2, 3],
      ['Siguranța și tehnologia', 0, 0, 0, 2, 4],
      ['Să fie rapidă', 0, 0, 2, 3, 2, 'sport']]],
    ['Ce combustibil preferi?', [
      ['Benzină', 1, 1, 1, 1, 1, 'benzina'],
      ['Diesel', 0, 2, 2, 2, 1, 'diesel'],
      ['Hibrid plug-in', 0, 0, 0, 0, 5, 'hibrid'],
      ['Nu contează', 0, 0, 0, 0, 0]]],
    ['Cum arată ecranul ideal din bord?', [
      ['Fără ecran, doar ace și butoane', 4, 3, 1, 0, 0],
      ['Un radio bun e de ajuns', 0, 2, 3, 0, 0],
      ['Un ecran mediu cu navigație', 0, 0, 0, 4, 1],
      ['Ecrane mari, cât mai multe funcții', 0, 0, 0, 0, 4]]]
  ];
  var INFO = {
    '1959': { n: 'Octavia clasică', why: 'Ai gust pentru mașinile cu poveste. Tracțiune spate, forme rotunde și mecanică simplă.', benzina: '1,2 litri Touring Sport, 50 CP', alta: 'Se vinde greu și piesele se găsesc greu, deci e mai mult un proiect de pasionat.' },
    '1996': { n: 'Octavia I', why: 'Vrei ceva simplu, încăpător și ieftin de întreținut.', benzina: '1.6 MPI, 102 CP', diesel: '1.9 TDI, 90 sau 110 CP', sport: 'RS 1.8 T, 180 CP', alta: 'La vârsta ei, starea exemplarului contează mai mult decât motorul.' },
    '2004': { n: 'Octavia II', why: 'Cauți echilibrul dintre preț, spațiu și dotări.', benzina: '1.6 MPI, 102 CP', diesel: '1.9 TDI, 105 CP', sport: 'RS 2.0 TFSI, 200 CP', alta: 'Verifică istoricul de service înainte de cumpărare.' },
    '2012': { n: 'Octavia III', why: 'Vrei o mașină mai modernă, spațioasă și bună la drum lung.', benzina: '1.4 TSI, 150 CP', diesel: '2.0 TDI, 150 CP', sport: 'RS 245, 245 CP', alta: 'Cere istoricul de service și verifică reviziile la cutia DSG.' },
    '2019': { n: 'Octavia IV', why: 'Vrei tehnologie nouă, siguranță și cel mai mare portbagaj.', benzina: '1.5 TSI, 150 CP', diesel: '2.0 TDI, 150 CP', sport: 'RS 2.0 TSI, 265 CP', hibrid: 'iV 1.4 TSI plug-in, 204 CP', alta: 'Hibridul plug-in are rost mai ales dacă îl poți încărca des.' }
  };
  var i, pts, tags;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function button(txt, fn) { var b = el('button', 'btn', txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function start() { i = 0; pts = [0, 0, 0, 0, 0]; tags = []; ask(); }
  function ask() {
    box.textContent = '';
    box.appendChild(el('div', 'quiz-meta', 'Întrebarea ' + (i + 1) + ' din ' + Q.length));
    box.appendChild(el('h2', null, Q[i][0]));
    var list = el('div', 'opts');
    Q[i][1].forEach(function (o) {
      var b = el('button', null, o[0]); b.type = 'button';
      b.addEventListener('click', function () {
        for (var k = 0; k < 5; k++) pts[k] += o[k + 1];
        if (o[6]) tags.push(o[6]);
        i++; if (i < Q.length) ask(); else done();
      });
      list.appendChild(b);
    });
    box.appendChild(list);
  }
  function done() {
    var best = 0;
    for (var k = 1; k < 5; k++) if (pts[k] >= pts[best]) best = k;
    var id = IDS[best], g = INFO[id], has = function (t) { return tags.indexOf(t) >= 0; };
    var motor = has('hibrid') && g.hibrid ? g.hibrid : has('sport') && g.sport ? g.sport : has('diesel') && g.diesel ? g.diesel : g.benzina;
    box.textContent = '';
    box.appendChild(el('div', 'quiz-meta', 'Rezultatul tău'));
    box.appendChild(el('h2', null, g.n));
    box.appendChild(el('p', null, g.why));
    var p = el('p'); p.appendChild(el('strong', null, 'Motor propus: ')); p.appendChild(document.createTextNode(motor)); box.appendChild(p);
    box.appendChild(el('p', 'muted', g.alta));
    var row = el('div', 'btns'), a = el('a', 'btn', 'Vezi pagina ' + g.n);
    a.href = 'octavia-' + id + '.html';
    var again = button('Reia testul', start); again.className = 'btn ghost';
    row.appendChild(a); row.appendChild(again); box.appendChild(row);
  }
  start();
})();
