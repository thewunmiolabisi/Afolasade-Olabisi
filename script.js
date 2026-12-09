(function () {
  'use strict';

  /* The design is a 1440px desktop layout. On narrower screens, shrink it to fit the width. */
  var stage = document.getElementById('stage');
  function fit() {
    var w = document.documentElement.clientWidth;
    stage.style.zoom = w < 1440 ? String(w / 1440) : '';
  }
  fit();
  window.addEventListener('resize', fit);

  /* Design experiments: 8 slides, each with its own previous/next arrows (first has no previous, last has no next). */
  var carousel = document.getElementById('carousel');
  if (!carousel) return;
  var section = document.getElementById('experiments');
  var slides = Array.prototype.slice.call(carousel.querySelectorAll('.slide'));
  var index = 0;

  function show(i) {
    index = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach(function (s, n) {
      var on = n === index;
      s.hidden = !on;
      s.classList.toggle('is-active', on);
    });
    section.setAttribute('data-slide', String(index + 1));
  }

  carousel.addEventListener('click', function (e) {
    var btn = e.target.closest('.carousel__btn');
    if (!btn) return;
    show(index + Number(btn.getAttribute('data-dir')));
    var next = slides[index].querySelector('.carousel__btn--' + (btn.getAttribute('data-dir') === '1' ? 'next' : 'prev')) ||
               slides[index].querySelector('.carousel__btn');
    if (next) next.focus({ preventScroll: true });
  });
})();
/* Linked from index.html after script.js.
   Places I've worked: every workplace starts folded.
   - Hover a workplace: it opens like a dropdown, and folds again when the pointer leaves.
   - Click a workplace: it stays open (pinned). Click the heading again to fold it.
   Safe even if older accordion code is still in script.js (this takes over the click first). */
(function () {
  'use strict';
  var CLOSE_DELAY = 120;
  var items = [];

  Array.prototype.forEach.call(document.querySelectorAll('.wh'), function (wh) {
    var btn = wh.querySelector('.wh__btn');
    var body = btn && document.getElementById(btn.getAttribute('aria-controls'));
    if (!btn || !body) return;
    var s = { btn: btn, pinned: false, hovering: false, dismissed: false, timer: null };

    function isOpen() { return s.pinned || (s.hovering && !s.dismissed); }
    s.render = function () {
      var open = isOpen();
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      body.hidden = !open;
    };
    s.click = function () {
      if (isOpen()) {
        if (s.pinned) { s.pinned = false; if (s.hovering) s.dismissed = true; }
        else { s.pinned = true; }
      } else {
        s.pinned = true; s.dismissed = false;
      }
      s.render();
    };

    wh.addEventListener('mouseenter', function () {
      clearTimeout(s.timer);
      s.hovering = true;
      s.render();
    });
    wh.addEventListener('mouseleave', function () {
      s.hovering = false;
      s.dismissed = false;
      clearTimeout(s.timer);
      s.timer = setTimeout(s.render, CLOSE_DELAY);
    });
    items.push(s);
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.wh__btn') : null;
    if (!btn) return;
    for (var i = 0; i < items.length; i++) {
      if (items[i].btn === btn) { e.stopPropagation(); items[i].click(); return; }
    }
  }, true);
})();