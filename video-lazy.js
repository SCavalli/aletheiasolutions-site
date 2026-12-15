/* Фоновые видео ниже первого экрана (15.12). В разметке без autoplay и с preload="none" — браузер их
   не качает. Постер всегда виден фоном контейнера, поэтому без JS просто остаётся кадр 0.
   Скрипт запускает видео, когда блок подходит к экрану, и ставит на паузу, когда ушёл (батарея).
   reduced-motion / нет IO — ничего не делает: видео скрыто CSS, остаётся постер. */
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var vids = [].slice.call(document.querySelectorAll('video[data-lazy-play]'));
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      else if (!v.paused) v.pause();
    });
  }, { rootMargin: '200px 0px' });
  vids.forEach(function (v) { io.observe(v); });
})();
