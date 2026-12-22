/* motoare.js · filtrul după combustibil */
(function () {
  'use strict';
  var btns = Array.prototype.slice.call(document.querySelectorAll('[data-fuel-btn]'));
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var f = b.getAttribute('data-fuel-btn');
      btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      Array.prototype.forEach.call(document.querySelectorAll('.eng tbody tr'), function (r) {
        r.hidden = f !== 'all' && r.getAttribute('data-fuel') !== f;
      });
      Array.prototype.forEach.call(document.querySelectorAll('[data-eng]'), function (s) {
        s.querySelector('.table-wrap').hidden = !s.querySelector('tbody tr:not([hidden])');
        s.querySelector('.empty').hidden = !!s.querySelector('tbody tr:not([hidden])');
      });
    });
  });
})();
