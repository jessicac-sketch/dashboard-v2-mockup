/* Builds the Dealer widget pages from the Super Admin ones, so both stay on the same components.
   Run after changing any Admin widget page:   node tools/make-dealer-pages.js
   The dealer is the one on the Sign In page: Ibanez Lighting Inc. (d1). */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'admin');
const DEALER = 'd1';

function build(name, edits) {
  let s = fs.readFileSync(path.join(dir, 'Admin-' + name + '.dc.html'), 'utf8');
  const rep = (a, b) => {
    const hit = a instanceof RegExp ? a.test(s) : s.indexOf(a) !== -1;
    if (!hit) throw new Error(name + ': missing ' + String(a).slice(0, 80));
    if (a instanceof RegExp) a.lastIndex = 0;
    s = a instanceof RegExp ? s.replace(a, b) : s.split(a).join(b);
  };
  rep('<title>Super Admin · ', '<title>Dealer · ');
  // Links between widget pages stay on the dealer side
  rep(/Admin-(Widgets|Weather|News|Feed|Create-Widget)\.dc(\.|%2E)html/g, 'Dealer-$1.dc$2html');
  edits(rep);
  fs.writeFileSync(path.join(dir, 'Dealer-' + name + '.dc.html'), s);
  console.log('Dealer-' + name + '.dc.html');
}

// Widget list: same page, dealer top bar, and each card counts the dealer's own feeds
build('Widgets', (rep) => {
  rep('{"role":"admin","start":"list"}', '{"role":"dealer","start":"list"}');
  rep('<script src="nav.js"></script>', '<script src="weather-data.js"></script>\n<script src="news-data.js"></script>\n<script src="feed-data.js"></script>\n' +
    '<script>window.__dlrFeeds = function (id) { var st = { w3: window.WX, w25: window.NEWS, w31: window.FEED }[id];' +
    ' return st ? st.feeds().filter(function (f) { return f.dealer === \'' + DEALER + '\'; }).length : 0; };</script>\n<script src="nav.js"></script>');
  rep('$o2.h44 = _w.dealers;', '$o2.h44 = window.__dlrFeeds(_w.id);');
  rep('$o2.h60 = _w.dealers;', '$o2.h60 = window.__dlrFeeds(_w.id);');
  rep('</b> Dealers assigned</span>', '</b> Feeds</span>');
  rep('<div>Dealers Assigned</div>', '<div>Feeds</div>');
});

// Feed list pages: only this dealer's feeds, no Dealer column
['Weather', 'News', 'Feed'].forEach((n) => build(n, (rep) => {
  rep('const all = W ? W.feeds().slice()', "const all = W ? W.feeds().filter((f) => f.dealer === '" + DEALER + "').slice()");
  rep(/\['dealer', 'Dealer', '[^']*', \d+\], /, '');
  rep('<dt>Dealer</dt><dd title="{{ r.dealer }}">{{ r.dealer }}</dd>', '');
  rep(/placeholder="Search feed, dealer(,| or)/, (m, sep) => 'placeholder="Search feed' + (sep === ',' ? ',' : ' or'));
  rep(/r\.dealer \+ ' ' \+ /, '');
}));

// Create / Edit: the dealer is the signed-in one, so there's no dealer picker
build('Create-Widget', (rep) => {
  rep('Name the feed and choose the dealer it belongs to.', 'Name the feed and add a short description.');
  rep("dealer: '', url: '', done: false,", "dealer: '" + DEALER + "', url: '', done: false,");
  rep(/<div class="cw-f"><span class="dv-label">Select Dealer Business Name \*<\/span>[\s\S]*?<\/div><\/sc-if>\n<\/div><\/div>\n/, '');
});
