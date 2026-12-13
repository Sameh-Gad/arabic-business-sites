/* بيت الكرم — سكربت الصفحة (جافاسكريبت عادي بدون مكتبات) */
(function () {
  'use strict';

  /* ---------- سنة الفوتر ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- ظل الهيدر عند التمرير ---------- */
  var hdr = document.getElementById('hdr');
  if (hdr) {
    var onScroll = function () {
      hdr.classList.toggle('is-stuck', window.scrollY > 8);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- قائمة الموبايل ---------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  if (burger && nav) {
    var setNav = function (open) {
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'اقفل القائمة' : 'افتح القائمة');
      nav.classList.toggle('is-open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) {
        var first = nav.querySelector('a');
        if (first) first.focus();
      }
    };

    burger.addEventListener('click', function () {
      setNav(burger.getAttribute('aria-expanded') !== 'true');
    });

    nav.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.matchMedia('(max-width: 820px)').matches) {
        setNav(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        burger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && burger.getAttribute('aria-expanded') === 'true') {
        setNav(false);
      }
    });
  }

  /* ---------- تبويبات المنيو ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));

  if (tabs.length) {
    var select = function (tab) {
      tabs.forEach(function (t) {
        var isSel = t === tab;
        t.setAttribute('aria-selected', String(isSel));
        t.tabIndex = isSel ? 0 : -1;
        var panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) {
          panel.classList.toggle('is-active', isSel);
          if (isSel) panel.removeAttribute('hidden');
          else panel.setAttribute('hidden', '');
        }
      });
    };

    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowLeft') next = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowRight') next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') next = tabs[0];
        if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) {
          e.preventDefault();
          select(next);
          next.focus();
        }
      });
    });
  }

  /* ---------- عارض الصور ---------- */
  var lb = document.getElementById('lb');
  var lbImg = document.getElementById('lbImg');
  var items = Array.prototype.slice.call(document.querySelectorAll('.gal__item'));

  if (lb && lbImg && items.length) {
    var current = 0;

    var show = function (i) {
      current = (i + items.length) % items.length;
      var btn = items[current];
      var img = btn.querySelector('img');
      lbImg.src = btn.getAttribute('data-full');
      lbImg.alt = img ? img.alt : '';
    };

    var open = function (i) {
      show(i);
      if (typeof lb.showModal === 'function') lb.showModal();
      else lb.setAttribute('open', '');
    };

    items.forEach(function (btn, i) {
      btn.addEventListener('click', function () { open(i); });
    });

    document.getElementById('lbClose').addEventListener('click', function () { lb.close(); });
    document.getElementById('lbPrev').addEventListener('click', function () { show(current + 1); });
    document.getElementById('lbNext').addEventListener('click', function () { show(current - 1); });

    lb.addEventListener('click', function (e) {
      if (e.target === lb) lb.close();
    });

    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(current + 1);
      if (e.key === 'ArrowRight') show(current - 1);
    });
  }

  /* ---------- تمييز اليوم الحالي في المواعيد ---------- */
  var hours = document.getElementById('hours');
  if (hours) {
    var today = new Date().getDay();
    var rows = hours.querySelectorAll('tr[data-day]');
    Array.prototype.forEach.call(rows, function (row) {
      if (Number(row.getAttribute('data-day')) === today) {
        row.classList.add('is-today');
      }
    });
  }

  /* ---------- ظهور تدريجي عند التمرير ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.story__txt,.story__fig,.sec-head,.tabs,.menu__note,.gal__item,.card,.cta-card,.visit__fig');

  if (!reduce && 'IntersectionObserver' in window) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal'); });

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }
})();
