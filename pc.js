/* 🖥️ หน้าจอคอม + เมนูซ้าย — ใช้ร่วม index.html / queue.html / live.html (v1.33 · 26 ธ.ค. 69)
   - ทำงานเฉพาะจอกว้าง ≥ 1024px · จอเล็กกว่านั้นไฟล์นี้ไม่แตะอะไรเลย (มือถือเหมือนเดิมทุกอย่าง)
   - เป็นชั้นจัดหน้าอย่างเดียว: สูตรค่าเที่ยว บันทึก GPS รูป Telegram ใช้ฟังก์ชันเดิมทั้งหมด */
(function(){
'use strict';
var MQ=window.matchMedia('(min-width:1024px)'), H=document.documentElement;
var PAGE=/\/queue\.html$/.test(location.pathname)?'queue':(/\/live\.html$/.test(location.pathname)?'live':'index');
var $=function(i){ return document.getElementById(i); };
function on(){ return H.classList.contains('pc'); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
function n0(x){ return Math.round(+x||0).toLocaleString('en-US'); }
function mk(tag,cls,html){ var e=document.createElement(tag); if(cls) e.className=cls; if(html!=null) e.innerHTML=html; return e; }
function ic(d,s){ return '<svg viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; }

/* ---------- ย้ายกล่องเดิมไปวางในผังจอคอม และย้ายกลับที่เดิมได้ (ย่อหน้าต่าง) ---------- */
var docks=[];
function dock(el,to,before){ if(!el||!to) return; var c=document.createComment('pc'); el.parentNode.insertBefore(c,el); to.insertBefore(el,before||null); docks.push([el,c]); }
function undock(){ while(docks.length){ var d=docks.pop(); d[1].parentNode.insertBefore(d[0],d[1]); d[1].remove(); } }

/* ==================== เมนูซ้าย ==================== */
var I={book:'M8 3h8v4H8zM16 5h3v16H5V5h3M9 12h6M9 16h6',add:'M12 5v14M5 12h14',map:'M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4',
  fuel:'M4 21V4h9v17M3 21h11M13 10h3v7a2 2 0 004 0V9l-3-3M6 8h5',hist:'M12 7v5l3 2M12 3a9 9 0 110 18 9 9 0 010-18',rep:'M5 20V10M12 20V4M19 20v-7',
  adm:'M6 11h12v10H6zM8 11V7a4 4 0 018 0v4',set:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',truck:'M3 6h11v10H3zM14 9h4l3 4v3h-7M7.5 19a2 2 0 100-4 2 2 0 000 4M17.5 19a2 2 0 100-4 2 2 0 000 4',
  pen:'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4',col:'M15 6l-6 6 6 6',user:'M12 12a4 4 0 100-8 4 4 0 000 8M4 21c1-4 4-6 8-6s7 2 8 6'};
var MENU=[
  ['งานประจำวัน',[
    {k:'book',t:'จองคิว',i:I.book,s:[['queue','คิวส่งสินค้า'],['newbook','จองคิวใหม่']]},
    {k:'save',t:'บันทึกการส่ง',i:I.add,s:[['add','ก่อนออกรถ'],['pending','รอส่งรูปปลายทาง']]},
    {k:'map',t:'แผนที่รถ',i:I.map,go:'live'},
    {k:'fuel',t:'น้ำมัน',i:I.fuel,s:[['fuel','บันทึกเติมน้ำมัน'],['fueleco','อัตราสิ้นเปลืองต่อรถ']]}]],
  ['ตรวจสอบ',[
    {k:'hist',t:'ประวัติการส่ง',i:I.hist,s:[['history','บิลทั้งหมด'],['edited','บิลที่แก้ไขเพิ่มเติม'],['cancelled','บิลที่ยกเลิก']]},
    {k:'rep',t:'รายงาน',i:I.rep,s:[['report','สรุปรายเดือน'],['trip','ค่าเที่ยวรายคน'],['carrep','เที่ยวและระยะทางต่อรถ']]}]],
  ['แอดมิน / เจ้าของ',[
    {k:'adm',t:'งานแอดมิน',i:I.adm,s:[['approve','รออนุมัติ'],['sendpay','ส่งค่าเที่ยวเข้าเงินเดือน'],['log','ประวัติการแก้และกู้คืน']]},
    {k:'set',t:'ตั้งค่า',i:I.set,s:[['rights','สิทธิ์แอดมิน'],['store','จุดร้านและระยะเตือน'],['gpsdev','หมายเลขเครื่อง GPS']]}]]
];
var PARENT={live:'map'}; MENU.forEach(function(g){ g[1].forEach(function(m){ (m.s||[]).forEach(function(s){ PARENT[s[0]]=m.k; }); }); });
function urlOf(v){ return v==='live'?'live.html':((v==='queue'||v==='newbook')?'queue.html#'+v:'index.html#pc-'+v); }
function here(v){ return (v==='live')?PAGE==='live':((v==='queue'||v==='newbook')?PAGE==='queue':PAGE==='index'); }
var view=PAGE==='live'?'live':(PAGE==='queue'?'queue':'add');

/* เมนูที่กางไว้ค้างข้ามหน้า แต่เปิดโปรแกรมใหม่ = ปิดหมด (จำเฉพาะตอนมาจากหน้าในโปรแกรมนี้ หรือกดรีเฟรช) */
var KO='kmmh_pcnav_open', KM='kmmh_pcnav_min', open={};
(function(){
  try{
    var nav=(performance.getEntriesByType&&performance.getEntriesByType('navigation')[0])||{}, base=location.href.replace(/[?#].*$/,'').replace(/[^\/]*$/,'');
    if(nav.type==='reload' || nav.type==='back_forward' || (document.referrer && document.referrer.indexOf(base)===0)) (JSON.parse(sessionStorage.getItem(KO)||'[]')||[]).forEach(function(k){ open[k]=1; });
    else sessionStorage.removeItem(KO);
  }catch(e){}
})();
function keep(){ try{ sessionStorage.setItem(KO,JSON.stringify(Object.keys(open))); }catch(e){} }
var navEl=null;
function isMin(){ try{ return localStorage.getItem(KM)==='1'; }catch(e){ return false; } }
function setMin(v){ try{ localStorage.setItem(KM,v?'1':'0'); }catch(e){} H.classList.toggle('pcmin',v); drawNav(); setTimeout(function(){ window.dispatchEvent(new Event('resize')); },60); }
function drawNav(){
  if(!navEl) return;
  var min=isMin(), cur=PARENT[view], h='<div class="pn-logo"><span class="pn-mark">'+ic(I.truck,22)+'</span><div><b>จัดส่งสินค้า</b><small>กิจมั่งมีโฮม</small></div></div><div class="pn-list">';
  MENU.forEach(function(g){
    h+='<div class="pn-g">'+g[0]+'</div>';
    g[1].forEach(function(m){
      var op=!!open[m.k] && !min, c=cur===m.k;
      if(m.go) h+='<a class="pn-m'+(c?' cur':'')+'" href="'+urlOf(m.go)+'" data-v="'+m.go+'" title="'+m.t+'"'+(c?' aria-current="page"':'')+'>'+ic(m.i)+'<span>'+m.t+'</span></a>';
      else{
        h+='<button type="button" class="pn-m'+(c?' cur':'')+(op?' op':'')+'" data-k="'+m.k+'" aria-expanded="'+op+'" title="'+m.t+'">'+ic(m.i)+'<span>'+m.t+'</span>'+'<i class="pn-n" data-n="'+m.k+'"></i>'+ic(op?'M6 9l6 6 6-6':'M9 6l6 6-6 6',16)+'</button>';
        if(op) h+='<div class="pn-s">'+m.s.map(function(s){ return '<a href="'+urlOf(s[0])+'" data-v="'+s[0]+'"'+(view===s[0]?' class="on" aria-current="page"':'')+'>'+s[1]+'<i class="pn-n" data-n="'+s[0]+'"></i></a>'; }).join('')+'</div>';
      }
    });
  });
  h+='</div><div class="pn-foot"><button type="button" class="pn-user" title="กดเพื่อสลับผู้ใช้">'+ic(I.user)+'<div><b id="pnRole">—</b><small>กดเพื่อสลับผู้ใช้</small></div></button>'
    +'<button type="button" class="pn-col" title="'+(min?'กางเมนู':'ย่อเมนู')+'" aria-label="'+(min?'กางเมนู':'ย่อเมนู')+'">'+ic(min?'M9 6l6 6-6 6':I.col,18)+'<span>ย่อเมนู</span></button></div>';
  var l=navEl.querySelector('.pn-list'), sy=l?l.scrollTop:0;
  navEl.innerHTML=h; navEl.querySelector('.pn-list').scrollTop=sy; tick();
}
function tick(){   // ชื่อผู้ใช้ + ตัวเลขค้าง
  if(!navEl||!on()) return;
  var r=$('pnRole'), t='พนักงาน', num={};
  if(PAGE==='index'){
    t=currentRole==='owner'?'👑 เจ้าของ':(currentRole==='admin'?'🔑 แอดมิน':'พนักงาน');
    var rs=(typeof records!=='undefined'&&records)||[];
    num.pending=num.save=rs.filter(function(x){ return !x.step2Done && x.status!=='cancelled'; }).length;
    num.approve=num.adm=rs.filter(function(x){ return x.status==='pending'; }).length;
  }
  if(r && r.textContent!==t){ r.textContent=t; }
  navEl.querySelectorAll('.pn-n').forEach(function(e){ var k=e.getAttribute('data-n'), v=num[k]?String(num[k]):''; if(open[k]&&!isMin()) v=''; if(e.textContent!==v) e.textContent=v; });
}
function onNav(ev){
  var a=ev.target.closest('a[data-v]');
  if(a){
    if(ev.ctrlKey||ev.metaKey||ev.shiftKey||ev.button) return;
    if(here(a.getAttribute('data-v'))){ ev.preventDefault(); goView(a.getAttribute('data-v')); }
    else if(!formOk()) ev.preventDefault();
    return;
  }
  var b=ev.target.closest('button'); if(!b) return;
  if(b.hasAttribute('data-k')){
    var k=b.getAttribute('data-k');
    if(isMin()){ open[k]=1; keep(); setMin(false); return; }
    if(open[k]) delete open[k]; else open[k]=1;
    keep(); drawNav(); var f=navEl.querySelector('[data-k="'+k+'"]'); if(f) f.focus({preventScroll:true});
  }else if(b.classList.contains('pn-col')) setMin(!isMin());
  else if(b.classList.contains('pn-user')){ if(PAGE==='index') switchUser(); else if(formOk()) location.href='index.html#pc-approve'; }
}
function setView(v){ if(view===v && H.getAttribute('data-pcv')===v) return; view=v; H.setAttribute('data-pcv',v); drawNav(); }

/* ==================== แผงขวา (รายละเอียด/แก้บิล) ==================== */
function panels(){ return [$('editModal'),$('detailModal')].filter(Boolean); }
function syncPanel(){
  var o=on() && panels().some(function(m){ return m.classList.contains('show'); });
  if(H.classList.contains('pcpanel')!==o) H.classList.toggle('pcpanel',o);
  mark();
}
var dirty=false;
function formOk(){   // ออกไปหน้าอื่น (คนละไฟล์) ทั้งที่กรอกค้าง → ถามก่อน · ข้อความหน้าก่อนออกรถเก็บเป็นร่างให้อยู่แล้ว เหลือรูป
  if(!okLeave()) return false;
  if(PAGE==='index' && typeof photosBefore!=='undefined' && photosBefore.length) return confirm('มีรูปก่อนออกรถที่ยังไม่ได้บันทึก '+photosBefore.length+' รูป\n\nออกจากหน้านี้ รูปจะหาย ไปต่อไหม?');
  if(PAGE==='queue' && (['fBill','fCustomer','fPhone','fNote','fDestLink'].some(function(i){ return $(i) && $(i).value.trim(); }) || pendingDest || _pendingAttach)) return confirm('ใบจองคิวนี้ยังไม่ได้บันทึก\n\nทิ้งข้อมูลที่กรอกไว้แล้วไปต่อไหม?');
  return true;
}
function okLeave(){   // กำลังแก้บิลค้างอยู่ → ถามก่อนทิ้ง
  var e=$('editModal'); if(!e || !e.classList.contains('show')) return true;
  if(dirty && !confirm('ยังไม่ได้บันทึกการแก้ไขบิลนี้\n\nทิ้งสิ่งที่แก้ไว้แล้วไปต่อไหม?')) return false;
  closeEditModal(); return true;
}
function closePanels(){ if(!okLeave()) return false; if($('detailModal') && $('detailModal').classList.contains('show')) closeDetail(); return true; }
var sel=null;
function mark(){ document.querySelectorAll('[data-row]').forEach(function(e){ var c=sel!=null && H.classList.contains('pcpanel') && e.getAttribute('data-row')===String(sel); if(e.classList.contains('sel')!==c) e.classList.toggle('sel',c); }); }

var goView=function(){}, switchUser=function(){}, build=function(){}, ready=function(){};
function head(title,sub,acts){ return mk('div','pch','<div><h1>'+title+'</h1><div class="pch-s">'+(sub||'')+'</div></div><div class="pch-a">'+(acts||'')+'</div>'); }

/* ==================== index.html ==================== */
if(PAGE==='index'){
  var TITLE={approve:['รออนุมัติ','บิลที่คนขับบันทึกแล้ว รอแอดมินหรือเจ้าของอนุมัติ'],cancelled:['บิลที่ยกเลิก','ข้อมูลยังเก็บครบ กู้คืนได้ ค่าเที่ยวจะกลับมาด้วย'],log:['ประวัติการแก้และกู้คืน','ใครแก้อะไร เมื่อไร เพราะอะไร'],
    sendpay:['ส่งค่าเที่ยวเข้าเงินเดือน',''],trip:['ค่าเที่ยวรายคน',''],store:['จุดร้านและระยะเตือน','ใช้กับหน้าจองคิว ทุกเครื่องเห็นตรงกัน'],gpsdev:['หมายเลขเครื่อง GPS','ตั้งครั้งเดียวต่อมือถือ (ตั้งบนมือถือเครื่องนั้น)'],
    fuel:['บันทึกเติมน้ำมัน','ติดตามค่าน้ำมันและอัตราสิ้นเปลือง'],fueleco:['อัตราสิ้นเปลืองต่อรถ','คิดจากระยะเลขไมล์ระหว่างการเติมแต่ละครั้ง'],report:['สรุปรายเดือน',''],carrep:['เที่ยวและระยะทางต่อรถ','']};
  var TAB={approve:'approve',cancelled:'cancelled',log:'log',sendpay:'payroll',trip:'payroll'};
  var ADMIN={approve:1,cancelled:1,log:1,sendpay:1,trip:1,store:1,gpsdev:1,rights:1};
  var pageOf=function(v){ return ADMIN[v]?(v==='rights'?'rights':'admin'):({edited:'history',carrep:'report',fueleco:'fuel'}[v]||v); };
  var want=null, moM=['','ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'];
  var o={ showPage:showPage, switchAdminTab:switchAdminTab, renderHistory:renderHistory, isUserBusy:isUserBusy, renderPayrollPreview:renderPayrollPreview, showDetail:showDetail, openEditModal:openEditModal, adminSwitchRole:adminSwitchRole, renderFuelPage:renderFuelPage };

  goView=function(v){
    if(!closePanels()) return;
    if(v==='rights' && currentRole!=='owner'){ showPinModal('owner',function(){ goView('rights'); }); return; }
    if(ADMIN[v] && currentRole==='driver'){ showPinModal('admin',function(){ goView(v); }); return; }
    want=v; showPage(pageOf(v)); window.scrollTo(0,0);
  };
  switchUser=function(){ adminSwitchRole(); };
  showPage=function(p){
    if(!on()) return o.showPage(p);
    if(p!=='rights' && !$('page-'+p)) return o.showPage(p);
    var v=want; want=null;
    if(p==='admin' && currentRole==='driver'){ goView('approve'); return; }
    if(p==='rights'){
      document.querySelectorAll('.page').forEach(function(x){ x.classList.remove('active'); });
      $('page-rights').classList.add('active'); setView('rights'); flushPendingFresh(); dRight.load(true); dRight.paint(); return;
    }
    if(!v || pageOf(v)!==p) v=p==='admin'?({cancelled:'cancelled',log:'log',payroll:'sendpay'}[adminCurrentTab]||'approve'):p;
    setView(v); o.showPage(p);
    if(TAB[v]) switchAdminTab(TAB[v]);
    titles();
  };
  switchAdminTab=function(t){
    o.switchAdminTab(t);
    if(on() && $('page-admin').classList.contains('active') && TAB[view]!==t) setView({approve:'approve',cancelled:'cancelled',log:'log',payroll:'sendpay'}[t]);
    titles();
  };
  adminSwitchRole=async function(){ var r=await o.adminSwitchRole(); if(on()){ if(view==='rights' && currentRole!=='owner') goView('approve'); tick(); } return r; };
  // แผงรายละเอียดบนจอคอมไม่บังหน้า → ข้อมูลใหม่จากเครื่องอื่นเข้าได้ตามปกติ (แผงแก้บิลยังกันเหมือนเดิม)
  isUserBusy=function(){
    if(!on()) return o.isUserBusy();
    if($('page-add').classList.contains('active')) return true;
    return Array.prototype.some.call(document.querySelectorAll('.modal-bg.show'),function(m){ return m.id!=='detailModal'; });
  };
  showDetail=function(id){ if(on()){ if(!okLeave()) return; sel=id; } o.showDetail(id); if(on()){ var c=$('detailContent'); c.scrollTop=0; syncPanel(); } };
  openEditModal=function(id){
    if(!on()) return o.openEditModal(id);
    if(!okLeave()) return;
    if(currentRole==='driver'){ showPinModal('admin',function(){ openEditModal(id); }); return; }
    o.openEditModal(id); sel=id; dirty=false; $('detailModal').classList.remove('show'); $('editModal').firstElementChild.scrollTop=0; syncPanel();
  };

  /* ---------- ประวัติ: ตาราง ---------- */
  var HN=60, shown=HN;
  function carS(c){ c=String(c||''); return c.indexOf('ผจ-9245')>=0?'ผจ-9245':(c.indexOf('ผม-9721')>=0?'ผม-9721':(c.indexOf('6 ล้อ')>=0?'84-5763':'-')); }
  function dS(d){ return String(d||'').slice(8,10)+'/'+String(d||'').slice(5,7); }
  function typeB(r){ var t=delivTypeOf(r); return '<span class="tb t-'+esc(t)+'">'+({receive:'รับสินค้า',upk:'UPK',klang:'ส่งคลัง'}[t]||'ส่งลูกค้า')+'</span>'; }
  function tags(r){
    var a=[], ph=(r.photosBefore||[]).length+(r.photosAfter||[]).length;
    if(r.status==='pending') a.push(['r','รออนุมัติ']);
    if(!r.step2Done) a.push(['r','รอส่งรูปปลายทาง']);
    if(r.incomplete) a.push(['r','หัก 50% · '+penaltyLabel(r)]);
    if(r.overpayNote) a.push(['a','จ่ายเกิน · หักคืน: '+r.overpayNote]);
    if(delivTypeOf(r)!=='klang' && (r.brickOn||r.crane||r.labor)) a.push(['a','พิเศษ: '+[r.brickOn?'อิฐ '+n0(r.brickQty):'',r.crane?'เครน':'',r.labor?'แรงงาน':''].filter(Boolean).join(' ')]);
    return a.map(function(x){ return '<span class="tg '+x[0]+'">'+esc(x[1])+'</span>'; }).join('')+(ph?'<span class="tg">รูป '+ph+'</span>':'');
  }
  function histRows(){
    var q=histNorm(histQuery);
    return records.filter(function(r){ if(r.status==='cancelled') return false; if(view==='edited' && !heList(r.id).length && !r.lastEditedAt) return false;
      return q?histMatch(r,q):(!histFilter||r.date.startsWith(histFilter)); }).sort(histOrder);
  }
  renderHistory=function(){
    o.renderHistory();
    if(!on()) return;
    var f=histRows(), q=histNorm(histQuery), ed=view==='edited';
    var ms=Array.from(new Set(records.map(function(r){ return r.date.slice(0,7); }))).sort().reverse();
    var s=$('pcHistM'), so='<option value="">ทุกเดือน</option>'+ms.map(function(m){ return '<option value="'+esc(m)+'">'+moM[+m.slice(5,7)]+' '+(+m.slice(0,4)+543)+'</option>'; }).join('');
    if(s.innerHTML!==so) s.innerHTML=so; s.value=histFilter;
    $('pcHistH').textContent=ed?'บิลที่แก้ไขเพิ่มเติม':'ประวัติการส่ง';
    $('pcHistS').textContent=(q?'ผลค้นหา "'+histQuery.trim()+'" ทุกเดือน · ':'')+n0(f.length)+' บิล · ค่าเที่ยวรวม '+n0(f.reduce(function(a,r){ return a+(r.tripTotal||0); },0))+' บาท'+(_heState==='err'?' · ⚠️ โหลดประวัติการแก้ไขไม่ได้ เครื่องหมายสีเหลืองอาจไม่ครบ':'');
    var list=$('histList');
    if(!f.length){ list.innerHTML='<div class="card pc-emp">'+(q?'ไม่พบบิลที่ตรงกับคำค้น':(ed?'ยังไม่มีบิลที่แก้ไขเพิ่มเติม':'ยังไม่มีข้อมูล'))+'</div>'; return; }
    list.innerHTML='<div class="card pc-tb"><table class="pct"><thead><tr><th>เลขบิล</th><th>ออก–ถึง</th><th>ปลายทาง</th><th>ประเภท</th><th>รถ</th><th>คน</th><th class="n">บาท</th><th>แก้ไข</th></tr></thead><tbody>'
      +f.slice(0,shown).map(function(r){
        var e=heList(r.id).length||r.lastEditedAt, a=histHM(r.timeOut), b=r.step2Done?histHM(r.timeArrival):'', dn=destParts(r.dest||'').name||(r.dest?'(ลิงก์แผนที่)':'-');
        return '<tr data-row="'+(+r.id)+'" onclick="showDetail('+(+r.id)+')"><td class="b">'+esc(r.bill)+'</td><td class="w">'+dS(r.date)+'<small>'+(a||'-')+(b?'–'+b:'')+'</small></td>'
          +'<td class="d"><span title="'+esc(r.dest)+'">'+esc(dn)+'</span><div>'+tags(r)+'</div></td><td>'+typeB(r)+'</td><td class="w">'+carS(r.car)+'</td><td>'+esc([r.driver].concat(r.helpers||[]).filter(Boolean).join(', '))+'</td>'
          +'<td class="n">'+(r.incomplete?'<s>'+n0(r.tripTotal*2)+'</s> ':'')+n0(r.tripTotal)+'</td>'
          +'<td><button type="button" class="pen'+(e?' ed':'')+'" title="'+(e?'บิลนี้แก้ไขเพิ่มเติมแล้ว · ':'')+'แก้ไขบิล '+esc(r.bill)+'" aria-label="แก้ไขบิล '+esc(r.bill)+'" onclick="event.stopPropagation();openEditModal('+(+r.id)+')">'+ic(I.pen,18)+'</button></td></tr>';
      }).join('')+'</tbody></table>'+(f.length>shown?'<button type="button" class="obtn pc-more" id="pcMore">แสดงเพิ่ม (เหลือ '+n0(f.length-shown)+' บิล)</button>':'')+'</div>';
    if($('pcMore')) $('pcMore').onclick=function(){ shown+=HN; renderHistory(); };
    mark();
  };

  /* ---------- ค่าเที่ยวรายคน: กล่องสรุป + บิลที่แก้ + เที่ยวต่อรถ ---------- */
  renderPayrollPreview=async function(){
    var r=await o.renderPayrollPreview(); if(on()) tripSide(); return r;
  };
  function cycleBills(rg){ return records.filter(function(r){ return (r.status||'active')==='active' && r.step2Done && r.date>=rg.start && r.date<=rg.end; }); }
  function tripSide(){
    var ym=$('prMonth').value, st=$('pcTripSt'), sd=$('pcTripSd'); if(!st) return;
    if(!ym){ st.innerHTML=sd.innerHTML=''; return; }
    var rg=tripCycleRange(ym), bl=cycleBills(rg), d=computeTripPay(ym), nk=Object.keys(d).filter(function(n){ return d[n].pay>0; });
    var tot=nk.reduce(function(a,n){ return a+d[n].pay; },0), ed=heInCycle(rg).concat(heMovedOut(rg).map(function(e){ return {r:{id:e.delivery_id,bill:e.bill,out:1},edits:[e]}; }));
    var bx=function(l,v,u,c){ return '<div class="card sb"'+(c?' style="background:#fff0cf;border-color:#e8c877;color:#5c3400"':'')+'><small>'+l+'</small><b>'+v+'</b> '+u+'</div>'; };
    st.innerHTML=bx('บิลส่งครบ',n0(bl.length),'บิล')+bx('ค่าเที่ยวรวม',n0(tot),'บาท')+bx('พนักงาน',nk.length,'คน')+bx('แอดมินแก้ไขเพิ่มเติม',ed.length,'บิล',ed.length);
    var cars={}; bl.forEach(function(r){ var k=carS(r.car), x=cars[k]=cars[k]||{n:0,b:0,km:0}; x.n++; x.b+=+r.tripTotal||0; if(r.gpsOut&&r.gpsArrival) x.km+=calcDistance(r.gpsOut,r.gpsArrival)||0; });
    sd.innerHTML='<div class="card"><h2>บิลที่แอดมินแก้ไขเพิ่มเติม</h2>'+(_heState!=='ok'?'<p class="tg r">⚠️ โหลดประวัติการแก้ไขไม่ได้ ตารางนี้อาจไม่ครบ</p>':'')+(ed.length?'<table class="pct sm"><thead><tr><th>เลขบิล</th><th>แก้อะไร</th><th>เหตุผล / หลักฐาน</th><th>ใคร / เมื่อไร</th><th class="n">บาท เดิม → ใหม่</th></tr></thead><tbody>'
      +ed.map(function(x){ return x.edits.map(function(e){ var a=e.trip_before, b=e.trip_after;
        return '<tr'+(x.r.id&&!x.r.out?' data-row="'+(+x.r.id)+'" onclick="showDetail('+(+x.r.id)+')"':'')+'><td class="b">'+esc(x.r.bill)+(x.r.out?'<small>ย้ายวันที่ออกจากรอบนี้</small>':'')+'</td><td>'+esc(heWhat(e))+(hePayChanged(e)?'<small>'+esc(hePayText(e.pay_before,e.pay_after))+'</small>':'')+'</td><td>'+esc(e.reason||'')+evBtn(e)+'</td><td>'+esc(heWho(e))+'<small>'+esc(heTime(e.edited_at))+'</small></td><td class="n">'+((a==null||b==null||+a===+b)?'ไม่เปลี่ยน':n0(a)+' → '+n0(b))+'</td></tr>'; }).join(''); }).join('')+'</tbody></table>':'<p class="mut">งวดนี้ยังไม่มีบิลที่แก้ไขเพิ่มเติม</p>')+'</div>'
      +'<div class="card"><h2>เที่ยวต่อรถ</h2>'+(Object.keys(cars).length?'<table class="pct sm"><thead><tr><th>รถ</th><th class="n">เที่ยว (บิล)</th><th class="n">ค่าเที่ยว บาท</th><th class="n">ระยะทาง กม.</th></tr></thead><tbody>'
      +Object.keys(cars).sort(function(a,b){ return cars[b].n-cars[a].n; }).map(function(k){ return '<tr><td>'+esc(k)+'</td><td class="n">'+n0(cars[k].n)+'</td><td class="n">'+n0(cars[k].b)+'</td><td class="n">'+n0(cars[k].km)+'</td></tr>'; }).join('')+'</tbody></table><p class="mut">ระยะทางประมาณจากพิกัด GPS ขาเดียว</p>':'<p class="mut">ไม่มีบิลในงวดนี้</p>')+'</div>';
    // กล่องสรุปบิลที่แก้ (แบบมือถือ) ซ้ำกับตารางขวา → ซ่อนเฉพาะกล่องนั้น คำเตือนสีแดงยังอยู่
    Array.prototype.forEach.call($('prPreview').children,function(c){ var b=c.firstElementChild; if(b && b.tagName==='B' && b.textContent.indexOf('✏️ บิลที่แก้ไขเพิ่มเติม (')===0){ c.style.display='none'; c.setAttribute('data-pch','1'); } });
    mark();
  }
  function tripExcel(){
    var ym=$('prMonth').value, d=window._prData, nk=window._prNicks||[];
    if(!ym||!d||!nk.length){ toast('err','ยังไม่มีข้อมูลงวดนี้'); return; }
    if(typeof XLSX==='undefined'){ toast('err','โหลดตัวทำ Excel ไม่สำเร็จ เช็กเน็ตแล้วลองใหม่'); return; }
    var a=[['ชื่อเล่น','ชื่อในระบบเงินเดือน','เที่ยว','ค่าเที่ยว (บาท)']], b=[['ชื่อเล่น','วันที่','เลขบิล','หน้าที่','บาท','แก้ไขเพิ่มเติม']];
    nk.forEach(function(n){ var e=prResolveEmp(n); a.push([n,e?e.full_name:'',d[n].trips,Math.round(d[n].pay)]); d[n].lines.slice().sort(function(x,y){ return x.date.localeCompare(y.date); }).forEach(function(l){ b.push([n,tripThDate(l.date),l.bill,l.role,l.amt,l.edit||'']); }); });
    var w=XLSX.utils.book_new(); XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(a),'ยอดรายคน'); XLSX.utils.book_append_sheet(w,XLSX.utils.aoa_to_sheet(b),'รายบิล');
    XLSX.writeFile(w,'ค่าเที่ยวรายคน-'+ym+'.xlsx');
  }

  function titles(){
    var t=TITLE[view]; if(!t) return;
    var h={admin:'pcAdmH',report:'pcRepH',fuel:'pcFuelH'}[pageOf(view)], e=h&&$(h); if(!e) return;
    var s=t[1]; if(view==='trip'||view==='sendpay'){ var ym=$('prMonth').value; if(ym){ var g=tripCycleRange(ym); s='รอบตัดยอด '+tripThDate(g.start)+' ถึง '+tripThDate(g.end); } }
    e.querySelector('h1').textContent=t[0]; e.querySelector('.pch-s').textContent=s;
  }
  function card(sel){ var e=document.querySelector(sel); return e?e.closest('.card'):null; }
  build=function(){
    /* ก่อนออกรถ */
    var pa=$('page-add'), top=head('บันทึกก่อนออกรถ','<span id="pcAddD"></span>'), g=mk('div','pcg'), L=mk('div','pcl'), Rr=mk('div','pcr'), car=mk('div','card step1-card','<div class="card-title">รถและคน</div>'), pay=mk('div','card','<div class="card-title">สรุปค่าตอบแทน</div><p class="mut" id="pcPayE">เลือกประเภท รถ และคนขับแล้ว ยอดจะขึ้นตรงนี้</p>');
    pa.insertBefore(top,pa.firstChild); pa.appendChild(g); g.appendChild(L); g.appendChild(Rr);
    dock($('todaySub'),top.querySelector('.pch-s')); dock($('tripModeCard'),top.querySelector('.pch-a'));
    var bill=card('#fBill'), sp=card('#chipBrick'), ph=card('#photoBefore');
    dock(bill,L); L.appendChild(car); dock(sp,L);
    ['fCar','fDriver','helperChips'].forEach(function(i){ dock($(i).closest('.fg'),car); });
    dock(ph,Rr); Rr.appendChild(pay); dock($('bonusCard'),pay,$('pcPayE')||pay.lastElementChild);
    dock($('saveStep1Btn'),Rr); dock($('finishTripBtn'),Rr); dock($('saveStep1Btn')&&pa.querySelector('[onclick="clearForm()"]'),Rr);
    built.push(top,g,car,pay);
    /* รอส่งรูป */
    var pp=head('รอส่งรูปปลายทาง','บิลที่ออกรถแล้ว รอกรอกรูปและพิกัดปลายทาง'); $('page-pending').insertBefore(pp,$('page-pending').firstChild); built.push(pp);
    /* ประวัติ */
    var ps=$('page-history'), hh=head('<span id="pcHistH">ประวัติการส่ง</span>','<span id="pcHistS"></span>','<select id="pcHistM" aria-label="เลือกเดือน"></select><span id="pcHistQ"></span><button type="button" class="obtn" id="pcHistX">Excel</button>');
    ps.insertBefore(hh,ps.firstChild); dock($('histSearch').parentNode,$('pcHistQ')); built.push(hh);
    $('pcHistM').onchange=function(){ shown=HN; setHF(this.value); };
    $('histSearch').addEventListener('input',function(){ shown=HN; });
    $('pcHistX').onclick=function(){ populateMonths(); $('repMonth').value=histFilter; exportExcel(); };
    /* แอดมิน */
    var pd=$('page-admin'), ah=head('แอดมิน','','<button type="button" class="obtn trip-only" id="pcTripX">Excel</button><button type="button" class="obtn trip-only" id="pcTripP">พิมพ์ใบสรุป</button>'); ah.id='pcAdmH'; pd.insertBefore(ah,pd.firstChild);
    $('pcTripX').onclick=tripExcel; $('pcTripP').onclick=function(){ printTripPayReport(); };
    var pt=$('adminTabPayroll'), st=mk('div','pcst'), tg=mk('div','pcg'), sd=mk('div','pcr'); st.id='pcTripSt'; sd.id='pcTripSd';
    pt.insertBefore(st,pt.firstChild); pt.appendChild(tg); var pc0=$('prPreview').closest('.card'); dock(pc0,tg); tg.appendChild(sd); built.push(ah,st,tg);
    $('prMonth').addEventListener('change',titles);
    /* น้ำมัน */
    var pf=$('page-fuel'), fh=head('น้ำมัน',''); fh.id='pcFuelH'; pf.insertBefore(fh,pf.firstChild);
    var fg=mk('div','pcg'), fr=mk('div','pcr'); pf.appendChild(fg); var ff=card('#fuelDate'); ff.classList.add('pf-form'); dock(ff,fg); fg.appendChild(fr); var fs=card('#fuelSummary'); fs.classList.add('pf-sum'); dock(fs,fr); dock(card('#fuelHistory'),fr); built.push(fh,fg);
    /* รายงาน */
    var pr=$('page-report'), rh=head('สรุปรายเดือน','','<span id="pcRepM"></span>'); rh.id='pcRepH'; pr.insertBefore(rh,pr.firstChild); dock($('repMonth'),$('pcRepM')); built.push(rh);
    var rg=mk('div','pcrep'); pr.insertBefore(rg,pr.querySelector('.stat-row').nextSibling); built.push(rg);
    [['#empChart','emp'],['#empTable','emp'],['#carChart','car'],['#carDistTable','car'],['#rDistTotal','car'],['#errChart','emp']].forEach(function(x){ var c=card(x[0]); if(c){ c.setAttribute('data-rp',x[1]); dock(c,rg); } });
    /* สิทธิ์แอดมิน */
    var pg=$('page-rights'); if(!pg){ pg=mk('div','page','<div class="pch"><div><h1>สิทธิ์แอดมิน</h1><div class="pch-s">เห็นและแก้หน้านี้ได้เฉพาะเจ้าของ · มีผลกับทุกเครื่องทันที</div></div><div class="pch-a"><button type="button" class="obtn" id="drAllOff" onclick="dRight.allOff()">ปิดทุกสิทธิ์</button></div></div><div id="drBody"></div>'); pg.id='page-rights'; $('page-admin').parentNode.insertBefore(pg,$('page-admin').nextSibling); }
    var d=new Date(); $('pcAddD').textContent=d.getDate()+' '+moM[d.getMonth()+1]+' '+(d.getFullYear()+543)+' · ';
    var ac=document.querySelector('.page.active'), id=ac?ac.id.slice(5):'add'; setView(id==='admin'?({cancelled:'cancelled',log:'log',payroll:'sendpay'}[adminCurrentTab]||'approve'):id);
    titles(); if(id==='history') renderHistory(); if(id==='admin'&&adminCurrentTab==='payroll') renderPayrollPreview();
  };
  ready=function(){
    var m=/^#pc-(\w+)$/.exec(location.hash); if(!m) return;
    history.replaceState(null,'',location.pathname);
    if(on() && PARENT[m[1]] && here(m[1])) goView(m[1]);
  };
  window.addEventListener('hashchange',ready);
  $('editModal').addEventListener('input',function(){ dirty=true; }); $('editModal').addEventListener('click',function(e){ if(e.target.closest('.chip')) dirty=true; });
}

/* ==================== queue.html ==================== */
if(PAGE==='queue'){
  var q={ go:go, renderQueue:renderQueue, showDetail:showDetail, setDest:setDest, parseDestLink:parseDestLink, onAttach:null };
  var pm=null, pmk=null, dfav=null;
  goView=function(v){ closePanels(); go(v==='newbook'?'Book':'Queue'); };
  go=function(p){ q.go(p); if(!on()) return; setView(p==='Book'?'newbook':'queue'); if(p==='Book'){ $('detailModal').classList.remove('show'); setTimeout(bookMap,60); } };
  showDetail=function(id){
    q.showDetail(id); if(!on()) return;
    sel=id; var b=find(id), h='';
    if(b){   // ปุ่มชุดเดียวกับบนการ์ด (คำสั่งเดิมทุกปุ่ม)
      var t=mk('div','',card(b)), ac=t.querySelector('.acts'); if(ac) h=ac.innerHTML;
      if(h) $('detailInfo').insertAdjacentHTML('beforeend','<h2 class="pd-h">เปลี่ยนสถานะ / ส่งต่อ</h2><div class="acts pd-a">'+h+'</div>');
    }
    syncPanel();
  };
  /* 3 ช่อง: ใช้การ์ดเดิมทุกใบ แค่ย้ายเข้าช่องตามหัวข้อ */
  renderQueue=function(){
    q.renderQueue(); if(!on()) return;
    var L=$('queueList'), bs=state.bookings||[];
    if(_cloudPending || !L.querySelector('.group-h')) return;
    var cnt=function(s){ return bs.filter(function(b){ return b.status===s; }).length; };
    var c={a:mk('section','qc'),b:mk('section','qc'),c:mk('section','qc'),d:mk('div','qx')}, cur='a';
    c.a.innerHTML='<h2>รอจัดส่ง <span>'+cnt('booked')+'</span></h2>'; c.b.innerHTML='<h2>กำลังส่ง <span>'+cnt('delivering')+'</span></h2>'; c.c.innerHTML='<h2>ยังไม่ส่งวันนี้ <span>'+(cnt('postponed')+cnt('onhold'))+'</span></h2>';
    var kids=Array.prototype.slice.call(L.children), skip=false;
    kids.forEach(function(k){
      if(k.classList.contains('group-h')){
        var t=k.textContent; skip=false;
        if(t.indexOf('แนะนำส่งด้วยกัน')>=0) cur='a';
        else if(t.indexOf('รอจัดส่ง')>=0){ cur='a'; if(!c.a.querySelector('.q')) k.style.display='none'; else k.textContent='รอจัดส่ง บิลอื่น'; }
        else if(t.indexOf('กำลังส่ง')>=0){ cur='b'; k.style.display='none'; }
        else if(t.indexOf('นัดส่งล่วงหน้า')>=0||t.indexOf('ยังไม่มีกำหนดส่ง')>=0) cur='c';
        else if(t.indexOf('ส่งสำเร็จ')>=0){ cur='d'; skip=true; c.d.appendChild(doneTable()); return; }
        else cur='d';
        if(cur==='a' && t.indexOf('แนะนำ')>=0){ var bx=mk('div','qg'); c.a.appendChild(bx); bx.appendChild(k); c.g=bx; return; }
        c.g=null;
      }
      if(skip) return;   // การ์ดส่งสำเร็จ → แสดงเป็นตารางแล้ว
      if(cur==='a' && c.g){ if(k.classList.contains('q')||k.classList.contains('grpbtn')){ c.g.appendChild(k); return; } c.g=null; }
      c[cur].appendChild(k);
    });
    ['a','b','c'].forEach(function(x){ if(!c[x].querySelector('.q')) c[x].appendChild(mk('p','mut','ไม่มีบิลในช่องนี้')); });
    L.innerHTML=''; var g=mk('div','q3'); g.appendChild(c.a); g.appendChild(c.b); g.appendChild(c.c); L.appendChild(g); L.appendChild(c.d);
    L.querySelectorAll('.q').forEach(function(e){ e.querySelectorAll('div').forEach(function(d){ if(!d.children.length && /^(📍 -?\d|แตะดูรายละเอียด)/.test(d.textContent)) d.classList.add('pc-x'); }); var m=/showDetail\('([^']+)'\)/.exec(e.innerHTML); if(m) e.setAttribute('data-row',m[1]); });
    updateTripCount(); mark();
  };
  function doneTable(){
    var D=state.bookings.filter(function(b){ return b.status==='done'; }).sort(function(x,y){ return (y.deliveredAt||0)-(x.deliveredAt||0); }), tot=_doneTotal!=null?_doneTotal:D.length, th=state.threshold||2;
    var w=mk('div','qd','<div class="qd-h"><h2>ส่งสำเร็จล่าสุด</h2><a href="index.html#pc-history">ดูทั้งหมด '+n0(tot)+' บิล ที่ประวัติการส่ง</a></div><table class="pct"><thead><tr><th>เลขบิล</th><th>ลูกค้า</th><th>ประเภท</th><th>ส่งเมื่อ</th><th>เทียบจุดที่จอง</th></tr></thead><tbody>'
      +D.slice(0,8).map(function(b){ var t=b.deliveredAt?new Date(b.deliveredAt):null;
        return '<tr data-row="'+esc(b.id)+'" onclick="showDetail(\''+String(b.id).replace(/[^0-9A-Za-z_-]/g,'')+'\')"><td class="b">'+esc(b.bill)+'</td><td>'+esc(b.customer||'-')+'</td><td>'+esc(b.type?jobTypeLabel(b.type):'-')+'</td><td>'+(t?('0'+t.getDate()).slice(-2)+'/'+('0'+(t.getMonth()+1)).slice(-2)+' '+('0'+t.getHours()).slice(-2)+':'+('0'+t.getMinutes()).slice(-2):'-')+'</td><td>'+(b.gap==null?'-':(b.gap<=th?'<span class="tg g">ตรงจุด '+esc(fmtkm(b.gap))+'</span>':'<span class="tg r">ห่าง '+esc(fmtkm(b.gap))+' ควรตรวจสอบ</span>'))+'</td></tr>'; }).join('')+'</tbody></table>');
    return w;
  }
  /* จองคิวใหม่: แผนที่ปลายทางอยู่ข้างฟอร์ม กดบนแผนที่ = ปักหมุด */
  function bookMap(){
    var el=$('pcDest'); if(!el || typeof L==='undefined') return;
    if(!pm){ pm=L.map(el).setView(state.store?[state.store.lat,state.store.lng]:[17.4,102.8],11); L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(pm); pm.on('click',function(e){ setDest({lat:e.latlng.lat,lng:e.latlng.lng},'จากแผนที่'); }); }
    pm.invalidateSize(); pin(true);
  }
  function pin(mv){
    if(!pm) return; if(pmk){ pm.removeLayer(pmk); pmk=null; }
    if(!pendingDest) return; pmk=L.marker([pendingDest.lat,pendingDest.lng]).addTo(pm); if(mv) pm.setView([pendingDest.lat,pendingDest.lng],Math.max(pm.getZoom(),15));
  }
  setDest=function(ll,src){ q.setDest(ll,src); if(on()) pin(src!=='จากแผนที่'); };
  parseDestLink=function(){ q.parseDestLink(); if(on()) pin(true); };
  var sb=saveBooking; saveBooking=async function(){ var r=await sb.apply(this,arguments); if(on()) pin(false); return r; };
  build=function(){
    var pq=$('pageQueue'), h=head('คิวส่งสินค้า','ซิงค์ทุกเครื่อง','<button type="button" class="pbtn" id="pcNew">+ จองคิวใหม่</button>'); pq.insertBefore(h,pq.firstChild); $('pcNew').onclick=function(){ goView('newbook'); }; built.push(h);
    dock(pq.querySelector('.stat'),h.querySelector('.pch-a'),$('pcNew')); dock($('pendingBanner'),pq,$('queueList'));
    var pb=$('pageBook'), bh=head('จองคิวใหม่','ฝ่ายขายจองให้ลูกค้า บิลจะขึ้นในคิวส่งสินค้าทุกเครื่อง','<button type="button" class="obtn" id="pcBack">กลับหน้าคิว</button>'); pb.insertBefore(bh,pb.firstChild); $('pcBack').onclick=function(){ goView('queue'); }; built.push(bh);
    var fc=$('fBill').closest('.card'), g=mk('div','pcg'), l=mk('div','card pcf'), r=mk('div','pcr'), dc=mk('div','card','<h2>ปลายทาง</h2>'); pb.appendChild(g); g.appendChild(l); g.appendChild(r); r.appendChild(dc); built.push(g);
    /* จับคู่ หัวข้อ+ช่อง เป็นกล่อง เพื่อเรียง 2 คอลัมน์ */
    var kids=Array.prototype.slice.call(fc.children), box=null, full=['qDeliveryTypeSeg','fNote','fOnHold','fPhoto'];
    kids.forEach(function(k){
      if(k.tagName==='BUTTON' && k.classList.contains('btn-primary')){ dock(k,r); return; }
      if(k.tagName==='LABEL' || k.id==='favBar' || k.tagName==='H2'){ box=mk('div','ff'); (k.textContent.indexOf('ปลายทาง *')===0?dc:l).appendChild(box); if(k.id==='favBar'||k.tagName==='H2'||k.querySelector('#fOnHold')) box.classList.add('w'); }
      if(full.indexOf(k.id)>=0) box.classList.add('w');
      dock(k,box);
    });
    fc.classList.add('pc-gone');
    var mp=mk('div','','<p class="mut">หรือกดบนแผนที่เพื่อปักหมุด</p><div id="pcDest"></div><button type="button" class="obtn" id="pcHere" style="width:100%">ใช้ตำแหน่งฉันตอนนี้</button>'); dc.appendChild(mp);
    $('pcHere').onclick=function(){ if(!navigator.geolocation){ alert('อุปกรณ์ไม่รองรับ GPS'); return; } navigator.geolocation.getCurrentPosition(function(p){ setDest({lat:p.coords.latitude,lng:p.coords.longitude},'ตำแหน่งตอนนี้'); },function(){ alert('ดึงตำแหน่งไม่สำเร็จ (ลองเปิดสิทธิ์ตำแหน่ง หรือวางลิงก์แทน)'); }); };
    var bk=$('pageBook').classList.contains('on'); setView(bk?'newbook':'queue'); if(bk) setTimeout(bookMap,60); renderQueue();
    if(location.hash==='#newbook'){ history.replaceState(null,'',location.pathname+location.search); go('Book'); }
    else if(location.hash==='#queue') history.replaceState(null,'',location.pathname+location.search);
  };
}
if(PAGE==='live') build=function(){ setView('live'); };

/* ==================== เปิด/ปิดโหมดจอคอมตามความกว้าง ==================== */
var built=[], up=false;
function sync(){
  if(MQ.matches && !up){
    up=true; H.classList.add('pc'); H.classList.toggle('pcmin',isMin());
    if(!navEl){ navEl=mk('nav','pcnav'); navEl.setAttribute('aria-label','เมนูหลัก'); navEl.addEventListener('click',onNav); document.body.appendChild(navEl); }
    drawNav(); build(); H.classList.add('pcon'); syncPanel();
  }else if(!MQ.matches && up){
    if($('page-rights') && $('page-rights').classList.contains('active')) o.showPage('add');
    up=false; undock(); built.forEach(function(e){ e.remove(); }); built=[]; if(PAGE==='queue'){ if(pm){ pm.remove(); pm=pmk=null; } document.querySelectorAll('.pc-gone').forEach(function(e){ e.classList.remove('pc-gone'); }); }
    ['pc','pcon','pcmin','pcpanel'].forEach(function(c){ H.classList.remove(c); }); H.removeAttribute('data-pcv');
    if($('prPreview')) Array.prototype.forEach.call($('prPreview').children,function(c){ if(c.hasAttribute('data-pch')){ c.style.display=''; c.removeAttribute('data-pch'); } });
    if(PAGE==='index') rerenderActive(); else if(PAGE==='queue') renderQueue();
  }
  setTimeout(function(){ window.dispatchEvent(new Event('resize')); },80);
}
panels().forEach(function(m){ new MutationObserver(syncPanel).observe(m,{attributes:true,attributeFilter:['class']}); });
document.addEventListener('keydown',function(e){ if(e.key==='Escape' && on() && H.classList.contains('pcpanel') && !document.querySelector('.modal-bg.show:not(#editModal):not(#detailModal),.modal.show:not(#detailModal),.lbox.show')) closePanels(); });
(MQ.addEventListener?MQ.addEventListener('change',sync):MQ.addListener(sync));
setInterval(tick,1000);
sync();
if(window._appReady) ready(); else document.addEventListener('appready',function(){ ready(); });
})();
