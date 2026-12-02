/* Shared mock data for the Feed widget screens (Admin-Feed + Create/Edit Widget).
   A Feed widget just frames something: a URL (Filler, Image Asset, Video Asset, Live Stream)
   or, for the Widget feed type, the code pasted into it. No templates.
   Feeds created or edited in this browser session are kept in sessionStorage. Mirrors weather-data.js. */
(function () {
  // [id, label, icon, colour]
  var types = [
    ['filler', 'Filler', 'rectangle-history', '#586176'],
    ['image', 'Image Asset', 'image', '#17AAA3'],
    ['video', 'Video Asset', 'film', '#FF7900'],
    ['live', 'Live Stream', 'video', '#E73535'],
    ['widget', 'Widget', 'code', '#6855D9']
  ].map(function (d) { return { id: d[0], name: d[1], icon: d[2], color: d[3] }; });

  var dealers = (window.WX && window.WX.dealers) || [['d1', 'Ibanez Lighting Inc.', '001-IBNLI'], ['d2', '483-Sunset Park Miami', 'JSD-DLR'], ['d3', 'Waffle Inc.', 'DRK-PSY'], ['d4', 'Bebedor Inc.', 'YNKN-BRGR'], ['d5', 'Yunken Burger', 'RNLD'], ['d6', 'Subway Surfer', '487-FL'], ['d7', 'Heartstarter', 'NN-HS'], ['d8', 'Seraph Skin', 'SERAPH']]
    .map(function (d) { return Array.isArray(d) ? { id: d[0], name: d[1], meta: d[2] } : d; });

  var CLOCK = '<div class="clock">Showroom Open</div>\n<style>\n  body { margin: 0; display: grid; place-items: center; height: 100vh; background: #091635; }\n  .clock { font: 800 64px sans-serif; color: #fff; }\n</style>';

  // ftype: filler | image | video | live | widget. Widget feeds keep their code in `code` instead of `url`.
  var seed = [
    { id: 'fd-3001', title: 'Lobby Filler Loop', desc: 'Default content when nothing is scheduled', ftype: 'filler', dealer: 'd1', url: 'https://drive.google.com/drive/folders/lobby-filler', created: '2026-11-26T09:15:00' },
    { id: 'fd-3002', title: 'Spring Sale Poster', desc: '', ftype: 'image', dealer: 'd2', url: 'https://cdn.ntv360.example/assets/spring-sale.jpg', created: '2026-11-24T14:40:00' },
    { id: 'fd-3003', title: 'Brand Story Video', desc: 'Main showroom wall', ftype: 'video', dealer: 'd3', url: 'https://cdn.ntv360.example/assets/brand-story.mp4', created: '2026-11-21T11:05:00' },
    { id: 'fd-3004', title: 'Grand Opening Live', desc: 'Ribbon cutting stream', ftype: 'live', dealer: 'd4', url: 'https://stream.ntv360.example/live/grand-opening', created: '2026-11-18T16:30:00' },
    { id: 'fd-3005', title: 'Showroom Hours Banner', desc: 'Custom widget from the dealer', ftype: 'widget', dealer: 'd5', url: '', code: CLOCK, created: '2026-11-15T08:20:00' },
    { id: 'fd-3006', title: 'Menu Board Filler', desc: '', ftype: 'filler', dealer: 'd5', url: 'https://yunkenburger.example/screens/menu', created: '2026-11-12T12:00:00' },
    { id: 'fd-3007', title: 'Seraph Skin Promo Clip', desc: 'Spa lobby', ftype: 'video', dealer: 'd8', url: 'https://cdn.ntv360.example/assets/seraph-promo.mp4', created: '2026-11-08T10:45:00' },
    { id: 'fd-3008', title: 'Station 4 Live Cam', desc: '', ftype: 'live', dealer: 'd6', url: 'https://stream.ntv360.example/live/station-4', created: '2026-11-03T07:55:00' },
    { id: 'fd-3009', title: 'Ibanez Product Spotlight', desc: 'New fixtures poster', ftype: 'image', dealer: 'd1', url: 'https://cdn.ntv360.example/assets/ibanez-spotlight.jpg', created: '2026-10-28T09:30:00' },
    { id: 'fd-3010', title: 'Ibanez Install Walkthrough', desc: 'Showroom demo video', ftype: 'video', dealer: 'd1', url: 'https://cdn.ntv360.example/assets/ibanez-install.mp4', created: '2026-10-19T14:10:00' }
  ];

  var KEY = 'ntvFeedFeeds';
  function load() {
    try { var raw = sessionStorage.getItem(KEY); if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) return arr; } } catch (x) {}
    return seed.slice();
  }
  function save(list) { try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (x) {} }

  window.FEED = {
    types: types,
    dealers: dealers,
    type: function (id) { return types.filter(function (t) { return t.id === id; })[0]; },
    dealer: function (id) { return dealers.filter(function (d) { return d.id === id; })[0]; },
    feeds: load,
    feed: function (id) { return load().filter(function (f) { return f.id === id; })[0]; },
    upsert: function (feed) {
      var list = load(), i = list.map(function (f) { return f.id; }).indexOf(feed.id);
      if (i === -1) list.unshift(feed); else list[i] = feed;
      save(list);
      return feed;
    },
    // Opens what the feed shows in a new tab: the URL, or the widget code on its own page
    open: function (f) {
      if (f.ftype === 'widget') {
        var w = window.open('', '_blank');
        if (w) { w.document.open(); w.document.write(f.code || ''); w.document.close(); }
      } else if (f.url) {
        window.open(f.url, '_blank', 'noopener');
      }
    }
  };
})();
