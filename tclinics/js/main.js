/* عيادة النور للأسنان — سكربت الصفحة (جافاسكريبت عادي بدون مكتبات) */
(function () {
  'use strict';

  var WA = '201000000000'; /* ← بدّل رقم الواتساب هنا */

  /* ---------- سنة الفوتر ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- ظل الهيدر ---------- */
  var hdr = document.getElementById('hdr');
  if (hdr) {
    var onScroll = function () { hdr.classList.toggle('is-stuck', window.scrollY > 8); };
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
      if (e.target.closest('a') && window.matchMedia('(max-width: 820px)').matches) setNav(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        setNav(false);
        burger.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 820 && burger.getAttribute('aria-expanded') === 'true') setNav(false);
    });
  }

  /* ---------- تمييز اليوم في جدول المواعيد ---------- */
  var today = new Date().getDay();
  var rows = document.querySelectorAll('.hours tr[data-day]');
  Array.prototype.forEach.call(rows, function (row) {
    if (Number(row.getAttribute('data-day')) === today) row.classList.add('is-today');
  });

  /* ---------- حالة العيادة (مفتوح / مغلق) ---------- */
  var pill = document.getElementById('statusPill');
  var statusTxt = document.getElementById('statusTxt');
  if (pill && statusTxt) {
    var now = new Date();
    var mins = now.getHours() * 60 + now.getMinutes();
    var openAt = 10 * 60;
    var closeAt = (today === 4 ? 18 : 21) * 60; /* الخميس بيقفل 6 */
    var isOpen = today !== 5 && mins >= openAt && mins < closeAt;
    statusTxt.textContent = isOpen ? pill.getAttribute('data-open') : pill.getAttribute('data-closed');
    pill.classList.toggle('is-closed', !isOpen);
  }

  /* ---------- فورم الحجز ---------- */
  var form = document.getElementById('bookForm');
  if (form) {
    var fields = {
      name: { el: document.getElementById('fName'), err: document.getElementById('errName') },
      phone: { el: document.getElementById('fPhone'), err: document.getElementById('errPhone') },
      service: { el: document.getElementById('fService'), err: document.getElementById('errService') },
      day: { el: document.getElementById('fDay'), err: document.getElementById('errDay') },
      time: { el: document.getElementById('fTime'), err: document.getElementById('errTime') }
    };
    var okBox = document.getElementById('formOk');

    var setError = function (key, msg) {
      var f = fields[key];
      var wrap = f.el.closest('.field');
      if (msg) {
        f.err.textContent = msg;
        f.el.setAttribute('aria-invalid', 'true');
        if (wrap) wrap.classList.add('has-error');
      } else {
        f.err.textContent = '';
        f.el.removeAttribute('aria-invalid');
        if (wrap) wrap.classList.remove('has-error');
      }
    };

    var cleanPhone = function (v) {
      return String(v).replace(/[\s\-()]/g, '').replace(/^\+?966/, '0').replace(/^\+?20/, '0');
    };

    var validate = function () {
      var firstBad = null;

      var name = fields.name.el.value.trim();
      if (name.length < 3) {
        setError('name', 'اكتب الاسم بالكامل (3 حروف على الأقل).');
        firstBad = firstBad || fields.name.el;
      } else setError('name', '');

      var phone = cleanPhone(fields.phone.el.value);
      if (!/^05[0-9]{8}$/.test(phone)) {
        setError('phone', 'اكتب رقم جوال سعودي صحيح يبدأ بـ 05، مثال 0551234567.');
        firstBad = firstBad || fields.phone.el;
      } else setError('phone', '');

      if (!fields.service.el.value) {
        setError('service', 'اختر الخدمة المطلوبة.');
        firstBad = firstBad || fields.service.el;
      } else setError('service', '');

      if (!fields.day.el.value) {
        setError('day', 'اختر اليوم المناسب لك.');
        firstBad = firstBad || fields.day.el;
      } else setError('day', '');

      if (!fields.time.el.value) {
        setError('time', 'اختار الفترة.');
        firstBad = firstBad || fields.time.el;
      } else setError('time', '');

      return firstBad;
    };

    Object.keys(fields).forEach(function (k) {
      fields[k].el.addEventListener('input', function () {
        if (fields[k].err.textContent) setError(k, '');
      });
      fields[k].el.addEventListener('change', function () {
        if (fields[k].err.textContent) setError(k, '');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (okBox) okBox.textContent = '';

      var bad = validate();
      if (bad) {
        bad.focus();
        return;
      }

      var note = document.getElementById('fNote').value.trim();
      var lines = [
        'أهلاً عيادة النور، عايز أحجز موعد.',
        'الاسم: ' + fields.name.el.value.trim(),
        'الجوال: ' + cleanPhone(fields.phone.el.value),
        'الخدمة: ' + fields.service.el.value,
        'اليوم المفضل: ' + fields.day.el.value,
        'الفترة: ' + fields.time.el.value
      ];
      if (note) lines.push('ملاحظات: ' + note);

      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');

      if (okBox) okBox.textContent = 'تم تجهيز الرسالة. لو صفحة الواتساب ما فتحتش، اضغط على زرار الواتساب الأخضر تحت.';
    });
  }

  /* ---------- ظهور تدريجي ---------- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var targets = document.querySelectorAll('.hero__txt,.hero__fig,.sec-head,.svc,.doctor__fig,.doctor__txt,.form,.hours-card,.quote,.acc,.endcta__in');

  if (!reduce && 'IntersectionObserver' in window) {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('reveal'); });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
    Array.prototype.forEach.call(targets, function (el) { io.observe(el); });
  }
})();
