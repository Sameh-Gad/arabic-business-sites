/* درج قائمة الموبايل — سلوك واحد لكل صفحات المجموعة
   يفتح فوق الصفحة بخلفية معتمة، ويقفل من: زر الإقفال، الضغط على الخلفية،
   زر الرجوع في المتصفح/الموبايل، ومفتاح Escape. */
(function () {
  'use strict';
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');
  if (!burger || !nav) return;

  var scrim = document.getElementById('scrim');
  var closeBtn = document.getElementById('navClose');
  var isOpen = false;
  var pushed = false;

  function isMobile() { return window.matchMedia('(max-width: 820px)').matches; }

  function show() {
    if (isOpen) return;
    isOpen = true;
    burger.setAttribute('aria-expanded', 'true');
    burger.setAttribute('aria-label', 'اقفل القائمة');
    nav.classList.add('is-open');
    document.body.classList.add('nav-open');
    if (scrim) {
      scrim.hidden = false;
      requestAnimationFrame(function () { scrim.classList.add('is-in'); });
    }
    try {
      history.pushState({ drawer: true }, '');
      pushed = true;
    } catch (e) { pushed = false; }
    var target = closeBtn || nav.querySelector('a, button');
    if (target) target.focus();
  }

  function hide(fromPop) {
    if (!isOpen) return;
    isOpen = false;
    burger.setAttribute('aria-expanded', 'false');
    burger.setAttribute('aria-label', 'افتح القائمة');
    nav.classList.remove('is-open');
    document.body.classList.remove('nav-open');
    if (scrim) {
      scrim.classList.remove('is-in');
      scrim.hidden = true;
    }
    if (!fromPop && pushed && history.state && history.state.drawer) {
      pushed = false;
      history.back();
    } else {
      pushed = false;
    }
  }

  burger.addEventListener('click', function () {
    if (isOpen) { hide(); burger.focus(); } else { show(); }
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', function () { hide(); burger.focus(); });
  }

  if (scrim) {
    scrim.addEventListener('click', function () { hide(); burger.focus(); });
  }

  nav.addEventListener('click', function (e) {
    if (e.target.closest('a') && isMobile()) hide(true);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen) { hide(); burger.focus(); }
  });

  window.addEventListener('popstate', function () {
    if (isOpen) hide(true);
  });

  window.addEventListener('resize', function () {
    if (!isMobile() && isOpen) hide(true);
  });
})();
