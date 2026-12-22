/* quiz.js · întrebări din informațiile de pe site */
(function () {
  'use strict';
  var box = document.getElementById('quiz');
  if (!box) return;
  /* primul răspuns este cel corect; ordinea se amestecă la afișare */
  var Q = [
    ['Ce înseamnă în latină numele „Octavia”?', ['A opta', 'A cincea', 'Drum lung', 'Stea'], 'Prima Octavia a fost al optulea model Škoda de după război.'],
    ['În ce an a intrat în producție prima Octavia?', ['1959', '1949', '1964', '1971'], 'Versiunea Combi a venit în 1961.'],
    ['Ce au vândut la început Laurin și Klement?', ['Biciclete', 'Camioane', 'Tractoare', 'Mașini de cusut'], 'Au trecut la motociclete în 1899 și la mașini în 1905.'],
    ['Cu ce grup a fost dezvoltată Octavia din 1996?', ['Volkswagen', 'Renault', 'Fiat', 'General Motors'], 'Volkswagen intrase în acționariatul Škoda în 1991.'],
    ['Pe ce platformă stă Octavia II?', ['PQ35, ca Golf V', 'MQB, ca Golf VII', 'MEB, electrică', 'Șasiu cu tub central'], 'Aceeași platformă a stat și sub Audi A3 (8P).'],
    ['Ce viteză medie a atins un Octavia vRS la Bonneville?', ['Aproximativ 365 km/h', 'Aproximativ 265 km/h', 'Aproximativ 310 km/h', 'Aproximativ 420 km/h'], 'Recordul a fost stabilit în august 2011, cu Richard Meaden la volan.'],
    ['Care a fost primul Škoda pe platforma MQB?', ['Octavia III', 'Octavia II', 'Octavia IV', 'Octavia I'], 'Octavia III a apărut în 2012.'],
    ['Cât de puternică este Octavia RS după facelift-ul din 2024?', ['265 CP', '200 CP', '245 CP', '300 CP'], 'E de peste cinci ori mai puternică decât cea mai puternică versiune din 1959.']
  ];
  var i, score;
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function best() { try { return +localStorage.getItem('quiz-best') || 0; } catch (e) { return 0; } }
  function button(txt, fn) { var b = el('button', 'btn', txt); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function ask() {
    var q = Q[i], opts = q[1].slice();
    for (var k = opts.length - 1; k > 0; k--) { var j = Math.floor(Math.random() * (k + 1)), t = opts[k]; opts[k] = opts[j]; opts[j] = t; }
    box.textContent = '';
    var meta = el('div', 'quiz-meta'); meta.appendChild(el('span', null, 'Întrebarea ' + (i + 1) + ' din ' + Q.length)); meta.appendChild(el('span', null, 'Scor: ' + score));
    box.appendChild(meta); box.appendChild(el('h2', null, q[0]));
    var list = el('div', 'opts'), after = el('div'); after.setAttribute('aria-live', 'polite');
    opts.forEach(function (o) {
      var b = el('button', null, o); b.type = 'button';
      b.addEventListener('click', function () {
        var right = o === q[1][0]; if (right) score++;
        Array.prototype.forEach.call(list.children, function (x) { x.disabled = true; if (x.textContent === q[1][0]) x.classList.add('ok'); });
        if (!right) b.classList.add('no');
        meta.lastChild.textContent = 'Scor: ' + score;
        after.appendChild(el('p', null, (right ? 'Corect. ' : 'Greșit. ') + q[2]));
        after.appendChild(button(i < Q.length - 1 ? 'Următoarea întrebare' : 'Vezi rezultatul', function () { i++; if (i < Q.length) ask(); else done(); }));
      });
      list.appendChild(b);
    });
    box.appendChild(list); box.appendChild(after);
  }
  function done() {
    var record = Math.max(score, best());
    try { localStorage.setItem('quiz-best', record); } catch (e) {}
    box.textContent = '';
    box.appendChild(el('h2', null, 'Ai răspuns corect la ' + score + ' din ' + Q.length));
    box.appendChild(el('p', null, (score === Q.length ? 'Scor maxim. ' : score >= 5 ? 'Bine. ' : 'Mai încearcă. ') + 'Cel mai bun scor al tău: ' + record + ' din ' + Q.length + '.'));
    box.appendChild(button('Joacă din nou', start));
  }
  function start() { i = 0; score = 0; ask(); }
  start();
})();
