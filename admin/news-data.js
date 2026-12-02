/* Shared mock data for the News widget screens (Admin-News + Create/Edit Widget).
   Feeds created or edited in this browser session are kept in sessionStorage so they
   show up in the News list. Mirrors weather-data.js. */
(function () {
  var PREVIEW = 'https://widget-api-dev.onrender.com/api/widgets/news-feed/templates/';

  var templates = [['digital-paper', 'Digital Paper', 'dark'], ['split-editorial', 'Split Editorial', 'light'], ['ticker-band', 'Ticker Band', 'dark']]
    .map(function (d) { return { id: d[0], name: d[1], theme: d[2], kind: 'news', img: 'images/templates/news/' + d[0] + '.jpg' }; });

  var dealers = (window.WX && window.WX.dealers) || [['d1', 'Ibanez Lighting Inc.', '001-IBNLI'], ['d2', '483-Sunset Park Miami', 'JSD-DLR'], ['d3', 'Waffle Inc.', 'DRK-PSY'], ['d4', 'Bebedor Inc.', 'YNKN-BRGR'], ['d5', 'Yunken Burger', 'RNLD'], ['d6', 'Subway Surfer', '487-FL'], ['d7', 'Heartstarter', 'NN-HS'], ['d8', 'Seraph Skin', 'SERAPH']]
    .map(function (d) { return Array.isArray(d) ? { id: d[0], name: d[1], meta: d[2] } : d; });

  // src: 'gen' = Generated News Feed (RSS), 'ext' = Existing Feed URL
  var seed = [
    { id: 'nw-2001', title: 'Valley Courier Headlines', desc: 'Local stories for the showroom lobby', src: 'gen', dealer: 'd1', rss: 'https://www.valleycourier.com/feed', results: '5', trans: '8', loop: '9', tpl: 'digital-paper', created: '2026-11-25T10:20:00' },
    { id: 'nw-2002', title: 'Miami Business Wire', desc: '', src: 'gen', dealer: 'd2', rss: 'https://www.miamibusinesswire.example/rss', results: '3', trans: '10', loop: '6', tpl: 'split-editorial', created: '2026-11-22T15:05:00' },
    { id: 'nw-2003', title: 'Waffle Inc. Community News', desc: 'Partner news screen', src: 'ext', dealer: 'd3', url: 'https://news.waffleinc.example/screens/community', tpl: 'ticker-band', created: '2026-11-19T09:45:00' },
    { id: 'nw-2004', title: 'Austin Morning Brief', desc: '', src: 'gen', dealer: 'd4', rss: 'https://www.austinbrief.example/feed.xml', results: '4', trans: '8', loop: '9', tpl: 'ticker-band', created: '2026-11-16T07:30:00' },
    { id: 'nw-2005', title: 'Toronto Local Desk', desc: 'Front desk headline rotation', src: 'gen', dealer: 'd7', rss: 'https://www.torontolocal.example/rss', results: '3', trans: '12', loop: '5', tpl: 'split-editorial', created: '2026-11-11T13:10:00' },
    { id: 'nw-2006', title: 'Yunken Burger Promo Desk', desc: '', src: 'ext', dealer: 'd5', url: 'https://feeds.yunkenburger.example/news/promos', tpl: 'digital-paper', created: '2026-11-06T11:55:00' },
    { id: 'nw-2007', title: 'Seraph Wellness Journal', desc: 'Spa lobby reading', src: 'gen', dealer: 'd8', rss: 'https://journal.seraphskin.example/feed', results: '2', trans: '15', loop: '4', tpl: 'split-editorial', created: '2026-10-29T16:40:00' },
    { id: 'nw-2008', title: 'Ibanez Industry Updates', desc: 'Trade news for the warehouse', src: 'ext', dealer: 'd1', url: 'https://news.ibanezlighting.example/screens/industry', tpl: 'ticker-band', created: '2026-10-24T10:05:00' }
  ];

  var KEY = 'ntvNewsFeeds';
  function load() {
    try { var raw = sessionStorage.getItem(KEY); if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) return arr; } } catch (x) {}
    return seed.slice();
  }
  function save(list) { try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (x) {} }

  window.NEWS = {
    templates: templates,
    dealers: dealers,
    tpl: function (id) { return templates.filter(function (t) { return t.id === id; })[0]; },
    dealer: function (id) { return dealers.filter(function (d) { return d.id === id; })[0]; },
    previewUrl: function (tplId) { return PREVIEW + encodeURIComponent(tplId) + '/preview'; },
    feeds: load,
    feed: function (id) { return load().filter(function (f) { return f.id === id; })[0]; },
    upsert: function (feed) {
      var list = load(), i = list.map(function (f) { return f.id; }).indexOf(feed.id);
      if (i === -1) list.unshift(feed); else list[i] = feed;
      save(list);
      return feed;
    }
  };
})();
