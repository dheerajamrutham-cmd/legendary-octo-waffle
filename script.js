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


/* ===== v1.3: The Void Magnet — Post to the Void + Do Nothing Timer ===== */
(function () {
  'use strict';
  var SITE_URL = 'https://dheerajamrutham-cmd.github.io/legendary-octo-waffle/';
  var MAX = 200;
  function load(k, fallback) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage off: posts last for this visit */ } }
  function say(el, msg) {
    if (!el) return;
    el.textContent = '';
    window.setTimeout(function () { el.textContent = msg; }, 60);
  }

  /* ---------- Post to the Void ---------- */
  var form = document.getElementById('void-form');
  var feed = document.getElementById('void-feed');
  if (form && feed) {
    var text = document.getElementById('void-text');
    var nameIn = document.getElementById('void-name');
    var err = document.getElementById('void-error');
    var countVis = document.getElementById('void-count-visible');
    var countSr = document.getElementById('void-count-sr');
    var countBox = document.getElementById('void-count');
    var status = document.getElementById('wall-status');
    var nothingBtn = document.getElementById('post-nothing');

    var SEEDS = [
      { id: 's1', author: 'The Void Protocol', text: 'Even a void can meet WCAG 2.1 AA. Zero employees, zero budget, zero excuses.', when: 'Pinned', nods: 404 },
      { id: 's2', author: 'The Vacuum, HR', text: 'Cancelled a meeting about meetings. Productivity unchanged. Morale: silent.', when: '2 min ago', nods: 31 },
      { id: 's3', author: 'Mr. Void, Founder', text: 'Declined the 9 AM standup. Remained seated. Nobody noticed, because nobody works here.', when: '14 min ago', nods: 12 },
      { id: 's4', author: 'Senior Space Occupier', text: 'Eight hours of doing nothing. The screen reader confirmed it: nothing was announced, correctly.', when: '1 h ago', nods: 19 },
      { id: 's5', author: 'Ms. Null, CEO', text: 'Q4 strategy: continue. We have not started yet.', when: 'Yesterday', nods: 7 }
    ];
    var NOTHINGS = [
      'Absolutely nothing. Accomplished in 0.0 seconds.',
      'Refused a meeting that could have been silence.',
      'Posted nothing. Feeling unchanged.',
      'Reached inbox zero by never opening the inbox.',
      'Took a strategic pause. It is still going.',
      'Shipped 0 features. All of them accessible.'
    ];
    var mine = load('void-posts', []);        // [{id, author, text, ts}]
    var nodded = load('void-nods', {});       // id -> true
    var nothingIndex = load('void-nothing-index', 0);

    function rel(ts) {
      var s = Math.max(0, Math.round((Date.now() - ts) / 1000));
      if (s < 60) return 'Just now';
      if (s < 3600) return Math.floor(s / 60) + ' min ago';
      if (s < 86400) return Math.floor(s / 3600) + ' h ago';
      return new Date(ts).toLocaleDateString();
    }
    function excerpt(s) { return s.length > 40 ? s.slice(0, 40).replace(/\s+\S*$/, '') + '…' : s; }
    function nodCount(p) { return (p.nods || 0) + (nodded[p.id] ? 1 : 0); }
    function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }

    function makeBtn(cls, visible, context) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip ' + cls;
      var v = document.createElement('span');
      v.className = 'btn-text';
      v.textContent = visible;
      var h = document.createElement('span');
      h.className = 'sr-only';
      h.textContent = ': ' + context;          // accessible name starts with the visible words (Voice Control)
      b.appendChild(v);
      b.appendChild(h);
      return b;
    }

    function postEl(p, isMine) {
      var li = document.createElement('li');
      li.className = 'post';
      li.tabIndex = -1;
      li.setAttribute('data-id', p.id);
      var meta = document.createElement('p');
      meta.className = 'post-meta';
      var a = document.createElement('span');
      a.className = 'post-author';
      a.textContent = p.author;
      meta.appendChild(a);
      if (isMine) {
        var badge = document.createElement('span');
        badge.className = 'badge';
        badge.textContent = 'You';
        meta.appendChild(badge);
      }
      var time = document.createElement('span');
      time.className = 'post-time';
      time.textContent = isMine ? rel(p.ts) : p.when;
      meta.appendChild(time);
      var body = document.createElement('p');
      body.className = 'post-text';
      body.textContent = p.text;
      var actions = document.createElement('div');
      actions.className = 'post-actions';
      var context = 'post by ' + p.author + ', ' + excerpt(p.text);

      var react = makeBtn('react', 'Nod in Silence (' + nodCount(p) + ')', context);
      react.setAttribute('aria-pressed', nodded[p.id] ? 'true' : 'false');
      react.addEventListener('click', function () {
        if (nodded[p.id]) delete nodded[p.id]; else nodded[p.id] = true;
        save('void-nods', nodded);
        var n = nodCount(p);
        react.setAttribute('aria-pressed', nodded[p.id] ? 'true' : 'false');
        react.querySelector('.btn-text').textContent = 'Nod in Silence (' + n + ')';
        say(status, (nodded[p.id] ? 'You nodded in silence. ' : 'Nod withdrawn. ') + plural(n, 'nod') + '.');
      });
      actions.appendChild(react);

      var copy = makeBtn('copy', 'Copy Post', context);
      copy.addEventListener('click', function () { copyPost(p); });
      actions.appendChild(copy);

      if (isMine) {
        var dissolve = makeBtn('dissolve', 'Dissolve Post', context);
        dissolve.addEventListener('click', function () { dissolvePost(p.id, li); });
        actions.appendChild(dissolve);
      }
      li.appendChild(meta);
      li.appendChild(body);
      li.appendChild(actions);
      return li;
    }

    function render() {
      feed.textContent = '';
      mine.slice().sort(function (x, y) { return y.ts - x.ts; }).forEach(function (p) { feed.appendChild(postEl(p, true)); });
      SEEDS.forEach(function (p) { feed.appendChild(postEl(p, false)); });
    }

    function addPost(author, body) {
      var p = { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), author: author, text: body, ts: Date.now() };
      mine.push(p);
      if (mine.length > 50) mine.shift();
      save('void-posts', mine);
      feed.insertBefore(postEl(p, true), feed.firstChild);
      say(status, 'Posted to the Void as ' + author + '. It is at the top of the feed.');
    }

    function authorName() { var n = nameIn.value.trim(); return n || 'Nobody'; }

    function showError(on) {
      err.hidden = !on;
      if (on) {
        text.setAttribute('aria-invalid', 'true');
        text.setAttribute('aria-describedby', 'void-error void-count');
      } else {
        text.removeAttribute('aria-invalid');
        text.setAttribute('aria-describedby', 'void-count');
      }
    }

    var lastBand = 0;
    function updateCount() {
      var n = text.value.length;
      countVis.textContent = n + ' / ' + MAX;
      countSr.textContent = n + ' of ' + MAX + ' characters used';
      countBox.classList.toggle('near', n >= MAX - 20);
      var band = n >= MAX ? 2 : n >= MAX - 20 ? 1 : 0;   // speak only when crossing into a band, never per keystroke
      if (band > lastBand) say(status, band === 2 ? 'Character limit reached.' : (MAX - n) + ' characters left.');
      lastBand = band;
      if (n && !err.hidden) showError(false);
    }
    text.addEventListener('input', updateCount);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var body = text.value.trim();
      if (!body) { showError(true); text.focus(); return; }
      showError(false);
      addPost(authorName(), body.slice(0, MAX));
      text.value = '';
      updateCount();
    });
    nothingBtn.addEventListener('click', function () {
      showError(false);
      var msg = NOTHINGS[nothingIndex % NOTHINGS.length];
      nothingIndex += 1;
      save('void-nothing-index', nothingIndex);
      addPost(authorName(), msg);
    });

    function copyPost(p) {
      var quote = '“' + p.text + '” — ' + p.author + ', posted to The Void Protocol. Even a Void can be made accessible. ' + SITE_URL;
      function fallback() {
        var ok = false;
        try {
          var ta = document.createElement('textarea');
          ta.value = quote;
          ta.setAttribute('readonly', '');
          ta.setAttribute('aria-hidden', 'true');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          ok = document.execCommand && document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) { ok = false; }
        say(status, ok ? 'Copied post to clipboard.' : 'Copy is not available in this browser. Select the post text to copy it.');
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(quote).then(function () { say(status, 'Copied post to clipboard.'); }, fallback);
      } else {
        fallback();
      }
    }

    function dissolvePost(id, li) {
      var next = li.nextElementSibling;
      mine = mine.filter(function (p) { return p.id !== id; });
      save('void-posts', mine);
      delete nodded[id];
      save('void-nods', nodded);
      li.parentNode.removeChild(li);
      say(status, 'Post dissolved into the Void.');
      if (next) next.focus(); else text.focus();
    }

    render();
    window.setInterval(function () {                // refresh "Just now" labels quietly (not a live region)
      Array.prototype.forEach.call(feed.querySelectorAll('.post'), function (li) {
        var p = mine.filter(function (m) { return m.id === li.getAttribute('data-id'); })[0];
        if (p) li.querySelector('.post-time').textContent = rel(p.ts);
      });
    }, 30000);
  }

  /* ---------- Do Nothing Timer ---------- */
  var toggle = document.getElementById('timer-toggle');
  if (toggle) {
    var resetBtn = document.getElementById('timer-reset');
    var timeEl = document.getElementById('timer-time');      // deliberately NOT a live region: it ticks every second
    var rankEl = document.getElementById('timer-rank');
    var bestEl = document.getElementById('timer-best');
    var tStatus = document.getElementById('timer-status');
    var rankItems = document.querySelectorAll('.timer-ranks li');
    var RANKS = [
      { s: 10, text: 'Outperformed 1 standup meeting' },
      { s: 30, text: 'Senior Space Occupier' },
      { s: 60, text: 'Certified Void Master' }
    ];
    var running = false, startedAt = 0, banked = 0, tick = null, reached = 0;
    var best = load('void-best', 0);

    function secs() { return Math.floor((banked + (running ? performance.now() - startedAt : 0)) / 1000); }
    function fmt(s) { var m = Math.floor(s / 60), r = s % 60; return (m < 10 ? '0' : '') + m + ':' + (r < 10 ? '0' : '') + r; }
    function spoken(s) {
      var m = Math.floor(s / 60), r = s % 60, parts = [];
      if (m) parts.push(m + (m === 1 ? ' minute' : ' minutes'));
      parts.push(r + (r === 1 ? ' second' : ' seconds'));
      return parts.join(' ');
    }
    function rankFor(s) { var t = 'Ready to do nothing'; RANKS.forEach(function (r) { if (s >= r.s) t = r.s + 's: ' + r.text; }); return t; }
    function paint() {
      var s = secs();
      timeEl.textContent = fmt(s);
      rankEl.textContent = s === 0 && !running ? 'Ready to do nothing' : (s < RANKS[0].s ? 'Doing nothing…' : rankFor(s));
      Array.prototype.forEach.call(rankItems, function (li, i) { li.classList.toggle('reached', s >= RANKS[i].s); });
      if (s > best) { best = s; bestEl.textContent = fmt(best); }
      var n = 0; RANKS.forEach(function (r) { if (s >= r.s) n++; });
      if (n > reached) {
        reached = n;
        var r = RANKS[n - 1];
        say(tStatus, r.s + ' seconds: ' + r.text + '.');      // milestone: the only thing spoken while running
        save('void-best', best);
      }
    }
    function start() {
      running = true;
      startedAt = performance.now();
      tick = window.setInterval(paint, 250);
      toggle.textContent = 'Pause';
      paint();
      say(tStatus, 'Timer started. You are now doing nothing.');
    }
    function pause() {
      banked += performance.now() - startedAt;
      running = false;
      window.clearInterval(tick);
      paint();
      toggle.textContent = 'Start Doing Nothing';
      save('void-best', best);
      say(tStatus, 'Paused at ' + spoken(secs()) + '. Longest Inertia: ' + spoken(best) + '.');
    }
    toggle.addEventListener('click', function () { if (running) pause(); else start(); });
    resetBtn.addEventListener('click', function () {
      if (running) { running = false; window.clearInterval(tick); }
      banked = 0; reached = 0;
      save('void-best', best);
      toggle.textContent = 'Start Doing Nothing';
      paint();
      say(tStatus, 'Timer reset. Ready to do nothing.');
    });
    window.addEventListener('pagehide', function () { save('void-best', Math.max(best, secs())); });
    bestEl.textContent = fmt(best);
    paint();
  }
})();
