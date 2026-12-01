/* Shared mock data for the Weather widget screens (Admin-Weather + Create/Edit Widget).
   Feeds created or edited in this browser session are kept in sessionStorage so they
   show up in the Weather list. */
(function () {
  var PREVIEW = 'https://widget-api-dev.onrender.com/api/widgets/weather-bug/templates/';

  var templates = [
    ['current-clay-garden', 'Current Clay Garden', 'light'], ['current-clean-cards', 'Current Clean Cards', 'light'],
    ['current-clean-centered-dark', 'Current Clean Centered Dark', 'dark'], ['current-clean-panel-dark', 'Current Clean Panel Dark', 'dark'],
    ['current-clean-split-dark', 'Current Clean Split Dark', 'dark'], ['current-editorial-dark', 'Current Editorial Dark', 'dark'],
    ['current-glass', 'Current Glass', 'light'], ['current-glass-dark', 'Current Glass Dark', 'dark'],
    ['current-glass-split', 'Current Glass Split', 'light'], ['current-observatory-dark', 'Current Observatory Dark', 'dark'],
    ['current-paper-dark', 'Current Paper Dark', 'dark'], ['current-pastel', 'Current Pastel', 'light'],
    ['current-sky-dark', 'Current Sky Dark', 'dark'], ['forecast-columns-dark', 'Forecast Columns Dark', 'dark'],
    ['forecast-departures-dark', 'Forecast Departures Dark', 'dark'], ['forecast-editorial-dark', 'Forecast Editorial Dark', 'dark'],
    ['forecast-list', 'Forecast List', 'light'], ['forecast-outlook', 'Forecast Outlook', 'light'],
    ['forecast-outlook-dark', 'Forecast Outlook Dark', 'dark'], ['forecast-pastel', 'Forecast Pastel', 'light'],
    ['forecast-pixel-dark', 'Forecast Pixel Dark', 'dark'], ['forecast-riso-dark', 'Forecast Riso Dark', 'dark']
  ].map(function (d) {
    return { id: d[0], name: d[1], theme: d[2], kind: d[0].indexOf('forecast') === 0 ? 'forecast' : 'current', img: 'images/templates/' + d[0] + '.jpg' };
  });

  var dealers = [['d1', 'Ibanez Lighting Inc.', '001-IBNLI'], ['d2', '483-Sunset Park Miami', 'JSD-DLR'], ['d3', 'Waffle Inc.', 'DRK-PSY'], ['d4', 'Bebedor Inc.', 'YNKN-BRGR'], ['d5', 'Yunken Burger', 'RNLD'], ['d6', 'Subway Surfer', '487-FL'], ['d7', 'Heartstarter', 'NN-HS'], ['d8', 'Seraph Skin', 'SERAPH']]
    .map(function (d) { return { id: d[0], name: d[1], meta: d[2] }; });

  // src: 'gen' = Generated Weather Feed, 'ext' = Existing Feed URL
  var seed = [
    { id: 'wx-1001', title: 'F.054 General Weather', desc: 'Weather for the Odessa showroom', src: 'gen', dealer: 'd1', zip: '79761', region: 'US', unit: 'F', days: '4', tpl: 'current-clean-cards', brand: 'logo', brandLogo: 'images/sample-logo.svg', brandText: '', created: '2026-11-24T09:12:00' },
    { id: 'wx-1002', title: 'Miami Lobby Forecast', desc: '5-day outlook for the lobby screens', src: 'gen', dealer: 'd2', zip: '33101', region: 'US', unit: 'F', days: '5', tpl: 'forecast-outlook', brand: 'text', brandLogo: '', brandText: '483-Sunset Park Miami', created: '2026-11-21T14:45:00' },
    { id: 'wx-1003', title: 'Waffle Inc. Storefront', desc: '', src: 'ext', dealer: 'd3', url: 'https://weather.waffleinc.example/feed/storefront', tpl: 'current-glass-dark', brand: 'text', brandLogo: '', brandText: 'Waffle Inc.', created: '2026-11-18T11:30:00' },
    { id: 'wx-1004', title: 'Bebedor Patio Weather', desc: 'Outdoor patio display', src: 'gen', dealer: 'd4', zip: '78701', region: 'US', unit: 'F', days: '3', tpl: 'forecast-columns-dark', brand: 'logo', brandLogo: 'images/sample-logo.svg', brandText: '', created: '2026-11-15T16:18:00' },
    { id: 'wx-1005', title: 'Toronto Showroom', desc: 'Current conditions, Celsius', src: 'gen', dealer: 'd7', zip: 'M5V 2T6', region: 'CA', unit: 'C', days: '4', location: 'Toronto, ON', lat: '43.6532', lng: '-79.3832', tpl: 'current-observatory-dark', brand: 'text', brandLogo: '', brandText: 'Heartstarter', created: '2026-11-12T10:05:00' },
    { id: 'wx-1006', title: 'Yunken Burger Drive-Thru', desc: '', src: 'ext', dealer: 'd5', url: 'https://feeds.yunkenburger.example/weather/drive-thru', tpl: 'forecast-list', brand: 'logo', brandLogo: 'images/sample-logo.svg', brandText: '', created: '2026-11-09T13:22:00' },
    { id: 'wx-1007', title: 'Seraph Skin Front Desk', desc: 'Calm look for the spa lobby', src: 'gen', dealer: 'd8', zip: '90210', region: 'US', unit: 'F', days: '4', tpl: 'current-pastel', brand: 'text', brandLogo: '', brandText: 'Seraph Skin', created: '2026-11-05T08:50:00' },
    { id: 'wx-1008', title: 'Subway Surfer Station 4', desc: '', src: 'ext', dealer: 'd6', url: 'https://screens.subwaysurfer.example/wx/station-4', tpl: 'forecast-pixel-dark', brand: 'text', brandLogo: '', brandText: 'Subway Surfer', created: '2026-10-30T15:33:00' },
    { id: 'wx-1009', title: 'Ibanez Warehouse Forecast', desc: 'Loading dock screen', src: 'gen', dealer: 'd1', zip: '79762', region: 'US', unit: 'F', days: '5', tpl: 'forecast-riso-dark', brand: 'logo', brandLogo: 'images/sample-logo.svg', brandText: '', created: '2026-10-26T12:15:00' },
    { id: 'wx-1010', title: 'Sunset Park Pool Deck', desc: '', src: 'gen', dealer: 'd2', zip: '33139', region: 'US', unit: 'F', days: '4', tpl: 'current-glass', brand: 'text', brandLogo: '', brandText: '483-Sunset Park Miami', created: '2026-10-21T09:40:00' }
  ];

  var KEY = 'ntvWeatherFeeds';
  function load() {
    try { var raw = sessionStorage.getItem(KEY); if (raw) { var arr = JSON.parse(raw); if (Array.isArray(arr)) return arr; } } catch (x) {}
    return seed.slice();
  }
  function save(list) { try { sessionStorage.setItem(KEY, JSON.stringify(list)); } catch (x) {} }

  window.WX = {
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
    },
    remove: function (id) { save(load().filter(function (f) { return f.id !== id; })); }
  };
})();
