/* Adds "Show Analytics" to Network › Advertisers (Super Admin). It reuses the Hosts page analytics as is:
   the same toggle button, the same chart card (legend, Year and Line/Bar Graph selects, grid, axis
   labels, Comparison tooltip) and the same ranked-list card, inside the Hosts page wrapper class
   (pg-hosts) so the Hosts styles apply unchanged. No custom styles are added.
     - Advertiser Analytics (left): Total and New advertisers per month
     - Categories by State (right): top 10 categories by number of advertisers, for the chosen state

   Like the Dealers analytics, the figures are network-wide sample data (DATA below), not the
   rows of the table. advertisers.js is the design tool build, so this patches it in place.
   Safe to run again.   Run:  node tools/patch-advertiser-analytics.js */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'admin');
const jsPath = path.join(dir, 'advertisers.js');
const cssPath = path.join(dir, 'advertisers.css');
const pagePath = path.join(dir, 'Admin-Advertisers.dc.html');
const MARK = '/*adv-analytics*/';

// ---- sample data --------------------------------------------------------------------------
const CATS = ['Food', 'Retail', 'Automotive', 'Health', 'Real Estate', 'Finance', 'Cafe', 'Insurance', 'Fitness', 'Entertainment', 'Legal', 'Beverage', 'Home'];
const STATES = [['AL', 'Alabama'], ['GA', 'Georgia'], ['FL', 'Florida'], ['TN', 'Tennessee'], ['MS', 'Mississippi'], ['TX', 'Texas']];
// advertisers per state (rows) and category (columns, same order as CATS)
const MATRIX = [
  [18, 12, 10, 9, 7, 6, 5, 5, 4, 3, 2, 3, 2], // AL
  [15, 14, 8, 10, 9, 7, 6, 4, 5, 4, 3, 2, 3], // GA
  [21, 16, 12, 11, 13, 8, 7, 6, 6, 5, 3, 4, 4], // FL
  [11, 9, 7, 6, 5, 4, 4, 3, 3, 2, 2, 2, 1], // TN
  [7, 5, 4, 4, 3, 2, 2, 2, 1, 1, 1, 1, 1], // MS
  [16, 13, 11, 8, 10, 7, 5, 5, 4, 4, 2, 3, 3] // TX
];
// new advertisers added each month
const NEW = {
  2026: [22, 25, 29, 27, 33, 36, 41, 38, 44, 47, 39, 6],
  2025: [12, 14, 15, 13, 18, 19, 21, 20, 23, 25, 22, 17]
};
const DATA = JSON.stringify({ cats: CATS, states: STATES, matrix: MATRIX, fresh: NEW });

// ---- the analytics panel + its toggle button (React, uses the bundle's e / o / ke) ---------
const COMPONENT = `
var AAD=${DATA},AAS={on:!1,subs:[]};
function aaSet(v){AAS.on=v;AAS.subs.forEach(function(f){f(v)})}
function aaUse(){var st=e.useState(AAS.on),v=st[0],sv=st[1];e.useEffect(function(){AAS.subs.push(sv);return function(){AAS.subs=AAS.subs.filter(function(f){return f!==sv})}},[]);return v}
function AdvAnalyticsToggle(){var on=aaUse();return e.createElement(o.Button,{variant:"secondary",size:"xl",iconLeft:"chart-simple",iconRight:on?"angle-up":"angle-down",onClick:function(){aaSet(!AAS.on)}},on?"Hide Analytics":"Show Analytics")}
function AdvAnalytics(){
  var on=aaUse(),ys=e.useState("2026"),year=ys[0],setYear=ys[1],gs=e.useState("Line Graph"),graph=gs[0],setGraph=gs[1],
      hs=e.useState(-1),hover=hs[0],setHover=hs[1],ss=e.useState("All States"),st=ss[0],setSt=ss[1];
  if(!on)return null;
  var Oo=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],D=AAD,sum=function(a){return a.reduce(function(x,y){return x+y},0)};
  var rowTot=D.matrix.map(sum),grand=sum(rowTot),colTot=D.cats.map(function(c,j){return D.matrix.reduce(function(a,r){return a+r[j]},0)});
  /* growth: same calculations and drawing as the Hosts analytics (total line/bars + new line/bars) */
  var y26=D.fresh["2026"],y25=D.fresh["2025"],start=grand-sum(y26)-sum(y25),v=D.fresh[year]||y26,run=year==="2026"?start+sum(y25):start,u=[];
  v.forEach(function(n){run+=n;u.push(run)});
  var maxT=Math.ceil(Math.max.apply(null,u)/100)*100,maxN=Math.ceil(Math.max.apply(null,v)/10)*10;
  var S=820/11,k=function(z){return 50+z*S},E=function(z){return 260-z/maxT*240},M=function(z){return 260-z/maxN*240},
      hp=function(z,g){return z.map(function(f,i){return(i?"L":"M")+k(i).toFixed(1)+" "+g(f).toFixed(1)}).join(" ")};
  var ch={isLine:graph==="Line Graph",isBar:graph==="Bar Graph",step:S.toFixed(1),total:hp(u,E),fresh:hp(v,M),
    grid:[0,1,2,3,4,5].map(function(z){var g=260-z*48;return{y:g,tp:(g/300*100).toFixed(2)+"%",l:Math.round(maxT*z/5)}}),
    months:Oo.map(function(z,g){return{label:z,xp:(k(g)/900*100).toFixed(2)+"%",x:k(g).toFixed(1),hx:(k(g)-S/2).toFixed(1),bx1:(k(g)-15).toFixed(1),bx2:(k(g)+1).toFixed(1),
      ty:E(u[g]).toFixed(1),th:(260-E(u[g])).toFixed(1),ny:M(v[g]).toFixed(1),nh:Math.max(2,260-M(v[g])).toFixed(1),hover:function(){setHover(g)}}})};
  var N=hover,tip=N>=0?{show:!0,x:k(N).toFixed(1),ty:E(u[N]).toFixed(1),ny:M(v[N]).toFixed(1),left:(k(N)/900*100).toFixed(1)+"%",month:Oo[N],total:u[N],fresh:"+"+v[N]}:{show:!1};
  /* categories for the chosen state, ranked like the Hosts "Top Host(s)" list */
  var si=D.states.map(function(s){return s[1]}).indexOf(st),counts=si<0?colTot:D.matrix[si],den=si<0?grand:rowTot[si];
  var list=D.cats.map(function(c,j){return{c:c,n:counts[j]}}).sort(function(a,b){return b.n-a.n}).slice(0,10);
  var h=e.createElement;
  return h("div",{className:"pg-hosts",style:{display:"contents"}},
    h("section",{"aria-label":"Advertiser analytics",style:{display:"grid",gridTemplateColumns:"minmax(0, 2fr) minmax(320px, 1fr)",gap:"20px"}},
      h("div",{className:"dv-card",style:{display:"flex",flexDirection:"column",gap:"12px"}},
        h("div",{className:"dv-between"},
          h("div",null,h("h2",{className:"dv-h3"},"Advertiser Analytics"),h("p",{className:"dv-sub"},"Advertisers added each month")),
          h("div",{className:"dv-row",style:{gap:"10px"}},
            h("div",{className:"dv-row",style:{gap:"16px",fontSize:"14px",fontWeight:"700",marginRight:"14px"}},
              h("span",{className:"dv-row",style:{gap:"6px"}},h("span",{className:"dv-dot",style:{background:"var(--success-main)"}}),"Total Advertiser"),
              h("span",{className:"dv-row",style:{gap:"6px"}},h("span",{className:"dv-dot",style:{background:"var(--info-main)"}}),"New Advertiser")),
            h("div",{style:{width:"210px",flex:"none"}},h(o.Select,{size:"l",placeholder:"Year",options:["2026","2025"],value:year,onChange:function(z){setYear(ke(z));setHover(-1)}})),
            h("div",{style:{width:"210px",flex:"none"}},h(o.Select,{size:"l",options:["Line Graph","Bar Graph"],value:graph,onChange:function(z){setGraph(ke(z))}})))),
        h("div",{style:{position:"relative"},onMouseLeave:function(){setHover(-1)}},
          h("svg",{viewBox:"0 0 900 300",width:"100%",role:"img","aria-label":"Total and new advertisers per month",style:{display:"block",overflow:"visible"}},
            ch.grid.map(function(B,F){return h(e.Fragment,{key:F},h("line",{x1:"50",x2:"870",y1:B.y,y2:B.y,stroke:"#e5e7eb",strokeDasharray:"3 4"}))}),
            ch.months.map(function(B,F){return h(e.Fragment,{key:F},h("line",{x1:B.x,x2:B.x,y1:"20",y2:"260",stroke:"#e5e7eb",strokeDasharray:"3 4"}))}),
            ch.isBar?h(e.Fragment,null,ch.months.map(function(B,F){return h(e.Fragment,{key:F},h("rect",{x:B.bx1,y:B.ty,width:"14",height:B.th,rx:"3",fill:"var(--success-main)"}),h("rect",{x:B.bx2,y:B.ny,width:"14",height:B.nh,rx:"3",fill:"var(--info-main)"}))})):null,
            ch.isLine?h(e.Fragment,null,h("path",{d:ch.total,fill:"none",stroke:"var(--success-main)",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"}),h("path",{d:ch.fresh,fill:"none",stroke:"var(--info-main)",strokeWidth:"4",strokeLinecap:"round",strokeLinejoin:"round"})):null,
            tip.show?h(e.Fragment,null,h("circle",{cx:tip.x,cy:tip.ty,r:"5",fill:"var(--bg-surface)",stroke:"var(--success-main)",strokeWidth:"2"}),h("circle",{cx:tip.x,cy:tip.ny,r:"5",fill:"var(--bg-surface)",stroke:"var(--info-main)",strokeWidth:"2"})):null,
            ch.months.map(function(B,F){return h(e.Fragment,{key:F},h("rect",{x:B.hx,y:"20",width:ch.step,height:"250",fill:"transparent",onMouseEnter:B.hover,style:{cursor:"pointer"}}))})),
          ch.grid.map(function(B,F){return h(e.Fragment,{key:F},h("span",{className:"ax-y",style:{top:B.tp,left:"0",width:"4%"}},B.l))}),
          ch.months.map(function(B,F){return h(e.Fragment,{key:F},h("span",{className:"ax-x",style:{left:B.xp,bottom:"2%"}},B.label))}),
          tip.show?h("div",{style:{position:"absolute",left:tip.left,top:"30%",transform:"translateX(12px)",minWidth:"150px",padding:"12px 16px",borderRadius:"var(--radius-md)",background:"var(--bg-surface)",boxShadow:"var(--shadow-card)",fontSize:"12px",lineHeight:"20px",pointerEvents:"none"}},
            h("p",{style:{margin:"0 0 6px",fontWeight:"600"}},"Comparison"),
            h("div",{className:"dv-between",style:{flexWrap:"nowrap",gap:"20px"}},h("span",{className:"dv-row",style:{gap:"6px"}},h("span",{className:"dv-dot",style:{background:"var(--success-main)"}}),tip.month," total"),h("strong",null,tip.total)),
            h("div",{className:"dv-between",style:{flexWrap:"nowrap",gap:"20px"}},h("span",{className:"dv-row",style:{gap:"6px"}},h("span",{className:"dv-dot",style:{background:"var(--info-main)"}}),tip.month," new"),h("strong",null,tip.fresh))):null)),
      h("div",{className:"dv-card",style:{display:"flex",flexDirection:"column",gap:"10px"}},
        h("div",{className:"dv-row",style:{gap:"14px",marginBottom:"6px"}},h(o.IconTile,{icon:"tag",tone:"success"}),
          h("div",null,h("h2",{className:"dv-h3"},"Categories by State"),h("p",{className:"dv-sub"},"Advertisers in each category."))),
        h("div",{className:"dv-row",style:{gap:"10px"}},
          h("div",{style:{flex:"1 1 0",minWidth:"0"}},h(o.Select,{size:"l",options:["All States"].concat(D.states.map(function(s){return s[1]})),value:st,onChange:function(z){setSt(ke(z))}}))),
        h("div",{className:"hs-top"},list.map(function(B,F){return h(e.Fragment,{key:F},
          h("div",{className:"dv-between",style:{flexWrap:"nowrap",color:"var(--fg-primary)",fontSize:"14px",lineHeight:"24px"}},
            h("span",null,F+1,". ",B.c),
            h("span",null,h("strong",null,B.n)," ",h("span",{className:"dv-sub",style:{display:"inline"}},"Advertiser(s)"))))})))));
}
`;

let s = fs.readFileSync(jsPath, 'utf8');
if (s.indexOf(MARK) === -1) {
  const rep = (a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error('expected 1 match, found ' + n + ': ' + a.slice(0, 70)); s = s.replace(a, b); };
  const reg = 'const cd={s:de,NTV:o,Toast:ot,DealerNav:et,SummaryCard:_t,FilterBy:xt,FilterChips:wt};';
  rep(reg, MARK + COMPONENT + reg.replace('FilterChips:wt}', 'FilterChips:wt,AdvAnalytics:AdvAnalytics,AdvAnalyticsToggle:AdvAnalyticsToggle}'));
  rep('SummaryCard:Dl.list.SummaryCard,', 'SummaryCard:Dl.list.SummaryCard,AdvAnalytics:Dl.list.AdvAnalytics,AdvAnalyticsToggle:Dl.list.AdvAnalyticsToggle,');
  fs.writeFileSync(jsPath, s);
  console.log('patched advertisers.js');
}

let h = fs.readFileSync(pagePath, 'utf8');
if (h.indexOf('DV2.C.AdvAnalytics') === -1) {
  const once = (re, fn) => { const m = h.match(new RegExp(re.source, 'g')); if (!m || m.length !== 1) throw new Error('expected 1 match for ' + re); h = h.replace(re, fn); };
  // button next to "Add Advertiser Profile"
  once(/(<a href="DealerNewAdvertiser\.dc\.html" class="ntv-btn[^"]*"[^>]*>[\s\S]*?<\/a>)(<\/div><section aria-label="Advertiser totals")/,
    (m, a, b) => '<div class="dv-row"><x-import component-from-global-scope="DV2.C.AdvAnalyticsToggle"></x-import>' + a + '</div>' + b);
  // panel under the summary cards
  once(/(<section aria-label="Advertiser totals"[\s\S]*?<\/section>)/, (m) => m + '<x-import component-from-global-scope="DV2.C.AdvAnalytics"></x-import>');
  fs.writeFileSync(pagePath, h);
  console.log('patched Admin-Advertisers.dc.html');
}

// No custom styles. Remove the block an earlier version added, if present.
let css = fs.readFileSync(cssPath, 'utf8');
const at = css.indexOf('\n' + MARK);
if (at !== -1) { fs.writeFileSync(cssPath, css.slice(0, at)); console.log('removed earlier custom styles'); }
console.log('done');
