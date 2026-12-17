/* ===== PRO STUDIO: registry + list UI ===== */
const SPEC=[
 ['pdf-organize','pdf','🗂️','تنظيم صفحات PDF (ترتيب وتدوير وحذف)','شاهد صور مصغرة لكل صفحة، حرّكها ودوّرها واحذف ما لا تريد، ثم احفظ الملف الجديد',pdfOrganize,'pdf ترتيب تدوير حذف صفحات organize'],
 ['pdf-sign','pdf','✍️','توقيع ملف PDF','وقّع على المستندات: ارسم توقيعك أو اكتبه أو ارفع صورته وضعه في الصفحة والموضع المناسب',pdfSign,'pdf توقيع sign signature'],
 ['barcode-gen','cod','▮▯','مولّد باركود للطباعة','باركود Code128 وEAN وUPC بصيغة PNG وSVG مع التحكم في الألوان والحجم',sBar,'باركود barcode ean upc code128'],
 ['qr-reader','cod','📷','قارئ QR من الصور','اقرأ محتوى رموز QR من عدة صور محفوظة على جهازك دفعة واحدة',sQrRead,'qr قراءة مسح scan قارئ']
];
const STD=[...TLS.map(t=>({id:t.id,cat:t.cat,n:t.n,d:t.d,e:'',open:B=>tp(B,t),k:t.id.replace(/-/g,' ')+' '+t.k})),...SPEC.map(s=>({id:s[0],cat:s[1],n:s[3],d:s[4],e:s[2],open:s[5],k:s[6]}))];
const STCATS=Object.keys(SC);
STD.forEach(s=>s.kk=nz(s.n+' '+s.d+' '+s.k+' '+SC[s.cat]));
STD.sort((a,b)=>STCATS.indexOf(a.cat)-STCATS.indexOf(b.cat));
let stCat='الكل',stShow=60;
function stDraw(reset){
 if(reset)stShow=60;const q=nzq($('ssq').value),base=STD.filter(s=>q.every(w=>s.kk.includes(w))),cnt={};base.forEach(s=>cnt[s.cat]=(cnt[s.cat]||0)+1);if(stCat!=='الكل'&&!cnt[stCat])stCat='الكل';
 $('sch').innerHTML=[['الكل',base.length],...STCATS.filter(c=>cnt[c]).map(c=>[c,cnt[c]])].map(([c,n])=>`<button class="chp ${c===stCat?'on':''}" data-c="${c}">${c==='الكل'?c:SC[c]} (${n})</button>`).join('');
 $('sch').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{stCat=b.dataset.c;stDraw(true)});
 const L=stCat==='الكل'?base:base.filter(s=>s.cat===stCat);
 $('scn').textContent=`${L.length} من ${STD.length} أداة`;
 $('sgrid').innerHTML=L.slice(0,stShow).map(s=>`<button class="tb" data-s="${s.id}">${s.e?`<span style="font-size:20px">${s.e}</span> `:''}${esc(s.n)}<div class="mu" style="font-weight:400;margin-top:5px;line-height:1.5;font-size:12px">${esc(s.d)}</div></button>`).join('')||'<p class="mu">لا نتائج</p>';
 $('smore').classList.toggle('hide',L.length<=stShow);
 $('sgrid').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>stOpen(b.dataset.s));
}
function stOpen(id){const s=STD.find(x=>x.id===id);if(!s)return;stClean();stCtx={tool:s.n,inputs:[]};$('slist').classList.add('hide');$('span').classList.remove('hide');$('spt').textContent=(s.e?s.e+' ':'')+s.n;$('sbody').innerHTML='';s.open($('sbody'));window.scrollTo(0,0)}
$('ssq').oninput=()=>stDraw(true);$('smore').onclick=()=>{stShow+=60;stDraw()};
$('sbk').onclick=()=>{stClean();$('sbody').innerHTML='';$('span').classList.add('hide');$('slist').classList.remove('hide')};
STD.forEach(s=>ALL.push({c:'الاستوديو',n:s.n,f:'st:'+s.id,k:s.kk}));
SEC.includes('الاستوديو')||SEC.unshift('الاستوديو');drawT(true);stDraw(true);
