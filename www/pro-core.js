/* ===== PRO STUDIO: framework, ffmpeg helpers, tool panel ===== */
const TLS=[];
const SC={aud:'الصوت',vid:'الفيديو',sub:'الترجمات',pdf:'PDF',fil:'الملفات والأرشيف',doc:'المستندات',cod:'الأكواد',img:'الصور',biz:'أدوات الأعمال'};
const Fa=(k,l,ph,o)=>({k,t:'area',l,ph,...o}),Ft=(k,l,ph,d)=>({k,t:'text',l,ph,d}),Fn=(k,l,d,o)=>({k,t:'num',l,d,...o}),Fs=(k,l,o,d)=>({k,t:'sel',l,o,d}),Fc=(k,l,d)=>({k,t:'chk',l,d}),Ff=(k,l,accept,o)=>({k,t:'file',l,accept,...o}),Fm=(k,l,accept,o)=>({k,t:'files',l,accept,...o}),Fk=(k,l,d)=>({k,t:'color',l,d});
const def=(cat,id,n,d,fields,run,o={})=>TLS.push({cat,id,n,d,fields,run,ex:o.ex,k:o.k||''});
const fbn=f=>f.name.replace(/\.[^.]+$/,'');
const fext=f=>(f.name.split('.').pop()||'').toLowerCase();
const safeN=s=>String(s).replace(/[\\/:*?"<>|\n\r]+/g,'_').trim();
const fT=(t,name,type)=>({blob:new Blob([t],{type:type||'text/plain;charset=utf-8'}),name});
const tbl=(rows,head)=>`<div style="overflow:auto;margin-top:10px"><table style="border-collapse:collapse;width:100%;font-size:13px">${head?`<tr>${head.map(h=>`<th style="border:1px solid #333;padding:6px 8px;text-align:start;background:#111">${esc(h)}</th>`).join('')}</tr>`:''}${rows.map(r=>`<tr>${r.map(c=>`<td style="border:1px solid #222;padding:6px 8px">${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const f2=n=>(+n).toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const pct=(a,b)=>b?Math.round((1-a/b)*100):0;
const tsec=s=>{s=String(s==null?'':s).trim();if(!s)return NaN;if(/^\d+(\.\d+)?$/.test(s))return+s;const p=s.split(':').map(Number);if(p.some(isNaN)||p.length>3)return NaN;return p.reduce((a,x)=>a*60+x,0)};
const tfmt=sec=>{sec=Math.max(0,Math.round(sec));const h=Math.floor(sec/3600),m=Math.floor(sec/60)%60,s=sec%60;return(h?h+':':'')+String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')};
/* ---- ffmpeg helpers ---- */
const AUDX=['mp3','m4a','aac','wav','ogg','flac','opus','wma','aiff'];
const HE=['-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac'];
const aenc=e=>({mp3:['-c:a','libmp3lame','-b:a','192k'],m4a:['-c:a','aac','-b:a','192k'],aac:['-c:a','aac','-b:a','192k'],ogg:['-c:a','libvorbis','-q:a','5'],opus:['-c:a','libopus','-b:a','128k'],flac:['-c:a','flac'],wav:[],aiff:[]}[e]||['-c:a','libmp3lame','-b:a','192k']);
const aOutExt=e=>AUDX.includes(e)&&e!=='wma'?e:'mp3';
/* ---- ffmpeg instance wrapper: recycles the wasm core every N execs (works around its memory leak) ---- */
function makeFFW(create,limit){
 limit=limit||25;
 const W={inst:null,n:0,files:[],ls:[],
  async get(){if(!W.inst){W.inst=await create();W.n=0;W.ls.forEach(([e,h])=>W.inst.on(e,h))}return W.inst},
  async recycle(){try{W.inst.terminate()}catch(e){}W.inst=null;const i=await W.get();for(const x of W.files)await i.writeFile(x.name,new Uint8Array(await x.file.arrayBuffer()))},
  async writeFile(n,d){return(await W.get()).writeFile(n,d)},async readFile(n){return(await W.get()).readFile(n)},async deleteFile(n){return(await W.get()).deleteFile(n)},async listDir(p){return(await W.get()).listDir(p)},
  on(e,h){W.ls.push([e,h]);if(W.inst)W.inst.on(e,h)},off(e,h){W.ls=W.ls.filter(x=>x[1]!==h);if(W.inst)W.inst.off(e,h)},
  async exec(a){if(W.n>=limit&&W.inst)await W.recycle();const i=await W.get();W.n++;return i.exec(a)}};
 return W;
}
async function ffSession(files,fn){
 const m=await ffm(),w=[];
 try{m.files=files;for(const x of files){await m.writeFile(x.name,new Uint8Array(await x.file.arrayBuffer()));w.push(x.name)}return await fn(m)}
 finally{window.__ffp=null;m.files=[];for(const n of w)try{await m.deleteFile(n)}catch(e){}}
}
async function ffExec(m,args,keep){
 const L=[],h=({message})=>{L.push(message);if(L.length>(keep?20000:30))L.shift()};m.on('log',h);let r;
 try{r=await m.exec(args)}finally{m.off('log',h)}
 if(r!==0)throw new Error('فشل المعالجة: '+(L.filter(x=>x&&x.trim()).slice(-2).join(' | ')||'ملف غير مدعوم أو تالف'));
 return L;
}
async function ffOut(m,n){const d=await m.readFile(n);try{await m.deleteFile(n)}catch(e){}return d}
async function ffDur(m,n){let d=0;const h=({message})=>{const r=/Duration: (\d+):(\d+):([\d.]+)/.exec(message);if(r)d=+r[1]*3600+ +r[2]*60+ +r[3]};m.on('log',h);try{await m.exec(['-i',n])}catch(e){}m.off('log',h);return d}
const needDur=d=>{if(!(d>0))throw new Error('تعذر قراءة مدة الملف');return d};
const progWrap=(u,i,n)=>{window.__ffp=p=>u.prog(Math.round((i+Math.min(1,p||0))/n*100))};
/* ---- tool panel ---- */
const fHTML=f=>{const id='f_'+f.k,lb=`<div class="mu" style="margin-top:12px">${f.l}</div>`;switch(f.t){
 case'area':return lb+`<textarea id="${id}" dir="auto" placeholder="${esc(f.ph||'')}" style="min-height:${f.h||90}px">${esc(f.d||'')}</textarea>`;
 case'text':return lb+`<input type="text" id="${id}" dir="auto" placeholder="${esc(f.ph||'')}" value="${esc(f.d||'')}">`;
 case'num':return lb+`<input type="number" step="any" id="${id}" value="${f.d??''}" style="width:100%">`;
 case'sel':return lb+`<select id="${id}" style="width:100%">${f.o.map(o=>Array.isArray(o)?`<option value="${o[0]}">${o[1]}</option>`:`<option>${o}</option>`).join('')}</select>`;
 case'chk':return `<label class="row" style="margin-top:12px"><input type="checkbox" id="${id}" ${f.d?'checked':''}><span>${f.l}</span></label>`;
 case'color':return lb+`<input type="color" id="${id}" value="${f.d||'#000000'}" style="height:44px;padding:4px;width:100%">`;
 default:return lb+`<input type="file" id="${id}" ${f.t==='files'?'multiple':''} ${f.accept?`accept="${f.accept}"`:''} class="hide"><div class="row"><button class="btn o s" data-pk="${f.k}">اختر ${f.t==='files'?'الملفات':'الملف'}</button><span class="mu" id="${id}_n"></span></div>`}};
function tp(B,t){
 B.innerHTML=`<div class="mu" style="line-height:1.8">${esc(t.d)}</div>${t.fields.map(fHTML).join('')}<div class="row" style="margin-top:16px"><button class="btn" id="tgo3">تنفيذ</button>${t.ex?'<button class="btn o s" id="tex3">مثال</button>':''}</div><div class="bar hide" id="tbar3"><b id="tbb3"></b></div><div class="mu" id="tmsg3" style="margin-top:8px;white-space:pre-line"></div><div id="tout3"></div>`;
 B.querySelectorAll('[data-pk]').forEach(b=>{const i=$('f_'+b.dataset.pk);b.onclick=()=>i.click();i.onchange=()=>{$('f_'+b.dataset.pk+'_n').textContent=i.files.length>1?i.files.length+' ملفات':(i.files[0]?i.files[0].name:'')}});
 const getV=()=>{const v={};for(const f of t.fields){const e=$('f_'+f.k);if(f.t==='chk')v[f.k]=e.checked;else if(f.t==='num')v[f.k]=e.value===''?NaN:+e.value;else if(f.t==='file'){v[f.k]=e.files[0];if(!v[f.k]&&!f.opt)throw new Error('اختر: '+f.l)}else if(f.t==='files'){v[f.k]=[...e.files];if(!v[f.k].length&&!f.opt)throw new Error('اختر: '+f.l)}else v[f.k]=e.value}return v};
 const showR=r=>{
  if(typeof r==='string')r={t:r};if(!r)r={t:''};const o=$('tout3');let h='';
  if(r.html)h+=r.html;if(r.rows)h+=tbl(r.rows,r.head);
  if(r.t)h+=`<div class="out" id="tres" dir="auto" style="max-height:380px;overflow:auto"></div><div class="row" style="margin-top:8px"><button class="btn o s" id="tcp3">نسخ</button></div>`;
  h+='<div id="tact3"></div><div id="tfl3"></div>';o.innerHTML=h;
  if(r.t){$('tres').textContent=r.t;$('tcp3').onclick=async()=>{$('tmsg3').textContent=await cpTxt(r.t)}}
  if(r.t&&!r.files)acts($('tact3'),()=>[fT(r.t,r.name||(t.id+'.'+(r.ext||'txt')))]);
  if(r.files&&r.files.length)sFiles($('tfl3'),r.files);
  else if(r.t||r.rows)hxLog({tool:t.n,inputs:stCtx.inputs,text:r.t||(r.rows||[]).map(x=>x.join(' | ')).join('\n')});
  $('tmsg3').textContent=r.msg||'';
 };
 let busy=false;
 const go=async()=>{if(busy)return;busy=true;$('tgo3').disabled=true;$('tmsg3').textContent='جاري التنفيذ...';$('tbar3').classList.add('hide');
  const pg=p=>{$('tbar3').classList.remove('hide');$('tbb3').style.width=Math.max(0,Math.min(100,p))+'%'};window.__pg=pg;
  try{const v=getV();stCtx={tool:t.n,inputs:t.fields.filter(f=>f.t==='file'||f.t==='files').flatMap(f=>[].concat(v[f.k]||[]).map(x=>x.name))};showR(await t.run(v,{prog:pg,msg:m=>{$('tmsg3').textContent=m}}))}
  catch(e){$('tout3').innerHTML='';$('tmsg3').textContent='تعذّر: '+(e&&e.message&&String(e.message)!=='0'?e.message:'تأكد من المدخلات (اضغط "مثال" لترى الصيغة المطلوبة)')}
  window.__pg=null;window.__ffp=null;$('tgo3').disabled=false;busy=false};
 $('tgo3').onclick=go;
 if($('tex3'))$('tex3').onclick=()=>{for(const[k,v]of Object.entries(t.ex)){const e=$('f_'+k);if(!e||e.type==='file')continue;if(e.type==='checkbox')e.checked=!!v;else e.value=v}};
}
