/* Media Library › Upload Media (Super Admin and Dealer).

   First step: Super Admin picks the Dealer; then the Host / Advertiser / Others chips
   (pill chips like Playlist Widget Type, none selected at first). Host shows the Host field, Advertiser shows the dealer's advertisers, Others
   shows a note. No Skip button; Done is disabled until the step is complete.

   Others → after "Upload (N) Content" an "AI Content Scan" window checks every file:
     1. The file name is read first (<prefix>_<number><A|H><BusinessName>_...): A = advertiser, H = host.
     2. Files without that code fall back to the (simulated) content scan.
   Existing advertisers and hosts are assigned directly. Only businesses that are not advertisers yet
   are listed, each with "Create as advertiser"; if there are none the window is skipped.
   Upload creates the ticked advertisers; X uploads without creating any. Unticked = Others.

   The scan is simulated with sample results (see SAMPLES). media.js is the design tool's build,
   so this patches it in place. Safe to run again.   Run:  node tools/patch-media-ai.js */
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'admin');
const jsPath = path.join(dir, 'media.js');
const cssPath = path.join(dir, 'media.css');
const MARK = '/*ai-scan-v3*/';

let s = fs.readFileSync(jsPath, 'utf8');
if (/\/\*ai-scan(-v2)?\*\//.test(s)) throw new Error('media.js has an older scan patch. Restore the original media.js first.');
const JS_DONE = s.indexOf(MARK) !== -1;
const rep = (a, b) => {
  if (JS_DONE) return;
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error('expected 1 match, found ' + n + ': ' + a.slice(0, 80));
  s = s.replace(a, b);
};

// Sample results, given to the files in turn: a new business, the usual selected advertiser,
// another existing advertiser, and a file with no business details.
// Each sample has the brand's logo (a small generated SVG) and its primary / secondary colors.
const logo = (initials, primary, secondary) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="' + primary + '"/>' +
  '<circle cx="48" cy="48" r="30" fill="none" stroke="' + secondary + '" stroke-width="5"/>' +
  '<text x="48" y="58" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="700" fill="' + secondary + '">' + initials + '</text></svg>');
const SAMPLES = JSON.stringify([
  { name: 'Munchies Burgers', phone: '(205) 555-0142', location: '1520 McFarland Blvd E, Tuscaloosa, AL 35404', website: 'www.munchiesburgers.com', primary: '#D62828', secondary: '#FCBF49', logo: logo('MB', '#D62828', '#FCBF49') },
  { name: 'Lakeside Yoga Studio', phone: '(205) 555-0171', location: '88 Lakeshore Dr, Birmingham, AL 35209', website: 'www.lakesideyoga.com', primary: '#00695C', secondary: '#FFD54F', logo: logo('LY', '#00695C', '#FFD54F') },
  { name: 'Summit Roofing Co', phone: '(205) 555-0126', location: '412 Main Ave, Northport, AL 35476', website: 'www.summitroofing.com', primary: '#283593', secondary: '#FF7043', logo: logo('SR', '#283593', '#FF7043') }
]);
// Logo generator used in the browser for advertisers found from the file name
const LG = `function(t,p,s){return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96"><rect width="96" height="96" rx="20" fill="'+p+'"/><circle cx="48" cy="48" r="30" fill="none" stroke="'+s+'" stroke-width="5"/><text x="48" y="58" text-anchor="middle" font-family="Arial,Helvetica,sans-serif" font-size="28" font-weight="700" fill="'+s+'">'+t+'</text></svg>')}`;
// File naming convention: <prefix>_<number><A|H><BusinessName>_..., e.g.
//   6NTV-BED_10AHinesInsuranceGroupLLC_FS_1 → A = advertiser "Hines Insurance Group LLC"
//   6NTV-BED_7HAllAroundTheWorld_FS_In_1    → H = host content "All Around The World"
// The number is just an incrementing counter and is ignored. A or H must be followed by a capital letter.
// Files without the code fall back to the (simulated) AI content scan.
const DETECT = 'function(f,i,S,k,hh){var LG=' + LG + ';var base=String(f.name||"").replace(/\\.[^.]+$/,"");' +
  'var mt=/(?:^|_)\\d+([AH])([A-Z][A-Za-z0-9&]*)/.exec(base);' +
  'if(mt){var nmx=mt[2].replace(/([a-z0-9])([A-Z])/g,"$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g,"$1 $2");' +
  'if(mt[1]==="H")return{src:"file",kind:"host",name:nmx};' +
  'var pal=[["#0B5394","#F1C232"],["#6A1B9A","#FFB300"],["#00695C","#FF7043"],["#C62828","#FDD835"],["#283593","#26C6DA"]],h=0;nmx.split("").forEach(function(c){h=(h*31+c.charCodeAt(0))%997});var p=pal[h%pal.length];' +
  'var ini=nmx.split(" ").filter(Boolean).slice(0,2).map(function(w){return w[0]}).join("").toUpperCase();' +
  'return{src:"file",kind:"adv",name:nmx,phone:"(205) 555-0"+(100+h%900),location:hh?[hh.address,hh.city,hh.state].filter(Boolean).join(", "):"Tuscaloosa, AL",' +
  'website:"www."+nmx.toLowerCase().replace(/[^a-z0-9]/g,"")+".com",primary:p[0],secondary:p[1],logo:LG(ini,p[0],p[1])}}' +
  'var s=S[(k+i)%S.length];return s?Object.assign({src:"ai",kind:"adv"},s):{src:"ai",kind:"none"}}';
const NM = 'function(v){return String(v||"").toLowerCase().replace(/^https?:\\/\\//,"").replace(/^www\\./,"").replace(/[^a-z0-9]/g,"")}';
const FIND = 'function(d){var nm=' + NM + ';return W.advertisers.filter(function(v){return nm(v.name)===nm(d.name)||(v.website&&nm(v.website)===nm(d.website))})[0]}';

// 1. Each time the Upload Content step opens, start with no scan
rep('Te=function(){n.setState({modal:"ucm",ucCtx:"upload"})}',
  'Te=function(){' + MARK + 'n.setState({modal:"ucm",ucCtx:"upload",aiM:null})}');

// 2. "Upload (N) Content" → scan every file first (only when an advertiser was selected)
rep('ucUpload:function(I){var $=n.state,',
  'ucUpload:n.__ucUp=function(I,fin){var $0=n.state;if(!fin&&$0.ucCtx==="upload"&&$0.up&&$0.up.type==="others"&&I&&I.length){' +
  'var S=' + SAMPLES + ',k=window.__aiScanN=(window.__aiScanN||0),hh0=F($0.up.host),det=' + DETECT + ';window.__aiScanN+=I.length;' +
  'var find=' + FIND + ',nh=' + NM + ',rows=[];' +
  // only businesses that aren't advertisers yet go to the scan; existing advertisers / hosts are assigned directly
  'I=I.map(function(f,i){var d=det(f,i,S,k,hh0);if(d.kind==="adv"){var ex=find(d);if(ex)return Object.assign({},f,{aiAdv:ex.name});rows.push({key:i,file:f.name,d:d,st:rows.length?"wait":"run"});return f}' +
  'if(d.kind==="host"){var hx=W.hosts.filter(function(x){return nh(x.name)===nh(d.name)})[0];if(hx)return Object.assign({},f,{aiHost:hx.name})}return f});' +
  'if(!rows.length){n.__ucUp(I,!0);return}' +
  'n.setState({modal:"aiscan",aiM:{files:I,rows:rows}});' +
  'var step=function(){var m=n.state.aiM;if(!m)return;var r=m.rows.slice(),j=-1;r.forEach(function(x,i){x.st==="run"&&j<0&&(j=i)});if(j<0)return;' +
  'r[j]=Object.assign({},r[j],{st:"done"});j+1<r.length&&(r[j+1]=Object.assign({},r[j+1],{st:"run"}));' +
  'n.setState({aiM:Object.assign({},m,{rows:r})});j+1<r.length&&(n.__aiT=setTimeout(step,1200))};' +
  'clearTimeout(n.__aiT);n.__aiT=setTimeout(step,1200);return}' +
  'var $=n.state,');
// each saved file keeps the advertiser picked for it in the scan
rep('source:Ve?"Advertisers":me?"Hosts":"Others",used:X,adv:Ve,host:me',
  'source:Le.aiAdv?"Advertisers":Le.aiHost?"Hosts":Ve?"Advertisers":me?"Hosts":"Others",used:X,' +
  'adv:Le.aiAdv?((W.advertisers.filter(function(v){return v.name===Le.aiAdv})[0]||{}).id||Ve):Ve,host:Le.aiHost?((F(Le.aiHost)||{}).id||me):me');

// 3. What the scan window shows
rep('ucUpload:n.__ucUp=function(I,fin){',
  'aiModal:function(){var m=a.aiM;if(!m||a.modal!=="aiscan")return null;var sel="Others",find=' + FIND + ',' +
  'setRow=function(key,p){var mm=n.state.aiM;n.setState({aiM:Object.assign({},mm,{rows:mm.rows.map(function(x){return x.key===key?Object.assign({},x,p):x})})})};' +
  'var rows=m.rows.map(function(r){var d=r.d,o={key:r.key,file:r.file,img:r.img,video:r.video,waiting:r.st==="wait",running:r.st==="run",done:r.st==="done",selected:sel,src:d&&d.src};' +
  'if(r.st!=="done")return o;if(!d||d.kind==="none")return Object.assign(o,{status:"none"});if(d.kind==="host"){var nh=' + NM + ',hx=W.hosts.filter(function(x){return nh(x.name)===nh(d.name)})[0];return Object.assign(o,{status:hx?"hostmatch":"host",name:d.name,match:hx?hx.name:"",on:!!r.on,toggle:function(){setRow(r.key,{on:!r.on})}})}' +
  'var ex=find(d),st=!ex?"new":"other",nm=' + NM + ';' +
  'return Object.assign(o,{status:st,name:d.name,match:ex?ex.name:"",on:!!r.on,' +
  'rows:[["id-card","Business Name",d.name],["phone","Phone Number",d.phone],["location-dot","Location",d.location],["globe-www","Website",d.website]],' +
  'brand:{logo:d.logo||"",primary:d.primary||"",secondary:d.secondary||""},' +
  // one checkbox per business: ticking it ticks every file from the same business
  'toggle:function(){var mm=n.state.aiM,v=!r.on;n.setState({aiM:Object.assign({},mm,{rows:mm.rows.map(function(x){return x.d&&x.d.kind==="adv"&&nm(x.d.name)===nm(d.name)?Object.assign({},x,{on:v}):x})})})}})});' +
  'var doneN=m.rows.filter(function(x){return x.st==="done"}).length;' +
  // Upload: create the ticked new advertisers (from the scanned details), assign ticked files, then upload all
  'var finish=function(create){var mm=n.state.aiM;if(!mm)return;clearTimeout(n.__aiT);var nm=' + NM + ',st0=n.state,hh=F(st0.up&&st0.up.host),xa=Object.assign({},st0.extraAdvs),made=[];' +
  'var files=mm.files.map(function(f,i){var r=mm.rows.filter(function(x){return x.key===i})[0]||{},d=r.d,adv="",hst="";if(r.on&&d&&d.kind==="host"){var nh=' + NM + ';hst=(W.hosts.filter(function(x){return nh(x.name)===nh(d.name)})[0]||{}).name||""}if(create&&r.on&&d&&d.kind==="adv"){var ex=find(d);' +
  'if(!ex){ex={id:"ax"+Date.now()+i,name:d.name,logo:d.logo||"",website:d.website||"",email:"",social:"",colors:[d.primary,d.secondary].filter(Boolean),phone:d.phone||"",location:d.location||"",created:!0,fromScan:!0};' +
  'W.advertisers.push(ex);hh&&(xa[hh.id]=(xa[hh.id]||[]).concat([ex]));made.push(ex.name)}adv=ex.name}return Object.assign({},f,{aiAdv:adv||f.aiAdv||"",aiHost:hst||f.aiHost||""})});' +
  'var cnt=files.length,what=cnt===1?"Your content has":"Your "+cnt+" contents have";' +
  'n.__aiOkText=what+" been uploaded"+(made.length?" and "+(made.length===1?made[0]+" was":made.slice(0,-1).join(", ")+" and "+made[made.length-1]+" were")+" created as "+(made.length===1?"an advertiser":"advertisers"):" successfully")+".";' +
  'n.setState({aiM:null,extraAdvs:xa});n.__ucUp(files,!0);n.__aiOkText=""};' +
  'return{rows:rows,total:m.rows.length,doneN:doneN,running:doneN<m.rows.length,pct:Math.round(doneN/m.rows.length*100),selected:sel,onN:m.rows.filter(function(x){return x.on}).length,toggleAll:function(){var mm=n.state.aiM,v=!mm.rows.every(function(x){return x.on});n.setState({aiM:Object.assign({},mm,{rows:mm.rows.map(function(x){return Object.assign({},x,{on:v})})})})},finish:function(){finish(!0)},close:function(){finish(!1)}}}(),' +
  'ucUpload:n.__ucUp=function(I,fin){');

// the final Success message says which advertisers were created
rep('okm:{title:"Success!",text:"Your content has been uploaded successfully.",btn:"Continue",back:""}',
  'okm:{title:"Success!",text:n.__aiOkText||"Your content has been uploaded successfully.",btn:"Continue",back:""}');

// 3b. When the scan will run, "Upload (N) Content" goes straight to it (no "Uploading… %" step first)
rep('ucUpload:n.__ucUp=function(I,fin){', 'aiDirect:a.ucCtx==="upload"&&!!(a.up&&a.up.type==="others"),ucUpload:n.__ucUp=function(I,fin){');
// The design's 'Uploading… %' progress step is skipped in every case (set SHOW_UPLOAD_PROGRESS to true to bring it back)
const SHOW_UPLOAD_PROGRESS = false;
rep('Ve=function(){_("uploading"),',
  'Ve=function(){if(t.aiDirect||!' + SHOW_UPLOAD_PROGRESS + '){x.current=!0;var ids=$.map(function(Ae){return Ae.id});' +
  't.onUpload(q.current.filter(function(Ue){return ids.indexOf(Ue.id)!==-1}).map(function(Ue){return{name:Ue.base+Ue.ext,kind:Ue.kind,image:Ue.image,video:Ue.video,res:Ue.res,size:Ue.size}}));return}' +
  '_("uploading"),');

// 4. Create Advertiser Profile opens on top of the scan window; saving assigns the matching files
rep('adp:a.modal==="adp"', 'adp:a.modal==="adp"||!!a.adpOver');
rep('adpBack:function(){n.setState({modal:"upload"})}',
  'adpBack:function(){n.state.adpOver?n.setState({adpOver:!1,adp:null}):n.setState({modal:"upload"})}');
rep('adpCancel:function(){n.setState({modal:"",adp:null,up:null})}',
  'adpCancel:function(){n.state.adpOver?n.setState({adpOver:!1,adp:null}):n.setState({modal:"",adp:null,up:null})}');
rep('n.setState({extraAdvs:$e,adp:null,up:Object.assign({},I.up,{adv:be}),modal:"ok",okm:{title:"Advertiser Profile Created",text:"Hurray! You successfully created an Advertiser Profile",back:"upload"}})',
  'I.adpOver?(function(){var nm=' + NM + ',who=n.__aiAddFor||be,m=I.aiM;n.setState({extraAdvs:$e,adp:null,adpOver:!1,' +
  'aiM:m?Object.assign({},m,{rows:m.rows.map(function(x){return x.d&&nm(x.d.name)===nm(who)?Object.assign({},x,{choice:"added",adv:be}):x})}):m});' +
  'oe(n,"Advertiser Profile Created","success","“"+be+"” was added from the uploaded content")})():' +
  'n.setState({extraAdvs:$e,adp:null,up:Object.assign({},I.up,{adv:be}),modal:"ok",okm:{title:"Advertiser Profile Created",text:"Hurray! You successfully created an Advertiser Profile",back:"upload"}})');

// 4a. The "select a playlist" step is hidden for now (not removed). Set SHOW_PLAYLIST_STEP to
//     true and re-run to bring it back: Done / Skip on Host & Advertiser then go to it again.
const SHOW_PLAYLIST_STEP = false;
rep('skip:function(){n.state.up.step===0?R({step:1,host:"",adv:""}):(R({pls:{}}),Te())},next:function(){n.state.up.step===0?R({step:1}):Te()}',
  'skip:function(){var pl=' + SHOW_PLAYLIST_STEP + ';n.state.up.step===0?(pl?R({step:1,host:"",adv:""}):(R({host:"",adv:""}),Te())):(R({pls:{}}),Te())},' +
  'next:function(){var pl=' + SHOW_PLAYLIST_STEP + ',u=n.state.up;if(u.step===0&&!(( !i||u.dealer)&&(u.type==="others"||u.type==="host"&&u.host||u.type==="advertiser"&&u.adv)))return;u.step===0&&pl?R({step:1}):Te()}');

// 4b. Super Admin picks the Dealer first; Host lists only that dealer's hosts (dealers upload as themselves)
rep('setHost:function(I){R({host:ke(I),adv:""})},',
  'withDealer:!!i,dealer:A.dealer||"",dealerOptions:(W.dealers||[]).map(function(d){return d.business}),' +
  'type:A.type||"",typeOn:!i||!!A.dealer,isHost:A.type==="host",isAdv:A.type==="advertiser",isOthers:A.type==="others",' +
  'doneOff:!((!i||A.dealer)&&(A.type==="others"||A.type==="host"&&A.host||A.type==="advertiser"&&A.adv)),' +
  'typeItems:[{value:"host",label:"Host"},{value:"advertiser",label:"Advertiser"},{value:"others",label:"Others"}],setTypeTab:function(I){R({type:ke(I),host:"",adv:""})},' +
  'typeChips:[["host","Host","map"],["advertiser","Advertiser","tag"],["others","Others","ellipsis"]].map(function(t){var on=A.type===t[0];return{label:t[1],icon:t[2],on:on?"true":"false",cls:on?"is-on":"",pick:function(){R({type:t[0],host:"",adv:""})}}}),' +
  'types:[["host","Host"],["advertiser","Advertiser"],["others","Others"]].map(function(t){return{label:t[1],on:A.type===t[0],pick:function(){R({type:t[0],host:"",adv:""})}}}),' +
  'setDealer:function(I){R({dealer:ke(I),type:"",host:"",adv:""})},' +
  'setHost:function(I){R({host:ke(I),adv:""})},');
rep('hostOptions:W.hosts.map(function(I){var $=B(I.id).length===0;',
  'hostOptions:(i?(A.dealer?Io(((W.dealers||[]).filter(function(d){return d.business===A.dealer})[0]||{}).id):[]):W.hosts).map(function(I){var $=B(I.id).length===0;');

// 4c. Advertiser option lists the dealer's advertisers (not just one host's)
rep('advs:q.map(function(I){return I.name})',
  'advs:(A.type==="advertiser"?function(){var hs=i?(A.dealer?Io(((W.dealers||[]).filter(function(d){return d.business===A.dealer})[0]||{}).id):[]):W.hosts,out=[];' +
  'hs.forEach(function(h){B(h.id).forEach(function(v){out.some(function(z){return z.id===v.id})||out.push(v)})});return out}():q).map(function(I){return I.name})');
rep('hasAdvs:q.length>0,noAdvs:!!x&&q.length===0', 'hasAdvs:A.type==="advertiser"||q.length>0,noAdvs:!1');
// no 'No advertiser' message / Create Ad Profile button, and plain host names in the Host list
rep('label:$?e.createElement("span",{className:"ml-hostopt"},e.createElement("span",null,I.name),e.createElement("span",{className:"ml-hostopt-tag"},"No advertiser · Create Ad Profile")):I.name', 'label:I.name');

// 5. Phone and location on the advertiser profile
rep('createAd:function(){n.setState({modal:"adp",adp:{logo:"",logoName:"",name:"",website:"",email:"",social:"",colors:[]}})}',
  'createAd:function(){n.setState({modal:"adp",adp:{logo:"",logoName:"",name:"",website:"",email:"",social:"",colors:[],phone:"",location:""}})}');
rep('ee=a.adp||{logo:"",logoName:"",name:"",website:"",email:"",social:"",colors:[]}',
  'ee=a.adp||{logo:"",logoName:"",name:"",website:"",email:"",social:"",colors:[],phone:"",location:""}');
rep('social:$.social,colors:$.colors,created:!0}', 'social:$.social,colors:$.colors,phone:$.phone||"",location:$.location||"",created:!0}');
rep('u("email","Email Address","e.g contact@example.com")),',
  'u("email","Email Address","e.g contact@example.com")),e.createElement("div",{className:"ml-frow"},u("phone","Phone Number","e.g (205) 555-0142",!0),u("location","Location","e.g Tuscaloosa, AL",!0)),');
rep('value:n[v],onChange:function(M){var h={};h[v]=M.target.value', 'value:n[v]||"",onChange:function(M){var h={};h[v]=M.target.value');

// 6. The scan window
const IC = (name, size) => 'e.createElement(o.Icon,{name:"' + name + '",size:' + size + '})';
rep('function Yo(',
  'function AiScanModal(t){var a=t.ai,pg=e.useState(1),page=pg[0],setPage=pg[1];if(!a)return null;' +
  'var thumb=function(r){return r.img?e.createElement("img",{className:"ml-aim-thumb",src:r.img,alt:""}):r.video?e.createElement("video",{className:"ml-aim-thumb",src:r.video,muted:!0,playsInline:!0,preload:"metadata"}):e.createElement("span",{className:"ml-aim-thumb"})};' +
  'var status=function(r){var b=function(x){return e.createElement("b",null,x)};' +
  'var tick=function(label){return e.createElement("label",{className:"ml-ai-tick"},e.createElement(o.Checkbox,{checked:r.on,onChange:r.toggle,"aria-label":label}),e.createElement("span",null,label))};' +
  'if(r.status==="none")return e.createElement("div",{className:"ml-ai-status is-muted"},' + IC('circle-info', 14) + ',e.createElement("span",null,"No business details found. Uploaded as ",b("Others"),"."));' +
  'if(r.status==="host")return e.createElement("div",{className:"ml-ai-status is-muted"},' + IC('circle-info', 14) + ',e.createElement("span",null,"Host content (",b(r.name),"). No matching host, uploaded as ",b("Others"),"."));' +
  'if(r.status==="hostmatch")return e.createElement("div",{className:"ml-ai-status is-info is-col"},e.createElement("div",{className:"ml-ai-status-t"},' + IC('circle-info', 14) + ',e.createElement("span",null,b(r.match)," is an existing host.")),tick("Assign this content to "+r.match));' +
  'if(r.status==="same")return e.createElement("div",{className:"ml-ai-status is-ok"},' + IC('circle-check', 14) + ',e.createElement("span",null,"Matches the selected advertiser ",b(r.selected),"."));' +
  'if(r.status==="other")return e.createElement("div",{className:"ml-ai-status is-info is-col"},e.createElement("div",{className:"ml-ai-status-t"},' + IC('circle-info', 14) + ',e.createElement("span",null,b(r.match)," is an existing advertiser.")),tick("Assign this content to "+r.match));' +
  'return e.createElement("div",{className:"ml-ai-status is-new is-col"},e.createElement("div",{className:"ml-ai-status-t"},' + IC('circle-exclamation', 14) + ',e.createElement("span",null,b(r.name)," isn’t an advertiser yet.")),tick("Create "+r.name+" as an advertiser"))};' +
  // 2+ files: 6 × 2 grid of compact cards with the design's Pagination
  'var multi=a.rows.length>1,PER=12,pages=Math.max(1,Math.ceil(a.rows.length/PER)),cur=Math.min(page,pages),from=(cur-1)*PER,h=e.createElement;' +
  'var statusC=function(r){var tick=function(label,aria){return h("label",{className:"ml-ai-tick"},h(o.Checkbox,{checked:r.on,onChange:r.toggle,"aria-label":aria}),h("span",null,label))};' +
  'if(r.status==="none")return h("div",{className:"ml-ai-status is-muted"},' + IC('circle-info', 14) + ',h("span",null,"Uploaded as ",h("b",null,"Others")));' +
  'if(r.status==="host")return h("div",{className:"ml-ai-status is-muted"},' + IC('circle-info', 14) + ',h("span",null,"No matching host · ",h("b",null,"Others")));' +
  'if(r.status==="hostmatch")return h("div",{className:"ml-ai-status is-info is-col"},h("div",{className:"ml-ai-status-t"},' + IC('circle-info', 14) + ',h("span",null,"Existing host")),tick("Assign to this host","Assign this content to "+r.match));' +
  'if(r.status==="other")return h("div",{className:"ml-ai-status is-info is-col"},h("div",{className:"ml-ai-status-t"},' + IC('circle-info', 14) + ',h("span",null,"Existing advertiser")),tick("Assign to this advertiser","Assign this content to "+r.match));' +
  'return h("div",{className:"ml-ai-status is-new is-col"},tick("Create as advertiser","Create "+r.name+" as an advertiser"))};' +
  'var line=function(icon,txt){return h("div",{className:"ml-aig-line",key:icon},h(o.Icon,{name:icon,size:12}),h("span",{title:txt||""},txt||"Not found"))};' +
  'var card=function(r){var body;' +
  'if(r.waiting)body=h("div",{className:"ml-aig-wait"},"Waiting");' +
  'else if(r.running)body=h(e.Fragment,null,h("div",{className:"ml-aig-wait is-run"},h("span",{className:"ml-ai-spin","aria-hidden":"true"}),"Analyzing…"),h("div",{className:"ml-ai-skel"},h("i"),h("i"),h("i"),h("i")));' +
  'else if(r.status==="none")body=h(e.Fragment,null,h("div",{className:"ml-aig-head"},h("span",{className:"ml-aig-logo is-empty"},' + IC('circle-info', 16) + '),h("b",null,"No business details found")),statusC(r));' +
  'else if(r.status==="host"||r.status==="hostmatch")body=h(e.Fragment,null,h("div",{className:"ml-aig-head"},h("span",{className:"ml-aig-logo is-empty"},' + IC('map', 16) + '),h("b",{title:r.match||r.name},r.match||r.name)),statusC(r));' +
  'else body=h(e.Fragment,null,h("div",{className:"ml-aig-head"},r.brand&&r.brand.logo?h("img",{className:"ml-aig-logo",src:r.brand.logo,alt:r.name+" logo"}):h("span",{className:"ml-aig-logo is-empty"}),h("b",{title:r.name},r.name)),' +
  'h("div",{className:"ml-aig-lines"},h("div",{className:"ml-aig-top",key:"t"},line("phone",r.rows[1][2]),h("div",{className:"ml-aig-colors"},[r.brand.primary,r.brand.secondary].filter(Boolean).map(function(c){return h("span",{key:c,className:"ml-ai-color",title:c.toUpperCase()},h("i",{style:{background:c}}))}))),line("globe-www",r.rows[3][2]),line("location-dot",r.rows[2][2])),' +
  'statusC(r));' +
  'return h("li",{key:r.key,className:"ml-aig-card"+(r.running?" is-running":"")},body)};' +
  'var grid=multi?h("div",{className:"ml-aig"},h("ul",{className:"ml-aig-grid"},a.rows.slice(from,from+PER).map(card)),' +
  'h("div",{className:"ml-aig-pager"},h("span",null,"Showing "+(from+1)+"–"+Math.min(from+PER,a.rows.length)+" of "+a.rows.length+" contents"),pages>1?h(o.Pagination,{page:cur,pages:pages,onChange:setPage}):null)):null;' +
  'return e.createElement(e.Fragment,null,e.createElement("div",{className:"dv-ov"},e.createElement(o.Modal,{title:"AI Content Scan",width:multi?1046:760,className:"ml-aim"+(multi?" is-grid":""),onClose:a.running?!1:a.close,' +
  'footer:e.createElement(e.Fragment,null,e.createElement("span",{className:"ml-aim-note"},"Unticked content is uploaded as ",e.createElement("b",null,"Others"),"."),' +
  'e.createElement(o.Button,{variant:"primary",size:"xl",iconRight:null,disabled:a.running,onClick:a.finish},a.running?"AI is analyzing…":"Upload"))},' +
  // Create all (every page) on the left; progress on the right
  'e.createElement("div",{className:"ml-aim-top"},e.createElement("div",{className:"ml-aim-sum"},' +
  'multi?e.createElement("span",{className:"ml-aim-all"},e.createElement(o.Checkbox,{label:"Create all as advertisers ("+a.total+")",checked:!a.running&&a.onN===a.total,indeterminate:!a.running&&a.onN>0&&a.onN<a.total,disabled:a.running,onChange:a.toggleAll})):e.createElement("span",null),' +
  'e.createElement("span",{className:"ml-aim-cnt"},a.running?e.createElement("span",{className:"ml-ai-badge"},' + IC('sparkles', 12) + ',"Analyzing "+Math.min(a.doneN+1,a.total)+" of "+a.total+"…"):null,e.createElement("span",null,a.doneN+" / "+a.total))),' +
  'e.createElement("div",{className:"ml-ai-bar is-fixed"},e.createElement("span",{style:{width:a.pct+"%"}}))),' +
  '(multi?grid:e.createElement("ul",{className:"ml-aim-list"},a.rows.map(function(r){return e.createElement("li",{key:r.key,className:"ml-aim-row"+(r.running?" is-running":"")},' +
  'e.createElement("div",{className:"ml-aim-main"},' +
    'r.waiting?e.createElement("div",{className:"ml-aim-file"},e.createElement("em",null,"Waiting")):r.running?e.createElement("div",{className:"ml-aim-file"},e.createElement("em",{className:"is-run"},e.createElement("span",{className:"ml-ai-spin","aria-hidden":"true"}),"Analyzing…")):null,' +
  'r.running?e.createElement("div",{className:"ml-ai-skel"},e.createElement("i",null),e.createElement("i",null),e.createElement("i",null),e.createElement("i",null)):null,' +
  'r.done&&r.rows?e.createElement("dl",{className:"ml-ai-rows"},r.rows.map(function(x){return e.createElement("div",{key:x[1],className:"ml-ai-row"},e.createElement("dt",null,e.createElement(o.Icon,{name:x[0],size:12}),x[1]),e.createElement("dd",null,x[2]||e.createElement("em",null,"Not found")))})):null,' +
  // Branding: logo + primary and secondary colors
  'r.done&&r.brand?e.createElement("div",{className:"ml-ai-brand"},e.createElement("span",{className:"ml-ai-brand-h"},' + IC('swatchbook', 12) + ',"Branding"),' +
  'e.createElement("div",{className:"ml-ai-brand-b"},' +
  'e.createElement("div",{className:"ml-ai-brand-i"},e.createElement("small",null,"Logo"),r.brand.logo?e.createElement("img",{className:"ml-ai-logo",src:r.brand.logo,alt:r.name+" logo"}):e.createElement("em",null,"Not found")),' +
  '[["Primary Color",r.brand.primary],["Secondary Color",r.brand.secondary]].map(function(c){return e.createElement("div",{key:c[0],className:"ml-ai-brand-i"},e.createElement("small",null,c[0]),' +
  'c[1]?e.createElement("span",{className:"ml-ai-color"},e.createElement("i",{style:{background:c[1]}}),c[1].toUpperCase()):e.createElement("em",null,"Not found"))}))):null,' +
  'r.done?status(r):null))}))))))}' +
  'function Yo(');
// Page templates use components by name (DV2.C.*)
rep('UploadContentModal:Ni,', 'UploadContentModal:Ni,AiScanModal:AiScanModal,');
rep('UploadContentModal:Ut.list.UploadContentModal,', 'UploadContentModal:Ut.list.UploadContentModal,AiScanModal:Ut.list.AiScanModal,');

if (!JS_DONE) { fs.writeFileSync(jsPath, s); console.log('patched media.js'); }

// 7. Page templates: add the scan window and the "filled in" note on the profile form
['Admin-Media-Library', 'Dealer-Media-Library', 'Admin-Media-Details', 'Dealer-Media-Details'].forEach((name) => {
  const p = path.join(dir, name + '.dc.html');
  let h = fs.readFileSync(p, 'utf8');
  // remove earlier versions
  h = h.replace('<!--ai-scan--><x-import component-from-global-scope="DV2.C.AiScan" ai="{{ list.aiData }}"></x-import>', '')
       .replace('\n      $o.aiData = v.up?.ai;', '')
       .replace(' ai="{{ list.aiUp }}" on-ai-files="{{ list.aiFiles }}"', '')
       .replace('\n    $o.aiUp = v.aiUp;\n    $o.aiFiles = v.aiFiles;', '');
  const once = (re, fn) => {
    const m = h.match(new RegExp(re.source, 'g'));
    if (!m || m.length !== 1) throw new Error(name + ': expected 1 match for ' + re);
    h = h.replace(re, fn);
  };
  if (h.indexOf('DV2.C.AiScanModal') === -1) {
    once(/(<x-import component-from-global-scope="DV2\.C\.UploadContentModal"[^>]*><\/x-import><\/sc-if>)/,
      (m) => m + '<sc-if value="{{ list.aiOpen }}" hint-placeholder-val="{{ false }}"><x-import component-from-global-scope="DV2.C.AiScanModal" ai="{{ list.aiModal }}"></x-import></sc-if>');
    once(/(\$o\.c\d+ = !!v\.m\?\.ucm;)/, (m) => '$o.aiOpen = !!v.aiModal;\n    $o.aiModal = v.aiModal;\n    ' + m);
  }
  if (h.indexOf('ai-direct=') === -1) {
    once(/(<x-import component-from-global-scope="DV2\.C\.UploadContentModal"[^>]*?)>/, (m, a) => a + ' ai-direct="{{ list.aiDirect }}">');
    once(/(\$o\.c\d+ = !!v\.m\?\.ucm;)/, (m) => '$o.aiDirect = v.aiDirect;\n    ' + m);
  }
  if (h.indexOf('label="Dealer Business Name"') === -1) {
    once(/<x-import component-from-global-scope="DV2\.C\.PickField" label="Host" placeholder="Select Host Name"([^>]*)>/,
      (m, rest) => '<sc-if value="{{ list.aiDlrOn }}" hint-placeholder-val="{{ false }}"><x-import component-from-global-scope="DV2.C.PickField" label="Dealer Business Name" placeholder="Select Dealer Business Name" options="{{ list.aiDlrOpts }}" value="{{ list.aiDlr }}" on-change="{{ list.aiDlrSet }}"></x-import></sc-if>' +
        '<x-import component-from-global-scope="DV2.C.PickField" label="Host" placeholder="Select Host Name"' + rest + ' disabled="{{ list.aiHostOff }}">');
    once(/(\$o\.c\d+ = !!v\.up\?\.isAssign;)/,
      (m) => m + '\n      $o.aiDlrOn = !!(v.up?.isAssign && v.up?.withDealer);\n      $o.aiDlrOpts = v.up?.dealerOptions;\n      $o.aiDlr = v.up?.dealer;\n      $o.aiDlrSet = v.up?.setDealer;\n      $o.aiHostOff = !!(v.up?.withDealer && !v.up?.dealer);');
  }
  // no note under the Others choice
  h = h.replace('<sc-if value="{{ list.aiIsOthers }}" hint-placeholder-val="{{ false }}"><p class="ml-fhint"><x-import component-from-global-scope="DV2.C.Icon" name="sparkles" size="{{ list.aiSz12 }}"></x-import><span>After you upload, AI checks each file for advertiser details.</span></p></sc-if>', '');
  // no "Hosts tagged No advertiser let you create an Ad Profile for them." note
  h = h.replace(/(\$o\.c\d+) = !!\(!v\.up\?\.host && v\.up\?\.noAdvHosts\);/, '$1 = false; // note removed');
  // Host / Advertiser / Others choice: pill chips, the same markup and styles as the
  // "Widget Type" chips in Playlist › Add Content › Widgets (.pd-wt)
  const TABS = '<sc-if value="{{ list.aiTypeOn }}" hint-placeholder-val="{{ false }}"><div class="pd-wt" role="group" aria-label="Assign content to"><span class="pd-wt__lab">Assign To</span>' +
    '<sc-for list="{{ list.aiChips }}" as="ch" hint-placeholder-count="3"><button type="button" aria-pressed="{{ ch.on }}" class="{{ ch.cls }}" sc-camel-on-click="{{ ch.pick }}"><x-import component-from-global-scope="DV2.C.Icon" name="{{ ch.icon }}" size="{{ list.aiSz14 }}"></x-import>{{ ch.label }}</button></sc-for></div></sc-if>';
  const TAB_VARS = '\n      $o.aiChips = v.up?.typeChips || [];\n      $o.aiSz14 = 14;';
  // pages patched by earlier versions (radios or Tabs): swap in the chips
  h = h.replace(/<sc-if value="\{\{ list\.aiTypeOn \}\}" hint-placeholder-val="\{\{ false \}\}"><div class="ml-ffield"><span>Assign Content To<\/span>[\s\S]*?<\/sc-for><\/div><\/div><\/sc-if>/, TABS)
       .replace(/<sc-if value="\{\{ list\.aiTypeOn \}\}" hint-placeholder-val="\{\{ false \}\}"><x-import component-from-global-scope="DV2\.C\.Tabs"[^>]*><\/x-import><\/sc-if>/, TABS)
       .replace(/\n      \$o\.aiTabItems = [^\n]*\n      \$o\.aiTab = [^\n]*\n      \$o\.aiTabSet = [^\n]*/, '');
  if (h.indexOf('{{ list.aiTypeOn }}') !== -1 && h.indexOf('$o.aiChips') === -1) h = h.replace(/(\$o\.aiTypeOn = [^\n]*)/, '$1' + TAB_VARS);
  if (h.indexOf('{{ list.aiTypeOn }}') === -1) {
    once(/(<x-import component-from-global-scope="DV2\.C\.PickField" label="Host" placeholder="Select Host Name"[^>]*><\/x-import>)/,
      (m) => TABS + '<sc-if value="{{ list.aiIsHost }}" hint-placeholder-val="{{ false }}">' + m + '</sc-if>');
    // Advertiser field only for the Advertiser choice
    once(/(<sc-if value="\{\{ list\.c\d+ \}\}" hint-placeholder-val="\{\{ false \}\}"><div class="ml-ferr" role="alert">[\s\S]*?<\/sc-if><sc-if value="\{\{ list\.nc\d+ \}\}" hint-placeholder-val="\{\{ false \}\}"><x-import component-from-global-scope="DV2\.C\.PickField" label="Advertiser"[^>]*><\/x-import><\/sc-if>)/,
      (m) => '<sc-if value="{{ list.aiIsAdv }}" hint-placeholder-val="{{ false }}">' + m + '</sc-if>');
    // no Skip button; Done stays disabled until the step is complete
    once(/<x-import component-from-global-scope="DV2\.C\.Button" variant="primary" tone="neutral" size="xl" icon-right="\{\{ list\.h\d+ \}\}" on-click="\{\{ list\.h\d+ \}\}">Skip<\/x-import>/, () => '');
    once(/(<x-import component-from-global-scope="DV2\.C\.Button" variant="primary" size="xl" icon-right="\{\{ list\.h\d+ \}\}" on-click="\{\{ list\.h\d+ \}\}")(>Done<\/x-import><\/div><\/x-import><\/div><\/sc-if>)/,
      (m, a, b) => a + ' disabled="{{ list.aiDoneOff }}"' + b);
    once(/(\$o\.c\d+ = !!v\.up\?\.isAssign;)/,
      (m) => m + '\n      $o.aiTypeOn = !!(v.up?.isAssign && v.up?.typeOn);' + TAB_VARS + '\n      $o.aiIsHost = !!v.up?.isHost;\n      $o.aiIsAdv = !!v.up?.isAdv;\n      $o.aiIsOthers = !!v.up?.isOthers;\n      $o.aiSz12 = 12;\n      $o.aiDoneOff = !!(v.up?.isAssign && v.up?.doneOff);');
  }
  if (h.indexOf('{{ list.aiHint }}') === -1) {
    once(/<p class="ml-fsub">Add new Advertiser for this host<\/p>/,
      (m) => m + '<sc-if value="{{ list.aiHint }}" hint-placeholder-val="{{ false }}"><p class="ml-aihint"><x-import component-from-global-scope="DV2.C.Icon" name="sparkles" size="{{ list.aiSz }}"></x-import><span>Filled in from the uploaded content. Check the details before saving.</span></p></sc-if>');
    once(/(\$o\.c\d+ = !!v\.m\?\.adp;)/, (m) => m + '\n      $o.aiHint = !!v.adp?.ai;\n      $o.aiSz = 12;');
  }
  fs.writeFileSync(p, h);
  console.log('checked ' + name + '.dc.html');
});

// 8. Styles
let css = fs.readFileSync(cssPath, 'utf8');
css = css.replace(/\n\/\*ai-scan(-css)?\*\/[\s\S]*$/, ''); // drop earlier versions
css += '\n/*ai-scan-css*/' + `
.dv-ov:has(#adp-name){z-index:200}
.ml-aim{max-height:calc(100vh - 40px)}
.ml-aim .ntv-modal__body{min-height:0;flex:1 1 auto;overflow:hidden}
.ml-aim .ntv-modal__foot{align-items:center;justify-content:space-between}
.ml-aim-note{font-size:12px;color:var(--fg-secondary)}
.ml-aim-top{display:flex;flex-direction:column;gap:8px;padding-bottom:12px;margin-bottom:4px}
.ml-aim-sum{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--fg-secondary)}
.ml-aim-list{list-style:none;margin:0;padding:0 4px 0 0;display:flex;flex-direction:column;gap:10px;overflow-y:auto;min-height:0;max-height:calc(100vh - 290px)}
.ml-aim-row{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid var(--border);border-radius:var(--radius-md,8px);background:var(--bg-surface)}
.ml-aim-row.is-running{border-color:var(--info-400);background:var(--info-030)}
.ml-aim-thumb{width:64px;height:64px;object-fit:cover;border-radius:6px;flex:none;border:1px solid var(--border);background:var(--primary-050)}
.ml-aim-main{min-width:0;flex:1;display:flex;flex-direction:column;gap:8px}
.ml-aim-file{display:flex;justify-content:flex-end;gap:8px;font-size:12px;font-weight:700;color:var(--fg-primary)}
.ml-aim-file span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ml-aim-file em{flex:none;display:inline-flex;align-items:center;gap:6px;font-style:normal;font-weight:600;color:var(--fg-secondary)}
.ml-aim-file em.is-run{color:var(--info-600)}
.ml-ai-badge{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:700;color:var(--info-600)}
.ml-ai-spin{width:12px;height:12px;border-radius:50%;border:2px solid var(--info-100);border-top-color:var(--info-600);animation:ml-ai-rot .8s linear infinite}
@keyframes ml-ai-rot{to{transform:rotate(360deg)}}
.ml-ai-bar{height:4px;border-radius:2px;background:var(--info-100);overflow:hidden}
.ml-ai-bar span{display:block;height:100%;border-radius:2px;background:var(--info-600);transition:width .3s ease}
.ml-ai-skel{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px}
.ml-ai-skel i{display:block;height:26px;border-radius:4px;background:linear-gradient(90deg,var(--info-100) 25%,var(--bg-surface) 50%,var(--info-100) 75%);background-size:200% 100%;animation:ml-ai-shim 1.2s linear infinite}
@keyframes ml-ai-shim{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.ml-ai-spin,.ml-ai-skel i{animation:none}.ml-ai-bar span{transition:none}}
.ml-ai-rows{margin:0;display:grid;grid-template-columns:1fr 1fr;gap:6px 16px}
.ml-ai-row{min-width:0}
.ml-ai-row dt{display:flex;align-items:center;gap:4px;font-size:11px;line-height:16px;color:var(--fg-secondary)}
.ml-ai-row dd{margin:2px 0 0;font-size:12px;line-height:18px;font-weight:600;color:var(--fg-primary);overflow-wrap:anywhere}
.ml-ai-row dd em{font-weight:400;color:var(--fg-secondary)}
.ml-ai-brand{display:flex;flex-direction:column;gap:6px;padding-top:8px;border-top:1px dashed var(--border)}
.ml-ai-brand-h{display:flex;align-items:center;gap:4px;font-size:11px;line-height:16px;color:var(--fg-secondary)}
.ml-ai-brand-b{display:flex;align-items:flex-end;gap:24px;flex-wrap:wrap}
.ml-ai-brand-i{display:flex;flex-direction:column;gap:4px}
.ml-ai-brand-i small{font-size:11px;line-height:14px;color:var(--fg-secondary)}
.ml-ai-brand-i em{font-size:12px;color:var(--fg-secondary)}
.ml-ai-logo{width:44px;height:44px;object-fit:contain;border-radius:8px;border:1px solid var(--border);background:var(--bg-surface)}
.ml-ai-color{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--fg-primary)}
.ml-ai-color i{width:20px;height:20px;border-radius:4px;border:1px solid var(--border);display:inline-block}
.ml-ai-status{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:6px;font-size:12px;line-height:18px}
.ml-ai-status span{flex:1}
.ml-ai-status.is-ok{background:var(--success-050);color:var(--success-600)}
.ml-ai-status.is-info{background:var(--info-030);color:var(--fg-primary);border:1px solid var(--info-100)}
.ml-ai-status.is-new{background:var(--warning-050);color:var(--warning-600)}
.ml-ai-status.is-muted{background:var(--primary-050);color:var(--fg-secondary)}
.ml-ai-status.is-col{flex-direction:column;align-items:stretch;gap:6px}
.ml-ai-status-t{display:flex;align-items:center;gap:8px}
.ml-ai-tick{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:4px;background:var(--bg-surface);color:var(--fg-primary);font-weight:600;cursor:pointer}
.ml-ai-src{display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:10px;font-size:11px;font-weight:600;line-height:16px;background:var(--info-050);color:var(--info-600)}
.ml-ai-src.is-file{background:var(--primary-050);color:var(--fg-primary)}
.ml-ai-btn{display:inline-flex;align-items:center;gap:6px;flex:none;height:30px;padding:0 12px;border-radius:4px;border:1px solid var(--accent-main);background:var(--bg-surface);color:var(--accent-main);font:600 12px/1 inherit;cursor:pointer}
.ml-ai-btn:hover{background:var(--accent-030)}
.ml-ai-btn.is-ghost{border-color:var(--border);color:var(--fg-secondary)}
.ml-ai-btn.is-ghost:hover{background:var(--primary-050)}
.pd-wt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0}
.pd-wt__lab{font-size:13px;font-weight:700;color:var(--fg-secondary);margin-right:4px}
.pd-wt button{display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px solid var(--container-border);border-radius:999px;background:var(--bg-surface);font:600 13px/20px var(--font-sans);color:var(--fg-secondary);cursor:pointer}
.pd-wt button:hover{border-color:var(--primary-400)}
.pd-wt button.is-on{border-color:var(--accent-action);color:var(--accent-action);background:color-mix(in srgb,var(--accent-action) 8%,white)}
.ml-aig{display:flex;flex-direction:column;gap:12px;min-height:0}
.ml-aig-grid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(6,minmax(0,161px));gap:8px;overflow-y:auto;min-height:0;max-height:calc(100vh - 310px)}
.ml-aig-card{display:flex;flex-direction:column;gap:5px;min-width:0;height:150px;box-sizing:border-box;overflow:hidden;padding:8px;border:1px solid var(--border);border-radius:var(--radius-md,8px);background:var(--bg-surface)}
.ml-aig-card.is-running{border-color:var(--info-400);background:var(--info-030)}
.ml-aig-card .ml-ai-status{margin-top:auto}
.ml-aig-card .ml-ai-skel{grid-template-columns:1fr}
.ml-aig-card .ml-ai-tick{font-size:11px;line-height:16px;padding:2px 6px;gap:6px;white-space:nowrap}
.ml-aig-head{display:flex;align-items:center;gap:8px;min-width:0;min-height:32px}
.ml-aig-head b{font-size:12px;line-height:16px;color:var(--fg-primary);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ml-aig-logo{width:28px;height:28px;flex:none;border-radius:8px;object-fit:contain;border:1px solid var(--border);background:var(--bg-surface)}
.ml-aig-logo.is-empty{display:inline-flex;align-items:center;justify-content:center;background:var(--primary-050);color:var(--fg-secondary)}
.ml-aig-lines{display:flex;flex-direction:column;gap:2px}
.ml-aig-line{display:flex;align-items:center;gap:6px;min-width:0;font-size:11px;line-height:16px;color:var(--fg-primary)}
.ml-aig-line .ntv-icon{flex:none;color:var(--fg-secondary)}
.ml-aig-line span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ml-aim-sum{min-height:24px}
.ml-aim-cnt{display:inline-flex;align-items:center;gap:12px}
.ml-aim-all .ntv-check__label{font-size:13px;font-weight:600;color:var(--fg-primary)}
.ml-aig-top{display:flex;align-items:center;justify-content:space-between;gap:4px}
.ml-aig-colors{display:flex;flex:none;gap:4px}
.ml-aig-colors .ml-ai-color i{width:12px;height:12px;border-radius:3px}
.ml-aig-card .ml-ai-status{padding:3px}
.ml-aig-card .ml-ai-skel{gap:6px}
.ml-aig-card .ml-ai-skel i{height:20px}
.ml-aig-wait{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--fg-secondary)}
.ml-aig-wait.is-run{color:var(--info-600)}
.ml-aig-pager{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:12px;color:var(--fg-secondary)}
.ml-aihint{display:flex;align-items:center;gap:6px;margin:-4px 0 4px;padding:6px 10px;border-radius:6px;background:var(--info-030);color:var(--info-600);font-size:12px;line-height:16px}
`;
fs.writeFileSync(cssPath, css);
console.log('done');
