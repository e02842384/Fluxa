/* ===== STUDIO: registry + tool panel + UI ===== */
const fHTML=f=>{const id='f_'+f.k,lb=`<div class="mu" style="margin-top:12px">${f.l}</div>`;switch(f.t){
 case'area':return lb+`<textarea id="${id}" dir="auto" placeholder="${esc(f.ph||'')}" style="min-height:${f.h||90}px">${esc(f.d||'')}</textarea>`+(f.file?`<button class="btn o s" data-fl="${f.k}" style="margin-top:6px">تحميل من ملف نصي</button>`:'');
 case'text':return lb+`<input type="text" id="${id}" dir="auto" placeholder="${esc(f.ph||'')}" value="${esc(f.d||'')}">`;
 case'num':return lb+`<input type="number" step="any" id="${id}" value="${f.d??''}" style="width:100%">`;
 case'sel':return lb+`<select id="${id}" style="width:100%">${f.o.map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select>`;
 case'chk':return `<label class="row" style="margin-top:12px"><input type="checkbox" id="${id}" ${f.d?'checked':''}><span>${f.l}</span></label>`;
 case'date':return lb+`<input type="${f.dt||'date'}" id="${id}" value="${f.d||''}" style="width:100%">`;
 case'color':return lb+`<input type="color" id="${id}" value="${f.d||'#000000'}" style="height:44px;padding:4px;width:100%">`;
 default:return lb+`<input type="file" id="${id}" ${f.t==='files'?'multiple':''} ${f.accept?`accept="${f.accept}"`:''} class="hide"><div class="row"><button class="btn o s" data-pk="${f.k}">اختر ${f.t==='files'?'الملفات':'الملف'}</button><span class="mu" id="${id}_n"></span></div>`}};
const MT={json:'application/json',csv:'text/csv;charset=utf-8',html:'text/html;charset=utf-8',xml:'application/xml',css:'text/css',js:'text/javascript'};
function tp(B,t){
 B.innerHTML=`<div class="mu" style="line-height:1.8">${esc(t.d)}</div>${t.fields.map(fHTML).join('')}<div class="row" style="margin-top:16px"><button class="btn" id="tgo3">${t.live?'تحديث':'تنفيذ'}</button>${t.ex?'<button class="btn o s" id="tex3">مثال</button>':''}</div><div class="bar hide" id="tbar3"><b id="tbb3"></b></div><div class="mu" id="tmsg3" style="margin-top:8px;white-space:pre-line"></div><div id="tout3"></div>`;
 B.querySelectorAll('[data-pk]').forEach(b=>{const i=$('f_'+b.dataset.pk);b.onclick=()=>i.click();i.onchange=()=>{$('f_'+b.dataset.pk+'_n').textContent=i.files.length>1?i.files.length+' ملفات':(i.files[0]?i.files[0].name:'')}});
 B.querySelectorAll('[data-fl]').forEach(b=>b.onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.txt,.csv,.tsv,.json,.xml,.md,.html,.css,.js,.sql,.log,.yaml,.yml,.srt';i.onchange=async()=>{if(i.files[0]){$('f_'+b.dataset.fl).value=await i.files[0].text();if(t.live)go()}};i.click()});
 const getV=()=>{const v={};for(const f of t.fields){const e=$('f_'+f.k);if(f.t==='chk')v[f.k]=e.checked;else if(f.t==='num')v[f.k]=e.value===''?NaN:+e.value;else if(f.t==='file'){v[f.k]=e.files[0];if(!v[f.k]&&!f.opt)throw new Error('اختر: '+f.l)}else if(f.t==='files'){v[f.k]=[...e.files];if(!v[f.k].length&&!f.opt)throw new Error('اختر: '+f.l)}else v[f.k]=e.value}return v};
 const showR=r=>{
  if(typeof r==='string')r={t:r};if(!r)r={t:''};const o=$('tout3');let h='';
  if(r.html)h+=r.html;if(r.rows)h+=tbl(r.rows,r.head);
  if(r.t)h+=`<div class="out" id="tres" dir="auto" style="max-height:380px;overflow:auto"></div><div class="row" style="margin-top:8px"><button class="btn o s" id="tcp3">نسخ</button></div>`;
  h+='<div id="tact3"></div><div id="tfl3"></div>';o.innerHTML=h;
  if(r.t){$('tres').textContent=r.t;$('tcp3').onclick=async()=>{$('tmsg3').textContent=await cpTxt(r.t)}}
  const L=[];if(r.t&&!r.files)L.push(fT(r.t,r.name||(t.id+'.'+(r.ext||'txt')),MT[r.ext]));
  if(r.csv)L.push(fT(csvStr(r.csv),t.id+'.csv',MT.csv));else if(r.rows&&!r.t&&!r.files)L.push(fT(csvStr([r.head||[],...r.rows]),t.id+'.csv',MT.csv));
  if(L.length)acts($('tact3'),()=>L);if(r.files&&r.files.length)sFiles($('tfl3'),r.files);
  $('tmsg3').textContent=r.msg||'';
 };
 let busy=false;
 const go=async()=>{if(busy)return;busy=true;$('tgo3').disabled=true;if(!t.live)$('tmsg3').textContent='جاري التنفيذ...';$('tbar3').classList.add('hide');
  const pg=p=>{$('tbar3').classList.remove('hide');$('tbb3').style.width=p+'%'};window.__pg=pg;
  try{const r=await t.run(getV(),{prog:pg,msg:m=>{$('tmsg3').textContent=m}});showR(r)}
  catch(e){$('tout3').innerHTML='';$('tmsg3').textContent='تعذّر: '+(e&&e.message&&String(e.message)!=='0'?e.message:'تأكد من المدخلات (اضغط "مثال" لترى الصيغة المطلوبة)')}
  window.__pg=null;$('tgo3').disabled=false;busy=false};
 $('tgo3').onclick=go;
 if($('tex3'))$('tex3').onclick=()=>{for(const[k,v]of Object.entries(t.ex)){const e=$('f_'+k);if(!e||e.type==='file')continue;if(e.type==='checkbox')e.checked=!!v;else e.value=v}go()};
 if(t.live){let tm;B.querySelectorAll('input:not([type=file]),textarea,select').forEach(e=>{e.oninput=e.onchange=()=>{clearTimeout(tm);tm=setTimeout(go,200)}});if(t.fields.every(f=>f.t!=='file'&&f.t!=='files'))go()}
}
/* registry */
const SPEC=[['bar','cod','▮▯','مولّد باركود','أنشئ باركود Code128 وEAN وUPC بصيغة PNG وSVG مع التحكم في الألوان',sBar,'باركود barcode ean upc code128'],['qrr','cod','📷','قارئ QR من صورة','اقرأ محتوى أي رمز QR من صورة محفوظة على جهازك',sQrRead,'qr قراءة مسح scan قارئ'],['pal','day','🎨','ألوان من صورة','استخرج لوحة الألوان السائدة والتقط أي لون بالقطّارة',sPal,'ألوان لوحة قطارة palette eyedropper'],['asc','txt','🔠','صورة إلى ASCII','حوّل أي صورة إلى فن نصي',sAscii,'ascii فن نصي'],['not','day','🗒️','الملاحظات','ملاحظات محفوظة على جهازك مع بحث ونسخة احتياطية',sNotes,'ملاحظات notes مفكرة'],['tim','day','⏱️','المؤقت وساعة الإيقاف','ساعة إيقاف ومؤقت وبومودورو',sTime,'مؤقت ساعة ايقاف بومودورو timer stopwatch pomodoro']];
const STD=[...SPEC.map(s=>({id:s[0],cat:s[1],n:s[3],d:s[4],e:s[2],open:s[5],k:s[6]})),...TLS.map(t=>({id:t.id,cat:t.cat,n:t.n,d:t.d,e:'',open:B=>tp(B,t),k:t.id.replace(/-/g,' ')+' '+t.k}))];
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
function stOpen(id){const s=STD.find(x=>x.id===id);if(!s)return;stClean();$('slist').classList.add('hide');$('span').classList.remove('hide');$('spt').textContent=(s.e?s.e+' ':'')+s.n;$('sbody').innerHTML='';s.open($('sbody'));window.scrollTo(0,0)}
$('ssq').oninput=()=>stDraw(true);$('smore').onclick=()=>{stShow+=60;stDraw()};
$('sbk').onclick=()=>{stClean();$('sbody').innerHTML='';$('span').classList.add('hide');$('slist').classList.remove('hide')};
STD.forEach(s=>ALL.push({c:'الاستوديو',n:s.n,f:'st:'+s.id,k:s.kk}));
SEC.includes('الاستوديو')||SEC.unshift('الاستوديو');drawT(true);stDraw(true);
