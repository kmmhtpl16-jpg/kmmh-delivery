/* ⭐ ลูกค้าโปรดหน้าจองคิว (queue v3.5 · 28 ธ.ค. 69)
   - รายชื่ออยู่ในฐาน (delivery_favs) 1 แถวต่อหน้างาน อ่าน/เพิ่ม/แก้ ผ่าน RPC เท่านั้น · แก้หรือเอาออก ฐานตรวจ PIN เอง
   - เลือกแล้วแค่ "เติมช่อง" ในใบจอง แก้ในใบจองไม่กระทบรายชื่อโปรด · โหลดไม่ได้ = จองแบบเดิมได้ปกติ */
(function(){
'use strict';
var $=function(i){ return document.getElementById(i); }, esc=escHtml;
var D={}, P=null, tab='fav', S=null, E=null, em=null, off=false, seq=0;
var V={t:'',L:[]}, gen=0, rq=0;   // V = รายการที่วาดอยู่บนจอจริง (แตะแล้วใช้ชุดนี้ ไม่ใช่ชุดที่เพิ่งโหลดมา) · gen เปลี่ยนเมื่อมีการแก้
var TN={deliver:'ส่งลูกค้า',receive:'รับสินค้า',upk:'UPK',klang:'ส่งคลัง'};
var ST='<svg class="fv-st" width="18" height="18" viewBox="0 0 24 24" fill="FILL" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2 6.4 20.3l1.2-6.3L3 9.6l6.3-.8z"/></svg>';
var star=function(on){ return ST.replace('FILL',on?'currentColor':'none'); };
var ico=function(d){ return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>'; };
var PEN=ico('M4 20l1-4L16 5l3 3L8 19z'), BACK=ico('M15 5l-7 7 7 7'), NEXT=ico('M9 5l7 7-7 7');
function type(){ return (($('qJobType')||{}).value)||'deliver'; }
function km(a,b){ return haversine(+a.lat,+a.lng,+b.lat,+b.lng); }
function where(f){
  if(!state.store || !state.store.lat) return 'หมุด '+(+f.lat).toFixed(4)+', '+(+f.lng).toFixed(4);
  var k=km(state.store,f); return k<0.05?'ที่ร้าน':dirOf(f)+' '+(k<1?Math.round(k*1000)+' ม.':k.toFixed(1)+' กม.');
}
function name(f){ return f.site||where(f); }
function line(f){ return [f.site?where(f):'', f.n?'ส่ง '+f.n+' ครั้ง':'ยังไม่เคยส่ง'].filter(Boolean).join(' · '); }
function flat(s){ return String(s||'').toLowerCase().replace(/[\s\-\u200b]/g,''); }
function toast(t){ var e=document.createElement('div'); e.className='fv-t'; e.setAttribute('role','status'); e.textContent=t; document.body.appendChild(e); setTimeout(function(){ e.remove(); },2600); }

async function rpc(fn,a){
  if(typeof ensureSession==='function' && !(await ensureSession())) throw new Error('ยังเชื่อมต่อระบบไม่ได้');
  if(!db) throw new Error('ยังเชื่อมต่อระบบไม่ได้');
  var r=await db.rpc(fn,a); if(r.error) throw r.error; return r.data||{};
}
/* รวมจุดของลูกค้าเดียวกันที่ห่างกันไม่เกิน 200 ม. */
function group(rows){
  var o=[];
  (rows||[]).forEach(function(r){
    var g=o.filter(function(x){ return x.k===r.k && km(x,r)<=0.2; })[0];
    if(!g){ o.push(Object.assign({site:'',note:''},r)); return; }
    g.n+=r.n; if(r.t>g.t){ g.t=r.t; g.customer=r.customer; if(r.phone) g.phone=r.phone; } if(!g.phone) g.phone=r.phone;
  });
  return o.sort(function(a,b){ return b.n-a.n; });
}
async function load(t,all){
  var g=gen, me=++rq, d=await rpc('delivery_fav_list',{p_type:t,p_all:!!all});
  if(!d.ok) throw new Error(d.error||'โหลดไม่ได้');
  if(g!==gen) return D[t]||{};                       // ขอไว้ก่อนมีการแก้ = ข้อมูลเก่า ทิ้ง
  var c=D[t]||(D[t]={}); if(!(c.rq>me)){ c.rq=me; c.favs=d.favs||[]; c.at=Date.now(); }
  if(all && !(c.arq>me)){ c.arq=me; c.all=group(d.all); }
  return c;
}
/* ---------- กล่องในใบจอง ---------- */
function draw(){
  var b=$('favBar'); if(!b) return;
  var t=type(); if(P && P.type!==t) P=null;
  if($('favSaveRow')) $('favSaveRow').hidden=off||!!(P && P.fav);
  if(off){ b.innerHTML=''; return; }
  if(P){ b.innerHTML='<div class="fv-on">'+star(P.fav)+'<div><b>'+esc(P.title)+'</b><small>'+esc(P.sub)+'</small></div><button type="button" class="fv-link" data-fv="open">เปลี่ยน</button></div>'; return; }
  var f=((D[t]||{}).favs||[]).slice(0,3);
  b.innerHTML='<div class="fv-box"><button type="button" class="fv-open" data-fv="open">'+star(true)+'เลือกจากลูกค้าโปรด'+NEXT+'</button>'
    +f.map(function(x){ return '<button type="button" class="fv-top" data-fv="pick" data-id="'+esc(x.id)+'"><span>'+esc(x.customer)+' <i>'+esc(name(x))+'</i></span></button>'; }).join('')+'</div>';
}
function refresh(){
  draw(); var t=type(), c=D[t]; if(!off) look(); if(off || (c && c.all && Date.now()-c.at<60000)) return;
  load(t,true).then(function(){ draw(); look(); },function(e){ if(e && e.code==='PGRST202' && !(D[t]||{}).favs){ off=true; draw(); } console.warn('fav',e); });
}
function noteOf(){ var old=$('fNote').value.trim(), prev=P?P.note:''; return prev && (old===prev || old.slice(-prev.length-1)==='\n'+prev)?old.slice(0,-prev.length).trim():old; }   // หมายเหตุที่พิมพ์เอง ไม่รวมของโปรดที่เลือกไว้
function pick(f,fav){
  $('fCustomer').value=f.customer||''; $('fPhone').value=f.phone||'';
  var n=$('fNote'), old=noteOf(), put='';                       // ข้อความที่พิมพ์เองไม่หาย · หมายเหตุของโปรดที่เลือกไว้ก่อนถูกแทน ไม่สะสม
  if(f.note && old.indexOf(f.note)<0){ put=f.note; old=old?old+'\n'+put:put; }
  n.value=old;
  forget(); MP=false; LP=null; $('fDestLink').value=''; window.setDest({lat:+f.lat,lng:+f.lng},'ลูกค้าโปรด');
  P={k:key(f.customer),ph:phones(f.phone),type:type(),fav:!!fav,note:put,title:f.site||f.customer,sub:(f.site?f.customer+' · ':'')+where(f)};
  close(); draw(); look(); var b=$('fBill'); if(b && !b.value) b.focus();
}
/* ---------- ลูกค้าเก่า: พิมพ์ชื่อ/เบอร์เอง ก็ยึดหมุดหน้างานที่คนขับเคยส่งจริง (v3.6 · งานส่งลูกค้าเท่านั้น) ----------
   หน้างานเดียว = ใช้ให้เลย · หลายหน้างาน = ให้เลือก · "หน้างานใหม่" = ใช้ลิงก์/หมุดที่ใส่เอง · จุดที่มีแต่หมุดใบจองไม่เอามาใช้ */
var LP=null, MP=false, frz=false;   // frz = กำลังบันทึก ห้ามสลับหมุด
// LP = ผลอ่านลิงก์ล่าสุด (ลิงก์ย่อหน้าเดิมไม่ถามซ้ำ) · MP = ปักหมุดเองไว้แล้ว
var H=null, setDest0=window.setDest, parse0=window.parseDestLink;   // H = {k:ตัวเทียบลูกค้า, L:หน้างานเก่า, s:หน้างานที่ใช้ | 'new' | null, man:พนักงานเลือกเอง, more:โชว์ครบ}
function key(s){ return String(s||'').toLowerCase().replace(/บริษัท|บรัษัท|ห้างหุ้นส่วน|จำกัด|บจก|หจก/g,'').replace(/[^0-9a-z\u0E01-\u0E3A\u0E40-\u0E4E\u0E50-\u0E59]/g,'').replace(/^ร้าน(?=.)/,''); }   // = delivery_fav_key ในฐาน
function phones(s){ return (String(s||'').match(/0[\d\- ]{7,12}\d/g)||[]).map(function(x){ return x.replace(/\D/g,''); }).filter(function(x){ return x.length>=9 && x.length<=10; }); }
function sites(k,ph){
  var c=D.deliver||{}, o=[], strong=false;
  function put(r,ks){
    var p=phones(r.phone).some(function(x){ return ph.indexOf(x)>=0; }); if(!p && !(k && ks.indexOf(k)>=0)) return;
    if(p) strong=true; if(!o.some(function(x){ return km(x,r)<=0.2; })) o.push(r);
  }
  (c.favs||[]).forEach(function(f){ if(f.n) put(f,(f.names||[]).concat(f.k)); });
  (c.all||[]).forEach(function(r){ if(r.sent) put(r,[r.k]); });
  return {L:o.sort(function(a,b){ return (b.n||0)-(a.n||0); }),strong:strong};
}
function freeze(v){ frz=v; $('pageBook').inert=v; }   // ระหว่างบันทึก แก้ช่องไม่ได้ ชื่อกับหมุดจึงไม่ปนกัน
function undo(){ if(H && H.s && H.s!=='new'){ H.s=null; pendingDest=null; var b=$('fDestBtn'); b.classList.remove('has'); b.textContent='🗺️ หรือปักหมุดบนแผนที่เอง'; window.parseDestLink(); if(!pendingDest && LP && LP.v && LP.v===$('fDestLink').value) window.setDest(LP.ll,'จากลิงก์'); } }
function forget(){ undo(); H=null; oldBar(); }
function useOld(f){ H.s=f; window.setDest({lat:+f.lat,lng:+f.lng},'หน้างานเดิม'); oldBar(); }
/* เลือกจากรายชื่อไว้ แล้วแก้จนทั้งชื่อและเบอร์ไม่ใช่รายเดิม = เลิกใช้หมุดและหมายเหตุของรายเดิม (แก้อย่างเดียว เช่น เปลี่ยนเบอร์ผู้รับ ยังคงไว้) */
function left(){
  if(!P || frz || key($('fCustomer').value)===P.k) return; var ph=phones($('fPhone').value); if(P.ph.some(function(x){ return ph.indexOf(x)>=0; })) return;
  $('fNote').value=noteOf(); P=null; if(!MP){ pendingDest=null; var b=$('fDestBtn'); b.classList.remove('has'); b.textContent='🗺️ หรือปักหมุดบนแผนที่เอง'; window.parseDestLink(); } draw();
}
function look(){
  left();
  var k=key($('fCustomer').value), ph=phones($('fPhone').value), id=k+'|'+ph.join()+'|'+((D.deliver||{}).arq||0);   // arq เปลี่ยนเมื่อโหลดประวัติชุดใหม่
  if(frz) return;
  if(off || P || type()!=='deliver' || k==='คุณ1'&&!ph.length || !(k||ph.length)){ if(H) forget(); return; }
  if(H && H.id===id) return;
  var r=sites(k,ph), was=H && H.s, sm=H && (k===H.k || !k || !H.k);   // sm = ยังเป็นลูกค้าชื่อเดิม
  if(!r.L.length){ if(H && D.deliver && D.deliver.all) forget(); return; }
  if(H && H.man && was && was!=='new' && sm){   // พนักงานเลือกเองและยังเป็นชื่อเดิม = คงไว้ · ระบบเลือกให้เอง = คิดใหม่ทุกครั้งที่ข้อมูลเปลี่ยน
    var same=r.L.filter(function(x){ return km(x,was)<=0.2; })[0]; if(same){ H={id:id,k:k,L:r.L,s:null,man:true,more:H.more}; useOld(same); return; } }
  undo(); H={id:id,k:k,L:r.L,s:MP||(was==='new'&&sm)?'new':null,more:false};
  if(!H.s && r.L.length===1 && (r.strong || (!ph.length && !pendingDest && !$('fDestLink').value.trim()))) useOld(r.L[0]); else oldBar();
}
function oldBar(){
  var b=$('oldBar'); if(!b) return; if(!H){ b.innerHTML=''; return; }
  var L=H.more?H.L:H.L.slice(0,4); if(H.s && H.s!=='new' && L.indexOf(H.s)<0) L=L.concat(H.s);
  var it=function(on,a,i,t,s){ return '<button type="button" role="radio" aria-checked="'+on+'" data-old="'+a+'" data-i="'+i+'"><i></i><span><b>'+esc(t)+'</b>'+(s?'<small>'+esc(s)+'</small>':'')+'</span></button>'; };
  b.innerHTML='<div class="fv-old'+(H.s?'':' ask')+'" role="radiogroup" aria-label="หน้างานของลูกค้าเก่า"><h4>'+(H.s?'ลูกค้าเก่า ใช้หมุดที่เคยส่งจริง':'ลูกค้าเก่า ส่งหน้างานไหน')+'</h4>'
    +L.map(function(f){ return it(H.s===f,'use',H.L.indexOf(f),name(f),line(f)); }).join('')
    +(H.L.length>L.length?'<button type="button" class="fv-link" data-old="more">ดูอีก '+(H.L.length-L.length)+' หน้างาน</button>':'')
    +it(H.s==='new','new',-1,'หน้างานใหม่','วางลิงก์หรือปักหมุดที่ช่องปลายทาง')+'</div>';
}
(function(){
  var b=document.createElement('div'); b.id='oldBar'; $('fPhone').insertAdjacentElement('afterend',b);
  b.addEventListener('click',function(e){ var x=e.target.closest('[data-old]'); if(!x || !H) return; var a=x.dataset.old;
    if(a==='more'){ H.more=true; oldBar(); } else if(a==='new'){ if(H.s!=='new'){ undo(); H.s='new'; oldBar(); } } else { H.man=true; useOld(H.L[+x.dataset.i]); } });
  var tm; ['fCustomer','fPhone'].forEach(function(i){ $(i).addEventListener('input',function(){ clearTimeout(tm); tm=setTimeout(look,250); }); });
})();
/* ปักหมุดเองบนแผนที่ = ตั้งใจใช้จุดนั้น · ลิงก์ไม่ทับหน้างานเดิมที่เลือกอยู่ */
var MAN={'จากแผนที่':1,'ตำแหน่งตอนนี้':1}, OWN={'ลูกค้าโปรด':1,'หน้างานเดิม':1};   // เรียกผ่าน window เสมอ เพื่อให้แผนที่เล็กบนจอคอม (pc.js) ขยับตาม
window.setDest=function(ll,src){
  if(OWN[src]){ setDest0(ll,src); return; }
  if(frz) return;   // กำลังบันทึก ลิงก์ที่มาช้าไม่เปลี่ยนหมุดของใบนี้
  if(!MAN[src] && MP){ LP={v:$('fDestLink').value,ll:ll}; return; }   // ปักเองแล้ว ลิงก์ที่คลายเสร็จทีหลังไม่ทับ
  MP=!!MAN[src]; if(!MP) LP={v:$('fDestLink').value,ll:ll};
  if(H && MP){ H.s='new'; setDest0(ll,src); oldBar(); return; }
  if(H && H.s && H.s!=='new'){ useOld(H.s); return; }
  setDest0(ll,src);
};
window.parseDestLink=function(){ MP=false; parse0.apply(this,arguments); if(H && H.s && H.s!=='new') useOld(H.s); };
/* ---------- หน้าเลือกลูกค้า ---------- */
function screen(){ if(S) return; S=document.createElement('div'); S.className='fv-scr'; S.setAttribute('role','dialog'); S.setAttribute('aria-modal','true'); S.setAttribute('aria-label','ลูกค้าโปรด'); document.body.appendChild(S); document.body.style.overflow='hidden'; S.addEventListener('click',click); S.addEventListener('input',function(e){ if(e.target.id==='fvQ') rows(); }); }
function killMap(){ if(em){ em.remove(); em=null; } }
function close(){ var w=document.querySelector('.fv-pin'); if(w) w.remove(); killMap(); E=null; seq++; if(S){ S.remove(); S=null; document.body.style.overflow=''; } }
function open(){
  screen(); killMap(); E=null; tab='fav';
  S.innerHTML='<div class="fv-pg"><div class="fv-h"><button type="button" class="fv-ic" data-fv="close" aria-label="กลับ">'+BACK+'</button><h2>เลือกลูกค้า</h2><small>'+esc(TN[type()]||'')+'</small></div>'
    +'<div class="fv-s"><input id="fvQ" type="text" placeholder="ค้นหาชื่อ หน้างาน หรือเบอร์" aria-label="ค้นหาชื่อ หน้างาน หรือเบอร์" autocomplete="off"><div class="fv-tabs" role="tablist"><button type="button" role="tab" data-fv="tab" data-t="fav"></button><button type="button" role="tab" data-fv="tab" data-t="all">ลูกค้าทั้งหมด</button></div></div><div class="fv-b" id="fvB"></div></div>';
  rows(); reload(true);
}
async function reload(all){
  var t=type(), s=++seq;
  try{ await load(t,all); if(s===seq && S && !E) rows(); draw(); }
  catch(e){ if(s!==seq) return; if(S && !E && $('fvB') && !(D[t]||{}).favs) $('fvB').innerHTML='<div class="fv-m">โหลดรายชื่อไม่ได้<br><button type="button" class="fv-link" data-fv="retry">ลองใหม่</button></div>'; else if(S) toast('โหลดรายชื่อล่าสุดไม่ได้ เช็กเน็ต'); console.warn('fav',e); }
}
function favOf(x){ return ((D[type()]||{}).favs||[]).filter(function(f){ return (f.names||[]).indexOf(x.k)>=0 && km(f,x)<=0.2; })[0]; }
function moved(){ try{ return !!localStorage.getItem('qb_fav_moved'); }catch(e){ return true; } }
function rows(){
  var b=$('fvB'); if(!b) return; var c=D[type()]||{}, q=flat($('fvQ').value);
  S.querySelectorAll('[role=tab]').forEach(function(x){ x.setAttribute('aria-selected',String(x.dataset.t===tab)); if(x.dataset.t==='fav') x.textContent='โปรด'+(c.favs?' '+c.favs.length:''); });
  var L=tab==='fav'?c.favs:c.all; if(!L){ V={t:'',L:[],on:[]}; b.innerHTML='<div class="fv-m">กำลังโหลด…</div>'; return; }
  V={t:type(),L:L,on:[]}; var G={}, O=[], hit=0;
  L.forEach(function(f,i){
    if(q && flat(f.customer+'|'+f.site+'|'+f.phone+'|'+where(f)).indexOf(q)<0) return;
    hit++; if(!G[f.k]){ G[f.k]={c:f.customer,h:''}; O.push(G[f.k]); } var g=G[f.k], on=tab==='fav'?f:favOf(f); V.on[i]=on;
    g.h+='<div class="fv-r"><button type="button" class="fv-p" data-fv="row" data-i="'+i+'"><span>'+esc(name(f))+'</span><small>'+esc(line(f)+(tab==='all'&&!f.sent?' · หมุดจากใบจอง':''))+'</small></button>'
      +(on?'<button type="button" class="fv-ic" data-fv="edit" data-id="'+esc(on.id)+'" aria-label="แก้ '+esc(f.customer+' '+name(on))+'">'+PEN+'</button>':'')
      +'<button type="button" class="fv-ic" data-fv="'+(on?'unstar':'star')+'" data-i="'+i+'"'+(on?' data-id="'+esc(on.id)+'"':'')+' aria-label="'+(on?'เอาออกจากลูกค้าโปรด ':'เก็บไว้ในลูกค้าโปรด ')+esc(f.customer+' '+name(f))+'">'+star(on)+'</button></div>';
  });
  var old=(tab==='fav'&&!q&&!moved()&&(state.favorites||[]).length)?'<button type="button" class="fv-imp" data-fv="import">ย้ายรายการโปรดเดิมในเครื่องนี้ '+state.favorites.length+' รายการ</button>':'';
  b.innerHTML=old+(hit?O.map(function(g){ return '<section class="fv-g"><h3>'+esc(g.c)+'</h3>'+g.h+'</section>'; }).join(''):'<div class="fv-m">'+(q?'ไม่พบ “'+esc($('fvQ').value.trim())+'”':(tab==='fav'?'ยังไม่มีลูกค้าโปรด<br>กดดาวได้จากแท็บลูกค้าทั้งหมด':'ยังไม่มีประวัติ'))+'</div>');
}
function byId(id){ return ((D[type()]||{}).favs||[]).filter(function(f){ return f.id===id; })[0]; }
var busy=false;
async function addFav(t,f){
  var r=await rpc('delivery_fav_add',{p_type:t,p_site:f.site||'',p_customer:f.customer||'',p_phone:f.phone||'',p_lat:+f.lat,p_lng:+f.lng,p_note:f.note||''});
  return r.ok?'':(r.error||'error');
}
var AE={dup:'มีในลูกค้าโปรดแล้ว',need_customer:'ต้องมีชื่อลูกค้า',too_long:'ข้อความยาวเกินไป',bad_pin_point:'หมุดไม่ถูกต้อง',full:'ลูกค้าโปรดเต็มแล้ว แจ้งคุณหลิง'};
async function click(e){
  if(e.target===S){ if(!E) close(); return; }
  var b=e.target.closest('[data-fv]'); if(!b) return; var a=b.dataset.fv, L=V.L; if('i' in b.dataset && (V.t!==type() || !L[+b.dataset.i])){ open(); return; }
  if(a==='close') close();
  else if(a==='retry'){ $('fvB').innerHTML='<div class="fv-m">กำลังโหลด…</div>'; reload(true); }
  else if(a==='tab'){ tab=b.dataset.t; rows(); $('fvB').scrollTop=0; }
  else if(a==='row'){ var f=L[+b.dataset.i], on=V.on[+b.dataset.i]; pick(on||f,!!on); }
  else if(a==='edit'){ var x=byId(b.dataset.id); if(x) edit(x); }
  else if(a==='unstar'){ var y=byId(b.dataset.id); if(y) askPin(y,'remove',null); }
  else if(a==='back') open();
  else if(a==='move') pickLocation('fav');
  else if(a==='del') askPin(E.f,'remove',null);
  else if(a==='save') saveEdit();
  else if(busy) return;
  else if(a==='star' || a==='import'){
    busy=true; b.disabled=true;
    try{
      if(a==='star'){ var er=await addFav(type(),L[+b.dataset.i]); toast(er?(AE[er]||'เพิ่มไม่สำเร็จ'):'เก็บในลูกค้าโปรดแล้ว'); }
      else{ var bad=0, F=state.favorites.slice(); for(var i=0;i<F.length;i++){ var q=await addFav(F[i].type,{site:F[i].label!==F[i].customer?F[i].label:'',customer:F[i].customer||F[i].label,phone:F[i].phone,lat:F[i].lat,lng:F[i].lng,note:F[i].note}); if(q&&q!=='dup') bad++; }
        if(!bad) try{ localStorage.setItem('qb_fav_moved','1'); }catch(e2){} toast(bad?'ย้ายไม่ได้ '+bad+' รายการ':'ย้ายครบแล้ว'); }
      gen++; D={};
      await reload(true);
    }catch(x2){ toast('ไม่สำเร็จ เช็กเน็ตแล้วลองใหม่'); console.warn('fav',x2); }
    busy=false; b.disabled=false;
  }
}
/* ---------- หน้าแก้ ---------- */
function edit(f){
  E={f:f,lat:+f.lat,lng:+f.lng};
  var inp=function(id,l,v,m,t){ return '<label for="'+id+'">'+l+'</label><input id="'+id+'" type="'+(t||'text')+'" maxlength="'+m+'" autocomplete="off" value="'+esc(v)+'">'; };
  S.innerHTML='<div class="fv-pg"><div class="fv-h" style="border-bottom:1px solid #e2e2de"><button type="button" class="fv-ic" data-fv="back" aria-label="กลับ">'+BACK+'</button><h2>แก้ลูกค้าโปรด</h2></div><div class="fv-b fv-f">'
    +inp('fvSite','ชื่อหน้างาน',f.site,80)+inp('fvCust','ชื่อลูกค้า',f.customer,120)+inp('fvPhone','เบอร์ผู้รับสินค้า',f.phone,60,'tel')
    +'<label id="fvPinL">หมุดปลายทาง</label><div id="fvMap"></div><button type="button" class="fv-btn" data-fv="move" style="margin-bottom:12px">ย้ายหมุด</button>'
    +inp('fvNote','หมายเหตุประจำหน้างาน',f.note,300)+'<button type="button" class="fv-del" data-fv="del">เอาออกจากลูกค้าโปรด</button></div>'
    +'<div class="fv-ft"><button type="button" class="fv-btn p" data-fv="save">บันทึก</button></div></div>';
  if(!f.site) $('fvSite').placeholder=where(f);
  showPin();
}
function showPin(){
  killMap(); $('fvPinL').textContent='หมุดปลายทาง · '+where(E);
  if(typeof L==='undefined') return;
  em=L.map('fvMap',{dragging:false,scrollWheelZoom:false,doubleClickZoom:false,touchZoom:false,boxZoom:false,keyboard:false,zoomControl:false}).setView([E.lat,E.lng],15);
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(em); L.marker([E.lat,E.lng]).addTo(em);
}
function saveEdit(){
  var f=E.f, n={}, v={site:$('fvSite').value.trim(),customer:$('fvCust').value.trim(),phone:$('fvPhone').value.trim(),note:$('fvNote').value.trim()};
  Object.keys(v).forEach(function(k){ if(v[k]!==(f[k]||'')) n[k]=v[k]; });
  if(E.lat!==+f.lat || E.lng!==+f.lng){ n.lat=E.lat; n.lng=E.lng; }
  if(!v.customer){ toast('ต้องมีชื่อลูกค้า'); return; }
  if(!Object.keys(n).length){ toast('ยังไม่ได้แก้อะไร'); return; }
  askPin(f,'edit',n);
}
/* ---------- PIN ---------- */
var CE={bad_pin:'PIN ไม่ถูก',right_off:'เจ้าของปิดสิทธิ์นี้ไว้ ใช้ได้เฉพาะ PIN เจ้าของ',same:'ยังไม่ได้แก้อะไร'};
function askPin(f,act,n){
  if(document.querySelector('.fv-pin')) return;
  var LB={site:'ชื่อหน้างาน',customer:'ชื่อลูกค้า',phone:'เบอร์ผู้รับสินค้า',note:'หมายเหตุ'}, h='';
  if(act==='edit'){
    Object.keys(LB).forEach(function(k){ if(k in n) h+='<div><small>'+LB[k]+'</small><s>'+esc(f[k]||(k==='site'?where(f):'ว่าง'))+'</s> <b>'+esc(n[k]||'ว่าง')+'</b></div>'; });
    if('lat' in n){ var m=km(f,n); h+='<div><small>หมุดปลายทาง (ย้าย '+(m<1?Math.round(m*1000)+' ม.':m.toFixed(1)+' กม.')+')</small><s>'+esc(where(f))+'</s> <b>'+esc(where(n))+'</b></div>'; }
  }else h='<div><small>เอาออก</small><b>'+esc(name(f))+'</b></div>'+(f.phone?'<div><small>เบอร์</small>'+esc(f.phone)+'</div>':'');
  var w=document.createElement('div'); w.className='fv-pin'; w.setAttribute('role','dialog'); w.setAttribute('aria-modal','true');
  w.innerHTML='<form><h2>'+(act==='edit'?'ยืนยันการแก้ไข':'เอาออกจากลูกค้าโปรด')+'</h2><p>'+esc(f.customer+' · '+name(f))+'</p><div class="fv-d">'+h+'</div>'
    +'<label for="fvPinI" style="font-size:13px">'+(window.dRight&&dRight.off('fav')?'PIN เจ้าของ (เจ้าของปิดสิทธิ์แอดมินไว้)':'PIN แอดมินจัดส่ง หรือ PIN เจ้าของ')+'</label><input id="fvPinI" type="password" inputmode="numeric" maxlength="4" autocomplete="off"><div class="fv-e" role="alert"></div>'
    +'<div class="fv-2"><button type="button" class="fv-btn">ยกเลิก</button><button type="submit" class="fv-btn p">ยืนยัน</button></div></form>';
  document.body.appendChild(w);
  var i=w.querySelector('input'), er=w.querySelector('.fv-e'), bt=w.querySelectorAll('button'), run=false;
  i.addEventListener('input',function(){ i.value=i.value.replace(/[^0-9]/g,''); er.textContent=''; });
  w.done=function(){ if(!run) w.remove(); }; bt[0].onclick=w.done;
  w.querySelector('form').onsubmit=async function(e){
    e.preventDefault(); if(run) return; if(!/^[0-9]{4}$/.test(i.value)){ er.textContent='ใส่ PIN 4 หลัก'; return; }
    run=true; bt[0].disabled=bt[1].disabled=true; er.textContent=''; var r, pin=i.value; i.value='';
    try{ r=await rpc('delivery_fav_change',{p_id:f.id,p_rev:f.rev,p_action:act,p_new:n,p_pin:pin}); }catch(x){ r={error:'net'}; console.warn('fav',x&&x.message); }
    pin=null; run=false; bt[0].disabled=bt[1].disabled=false;
    if(r.ok || r.error==='stale' || r.error==='gone'){
      var live=w.isConnected; w.remove(); gen++; D={}; if(!S) refresh(); else if(live) open();   // ปิดหน้าไปก่อนผลกลับมา = ไม่วาดทับหน้าที่กำลังใช้
      toast(r.ok?(act==='edit'?'แก้แล้ว':'เอาออกแล้ว'):'มีคนแก้รายการนี้ไปก่อนแล้ว โหลดข้อมูลใหม่ให้แล้ว ลองอีกครั้ง'); return;
    }
    er.textContent=r.error==='pin_locked'?(r.scope==='device'?'ใส่ PIN ผิดหลายครั้ง เครื่องนี้พัก 15 นาที':r.scope==='day'?'ใส่ PIN ผิดเกินกำหนด พักทั้งร้านถึงพรุ่งนี้ แจ้งคุณหลิง':'มีการใส่ PIN ผิดหลายครั้ง พักทั้งร้าน 15 นาที แจ้งคุณหลิง')
      :(CE[r.error]||AE[r.error]||(r.error==='net'?'ส่งไม่สำเร็จ เช็กเน็ตแล้วลองใหม่':'แก้ไม่สำเร็จ ('+r.error+')'));
    i.focus();
  };
  setTimeout(function(){ i.focus(); },50);
}
/* ---------- ต่อกับหน้าเดิม ---------- */
var sb=window.saveBooking, saving=false, K=null, want0=false;
/* หน้าเดิมเรียกตอนสร้างใบจอง ก่อนล้างช่อง: จำว่าใบนี้ให้เก็บโปรดไหม แล้วล้างติ๊กพร้อมช่องอื่น (ใบถัดไปที่เริ่มกรอกระหว่างรอส่งจึงไม่ปนกัน) */
function booked(b){
  var tick=$('favSave'), e=$('favSite'); K={b:b,want:want0 && tick.checked && !!b.customer,site:e.value.trim()};
  freeze(false); P=null; H=null; MP=false; LP=null; oldBar(); tick.checked=false; e.value=''; e.hidden=true; draw();
}
window.saveBooking=async function(){
  if(saving) return; var tick=$('favSave');
  want0=!!(tick && tick.checked && !$('favSaveRow').hidden);   // ยึดตามตอนกดจอง
  if(want0 && !$('fCustomer').value.trim()){ alert('จะเก็บไว้ในลูกค้าโปรด ต้องใส่ชื่อลูกค้าก่อน'); return; }
  look(); if(H && !H.s){ alert('ลูกค้าเก่า: เลือกก่อนว่าส่งหน้างานเดิมจุดไหน หรือ “หน้างานใหม่”'); $('oldBar').scrollIntoView({block:'center'}); return; }
  saving=true; K=null; freeze(true); var r;
  try{ r=await sb.apply(this,arguments); }finally{ saving=false; freeze(false); }
  var k=K; K=null; if(!k || !(state.bookings||[]).some(function(b){ return b.id===k.b.id; })) return r;   // ไม่ได้สร้างใบ = ไม่เก็บ (เน็ตหลุด หน้าเดิมเก็บใบไว้ส่งซ้ำเอง)
  if(k.want){ try{ var e=await addFav(k.b.type||'deliver',{site:k.site,customer:k.b.customer,phone:k.b.phone,note:k.b.note,lat:k.b.lat,lng:k.b.lng}); toast(e?('จองแล้ว · '+(AE[e]||'เก็บในลูกค้าโปรดไม่สำเร็จ')):'เก็บในลูกค้าโปรดแล้ว'); }catch(x){ toast('จองแล้ว แต่เก็บในลูกค้าโปรดไม่สำเร็จ'); console.warn('fav',x); } }
  gen++; D={}; draw(); refresh(); return r;
};
$('favBar').addEventListener('click',function(e){ var b=e.target.closest('[data-fv]'); if(!b) return; if(b.dataset.fv==='open') open(); else { var f=byId(b.dataset.id); if(f) pick(f,true); } });
$('favSave').addEventListener('change',function(){ $('favSite').hidden=!this.checked; if(this.checked) $('favSite').focus(); });
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape') return; var w=document.querySelector('.fv-pin');
  if(!w && !S) return; if($('mapModal').classList.contains('show')) return; e.stopImmediatePropagation(); if(w) w.done(); else if(E) open(); else close();
},true);
window.favUI={refresh:refresh,booked:booked,start:function(){ return E?[E.lat,E.lng]:null; },pin:function(ll){ if(!E || !S) return; E.lat=+(+ll.lat).toFixed(6); E.lng=+(+ll.lng).toFixed(6); showPin(); }};
draw(); if($('pageBook').classList.contains('on')) refresh();
})();
