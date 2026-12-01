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
    'Admin-Create-Widget.dc.html'
  ];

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

  window.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[data-canvas-from]');
    if (!a) return;
    var target = decodeURIComponent(a.getAttribute('href') || '').split('/').pop().split('#')[0];
    if (!/\.dc\.html$/.test(target)) return;
    if (PAGES.indexOf(target) === -1) {
      var name = target.replace(/^Admin-/, '').replace(/\.dc\.html$/, '').replace(/-/g, ' ');
      toast(name + ' isn’t part of this mockup yet');
      return;
    }
    location.href = target;
  }, true);
})();
