/* Живое демо AI-сотрудника, ред.4. Весь чат виден в HTML сразу (без JS — статичная лента).
   Скрипт проигрывает сцену по кругу, пока блок в кадре: задача печатается в поле ввода →
   сотрудник отвечает → шаги работы идут с индикатором → отчёт собирается построчно, цифры
   досчитываются → короткая пауза → новый круг. reduced-motion / нет IO / ошибка: статичный чат. */
(function () {
  var fig = document.querySelector('[data-demo]');
  if (!fig || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var log = fig.querySelector('.chat-log');
  var input = fig.querySelector('.chat-compose-t');
  var items = [].slice.call(log.children);
  var typing = document.createElement('li');
  typing.className = 'typing';
  typing.setAttribute('aria-hidden', 'true');
  typing.innerHTML = '<i></i><i></i><i></i>';
  var timers = [], visible = false, running = false, armed = false;

  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function settle() {
    clear(); running = false;
    fig.classList.remove('is-playing');
    items.forEach(function (it) { it.classList.add('on'); });
    [].forEach.call(fig.querySelectorAll('[data-step],[data-r]'), function (n) { n.classList.add('on'); });
    [].forEach.call(fig.querySelectorAll('[data-count]'), function (n) { n.textContent = n.getAttribute('data-count'); });
    if (typing.parentNode) typing.parentNode.removeChild(typing);
    if (input) input.textContent = '';
  }
  /* число в строке отчёта досчитывается от нуля; формат (запятые, валюта) сохраняется */
  function count(node, ms) {
    var full = node.getAttribute('data-count');
    var m = full.match(/[\d,]+(\.\d+)?/);
    if (!m) return;
    var target = parseFloat(m[0].replace(/,/g, '')), dec = m[1] ? m[1].length - 1 : 0;
    var t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 4);
      var v = (target * e).toFixed(dec).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      node.textContent = full.replace(m[0], v);
      if (p < 1 && running) requestAnimationFrame(step); else node.textContent = full;
    })(t0);
  }
  function typeInto(text, t) {
    var per = Math.max(18, Math.min(34, 1700 / text.length));
    for (var i = 1; i <= text.length; i++) (function (k) {
      at(t + k * per, function () { input.textContent = text.slice(0, k); });
    })(i);
    return t + text.length * per + 260;
  }
  function play() {
    try {
      clear(); running = true;
      items.forEach(function (it) { it.classList.remove('on'); });
      [].forEach.call(fig.querySelectorAll('[data-step],[data-r]'), function (n) { n.classList.remove('on'); });
      fig.classList.add('is-playing');
      var t = 500;
      items.forEach(function (it) {
        if (it.classList.contains('m-in')) {
          var txt = it.querySelector('p').textContent.replace(/\s+/g, ' ').trim();
          if (input) t = typeInto(txt, t);
          at(t, function () { if (input) input.textContent = ''; it.classList.add('on'); });
          t += 900;
          return;
        }
        at(t, function () { log.appendChild(typing); });
        t += it.classList.contains('m-steps') ? 500 : 950;
        at(t, function () { if (typing.parentNode) log.removeChild(typing); it.classList.add('on'); });
        if (it.classList.contains('m-steps')) {
          [].forEach.call(it.querySelectorAll('[data-step]'), function (s) {
            t += 1050; at(t, function () { s.classList.add('on'); });
          });
          t += 500;
        } else if (it.classList.contains('m-card')) {
          [].forEach.call(it.querySelectorAll('[data-r]'), function (r) {
            t += 380;
            at(t, function () {
              r.classList.add('on');
              var c = r.querySelector('[data-count]'); if (c) count(c, 900);
            });
          });
          t += 1400;
        } else t += 650;
      });
      at(t + 6500, function () {
        running = false;
        if (visible && !document.hidden) { fig.classList.add('is-fading'); at(600, function () { fig.classList.remove('is-fading'); play(); }); }
        else { settle(); armed = true; }
      });
    } catch (e) { settle(); }
  }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      visible = e.isIntersecting;
      if (visible && !running && (!armed || !fig.dataset.played) && !document.hidden) { fig.dataset.played = '1'; armed = false; play(); }
      else if (visible && armed && !running && !document.hidden) { armed = false; play(); }
    });
  }, { threshold: 0.3 });
  io.observe(fig);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && visible && !running) play();
  });
})();
