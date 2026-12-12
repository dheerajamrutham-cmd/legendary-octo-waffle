/* The Void Protocol | script.js
   Hash router, mobile menu, status dialog, Read Nothing, Task Nullifier. No dependencies. */
(function () {
  'use strict';

  var SITE = 'The Void Protocol';
  var views = Array.prototype.slice.call(document.querySelectorAll('[data-view]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-route]'));
  var menuButton = document.getElementById('menu-button');
  var siteNav = document.getElementById('site-nav');
  var firstRender = true;

  /* ---------- Router ---------- */
  function routeFromHash() {
    var h = window.location.hash;
    if (h.indexOf('#/') !== 0) return null;          // e.g. #main-content: not a route
    var id = h.slice(2);
    return views.some(function (v) { return v.id === id; }) ? id : 'home';
  }

  function show(id) {
    var current = null;
    views.forEach(function (v) {
      var on = v.id === id;
      v.hidden = !on;
      if (on) current = v;
    });
    if (!current) return;

    navLinks.forEach(function (a) {
      if (a.getAttribute('data-route') === id) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });

    var title = current.getAttribute('data-title');
    document.title = id === 'home' ? SITE + ' | Absolute Inertia' : title + ' | ' + SITE;

    closeMenu(false);

    if (!firstRender) {
      window.scrollTo(0, 0);
      var h1 = current.querySelector('h1');
      if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); }   // screen readers read the new page title
    }
    firstRender = false;
  }

  function onHash() {
    var id = routeFromHash();
    if (id) show(id);
  }

  if (document.documentElement.classList.contains('js')) {
    window.addEventListener('hashchange', onHash);
    if (routeFromHash()) onHash(); else show('home');
  }

  /* ---------- Mobile menu (disclosure, not a modal) ---------- */
  function closeMenu(returnFocus) {
    if (!menuButton || !siteNav) return;
    siteNav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
    if (returnFocus) menuButton.focus();
  }
  if (menuButton && siteNav) {
    menuButton.addEventListener('click', function () {
      var open = siteNav.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    siteNav.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && siteNav.classList.contains('open')) closeMenu(true);
    });
    siteNav.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu(false);
    });
  }

  /* Same-route clicks do not fire hashchange; still move focus to the page heading. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-route]');
    if (!a) return;
    var id = a.getAttribute('data-route');
    if (routeFromHash() === id || (!routeFromHash() && id === 'home' && window.location.hash === '')) {
      e.preventDefault();
      show(id);
    }
  });

  /* ---------- Status dialog (native <dialog>: focus trap, Esc, inert page) ---------- */
  var dialog = document.getElementById('status-dialog');
  var closeBtn = document.getElementById('close-dialog');
  var lastTrigger = null;

  function openDialog(trigger) {
    if (!dialog) return;
    lastTrigger = trigger || document.activeElement;
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
    if (closeBtn) closeBtn.focus();
  }
  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
  }
  if (dialog) {
    dialog.addEventListener('close', function () {
      if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
    });
    dialog.addEventListener('click', function (e) { if (e.target === dialog) closeDialog(); });
  }
  if (closeBtn) closeBtn.addEventListener('click', closeDialog);
  Array.prototype.forEach.call(document.querySelectorAll('.open-dialog'), function (b) {
    b.addEventListener('click', function () { openDialog(b); });
  });

  var contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      openDialog(contactForm.querySelector('button[type="submit"]'));
    });
  }

  /* ---------- Read Nothing ---------- */
  var nothings = [
    'You have read nothing. Well done.',
    'Nothing was found. It was exactly as long as promised.',
    'There is nothing here. Please do not tell anyone.'
  ];
  var nothingCount = 0;
  Array.prototype.forEach.call(document.querySelectorAll('.read-nothing'), function (btn) {
    btn.addEventListener('click', function () {
      var out = btn.parentNode.querySelector('.nothing');
      if (!out) return;
      out.textContent = '';
      var msg = nothings[nothingCount++ % nothings.length];
      window.setTimeout(function () { out.textContent = msg; }, 50);  // re-trigger live region on repeat clicks
    });
  });

  /* ---------- Task Nullifier ---------- */
  var form = document.getElementById('nullifier-form');
  var input = document.getElementById('taskInput');
  var error = document.getElementById('taskError');
  var output = document.getElementById('aiOutput');
  var replies = [
    'Logic suggests effort. The Void recommends a nap instead.',
    'This ambition has been reviewed and found to be mostly walking. Lie down.',
    'Deconstruction complete. Remaining ambition: 0. Remaining nap: all of it.',
    'Your goal is noble. The Void has scheduled it for never.'
  ];
  var replyIndex = 0;
  var pending = null;

  if (form && input && output) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = input.value.trim();
      window.clearTimeout(pending);

      if (!val) {
        error.hidden = false;
        input.setAttribute('aria-invalid', 'true');
        output.textContent = '';
        input.focus();
        return;
      }
      error.hidden = true;
      input.removeAttribute('aria-invalid');

      output.textContent = 'Processing\u2026';
      pending = window.setTimeout(function () {
        var echo = document.createElement('span');
        echo.className = 'echo';
        echo.textContent = 'Ambition received: \u201C' + val + '\u201D';
        var reply = document.createElement('span');
        reply.textContent = replies[replyIndex++ % replies.length];
        output.textContent = '';
        output.appendChild(echo);
        output.appendChild(reply);
      }, 1000);
    });
    input.addEventListener('input', function () {
      if (input.value.trim()) { error.hidden = true; input.removeAttribute('aria-invalid'); }
    });
  }
})();
