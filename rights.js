/* 🔐 สิทธิ์แอดมิน — ใช้ร่วม index.html + queue.html (v1.33 · 26 ธ.ค. 69)
   - ฐานข้อมูลเป็นคนตัดสินจริง (delivery_right ใน RPC/trigger) · ไฟล์นี้ทำแค่ปุ่มเทา + ข้อความ + หน้าเปิด-ปิดของเจ้าของ
   - โหลดสิทธิ์ไม่ได้ = ไม่ทำปุ่มเทา (ฐานยังกันให้) · เจ้าของใช้ได้ทุกอย่างเสมอ */
(function(){
'use strict';
var OFF='เจ้าของปิดสิทธิ์นี้ไว้';
var R=null, LOG=null, P=null, at=0, busy=false, seq=0;
function isOwner(){ return typeof currentRole!=='undefined' && currentRole==='owner'; }
function off(k){ return !isOwner() && !!R && R[k]===false; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return '&#'+c.charCodeAt(0)+';'; }); }
function take(d){ if(d && d.ok && d.rights){ R=d.rights; LOG=d.log||null; at=Date.now(); } }
function load(force){
  if(busy) return Promise.resolve();
  if(P) return P;
  if(!force && Date.now()-at<15000) return Promise.resolve();
  if(typeof db==='undefined' || !db) return Promise.resolve();
  var s=seq;
  P=(async function(){
    try{ var r=await db.rpc('delivery_rights'); if(s===seq && !r.error) take(r.data); }catch(e){ console.warn('delivery_rights',e); }
    P=null; apply(); paint();
  })();
  return P;
}

/* ปุ่ม/ช่องของแต่ละสิทธิ์ */
var RULES=[
  ['photo','[onclick^="adminAddPhotos("]'],
  ['approve','[onclick^="approveBill("],[onclick^="approveAll("]'],
  ['restore','[onclick^="restoreBill("]'],
  ['sendpay','#prSyncBtn'],
  ['store','#qbCfgCard'],
  ['gpsdev','#gpsDevCard'],
  ['bill','#editBill'],['dest','#editDest,#editNote'],['date','#editDate'],
  ['bonus','#editBonusBox'],['helper','#editHelperBox']
];
var EDIT=['helper','bill','dest','date','bonus'];
var PAGE=/\/queue\.html$/.test(location.pathname)?'queue':'index';
function dis(el,on){
  if(on){ if(!el.disabled){ el.disabled=true; el.setAttribute('data-drd','1'); } }
  else if(el.getAttribute('data-drd')){ el.disabled=false; el.removeAttribute('data-drd'); }
}
function mark(el,on){
  if(!on && !el.classList.contains('dr-off')) return;
  el.classList.toggle('dr-off',on);
  if(on) el.setAttribute('aria-disabled','true'); else el.removeAttribute('aria-disabled');
  if(/^(BUTTON|INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) dis(el,on);
  el.querySelectorAll('button,input,select,textarea').forEach(function(x){ dis(x,on); });
  if(el.tagName==='BUTTON') return;                       // ข้อความในปุ่มมาจาก CSS ::after
  var n=el.nextElementSibling; n=(n && n.classList.contains('dr-note'))?n:null;
  if(on && !n){ n=document.createElement('div'); n.className='dr-note'; n.textContent='⛔ '+OFF; el.parentNode.insertBefore(n,el.nextSibling); }
  else if(!on && n) n.remove();
}
function apply(){
  if(!R) return;
  if(PAGE==='queue'){
    // หน้าคิวไม่รู้ว่าใครกด (ถาม PIN ทีหลัง) → ปุ่มเทาแต่ยังกดได้ เพราะ PIN เจ้าของต้องใช้ได้เสมอ · PIN แอดมิน ฐานไม่ให้ผ่าน
    document.querySelectorAll('[onclick^="editBillStart("]').forEach(function(b){ b.classList.toggle('dr-soft',R.bill===false); });
    return;
  }
  RULES.forEach(function(x){ var on=off(x[0]); document.querySelectorAll(x[1]).forEach(function(el){ mark(el,on); }); });
  var all=EDIT.every(off);
  document.querySelectorAll('[onclick^="openEditModal("]').forEach(function(el){ mark(el,all); });
}
function deny(){ if(typeof toast==='function') toast('err','⛔ '+OFF); else alert('⛔ '+OFF); }
function guard(fn,k){
  var f=window[fn]; if(typeof f!=='function') return;
  window[fn]=function(){ if(off(k)){ deny(); return; } return f.apply(this,arguments); };
}
if(PAGE==='index'){
  [['approveBill','approve'],['approveAll','approve'],['restoreBill','restore'],['adminAddPhotos','photo'],['confirmSyncTripPay','sendpay'],
   ['saveQbConfig','store'],['saveDeviceId','gpsdev'],['heToggle','helper'],['editToggleBrick','bonus'],['editToggleCrane','bonus'],['editToggleLabor','bonus']]
    .forEach(function(g){ guard(g[0],g[1]); });
  ['openEditModal','showDetail','renderAdmin'].forEach(function(fn){
    var f=window[fn]; window[fn]=function(){ var r=f.apply(this,arguments); apply(); load(); return r; };
  });
}else{
  var sd=window.showDetail; window.showDetail=function(){ var r=sd.apply(this,arguments); apply(); load(); return r; };
}
/* หน้าถูกวาดใหม่จากที่อื่น → ทาสีเทาใหม่ (รวบรอบเดียวต่อเฟรม) */
var due=false;
new MutationObserver(function(){ if(due) return; due=true; setTimeout(function(){ due=false; apply(); },30); }).observe(document.body,{childList:true,subtree:true});
document.addEventListener('visibilitychange',function(){ if(!document.hidden) load(true); });
document.addEventListener('appready',function(){ load(true); });
setInterval(function(){ if(!document.hidden) load(true); },60000);
load();
/* สลับผู้ใช้ (แอดมิน ↔ เจ้าของ) → เปลี่ยนสีปุ่มทันที */
var who=null; setInterval(function(){ var w=typeof currentRole==='undefined'?'':currentRole; if(w!==who){ who=w; apply(); } },500);

/* ==================== หน้าเปิด-ปิดสิทธิ์ (เฉพาะเจ้าของ) ==================== */
var GROUPS=[
  ['แก้ไขบิล',[['helper','เพิ่มผู้ช่วยในบิล','คิดค่าเที่ยวใหม่ให้เอง'],['bill','แก้เลขบิล','ห้ามซ้ำกับบิลอื่นในระบบ'],['dest','แก้ปลายทางและหมายเหตุ','ไม่กระทบค่าเที่ยว'],['date','แก้วันที่บิล','อาจย้ายค่าเที่ยวไปอีกงวด']]],
  ['ค่าเที่ยว',[['bonus','แก้จำนวนอิฐ เครน แรงงาน','คิดโบนัสใหม่ทุกคนในบิล'],['sendpay','ส่งยอดค่าเที่ยวเข้าเงินเดือน','ส่งเป็นข้อเสนอให้ HR ตรวจ']]],
  ['รูปและสถานะบิล',[['photo','เพิ่มรูปย้อนหลัง','กรณีรูปขึ้นไม่ครบ'],['approve','อนุมัติบิล','บิลที่รออนุมัติ'],['restore','กู้คืนบิลที่ยกเลิก','ค่าเที่ยวกลับมาด้วย']]],
  ['ตั้งค่าระบบ',[['store','แก้จุดร้านและระยะเตือน','ใช้กับหน้าจองคิว'],['gpsdev','ตั้งหมายเลขเครื่อง GPS','ตั้งครั้งเดียวต่อมือถือ'],['fav','แก้ลูกค้าโปรด','แก้และเอาออก ส่วนเพิ่มใหม่ทำได้เสมอ']]]
];
var NAME={}; GROUPS.forEach(function(g){ g[1].forEach(function(x){ NAME[x[0]]=x[1]; }); });
function when(t){ return typeof heTime==='function'?heTime(t):new Date(t).toLocaleString('th-TH'); }
function paint(){
  var el=document.getElementById('drBody'); if(!el) return;
  if(!isOwner()){ el.innerHTML='<div class="card">🔒 หน้านี้เปิดได้เฉพาะเจ้าของ</div>'; return; }
  if(!R){ el.innerHTML='<div class="card">⏳ กำลังโหลดสิทธิ์… ถ้าค้างนาน ให้เช็กเน็ตแล้วเปิดหน้านี้ใหม่</div>'; return; }
  var on=Object.keys(NAME).filter(function(k){ return R[k]!==false; }).length;
  var h='<div class="dr-cols"><div>'+GROUPS.map(function(g){
    return '<div class="card"><h2>'+g[0]+'</h2>'+g[1].map(function(x){
      var v=R[x[0]]!==false;
      return '<div class="dr-row"><div><b>'+x[1]+'</b><small>'+x[2]+'</small></div><span class="dr-st'+(v?'':' no')+'">'+(v?'เปิดอยู่':'ปิดอยู่')+'</span>'
        +'<button type="button" class="dr-sw'+(v?' on':'')+'" role="switch" aria-checked="'+v+'" aria-label="'+x[1]+'"'+(busy?' disabled':'')+' onclick="dRight.toggle(\''+x[0]+'\')"><i></i></button></div>';
    }).join('')+'</div>';
  }).join('')+'</div><aside><div class="card"><h2>ตอนนี้แอดมินทำได้ '+on+' อย่าง</h2>'
    +'<p>สิทธิ์ที่ปิด แอดมินยังเห็นปุ่ม แต่เป็นสีเทาและกดไม่ได้ พร้อมข้อความ “'+OFF+'”</p>'
    +'<p>ทุกครั้งที่แอดมินแก้บิล ต้องใส่เหตุผลหรือแนบรูปหลักฐาน และขึ้นข้อความแอดมินแก้ไขเพิ่มเติมในใบสรุป กติกานี้ปิดไม่ได้</p>'
    +'<p>เจ้าของทำได้ทุกอย่างเสมอ ไม่ว่าสวิตช์จะปิดหรือเปิด</p></div>'
    +'<div class="card"><h2>ประวัติการเปิด-ปิดสิทธิ์</h2>'+((LOG||[]).length?LOG.map(function(l){
      return '<div class="dr-log"><b>'+(l.on?'เปิด':'ปิด')+' · '+esc(NAME[l.key]||l.key)+'</b><small>เจ้าของ · '+esc(when(l.at))+'</small></div>'; }).join(''):'<p>ยังไม่เคยเปิด-ปิด (ทุกสิทธิ์เปิดอยู่ตั้งแต่แรก)</p>')+'</div></aside></div>';
  var sy=window.scrollY; el.innerHTML=h; window.scrollTo(0,sy);
  var b=document.getElementById('drAllOff'); if(b) b.disabled=busy||on===0;
}
async function set(ch){
  if(busy || !isOwner()) return;
  busy=true; seq++; paint();
  try{
    var r=await db.rpc('delivery_set_rights',{p_changes:ch});
    if(r.error || !r.data || !r.data.ok) throw new Error((r.error&&r.error.message)||(r.data&&r.data.error)||'ระบบไม่ตอบ');
    take(r.data); if(typeof toast==='function') toast('ok','✓ บันทึกสิทธิ์แล้ว มีผลทุกเครื่องทันที');
  }catch(e){ alert('❌ ยังไม่ได้เปลี่ยนสิทธิ์\n\n'+((e&&e.message)||e)+'\nลองใหม่อีกครั้ง'); }
  busy=false; paint(); apply();
}
window.dRight={
  off:off, load:load, paint:paint, apply:apply, text:OFF,
  toggle:function(k){ var o={}; o[k]=R[k]===false; set(o); },
  allOff:function(){ if(!confirm('ปิดทุกสิทธิ์ของแอดมิน?\n\nแอดมินจะแก้บิล อนุมัติ กู้คืน และส่งยอดไม่ได้ จนกว่าเจ้าของจะเปิดคืน')) return; var o={}; Object.keys(NAME).forEach(function(k){ if(R[k]!==false) o[k]=false; }); set(o); }
};
})();
