/* Татьяна Здобнова — общий скрипт: меню, год, анимации, форма обратной связи.
   Кроссбраузерно: ES5-совместимые конструкции, addEventListener с фолбэком. */
(function () {
  'use strict';

  document.documentElement.className = document.documentElement.className.replace(/\bno-js\b/, 'js');

  /* ---------- Мобильное меню ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.className.indexOf('open') !== -1;
      nav.className = open ? 'main-nav' : 'main-nav open';
      toggle.setAttribute('aria-expanded', open ? 'false' : 'true');
      toggle.setAttribute('aria-label', open ? 'Открыть меню' : 'Закрыть меню');
    });
  }

  /* ---------- Текущий год в подвале ---------- */
  var yearEl = document.getElementById('year');
  if (yearEl) { yearEl.innerHTML = String(new Date().getFullYear()); }

  /* ---------- Появление блоков при скролле ---------- */
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.className += ' on';
          io.unobserve(entries[i].target);
        }
      }
    }, { threshold: 0.12 });
    var blocks = document.querySelectorAll('.manifesto, .fact, .row, .g-item, .card, .pub-row, .timeline li, .about-photo');
    for (var j = 0; j < blocks.length; j++) {
      blocks[j].className += ' reveal';
      io.observe(blocks[j]);
    }
  } else {
    document.documentElement.className += ' no-anim';
  }

  /* ---------- Форма обратной связи ----------
     Как активировать приём писем без сервера (замените TODO):
     1) В CONFIG ниже впишите e-mail Татьяны.
     2) Соберите сайт и отправьте тестовое сообщение из формы.
     3) На почту придёт письмо от FormSubmit — подтвердите активацию один раз.
     Если e-mail не заполнен, форма откроет почтовую программу (mailto). */
  var CONFIG = {
    email: '',            /* TODO: e-mail для приёма сообщений, например t.zdobnova@example.com */
    subjectPrefix: '[Сайт] '
  };

  var form = document.getElementById('form');
  if (!form) { return; }

  var status = document.getElementById('form-status');
  function say(text, ok) {
    if (!status) { return; }
    status.innerHTML = text;
    status.className = 'form-status ' + (ok ? 'ok' : 'err');
  }

  function val(id) {
    var el = document.getElementById(id);
    return el ? el.value.replace(/^\s+|\s+$/g, '') : '';
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name = val('f-name');
    var contact = val('f-contact');
    var topic = val('f-topic');
    var message = val('f-msg');

    if (!name || !contact || !message) {
      say('Пожалуйста, заполните имя, контакт и сообщение.', false);
      return;
    }

    var subject = CONFIG.subjectPrefix + topic + ' — ' + name;
    var body = 'Имя: ' + name + '\nКонтакт: ' + contact + '\nТема: ' + topic + '\n\n' + message;

    if (CONFIG.email) {
      /* Отправка через бесплатный сервис FormSubmit (без регистрации) */
      var data = new FormData();
      data.append('name', name);
      data.append('contact', contact);
      data.append('topic', topic);
      data.append('message', message);
      data.append('_subject', subject);
      data.append('_captcha', 'false');

      say('Отправляю…', true);
      fetch('https://formsubmit.co/' + CONFIG.email, {
        method: 'POST',
        body: data,
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          say('Спасибо, сообщение отправлено! Отвечу в ближайшие дни.', true);
          form.reset();
        } else {
          say('Не удалось отправить. Попробуйте написать на почту напрямую.', false);
        }
      }).catch(function () {
        fallback();
      });
    } else {
      fallback();
    }

    function fallback() {
      /* Резервный путь: открыть почтовую программу с готовым письмом */
      var href = 'mailto:' + CONFIG.email +
        '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(body);
      window.location.href = href;
      say('Открылась почтовая программа — отправьте готовое письмо (или напишите в ВКонтакте).', true);
    }
  });
})();

/* ==== ГЛАВНАЯ: тикер, счётчики ==== */
(function () {
  var reduced = window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Бегущая строка после героя — вставляется без правки HTML
  var hero = document.querySelector('.hero-full');
  if (hero && !document.querySelector('.ticker-band')) {
    var words = ['журналист', 'редактор', 'автор вопросов',
                 'путешественница', 'автор текстов'];
    var seq = '';
    for (var i = 0; i < 4; i++) {
      for (var j = 0; j < words.length; j++) {
        seq += '<span>' + words[j] + '</span><span class="dot">·</span>';
      }
    }
    var band = document.createElement('div');
    band.className = 'ticker-band';
    band.setAttribute('aria-hidden', 'true');
    band.innerHTML = '<div class="ticker-track">' + seq + seq + '</div>';
    hero.parentNode.insertBefore(band, hero.nextSibling);
  }

  // Цифры в блоке фактов считают вверх при появлении
  var nums = document.querySelectorAll('.fact-num');
  function animateNum(el) {
    var m = el.textContent.match(/(\d+)(\+?)/);
    if (!m) return;
    var target = parseInt(m[1], 10);
    var suffix = m[2] || '';
    var start = null, dur = 1400;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      p = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * p) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && !reduced && 'requestAnimationFrame' in window) {
    var io = new IntersectionObserver(function (entries) {
      for (var k = 0; k < entries.length; k++) {
        if (entries[k].isIntersecting) {
          animateNum(entries[k].target);
          io.unobserve(entries[k].target);
        }
      }
    }, { threshold: 0.4 });
    for (var n = 0; n < nums.length; n++) io.observe(nums[n]);
  }
})();

/* ==== ФОРМА: отправка на почту ==== */
(function () {
  var EMAIL = 'media.lcg@gmail.com';
  var form = document.getElementById('form');
  if (!form) return;

  // Пересоздаём форму без старых обработчиков и вешаем свой
  var fresh = form.cloneNode(true);
  form.parentNode.replaceChild(fresh, form);
  form = fresh;

  var status = document.getElementById('form-status');
  function show(text) { if (status) status.textContent = text; }

  function mailtoFallback() {
    var name = form.querySelector('#f-name').value.trim();
    var contact = form.querySelector('#f-contact').value.trim();
    var topic = form.querySelector('#f-topic').value;
    var msg = form.querySelector('#f-msg').value.trim();
    var subject = 'С сайта: ' + topic + (name ? ' — ' + name : '');
    var body = 'Имя: ' + name + '\nКонтакт: ' + contact +
               '\nТема: ' + topic + '\n\n' + msg;
    window.location.href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);
    show('Откроется почтовая программа — останется нажать «Отправить».');
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var name = form.querySelector('#f-name');
    var contact = form.querySelector('#f-contact');
    var msg = form.querySelector('#f-msg');
    if (!name.value.trim() || !contact.value.trim() || !msg.value.trim()) {
      show('Заполните, пожалуйста, имя, контакт и сообщение.');
      return;
    }

    var action = form.getAttribute('action') || '';
    if (action.indexOf('PLACEHOLDER') !== -1) { mailtoFallback(); return; }

    show('Отправляю…');
    fetch(action, {
      method: 'POST',
      headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: name.value.trim(),
        contact: contact.value.trim(),
        topic: form.querySelector('#f-topic').value,
        message: msg.value.trim()
      })
    }).then(function (res) {
      if (res.ok) { form.reset(); show('Спасибо! Сообщение ушло — отвечу в ближайшие дни.'); }
      else { mailtoFallback(); }
    }).catch(mailtoFallback);
  });
})();
