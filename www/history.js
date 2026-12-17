/* ===== HISTORY: every operation + its result files, stored on the device (IndexedDB) ===== */
const HX=(()=>{
 const LIM_BYTES=600*1048576,LIM_OPS=300;let dbp=null;
 const open=()=>dbp||(dbp=new Promise((ok,no)=>{const r=indexedDB.open('fluxa',1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore('ops',{keyPath:'id'});const f=d.createObjectStore('files',{keyPath:'id',autoIncrement:true});f.createIndex('op','op')};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}));
 const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
 const done=t=>new Promise((ok,no)=>{t.oncomplete=()=>ok();t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)});
 async function all(){const d=await open();return rq(d.transaction('ops').objectStore('ops').getAll())}
 async function dropFiles(id){const d=await open(),t=d.transaction('files','readwrite'),s=t.objectStore('files').index('op'),ks=await rq(s.getAllKeys(id));ks.forEach(k=>t.objectStore('files').delete(k));await done(t)}
 async function prune(){
  const ops=(await all()).sort((a,b)=>a.t-b.t);let tot=ops.reduce((s,o)=>s+(o.size||0),0),n=ops.length;const d=await open();
  for(const o of ops){if(tot<=LIM_BYTES&&n<=LIM_OPS)break;
   if(n>LIM_OPS){await dropFiles(o.id);const t=d.transaction('ops','readwrite');t.objectStore('ops').delete(o.id);await done(t);tot-=o.size||0;n--}
   else if(o.n&&!o.pruned){await dropFiles(o.id);o.pruned=true;tot-=o.size||0;o.size=0;const t=d.transaction('ops','readwrite');t.objectStore('ops').put(o);await done(t)}}
 }
 async function log(o){
  try{
   const fl=(o.files||[]).filter(f=>f&&f.blob),id=Date.now()*1000+Math.floor(Math.random()*1000),size=fl.reduce((s,f)=>s+f.blob.size,0);
   const op={id,t:Date.now(),tool:o.tool||'عملية',inputs:(o.inputs||[]).slice(0,30),n:fl.length,size,names:fl.slice(0,60).map(f=>f.name),text:o.text?String(o.text).slice(0,20000):''};
   const d=await open();
   try{const t=d.transaction(['ops','files'],'readwrite');t.objectStore('ops').put(op);fl.forEach(f=>t.objectStore('files').add({op:id,name:f.name,type:f.blob.type||'',blob:f.blob}));await done(t)}
   catch(e){op.nofiles=true;op.size=0;const t=d.transaction('ops','readwrite');t.objectStore('ops').put(op);await done(t)}
   prune().catch(()=>{});return id;
  }catch(e){return null}
 }
 async function list(){try{return(await all()).sort((a,b)=>b.t-a.t)}catch(e){return[]}}
 async function files(id){const d=await open();return(await rq(d.transaction('files').objectStore('files').index('op').getAll(id))).map(f=>({name:f.name,blob:f.blob}))}
 async function del(id){await dropFiles(id);const d=await open(),t=d.transaction('ops','readwrite');t.objectStore('ops').delete(id);await done(t)}
 async function clear(){const d=await open(),t=d.transaction(['ops','files'],'readwrite');t.objectStore('ops').clear();t.objectStore('files').clear();await done(t)}
 async function usage(){return(await list()).reduce((s,o)=>s+(o.size||0),0)}
 return{log,list,files,del,clear,usage,prune};
})();
const hxLog=o=>{try{return HX.log(o)}catch(e){return null}};
if(typeof module!=='undefined')module.exports=HX;
/* ---- history tab ---- */
let hv='a',hClr=0;
const hDate=t=>new Date(t).toLocaleString('ar-EG',{dateStyle:'medium',timeStyle:'short'});
async function drawH(){
 const q=nz($('hq').value),ops=await HX.list(),tr=H().map((x,i)=>({...x,i}));
 const legacy=tr.filter(x=>x.k==='c').map(x=>({k:'o',d:x.d,o:{id:'L'+x.i,t:x.d,tool:'تحويل ملفات (سجل قديم)',inputs:[],n:0,size:x.s||0,names:[x.n],text:'',legacy:true}}));
 let items=[...ops.map(o=>({k:'o',d:o.t,o})),...legacy,...tr.filter(x=>x.k==='t').map(x=>({k:'t',d:x.d,x}))].sort((a,b)=>b.d-a.d);
 items=items.filter(it=>hv==='a'||(hv==='o'&&it.k==='o')||(hv==='t'&&it.k==='t')||(hv==='f'&&it.k==='t'&&it.x.fav));
 if(q)items=items.filter(it=>it.k==='o'?nz(it.o.tool+' '+it.o.inputs.join(' ')+' '+it.o.names.join(' ')+' '+it.o.text).includes(q):nz(it.x.a+' '+it.x.b).includes(q));
 $('hu').textContent='المساحة المستخدمة: '+mb(await HX.usage());
 $('hl').innerHTML=items.map((it,k)=>it.k==='o'?`<div class="m" style="flex-direction:column;align-items:stretch;gap:8px" data-k="${k}"><div class="row sp"><b>${esc(it.o.tool)}</b><span class="mu">${hDate(it.o.t)}</span></div>${it.o.inputs.length?`<div class="mu" style="word-break:break-all">المدخلات: ${esc(it.o.inputs.slice(0,6).join('، '))}${it.o.inputs.length>6?' ...':''}</div>`:''}${it.o.text?`<div class="mu" dir="auto" style="white-space:pre-wrap;word-break:break-word">${esc(it.o.text.slice(0,140))}${it.o.text.length>140?'...':''}</div>`:''}${it.o.legacy?`<div class="mu">${esc(it.o.names[0]||'')}</div>`:''}${it.o.pruned?'<div class="mu">⚠ حُذفت الملفات تلقائيًا لتوفير المساحة (السجل فقط محفوظ)</div>':''}${it.o.nofiles?'<div class="mu">⚠ تعذر حفظ الملفات (المساحة ممتلئة)</div>':''}<div class="row">${it.o.n&&!it.o.pruned&&!it.o.nofiles?`<button class="btn s" data-s="f">الملفات (${it.o.n}) — ${mb(it.o.size)}</button>`:''}${it.o.text?'<button class="btn o s" data-s="t">النص كاملًا</button>':''}${it.o.legacy?'':'<button class="btn o s" data-s="d">حذف</button>'}</div><div data-box></div></div>`
  :`<div class="m" style="align-items:flex-start;flex-direction:column;gap:6px"><div class="row sp" style="width:100%"><b>ترجمة</b><span class="mu">${hDate(it.d)}</span></div><div class="mu">${LG[it.x.s]||it.x.s} ← ${LG[it.x.t]||it.x.t}</div><div dir="auto">${esc(it.x.a)}</div><div dir="auto" style="font-weight:700">${esc(it.x.b)}</div><div class="row"><button class="btn o s" data-tf="${it.x.i}">${it.x.fav?'إزالة ⭐':'⭐'}</button><button class="btn o s" data-tr="${it.x.i}">استخدام</button><button class="btn o s" data-tx="${it.x.i}">حذف</button></div></div>`).join('')||'<p class="mu">لا يوجد شيء هنا بعد. كل عملية تنفّذها تُحفظ هنا بملفاتها.</p>';
 $('hl').querySelectorAll('[data-k]').forEach(card=>{const it=items[+card.dataset.k],box=card.querySelector('[data-box]');
  card.querySelectorAll('[data-s]').forEach(b=>b.onclick=async()=>{const a=b.dataset.s;
   if(a==='f'){if(box.dataset.m==='f'){box.innerHTML='';box.dataset.m='';return}box.dataset.m='f';box.innerHTML='<div class="mu">جاري التحميل...</div>';try{const fl=await HX.files(it.o.id);if(!fl.length)box.innerHTML='<div class="mu">لا توجد ملفات</div>';else sFiles(box,fl,{nolog:true})}catch(e){box.innerHTML='<div class="mu">تعذر فتح الملفات</div>'}}
   else if(a==='t'){if(box.dataset.m==='t'){box.innerHTML='';box.dataset.m='';return}box.dataset.m='t';box.innerHTML='<div class="out" dir="auto" data-tt style="max-height:320px;overflow:auto"></div><div class="row" style="margin-top:8px"><button class="btn o s" data-cp>نسخ</button></div><div data-ta></div>';box.querySelector('[data-tt]').textContent=it.o.text;box.querySelector('[data-cp]').onclick=async()=>{box.querySelector('[data-cp]').textContent=await cpTxt(it.o.text)};acts(box.querySelector('[data-ta]'),()=>[sTxt(it.o.text,'result.txt')])}
   else if(a==='d'){await HX.del(it.o.id);drawH()}})});
 $('hl').querySelectorAll('[data-tf]').forEach(b=>b.onclick=()=>{const a=H();a[+b.dataset.tf].fav=!a[+b.dataset.tf].fav;LS.s('oc_h',a);drawH()});
 $('hl').querySelectorAll('[data-tx]').forEach(b=>b.onclick=()=>{const a=H();a.splice(+b.dataset.tx,1);LS.s('oc_h',a);drawH()});
 $('hl').querySelectorAll('[data-tr]').forEach(b=>b.onclick=()=>{const x=H()[+b.dataset.tr];$('tx').value=x.a;$('to').textContent=x.b;$('tm').textContent='';document.querySelector('[data-t="tr"]').click()});
}
document.querySelectorAll('#hseg button').forEach(b=>b.onclick=()=>{hv=b.dataset.h;document.querySelectorAll('#hseg button').forEach(x=>x.classList.toggle('on',x===b));drawH()});
$('hq').oninput=()=>drawH();
$('hc').onclick=async()=>{if(!hClr){$('hc').textContent='اضغط مرة أخرى لتأكيد مسح كل السجل';hClr=setTimeout(()=>{hClr=0;$('hc').textContent='مسح كل السجل'},3500);return}clearTimeout(hClr);hClr=0;$('hc').textContent='مسح كل السجل';await HX.clear();LS.s('oc_h',H().filter(x=>x.k==='t'&&x.fav));drawH()};
