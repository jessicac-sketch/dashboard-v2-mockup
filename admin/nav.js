/* Page-to-page navigation for the standalone export.
   The design tool's link layer (in dashboard.js / widgets.js) rewrites a link to the
   target page and cancels the click, expecting the design canvas to open it. Outside
   the canvas nothing happens, so this finishes the job. Must load after those scripts
   so this capture listener runs after theirs. */
(function () {
  var PAGES = [
    'Admin-Sign-In.dc.html',
    'Admin-Dashboard.dc.html',
    'Admin-Widgets.dc.html',
    'Admin-Widget-Details.dc.html',
    'Admin-Create-Widget.dc.html',
    'Admin-Weather.dc.html',
    'Admin-News.dc.html',
    'Admin-Feed.dc.html',
    'Dealer-Widgets.dc.html',
    'Dealer-Create-Widget.dc.html',
    'Dealer-Weather.dc.html',
    'Dealer-News.dc.html',
    'Dealer-Feed.dc.html',
    'Admin-Playlists.dc.html',
    'Admin-Playlist-Details.dc.html',
    'Dealer-Playlists.dc.html',
    'Dealer-Playlist-Details.dc.html',
    'Admin-Media-Library.dc.html',
    'Admin-Media-Details.dc.html',
    'Dealer-Media-Library.dc.html',
    'Dealer-Media-Details.dc.html',
    'Admin-Advertisers.dc.html',
    'Admin-Advertiser-Details.dc.html',
    'Admin-Create-Advertiser.dc.html'
  ];
  // Dealer-* pages are the dealer's copies of the widget pages (built by tools/make-dealer-pages.js)
  var IS_DEALER = /Dealer-[^/]*\.dc\.html$/.test(location.pathname);
  var SIDE = IS_DEALER ? 'Dealer-' : 'Admin-';
  // Widgets with their own management page (instead of the shared Widget Details view)
  var OWN_PAGE = { w3: SIDE + 'Weather.dc.html', w25: SIDE + 'News.dc.html', w31: SIDE + 'Feed.dc.html' };

  // Weather has its own management page. The exported Widget Details page opens on
  // Weather, so send it there too.
  if (/Admin-Widget-Details\.dc\.html$/.test(location.pathname)) {
    location.replace('Admin-Weather.dc.html');
    return;
  }

  // "Manage" (or the name link) on Weather / News / Feed → their own page
  window.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-nav]');
    if (!el) return;
    var nav;
    try { nav = JSON.parse(el.getAttribute('data-nav')); } catch (x) { return; }
    if (nav && nav.filter && UNAVAILABLE.indexOf(nav.filter.id) !== -1) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (nav && nav.filter && OWN_PAGE[nav.filter.id]) {
      e.preventDefault();
      e.stopImmediatePropagation();
      location.href = OWN_PAGE[nav.filter.id];
    }
  }, true);

  // Widgets not in scope yet stay on the Widgets page but are greyed out (see fit.css).
  // Make their cards/rows inert so keyboard users can't tab into them either.
  // w5 RSS, w26 Live Stream, w18 Slide, w27 Filler, w28 Image Asset, w29 Video Asset, w30 Script
  var UNAVAILABLE = ['w5', 'w26', 'w18', 'w27', 'w28', 'w29', 'w30'];
  function markUnavailable() {
    var links = document.querySelectorAll('[data-nav]');
    for (var i = 0; i < links.length; i++) {
      var nav;
      try { nav = JSON.parse(links[i].getAttribute('data-nav')); } catch (x) { continue; }
      if (!nav || !nav.filter || UNAVAILABLE.indexOf(nav.filter.id) === -1) continue;
      var box = links[i].closest('.wg-card, .dv-tr');
      if (box && !box.hasAttribute('inert')) {
        box.setAttribute('inert', '');
        box.setAttribute('aria-disabled', 'true');
        box.setAttribute('title', 'Not available yet');
      }
    }
  }
  if (/(Admin|Dealer)-Widgets\.dc\.html$/.test(location.pathname)) {
    document.addEventListener('DOMContentLoaded', function () {
      markUnavailable();
      new MutationObserver(markUnavailable).observe(document.body, { childList: true, subtree: true });
    });
  }

  // Every screen in this mockup is a Super Admin screen. Pages like Create Widget never
  // set the role themselves, so the top bar fell back to the Dealer view.
  if (!/Admin-Sign-In\.dc\.html$/.test(location.pathname)) {
    try { if (window.__dv2mem) window.__dv2mem.setItem('ntvRole', IS_DEALER ? 'dealer' : 'admin'); } catch (x) {}
  }

  function toast(msg) {
    var t = document.getElementById('nav-toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'nav-toast';
      t.setAttribute('role', 'status');
      t.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:10000;' +
        'padding:10px 16px;border-radius:4px;background:#091635;color:#fff;font:600 14px Nunito,system-ui,sans-serif;' +
        'box-shadow:0 6px 10px #0000001a;transition:opacity .2s';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.style.opacity = '1';
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.style.opacity = '0'; }, 2500);
  }

  // In-app links (data-nav) that open another page of this mockup, e.g. a playlist row → Playlist Details.
  // The app keeps the picked item in an in-page store (ntvNav) that a page load wipes, so carry it over.
  var NAV_FILES = { 'DealerPlaylists.dc.html': 'Playlists.dc.html', 'DealerPlaylistDetail.dc.html': 'Playlist-Details.dc.html',
    'DealerMedia.dc.html': 'Media-Library.dc.html', 'DealerMediaDetail.dc.html': 'Media-Details.dc.html',
    'DealerAdvertisers.dc.html': 'Advertisers.dc.html', 'DealerAdvertiserDetail.dc.html': 'Advertiser-Details.dc.html',
    'DealerNewAdvertiser.dc.html': 'Create-Advertiser.dc.html' };
  try {
    var carried = sessionStorage.getItem('ntvNavCarry');
    if (carried && window.__dv2mem) {
      var cn = JSON.parse(carried);
      cn.t = Date.now();
      window.__dv2mem.setItem('ntvNav', JSON.stringify(cn));
    }
    sessionStorage.removeItem('ntvNavCarry');
  } catch (x) {}
  window.addEventListener('click', function (e) {
    var el = e.target && e.target.closest && e.target.closest('[data-nav], a[href]');
    if (!el) return;
    var nav = null;
    try { nav = el.hasAttribute('data-nav') ? JSON.parse(el.getAttribute('data-nav')) : null; } catch (x) { return; }
    // Plain links such as the "Playlist" breadcrumb point at the app's internal page name
    if (!nav) nav = { page: (el.getAttribute('href') || '').split('/').pop().split('#')[0] };
    if (!nav || !NAV_FILES[nav.page]) return;
    var dest = SIDE + NAV_FILES[nav.page];
    e.preventDefault();
    e.stopImmediatePropagation();
    // Some modules exist only on one side (e.g. Advertisers is Super Admin only)
    if (PAGES.indexOf(dest) === -1) { toast(NAV_FILES[nav.page].replace(/\.dc\.html$/, '').replace(/-/g, ' ') + ' isn’t part of this mockup yet'); return; }
    try { sessionStorage.setItem('ntvNavCarry', JSON.stringify({ page: nav.page, filter: nav.filter || null })); } catch (x) {}
    location.href = dest;
  }, true);

  // Dealer top bar → Content › Widgets. The app has no dealer Widgets page in its link map.
  if (IS_DEALER) {
    window.addEventListener('click', function (e) {
      var a = e.target && e.target.closest && e.target.closest('a[href*="AdminWidgets.dc"], a[data-go="AdminWidgets.dc.html"], a[data-to="AdminWidgets.dc.html"]');
      if (!a) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      location.href = 'Dealer-Widgets.dc.html';
    }, true);
  }

  // "Sign in as Dealer": the dealer side only has the Widget module, so land there
  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[data-go="DealerDashboard.dc.html"]');
    if (!a) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    try { if (window.__dv2mem) window.__dv2mem.setItem('ntvRole', 'dealer'); } catch (x) {}
    location.href = 'Dealer-Widgets.dc.html';
  }, true);

  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[data-canvas-from]');
    if (!a) return;
    var target = decodeURIComponent(a.getAttribute('href') || '').split('/').pop().split('#')[0];
    if (!/\.dc\.html$/.test(target)) return;
    // Only the Widget module exists on the dealer side, so signing in as a dealer lands there
    if (target === 'Dealer-Dashboard.dc.html' && /Sign-In\.dc\.html$/.test(location.pathname)) target = 'Dealer-Widgets.dc.html';
    // Top-bar links from a dealer page go to the dealer copy when there is one
    if (IS_DEALER) { var d = target.replace(/^Admin-/, 'Dealer-'); if (PAGES.indexOf(d) !== -1) target = d; }
    if (PAGES.indexOf(target) === -1) {
      var name = target.replace(/^(Admin|Dealer)-/, '').replace(/\.dc\.html$/, '').replace(/-/g, ' ');
      toast(name + ' isn’t part of this mockup yet');
      return;
    }
    location.href = target;
  }, true);
})();
