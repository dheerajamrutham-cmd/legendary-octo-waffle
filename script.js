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
        input.setAttribute('aria-describedby', 'taskHint taskError');
        input.setAttribute('aria-invalid', 'true');
        output.textContent = '';
        input.focus();
        return;
      }
      error.hidden = true; input.setAttribute('aria-describedby', 'taskHint');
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
      if (input.value.trim()) { error.hidden = true; input.setAttribute('aria-describedby', 'taskHint'); input.removeAttribute('aria-invalid'); }
    });
  }
})();


/* ===== v1.1: Display controls, $0 Store + cart, Inaction Report ===== */
(function () {
  'use strict';
  var root = document.documentElement;
  var each = function (sel, fn, scope) { Array.prototype.forEach.call((scope || document).querySelectorAll(sel), fn); };
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: fine */ } }

  var cartDialog = document.getElementById('cart-dialog');
  var cartAnnouncer = document.getElementById('cart-announcer');
  var pageAnnouncer = document.getElementById('page-announcer');
  var announceTimer = null;
  function announce(msg) {
    // The page behind a modal dialog is inert, so speak from inside the dialog when it is open.
    var el = cartDialog && cartDialog.open ? cartAnnouncer : pageAnnouncer;
    if (!el) return;
    window.clearTimeout(announceTimer);
    el.textContent = '';
    announceTimer = window.setTimeout(function () { el.textContent = msg; }, 60);
  }

  /* ---------- Display controls ---------- */
  var themeBtn = document.getElementById('theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function syncTheme() {
    var dark = root.classList.contains('theme-dark');
    if (themeBtn) themeBtn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    if (themeMeta) themeMeta.setAttribute('content', dark ? '#000000' : '#ffffff');
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var dark = root.classList.toggle('theme-dark');
      save('void-theme', dark ? 'dark' : 'light');
      syncTheme();
    });
  }
  syncTheme();

  var sizeBtns = Array.prototype.slice.call(document.querySelectorAll('[data-text-size]'));
  function currentSize() { return root.classList.contains('text-xl') ? 'xl' : root.classList.contains('text-large') ? 'large' : 'default'; }
  function syncSize() {
    var cur = currentSize();
    sizeBtns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-text-size') === cur ? 'true' : 'false'); });
  }
  sizeBtns.forEach(function (b) {
    b.addEventListener('click', function () {
      var s = b.getAttribute('data-text-size');
      root.classList.remove('text-large', 'text-xl');
      if (s !== 'default') root.classList.add('text-' + s);
      save('void-text', s);
      syncSize();
    });
  });
  syncSize();

  /* ---------- $0 Store ---------- */
  var names = {};      // id -> product name
  var picked = {};     // id -> quantity chosen on the product card
  var cart = {};       // id -> quantity in cart
  var order = [];      // ids in the order they were added

  function plural(n, word) { return n + ' ' + word + (n === 1 ? '' : 's'); }
  function cartCount() { var n = 0; for (var k in cart) n += cart[k]; return n; }

  each('.product', function (p) {
    var id = p.getAttribute('data-id');
    var name = p.getAttribute('data-name');
    var out = p.querySelector('.qty-value');
    names[id] = name;
    picked[id] = 1;
    function setPicked(n) {
      if (n < 1) { announce('Quantity cannot go below 1. Even nothing has limits.'); return; }
      if (n > 99) { announce('99 is the most nothing we can carry.'); return; }
      picked[id] = n;
      out.textContent = String(n);
      announce(name + ', quantity ' + n + '.');
    }
    p.querySelector('.qty-dec').addEventListener('click', function () { setPicked(picked[id] - 1); });
    p.querySelector('.qty-inc').addEventListener('click', function () { setPicked(picked[id] + 1); });
    p.querySelector('.add-to-cart').addEventListener('click', function () {
      if (!cart[id]) order.push(id);
      cart[id] = (cart[id] || 0) + picked[id];
      renderCart();
      announce('Added ' + picked[id] + ' ' + name + ' to cart. Cart has ' + plural(cartCount(), 'item') + '. Total $0.00.');
    });
  });

  var cartList = document.getElementById('cart-items');
  var cartEmpty = document.getElementById('cart-empty');
  var cartTotal = document.getElementById('cart-total');
  var checkout = document.getElementById('checkout-form');
  var confirmBox = document.getElementById('order-confirm');
  var closeCartBtn = document.getElementById('close-cart');
  var cartOpener = null;

  function makeButton(visible, hiddenSuffix, cls, label) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.textContent = visible;
    if (label) b.setAttribute('aria-label', label);
    if (hiddenSuffix) {
      var s = document.createElement('span');
      s.className = 'sr-only';
      s.textContent = hiddenSuffix;
      b.appendChild(s);
    }
    return b;
  }

  function itemRow(id) {
    var li = document.createElement('li');
    li.className = 'cart-item';
    li.setAttribute('data-id', id);
    var info = document.createElement('div');
    var nm = document.createElement('p');
    nm.className = 'cart-name';
    nm.textContent = names[id];
    var meta = document.createElement('p');
    meta.className = 'meta cart-meta';
    info.appendChild(nm);
    info.appendChild(meta);
    var actions = document.createElement('div');
    actions.className = 'cart-actions';
    var dec = makeButton('−', '', 'qty-btn', 'Decrease ' + names[id]);
    var inc = makeButton('+', '', 'qty-btn', 'Increase ' + names[id]);
    var rm = makeButton('Remove', ': ' + names[id], 'link-button');
    dec.addEventListener('click', function () {
      if (cart[id] <= 1) { removeItem(id); return; }
      cart[id] -= 1; renderCart();
      announce(names[id] + ', quantity ' + cart[id] + '. Total $0.00.');
    });
    inc.addEventListener('click', function () {
      if (cart[id] >= 99) { announce('99 is the most nothing we can carry.'); return; }
      cart[id] += 1; renderCart();
      announce(names[id] + ', quantity ' + cart[id] + '. Total $0.00.');
    });
    rm.addEventListener('click', function () { removeItem(id); });
    actions.appendChild(dec);
    actions.appendChild(inc);
    actions.appendChild(rm);
    li.appendChild(info);
    li.appendChild(actions);
    return li;
  }

  function removeItem(id) {
    var idx = order.indexOf(id);
    delete cart[id];
    order.splice(idx, 1);
    renderCart();
    announce(names[id] + ' removed. Cart has ' + plural(cartCount(), 'item') + '. Total $0.00.');
    // Keep keyboard focus somewhere sensible: the next item's Remove button, else the Close Cart button.
    var next = cartList.querySelectorAll('.cart-item')[Math.min(idx, order.length - 1)];
    var target = next ? next.querySelector('.link-button') : closeCartBtn;
    if (target) target.focus();
  }

  function renderCart() {
    var n = cartCount();
    each('.cart-count', function (s) { s.textContent = String(n); });
    // Update rows in place so focus is never lost.
    each('.cart-item', function (li) { if (!cart[li.getAttribute('data-id')]) li.parentNode.removeChild(li); }, cartList);
    order.forEach(function (id) {
      var li = cartList.querySelector('.cart-item[data-id="' + id + '"]');
      if (!li) { li = itemRow(id); cartList.appendChild(li); }
      li.querySelector('.cart-meta').textContent = 'Quantity ' + cart[id] + ' · $0.00';
    });
    cartEmpty.hidden = n > 0;
    cartList.hidden = n === 0;
    cartTotal.textContent = 'Total: $0.00 for ' + plural(n, 'item');
    if (confirmBox.hidden) checkout.hidden = n === 0;
  }

  function openCart(btn) {
    if (!cartDialog) return;
    cartOpener = btn;
    if (cartCount() > 0) { confirmBox.hidden = true; }
    renderCart();
    if (typeof cartDialog.showModal === 'function') cartDialog.showModal(); else cartDialog.setAttribute('open', '');
    closeCartBtn.focus();
  }
  function closeCart() {
    if (typeof cartDialog.close === 'function') cartDialog.close(); else cartDialog.removeAttribute('open');
  }
  if (cartDialog) {
    each('.cart-button', function (b) { b.addEventListener('click', function () { openCart(b); }); });
    closeCartBtn.addEventListener('click', closeCart);
    cartDialog.addEventListener('close', function () {
      if (cartOpener && document.contains(cartOpener)) cartOpener.focus();
    });
    cartDialog.addEventListener('click', function (e) { if (e.target === cartDialog) closeCart(); });
    document.getElementById('continue-nothing').addEventListener('click', function () {
      confirmBox.hidden = true;
      closeCart();
    });
    renderCart();
  }

  /* ---------- $0 Checkout ---------- */
  function setError(input, errorEl, show) {
    errorEl.hidden = !show;
    if (show) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', errorEl.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  }
  if (checkout) {
    var coName = document.getElementById('co-name');
    var coEmail = document.getElementById('co-email');
    var nameErr = document.getElementById('co-name-error');
    var emailErr = document.getElementById('co-email-error');
    var emailOk = function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); };
    checkout.addEventListener('submit', function (e) {
      e.preventDefault();
      var badName = !coName.value.trim();
      var badEmail = !emailOk(coEmail.value.trim());
      setError(coName, nameErr, badName);
      setError(coEmail, emailErr, badEmail);
      if (badName || badEmail) {
        (badName ? coName : coEmail).focus();   // focus the first field with an error; its message is read with it
        return;
      }
      // Success: empty the cart, show the confirmation and move focus to it.
      cart = {}; order = [];
      checkout.reset();
      checkout.hidden = true;
      confirmBox.hidden = false;
      renderCart();
      confirmBox.focus();
    });
    coName.addEventListener('input', function () { if (coName.value.trim()) setError(coName, nameErr, false); });
    coEmail.addEventListener('input', function () { if (emailOk(coEmail.value.trim())) setError(coEmail, emailErr, false); });
  }

  /* ---------- Report: tabs (manual activation) ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function selectTab(tab) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(t.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
    });
  }
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { selectTab(t); });          // Enter, Space, click, VoiceOver and Voice Control
    t.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      else if (e.key === 'Home') next = tabs[0];
      else if (e.key === 'End') next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        tabs.forEach(function (x) { x.tabIndex = x === next ? 0 : -1; });
        next.focus();
      }
    });
    t.addEventListener('blur', function () {
      // If focus leaves the tab list without activating, Tab should return to the selected tab.
      window.setTimeout(function () {
        if (tabs.indexOf(document.activeElement) === -1) {
          tabs.forEach(function (x) { x.tabIndex = x.getAttribute('aria-selected') === 'true' ? 0 : -1; });
        }
      }, 0);
    });
  });
  if (tabs.length) selectTab(tabs[0]);

  /* ---------- Report: sortable table ---------- */
  var table = document.getElementById('inaction-table');
  var sortStatus = document.getElementById('sort-status');
  if (table) {
    var headers = Array.prototype.slice.call(table.querySelectorAll('thead th'));
    headers.forEach(function (th, col) {
      var btn = th.querySelector('button');
      btn.addEventListener('click', function () {
        var dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending';
        headers.forEach(function (h) { h.removeAttribute('aria-sort'); });
        th.setAttribute('aria-sort', dir);
        var body = table.tBodies[0];
        var rows = Array.prototype.slice.call(body.rows);
        rows.sort(function (a, b) {
          var x = parseFloat(a.cells[col].getAttribute('data-value'));
          var y = parseFloat(b.cells[col].getAttribute('data-value'));
          var q = parseFloat(a.cells[0].getAttribute('data-value')) - parseFloat(b.cells[0].getAttribute('data-value'));
          var d = x === y ? q : x - y;               // ties keep quarter order
          return dir === 'ascending' ? d : (x === y ? q : -d);
        });
        rows.forEach(function (r) { body.appendChild(r); });
        var label = btn.textContent.trim();
        var note = (label === 'Revenue' || label === 'Features Shipped') ? ' Every value is zero, so nothing moved. As intended.' : '';
        sortStatus.textContent = '';
        window.setTimeout(function () { sortStatus.textContent = 'Table sorted by ' + label + ', ' + dir + '.' + note; }, 60);
      });
    });
  }

  /* ---------- Report: accordions ---------- */
  each('.accordion-trigger', function (b) {
    var panel = document.getElementById(b.getAttribute('aria-controls'));
    b.setAttribute('aria-expanded', 'false');
    if (panel) panel.hidden = true;                  // open by default without JavaScript
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      if (panel) panel.hidden = open;
    });
  });
})();
