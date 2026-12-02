/* Появление по скроллу, ред.4. Контент виден в HTML всегда. Скрипт помечает .rv-wait только то,
   что сейчас НИЖЕ экрана, и снимает метку, когда элемент входит в кадр. Нет IO / reduced-motion — ничего не делает. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = [].slice.call(document.querySelectorAll('[data-rv]'));
  var vh = window.innerHeight;
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach(function (el) {
    if (el.getBoundingClientRect().top > vh * 0.92) { el.classList.add('rv-wait'); io.observe(el); }
  });
  /* печать и «сохранить как PDF» не скроллят: показываем всё сразу */
  window.addEventListener('beforeprint', function () { els.forEach(function (el) { el.classList.add('rv-in'); }); });
})();
