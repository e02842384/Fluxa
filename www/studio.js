/* ===== STUDIO: big offline tools ===== */
const _ld={};
const need=src=>_ld[src]||(_ld[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete _ld[src];no(new Error('تعذر تحميل المكتبة'))};document.head.appendChild(s)}));
const LIB={zip:'lib/jszip.min.js',pdf:'lib/pdf-lib.min.js',pdfjs:'lib/pdf.min.js',tess:'lib/tesseract.min.js',bar:'lib/JsBarcode.all.min.js',adhan:'lib/adhan.umd.min.js',mam:'lib/mammoth.browser.min.js'};
const stIv=[];const stClean=()=>{while(stIv.length)clearInterval(stIv.pop());window.__pg=null};
const stAbs=p=>new URL(p,location.href).href;
let SF=[];
function sPanel(B,c){
 SF=[];
 B.innerHTML=`<input type="file" id="sf" class="hide" ${c.accept?`accept="${c.accept}"`:''} ${c.multi?'multiple':''}>`+(c.nofile?'':`<div class="row"><button class="btn s" id="spk">${c.pick||'اختر ملف'}</button><span class="mu" id="sfn"></span></div>`)+(c.pre||'')+`<div class="row" style="margin-top:12px"><button class="btn" id="sgo" ${c.nofile?'':'disabled'}>${c.btn||'تنفيذ'}</button></div><div class="bar hide" id="sbar"><b id="sbb"></b></div><div class="mu" id="smsg" style="margin-top:8px"></div><div id="sout"></div>`;
 const u={msg:t=>$('smsg').textContent=t,prog:p=>{$('sbar').classList.remove('hide');$('sbb').style.width=p+'%'},out:h=>$('sout').innerHTML=h,files:l=>sFiles($('sout'),l)};
 if(!c.nofile){$('spk').onclick=()=>$('sf').click();$('sf').onchange=e=>{SF=[...e.target.files];$('sfn').textContent=SF.length>1?SF.length+' ملفات':(SF[0]?SF[0].name:'');$('sgo').disabled=!SF.length;if(c.onpick)c.onpick(SF,u)}}
 $('sgo').onclick=async()=>{$('sgo').disabled=true;u.msg('جاري التنفيذ...');u.out('');$('sbar').classList.add('hide');window.__pg=u.prog;try{await c.run(SF,u)}catch(e){u.msg('تعذّر: '+(e&&e.message||e))}window.__pg=null;$('sgo').disabled=false};
 return u;
}
function sFiles(host,list){
 host.innerHTML=list.map((o,i)=>`<div class="m" style="flex-wrap:wrap"><div style="min-width:0;flex:1"><div style="word-break:break-all;font-weight:700">${esc(o.name)}</div><div class="mu">${mb(o.blob.size)}</div></div><div data-i="${i}" style="width:100%"></div></div>`).join('')+(list.length>1?'<div id="sall"></div>':'');
 host.querySelectorAll('[data-i]').forEach(d=>acts(d,()=>[list[+d.dataset.i]]));
 if(list.length>1)acts($('sall'),()=>list,'الكل:');
}
const sTxt=(t,n)=>({blob:new Blob([t],{type:'text/plain;charset=utf-8'}),name:n});
const sBase=f=>f.name.replace(/\.[^.]+$/,'');
const sLoadImg=async f=>{try{return await createImageBitmap(f)}catch(e){return await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('تعذر قراءة الصورة'));i.src=URL.createObjectURL(f)})}};
const sCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const sBlob=(c,m,q)=>new Promise(r=>c.toBlob(r,m,q));
const SEL=o=>o.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');

/* --- ZIP --- */
function sZipMake(B){sPanel(B,{multi:true,pick:'اختر الملفات',btn:'إنشاء ZIP',async run(fs,u){await need(LIB.zip);const z=new JSZip();for(const f of fs)z.file(f.name,await f.arrayBuffer());const b=await z.generateAsync({type:'blob',compression:'DEFLATE'},m=>u.prog(Math.round(m.percent)));u.msg(`تم ضغط ${fs.length} ملف`);u.files([{blob:b,name:'Fluxa_'+Date.now()+'.zip'}])}})}
function sZipOpen(B){sPanel(B,{accept:'.zip,application/zip',pick:'اختر ملف ZIP',btn:'فك الضغط',async run(fs,u){await need(LIB.zip);const z=await JSZip.loadAsync(fs[0]),es=Object.values(z.files).filter(e=>!e.dir).slice(0,300),out=[];for(let i=0;i<es.length;i++){out.push({blob:await es[i].async('blob'),name:es[i].name.split('/').pop()});u.prog(Math.round((i+1)/es.length*100))}u.msg(`${out.length} ملف`);u.files(out)}})}

/* --- PDF --- */
const pRange=(s,n)=>{s=(s||'').trim();if(!s)return[...Array(n).keys()];const o=new Set();s.split(/[,،\s]+/).forEach(t=>{const m=/^(\d*)-(\d*)$/.exec(t);if(m){const a=+m[1]||1,b=+m[2]||n;for(let i=a;i<=b;i++)if(i>=1&&i<=n)o.add(i-1)}else if(/^\d+$/.test(t)&&+t>=1&&+t<=n)o.add(+t-1)});return[...o].sort((a,b)=>a-b)};
function sPdf(B){sPanel(B,{accept:'application/pdf',multi:true,pick:'اختر ملفات PDF',
 pre:`<select id="sop" style="width:100%;margin-top:10px">${SEL([['merge','دمج عدة ملفات PDF'],['extract','استخراج صفحات'],['del','حذف صفحات'],['rot','تدوير صفحات'],['num','ترقيم الصفحات'],['split','فصل كل صفحة في ملف'],['img','PDF إلى صور PNG'],['txt','PDF إلى نص']])}</select><input type="text" id="srg" placeholder="الصفحات (مثال: 1-3,5) — فارغ = الكل" style="margin-top:8px"><select id="sag" style="width:100%;margin-top:8px">${SEL([['90','تدوير 90°'],['180','تدوير 180°'],['270','تدوير 270°']])}</select>`,
 async run(fs,u){
  await need(LIB.pdf);const {PDFDocument,StandardFonts,rgb,degrees}=PDFLib,op=$('sop').value,rg=$('srg').value,f0=fs[0],b=sBase(f0),ld=async f=>PDFDocument.load(await f.arrayBuffer(),{ignoreEncryption:true}),mk=async d=>new Blob([await d.save()],{type:'application/pdf'});
  if(op==='merge'){if(fs.length<2)throw new Error('اختر ملفين على الأقل');const m=await PDFDocument.create();for(const f of fs){const s=await ld(f);(await m.copyPages(s,s.getPageIndices())).forEach(p=>m.addPage(p))}u.msg('تم الدمج');return u.files([{blob:await mk(m),name:'merged.pdf'}])}
  const src=await ld(f0),n=src.getPageCount(),pg=pRange(rg,n);
  if(op==='extract'){if(!pg.length)throw new Error('حدد صفحات صحيحة');const d=await PDFDocument.create();(await d.copyPages(src,pg)).forEach(p=>d.addPage(p));return u.files([{blob:await mk(d),name:b+'_extract.pdf'}])}
  if(op==='del'){if(!rg.trim())throw new Error('حدد الصفحات المراد حذفها');const keep=[...Array(n).keys()].filter(i=>!pg.includes(i));if(!keep.length)throw new Error('لا يمكن حذف كل الصفحات');const d=await PDFDocument.create();(await d.copyPages(src,keep)).forEach(p=>d.addPage(p));return u.files([{blob:await mk(d),name:b+'_edited.pdf'}])}
  if(op==='rot'){const a=+$('sag').value;pg.forEach(i=>{const p=src.getPage(i);p.setRotation(degrees((p.getRotation().angle+a)%360))});return u.files([{blob:await mk(src),name:b+'_rotated.pdf'}])}
  if(op==='num'){const f=await src.embedFont(StandardFonts.Helvetica);src.getPages().forEach((p,i)=>{const t=`${i+1} / ${n}`,w=f.widthOfTextAtSize(t,11);p.drawText(t,{x:(p.getWidth()-w)/2,y:18,size:11,font:f,color:rgb(.2,.2,.2)})});return u.files([{blob:await mk(src),name:b+'_numbered.pdf'}])}
  if(op==='split'){const out=[];for(const i of pg.slice(0,200)){const d=await PDFDocument.create();(await d.copyPages(src,[i])).forEach(p=>d.addPage(p));out.push({blob:await mk(d),name:`${b}_p${i+1}.pdf`});u.prog(Math.round(out.length/pg.length*100))}return u.files(out)}
  await need(LIB.pdfjs);pdfjsLib.GlobalWorkerOptions.workerSrc=stAbs('lib/pdf.worker.min.js');
  const doc=await pdfjsLib.getDocument({data:new Uint8Array(await f0.arrayBuffer())}).promise,pp=pRange(rg,doc.numPages);
  if(op==='img'){const out=[];for(const i of pp.slice(0,100)){const pgd=await doc.getPage(i+1),v0=pgd.getViewport({scale:1}),v=pgd.getViewport({scale:Math.min(3,2000/v0.width)}),c=sCv(Math.round(v.width),Math.round(v.height));await pgd.render({canvasContext:c.getContext('2d'),viewport:v}).promise;out.push({blob:await sBlob(c,'image/png'),name:`${b}_p${i+1}.png`});u.prog(Math.round(out.length/pp.length*100))}return u.files(out)}
  let t='';for(const i of pp){const pgd=await doc.getPage(i+1),tc=await pgd.getTextContent();t+=`\n--- صفحة ${i+1} ---\n`+tc.items.map(x=>x.str).join(' ')+'\n';u.prog(Math.round((i+1)/pp.length*100))}
  u.out(`<textarea dir="auto" style="min-height:160px;margin-top:10px" readonly>${esc(t.trim())}</textarea><div id="sfl"></div>`);sFiles($('sfl'),[sTxt(t.trim(),b+'.txt')]);u.msg(t.trim()?'تم استخراج النص':'لا يوجد نص قابل للاستخراج (ربما الملف صور، جرّب OCR)');
 }})}

/* --- Image studio --- */
function sImg(B){
 let bm=null,rot=0,fh=false,fv=false;
 const R=(id,mn,mx,v,l)=>`<div class="row" style="margin-top:6px"><span class="mu" style="width:70px">${l}</span><input type="range" id="${id}" min="${mn}" max="${mx}" value="${v}" style="flex:1;width:auto"></div>`;
 B.innerHTML=`<input type="file" id="sf" accept="image/*" class="hide"><div class="row"><button class="btn s" id="spk">اختر صورة</button><span class="mu" id="sfn"></span></div><div id="ied" class="hide">
 <div style="text-align:center;margin-top:12px"><canvas id="icv" style="max-width:100%;border-radius:12px;background:#111"></canvas></div>
 <div class="row" style="margin-top:12px"><select id="icr">${SEL([['0','القص: الأصلي'],['1','1:1'],['1.3333','4:3'],['0.75','3:4'],['1.7778','16:9'],['0.5625','9:16']])}</select><button class="btn o s" id="irl">↺</button><button class="btn o s" id="irr">↻</button><button class="btn o s" id="ifh">⇋</button><button class="btn o s" id="ifv">⇅</button></div>
 ${R('ibr',50,150,100,'السطوع')}${R('ict',50,150,100,'التباين')}${R('isa',0,200,100,'التشبع')}${R('ibl',0,10,0,'ضبابية')}
 <div class="row" style="margin-top:10px"><label class="row"><input type="checkbox" id="ig"><span>أبيض وأسود</span></label><label class="row"><input type="checkbox" id="ise"><span>سيبيا</span></label><label class="row"><input type="checkbox" id="iin"><span>عكس</span></label><label class="row"><input type="checkbox" id="icc"><span>قص دائري</span></label></div>
 <div class="row" style="margin-top:10px"><select id="irz">${SEL([['1','الحجم الأصلي'],['0.75','75%'],['0.5','50%'],['0.25','25%']])}</select></div>
 <div class="row" style="margin-top:10px"><input type="text" id="iwt" dir="auto" placeholder="نص علامة مائية" style="flex:1"><input type="color" id="iwc" value="#ffffff"></div>
 <div class="row" style="margin-top:8px"><select id="iwp">${SEL([['br','أسفل يمين'],['bl','أسفل يسار'],['tr','أعلى يمين'],['tl','أعلى يسار'],['c','المنتصف']])}</select></div>${R('iws',3,20,6,'حجم النص')}
 <div class="row" style="margin-top:10px"><select id="ifm">${SEL([['png','PNG'],['jpeg','JPG'],['webp','WEBP']])}</select><span class="mu">الجودة</span><input type="range" id="iq" min="50" max="100" value="90" style="width:110px"></div>
 <div class="row" style="margin-top:12px"><button class="btn" id="igo">إنشاء الصورة</button></div><div class="mu" id="imsg"></div><div id="iout"></div></div>`;
 const render=(cv,mx)=>{
  const sw=bm.width||bm.naturalWidth,sh=bm.height||bm.naturalHeight;let ratio=+$('icr').value;if($('icc').checked)ratio=1;
  let cw=sw,ch=sh,cx=0,cy=0;if(ratio){if(sw/sh>ratio){cw=sh*ratio;ch=sh}else{cw=sw;ch=sw/ratio}cx=(sw-cw)/2;cy=(sh-ch)/2}
  let W=cw*(+$('irz').value),H=ch*(+$('irz').value);const k=Math.min(1,mx/Math.max(W,H));W=Math.max(1,Math.round(W*k));H=Math.max(1,Math.round(H*k));
  const r90=rot%180!==0;cv.width=r90?H:W;cv.height=r90?W:H;const x=cv.getContext('2d');x.clearRect(0,0,cv.width,cv.height);x.save();
  if($('icc').checked){x.beginPath();x.ellipse(cv.width/2,cv.height/2,cv.width/2,cv.height/2,0,0,Math.PI*2);x.clip()}
  x.translate(cv.width/2,cv.height/2);x.rotate(rot*Math.PI/180);x.scale(fh?-1:1,fv?-1:1);
  x.filter=`brightness(${$('ibr').value}%) contrast(${$('ict').value}%) saturate(${$('isa').value}%) blur(${$('ibl').value*k}px)`+($('ig').checked?' grayscale(1)':'')+($('ise').checked?' sepia(1)':'')+($('iin').checked?' invert(1)':'');
  x.drawImage(bm,cx,cy,cw,ch,-W/2,-H/2,W,H);x.restore();x.filter='none';
  const t=$('iwt').value;if(t){const fs=Math.max(10,cv.width*(+$('iws').value)/100),p=$('iwp').value,m=fs*.6;x.font=`bold ${fs}px sans-serif`;x.fillStyle=$('iwc').value;x.globalAlpha=.9;x.shadowColor='rgba(0,0,0,.55)';x.shadowBlur=fs*.15;x.textAlign=p.includes('l')?'left':p==='c'?'center':'right';x.fillText(t,p.includes('l')?m:p==='c'?cv.width/2:cv.width-m,p.startsWith('t')?fs+m:p==='c'?cv.height/2:cv.height-m);x.globalAlpha=1;x.shadowBlur=0}
 };
 let raf;const prev=()=>{cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>render($('icv'),600))};
 $('spk').onclick=()=>$('sf').click();
 $('sf').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('sfn').textContent=f.name;try{bm=await sLoadImg(f);rot=0;fh=fv=false;$('ied').classList.remove('hide');prev()}catch(x){$('sfn').textContent='تعذر قراءة الصورة'}};
 ['icr','ibr','ict','isa','ibl','ig','ise','iin','icc','irz','iwt','iwc','iwp','iws'].forEach(id=>{$(id).oninput=prev;$(id).onchange=prev});
 $('irl').onclick=()=>{rot=(rot+270)%360;prev()};$('irr').onclick=()=>{rot=(rot+90)%360;prev()};$('ifh').onclick=()=>{fh=!fh;prev()};$('ifv').onclick=()=>{fv=!fv;prev()};
 $('igo').onclick=async()=>{$('imsg').textContent='جاري الإنشاء...';try{const c=sCv(1,1);render(c,4096);const fm=$('ifm').value;let src=c;if(fm==='jpeg'){src=sCv(c.width,c.height);const x=src.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(c,0,0)}
  const bl=await sBlob(src,'image/'+fm,$('iq').value/100);sFiles($('iout'),[{blob:bl,name:'fluxa_edit_'+Date.now()+'.'+(fm==='jpeg'?'jpg':fm)}]);$('imsg').textContent=''}catch(e){$('imsg').textContent='تعذر: '+(e.message||e)}};
}

/* --- Video / audio ops (ffmpeg) --- */
async function ffDur(m,n){let d=0;const h=({message})=>{const r=/Duration: (\d+):(\d+):([\d.]+)/.exec(message);if(r)d=+r[1]*3600+ +r[2]*60+ +r[3]};m.on('log',h);try{await m.exec(['-i',n])}catch(e){}m.off('log',h);return d}
async function ffJob(f,e,build){const m=await ffm(),inn='in.'+e;await m.writeFile(inn,new Uint8Array(await f.arrayBuffer()));const dur=await ffDur(m,inn),{pre=[],args,out}=build(dur);const r=await m.exec(['-y',...pre,'-i',inn,...args,out]);if(r!==0){try{await m.deleteFile(inn)}catch(x){}throw new Error('فشل المحرك، جرّب ملفًا أصغر أو إعدادات مختلفة')}const d=await m.readFile(out);try{await m.deleteFile(inn);await m.deleteFile(out)}catch(x){}return d}
const VOPS=[
 {id:'frame',n:'لقطة (صورة) من الفيديو',p:'الثانية (مثال: 5)',v:'1'},
 {id:'rot',n:'تدوير الفيديو',o:[['1','90° مع عقارب الساعة'],['2','90° عكس العقارب'],['3','180°']]},
 {id:'crop',n:'قص الفيديو لنسبة',o:[['1','1:1 مربع'],['0.5625','9:16 طولي'],['1.7778','16:9 عرضي'],['0.8','4:5']]},
 {id:'rev',n:'عكس الفيديو أو الصوت (حتى دقيقة)'},
 {id:'fade',n:'تلاشي الصوت (دخول وخروج)',p:'مدة التلاشي بالثواني',v:'2'},
 {id:'norm',n:'تسوية مستوى الصوت'},
 {id:'pitch',n:'تغيير طبقة الصوت',o:[['1.25','أحدّ ×1.25'],['1.5','أحدّ ×1.5'],['0.8','أغلظ ×0.8'],['0.67','أغلظ ×0.67']]},
 {id:'size',n:'ضغط لحجم محدد',p:'الحجم المطلوب بالميجابايت',v:'10'},
 {id:'cat',n:'ضم عدة ملفات في ملف واحد',multi:true}
];
function sVid(B){
 const upd=()=>{const o=VOPS.find(x=>x.id===$('vop').value);$('vpr').classList.toggle('hide',!o.p);$('vpr').placeholder=o.p||'';$('vpr').value=o.v||'';$('vso').classList.toggle('hide',!o.o);$('vso').innerHTML=o.o?SEL(o.o):''};
 sPanel(B,{accept:'video/*,audio/*',multi:true,pick:'اختر ملف فيديو أو صوت',
 pre:`<select id="vop" style="width:100%;margin-top:10px">${SEL(VOPS.map(o=>[o.id,o.n]))}</select><input type="text" id="vpr" inputmode="decimal" style="margin-top:8px"><select id="vso" class="hide" style="width:100%;margin-top:8px"></select>`,
 onpick:()=>{},
 async run(fs,u){
  const op=$('vop').value,par=$('vpr').value.trim(),opt=$('vso').value,isVid=f=>f.type.startsWith('video')||IN.video.includes((f.name.split('.').pop()||'').toLowerCase()),H=['-c:v','libx264','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac'];
  if(op==='cat'){
   if(fs.length<2)throw new Error('اختر ملفين على الأقل');const m=await ffm(),allV=fs.every(isVid),allA=fs.every(f=>!isVid(f));if(!allV&&!allA)throw new Error('لا يمكن خلط الفيديو والصوت');
   for(let i=0;i<fs.length;i++)await m.writeFile('i'+i+'.dat',new Uint8Array(await fs[i].arrayBuffer()));
   const inp=fs.flatMap((f,i)=>['-i','i'+i+'.dat']),n=fs.length;let fc,args,out;
   if(allV){fc=fs.map((f,i)=>`[${i}:v]scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v${i}];[${i}:a]aresample=44100[a${i}]`).join(';')+';'+fs.map((f,i)=>`[v${i}][a${i}]`).join('')+`concat=n=${n}:v=1:a=1[v][a]`;args=['-filter_complex',fc,'-map','[v]','-map','[a]',...H];out='o.mp4'}
   else{fc=fs.map((f,i)=>`[${i}:a]aresample=44100[a${i}]`).join(';')+';'+fs.map((f,i)=>`[a${i}]`).join('')+`concat=n=${n}:v=0:a=1[a]`;args=['-filter_complex',fc,'-map','[a]','-c:a','libmp3lame','-b:a','192k'];out='o.mp3'}
   const r=await m.exec(['-y',...inp,...args,out]);for(let i=0;i<n;i++)try{await m.deleteFile('i'+i+'.dat')}catch(x){}
   if(r!==0)throw new Error('فشل الضم. تأكد أن كل ملفات الفيديو فيها صوت');const d=await m.readFile(out);try{await m.deleteFile(out)}catch(x){}
   return u.files([mkb(d,'joined.'+out.split('.')[1],out.split('.')[1])]);
  }
  const f=fs[0],e=(f.name.split('.').pop()||'mp4').toLowerCase(),isV=isVid(f),b=sBase(f);
  const aud=af=>isV?{args:['-c:v','copy','-af',af,'-c:a','aac'],out:'o.mp4'}:{args:['-vn','-af',af,'-c:a','libmp3lame','-b:a','192k'],out:'o.mp3'};
  let build;
  if(op==='frame')build=()=>({pre:['-ss',par||'1'],args:['-frames:v','1'],out:'o.png'});
  else if(op==='rot'){if(!isV)throw new Error('هذه العملية للفيديو فقط');build=()=>({args:['-vf',{1:'transpose=1',2:'transpose=2',3:'hflip,vflip'}[opt],...H],out:'o.mp4'})}
  else if(op==='crop'){if(!isV)throw new Error('هذه العملية للفيديو فقط');build=()=>({args:['-vf',`crop=trunc(min(iw\\,ih*${opt})/2)*2:trunc(min(ih\\,iw/${opt})/2)*2`,...H],out:'o.mp4'})}
  else if(op==='rev')build=d=>{if(d>65)throw new Error('الملف أطول من دقيقة، اقصّه أولًا');return isV?{args:['-vf','reverse','-af','areverse',...H],out:'o.mp4'}:{args:['-vn','-af','areverse','-c:a','libmp3lame'],out:'o.mp3'}};
  else if(op==='fade')build=d=>{const x=Math.max(.2,+par||2);return aud(`afade=t=in:d=${x},afade=t=out:st=${Math.max(0,d-x)}:d=${x}`)};
  else if(op==='norm')build=()=>aud('loudnorm');
  else if(op==='pitch')build=()=>{const r=+opt;return aud(`asetrate=44100*${r},aresample=44100,atempo=${(1/r).toFixed(4)}`)};
  else if(op==='size')build=d=>{const MB=+par;if(!(MB>0))throw new Error('أدخل الحجم بالميجابايت');if(!d)throw new Error('تعذر قراءة مدة الملف');const kb=MB*8*1024*.93/d;if(isV){const vb=Math.max(40,Math.floor(kb-96));return{args:['-c:v','libx264','-b:v',vb+'k','-maxrate',vb+'k','-bufsize',2*vb+'k','-preset','ultrafast','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k'],out:'o.mp4'}}return{args:['-vn','-c:a','libmp3lame','-b:a',Math.max(32,Math.min(320,Math.floor(kb)))+'k'],out:'o.mp3'}};
  const outExt=build(30).out.split('.')[1];
  const d=await ffJob(f,e,build);u.msg('تم');u.files([mkb(d,`${b}_${op}.${outExt}`,outExt)]);
 }});
 $('vop').onchange=upd;upd();
}

/* --- OCR --- */
let ocrW=null,ocrL='';
function sOcr(B){
 sPanel(B,{accept:'image/*',multi:true,pick:'اختر صورة أو أكثر',
 pre:`<select id="ocl" style="width:100%;margin-top:10px">${SEL([['ara+eng','عربي + إنجليزي'],['eng','إنجليزي فقط'],['ara','عربي فقط']])}</select><label class="row" style="margin-top:10px"><input type="checkbox" id="ocp" checked><span>تحسين الصورة قبل القراءة</span></label>`,
 async run(fs,u){
  await need(LIB.tess);const lang=$('ocl').value;
  if(!ocrW||ocrL!==lang){if(ocrW)try{await ocrW.terminate()}catch(e){}u.msg('جاري تجهيز المحرك...');
   ocrW=await Tesseract.createWorker(lang,1,{workerPath:stAbs('lib/tess/worker.min.js'),corePath:stAbs('lib/tess'),langPath:stAbs('lib/tess/lang'),gzip:true,cacheMethod:'none',logger:m=>{if(m.status==='recognizing text'&&window.__pg)window.__pg(Math.round(m.progress*100))}});ocrL=lang}
  let all=[];
  for(let i=0;i<fs.length;i++){u.msg(`قراءة الصورة ${i+1}/${fs.length}...`);let src=fs[i];
   if($('ocp').checked){const bm=await sLoadImg(fs[i]),w=bm.width||bm.naturalWidth,h=bm.height||bm.naturalHeight,s=w<1200?Math.min(3,1500/w):1,c=sCv(Math.round(w*s),Math.round(h*s)),x=c.getContext('2d');x.filter='grayscale(1) contrast(1.35)';x.drawImage(bm,0,0,c.width,c.height);src=c}
   const r=await ocrW.recognize(src);all.push(r.data.text.trim())}
  const t=all.join('\n\n--------\n\n');
  u.msg(t?'تمت القراءة. تقدر تعدّل النص قبل الحفظ':'لم يُعثر على نص');
  u.out(`<textarea id="oct" dir="auto" style="min-height:200px;margin-top:10px">${esc(t)}</textarea><div class="row" style="margin-top:8px"><button class="btn o s" id="occ">نسخ</button></div><div id="ocf"></div>`);
  $('occ').onclick=async()=>{$('smsg').textContent=await cpTxt($('oct').value)};acts($('ocf'),()=>[sTxt($('oct').value,'ocr_'+Date.now()+'.txt')]);
 }})}

/* --- Barcode --- */
function sBar(B){
 B.innerHTML=`<input type="text" id="bct" dir="ltr" value="Fluxa 123" placeholder="القيمة"><div class="row" style="margin-top:10px"><select id="bcf">${SEL([['CODE128','Code 128 (نصوص)'],['EAN13','EAN-13'],['EAN8','EAN-8'],['UPC','UPC-A'],['CODE39','Code 39'],['ITF14','ITF-14'],['codabar','Codabar'],['MSI','MSI'],['pharmacode','Pharmacode']])}</select></div>
 <div class="row" style="margin-top:10px"><span class="mu">العرض</span><input type="range" id="bcw" min="1" max="4" value="2" style="width:100px"><span class="mu">الارتفاع</span><input type="range" id="bch" min="40" max="200" value="100" style="width:100px"></div>
 <div class="row" style="margin-top:10px"><label class="row"><input type="checkbox" id="bcd" checked><span>إظهار النص</span></label><input type="color" id="bcl" value="#000000"><input type="color" id="bcb" value="#ffffff"></div>
 <div style="text-align:center;margin-top:12px"><canvas id="bcv" style="max-width:100%;border-radius:10px;background:#fff"></canvas></div><div class="mu" id="bcm"></div><div id="bco"></div>`;
 let ok=false;const opt=()=>({format:$('bcf').value,width:+$('bcw').value,height:+$('bch').value,displayValue:$('bcd').checked,lineColor:$('bcl').value,background:$('bcb').value,margin:14});
 const draw=async()=>{try{await need(LIB.bar);JsBarcode($('bcv'),$('bct').value,opt());$('bcm').textContent='';ok=true}catch(e){ok=false;$('bcm').textContent='القيمة غير صالحة لهذا النوع (EAN-13 يحتاج 12–13 رقمًا مثلًا)'}$('bco').innerHTML='';if(ok){$('bco').innerHTML='<div class="row" style="margin-top:10px"><button class="btn s" id="bcp">إنشاء PNG</button><button class="btn s" id="bcs">إنشاء SVG</button></div><div id="bcf2"></div>';
  $('bcp').onclick=async()=>sFiles($('bcf2'),[{blob:await sBlob($('bcv'),'image/png'),name:'barcode_'+Date.now()+'.png'}]);
  $('bcs').onclick=()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');JsBarcode(s,$('bct').value,opt());s.setAttribute('xmlns','http://www.w3.org/2000/svg');sFiles($('bcf2'),[{blob:new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}),name:'barcode_'+Date.now()+'.svg'}])}}};
 ['bct','bcf','bcw','bch','bcd','bcl','bcb'].forEach(id=>{$(id).oninput=draw;$(id).onchange=draw});draw();
}

/* --- QR reader / palette / ascii (image based) --- */
function sQrRead(B){sPanel(B,{accept:'image/*',pick:'اختر صورة فيها QR',btn:'قراءة',async run(fs,u){const bm=await sLoadImg(fs[0]),w=bm.width||bm.naturalWidth,h=bm.height||bm.naturalHeight,s=Math.min(1,1600/Math.max(w,h)),c=sCv(Math.round(w*s),Math.round(h*s)),x=c.getContext('2d');x.drawImage(bm,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'});
 if(!r){u.msg('لم يتم العثور على QR في الصورة');return}u.msg('تمت القراءة');u.out(`<div class="out" id="qrr" dir="auto" style="word-break:break-all"></div><div class="row" style="margin-top:8px"><button class="btn o s" id="qrc">نسخ</button></div><div id="qrf"></div>`);$('qrr').textContent=r.data;$('qrc').onclick=async()=>{$('smsg').textContent=await cpTxt(r.data)};acts($('qrf'),()=>[sTxt(r.data,'qr_text.txt')])}})}
function sPal(B){
 B.innerHTML=`<input type="file" id="sf" accept="image/*" class="hide"><div class="row"><button class="btn s" id="spk">اختر صورة</button><span class="mu" id="sfn"></span></div><div id="pal" class="hide"><div style="text-align:center;margin-top:12px"><canvas id="pcv" style="max-width:100%;border-radius:12px"></canvas></div><div class="mu" style="margin-top:6px">اضغط على أي نقطة في الصورة لالتقاط لونها</div><div class="out" id="pck" style="min-height:40px"></div><div class="grid2" id="pgr" style="grid-template-columns:repeat(auto-fill,minmax(80px,1fr))"></div><div id="pfl"></div></div>`;
 const hx=(r,g,b)=>'#'+[r,g,b].map(v=>v.toString(16).padStart(2,'0')).join('').toUpperCase();
 $('spk').onclick=()=>$('sf').click();
 $('sf').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('sfn').textContent=f.name;const bm=await sLoadImg(f),w=bm.width||bm.naturalWidth,h=bm.height||bm.naturalHeight,s=Math.min(1,600/Math.max(w,h)),c=$('pcv');c.width=Math.round(w*s);c.height=Math.round(h*s);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(bm,0,0,c.width,c.height);$('pal').classList.remove('hide');
  const t=sCv(64,64*h/w|0||64),tx=t.getContext('2d');tx.drawImage(bm,0,0,t.width,t.height);const d=tx.getImageData(0,0,t.width,t.height).data,bk={};
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const k=(d[i]>>4)*256+(d[i+1]>>4)*16+(d[i+2]>>4);const o=bk[k]||(bk[k]=[0,0,0,0]);o[0]++;o[1]+=d[i];o[2]+=d[i+1];o[3]+=d[i+2]}
  const L=Object.values(bk).sort((a,b)=>b[0]-a[0]).map(o=>[Math.round(o[1]/o[0]),Math.round(o[2]/o[0]),Math.round(o[3]/o[0])]),P=[];
  for(const c2 of L){if(P.every(p=>Math.hypot(p[0]-c2[0],p[1]-c2[1],p[2]-c2[2])>55))P.push(c2);if(P.length>=8)break}
  const H2=P.map(p=>hx(...p));$('pgr').innerHTML=H2.map(h2=>`<button class="tb" data-h="${h2}" style="text-align:center"><div style="height:34px;border-radius:8px;background:${h2};border:1px solid #333"></div><div style="margin-top:6px">${h2}</div></button>`).join('');
  $('pgr').querySelectorAll('[data-h]').forEach(b=>b.onclick=async()=>{$('pck').textContent=b.dataset.h+' — '+await cpTxt(b.dataset.h)});acts($('pfl'),()=>[sTxt(H2.join('\n'),'palette.txt')]);
  c.onclick=ev=>{const r=c.getBoundingClientRect(),px=Math.floor((ev.clientX-r.left)/r.width*c.width),py=Math.floor((ev.clientY-r.top)/r.height*c.height),q=x.getImageData(px,py,1,1).data,h3=hx(q[0],q[1],q[2]);$('pck').innerHTML=`<span style="display:inline-block;width:18px;height:18px;border-radius:5px;background:${h3};vertical-align:middle;border:1px solid #444"></span> ${h3}  rgb(${q[0]}, ${q[1]}, ${q[2]})`}};
}
function sAscii(B){sPanel(B,{accept:'image/*',pick:'اختر صورة',btn:'تحويل إلى ASCII',
 pre:`<div class="row" style="margin-top:10px"><select id="asw">${SEL([['50','عرض 50 حرفًا'],['80','عرض 80'],['120','عرض 120']])}</select><label class="row"><input type="checkbox" id="asi"><span>عكس الدرجات</span></label></div>`,
 async run(fs,u){const bm=await sLoadImg(fs[0]),W=+$('asw').value,w=bm.width||bm.naturalWidth,h=bm.height||bm.naturalHeight,H=Math.max(1,Math.round(h/w*W*.5)),c=sCv(W,H),x=c.getContext('2d');x.drawImage(bm,0,0,W,H);const d=x.getImageData(0,0,W,H).data,ramp=$('asi').checked?' .:-=+*#%@':'@%#*+=-:. ';let t='';for(let y=0;y<H;y++){for(let i=0;i<W;i++){const p=(y*W+i)*4,l=(d[p]*.3+d[p+1]*.59+d[p+2]*.11)/255;t+=ramp[Math.min(ramp.length-1,Math.floor(l*ramp.length))]}t+='\n'}
  u.msg('تم');u.out(`<pre dir="ltr" style="font:6px/6px monospace;overflow:auto;background:#050505;border:1px solid #222;border-radius:12px;padding:10px;margin-top:10px">${esc(t)}</pre><div id="asf"></div>`);acts($('asf'),()=>[sTxt(t,'ascii_'+Date.now()+'.txt')])}})}
function sDocx(B){sPanel(B,{accept:'.docx',pick:'اختر ملف Word (.docx)',btn:'استخراج',async run(fs,u){await need(LIB.mam);const ab=await fs[0].arrayBuffer(),t=(await mammoth.extractRawText({arrayBuffer:ab})).value,h=(await mammoth.convertToHtml({arrayBuffer:ab})).value,b=sBase(fs[0]);u.msg(t.trim()?'تم الاستخراج':'الملف فارغ');u.out(`<textarea dir="auto" readonly style="min-height:180px;margin-top:10px">${esc(t)}</textarea><div id="dxf"></div>`);sFiles($('dxf'),[sTxt(t,b+'.txt'),sTxt('<!DOCTYPE html><meta charset="utf-8"><body dir="auto">'+h,b+'.html')])}})}

/* --- Prayer times --- */
const CITIES=[['القاهرة',30.0444,31.2357,'Africa/Cairo','Egyptian'],['الإسكندرية',31.2001,29.9187,'Africa/Cairo','Egyptian'],['الجيزة',30.0131,31.2089,'Africa/Cairo','Egyptian'],['مكة المكرمة',21.3891,39.8579,'Asia/Riyadh','UmmAlQura'],['المدينة المنورة',24.5247,39.5692,'Asia/Riyadh','UmmAlQura'],['الرياض',24.7136,46.6753,'Asia/Riyadh','UmmAlQura'],['جدة',21.4858,39.1925,'Asia/Riyadh','UmmAlQura'],['الدمام',26.4207,50.0888,'Asia/Riyadh','UmmAlQura'],['دبي',25.2048,55.2708,'Asia/Dubai','Dubai'],['أبوظبي',24.4539,54.3773,'Asia/Dubai','Dubai'],['الدوحة',25.2854,51.531,'Asia/Qatar','Qatar'],['الكويت',29.3759,47.9774,'Asia/Kuwait','Kuwait'],['المنامة',26.2285,50.586,'Asia/Bahrain','Qatar'],['مسقط',23.588,58.3829,'Asia/Muscat','MuslimWorldLeague'],['عمّان',31.9454,35.9284,'Asia/Amman','MuslimWorldLeague'],['القدس',31.7683,35.2137,'Asia/Jerusalem','MuslimWorldLeague'],['بيروت',33.8938,35.5018,'Asia/Beirut','MuslimWorldLeague'],['دمشق',33.5138,36.2765,'Asia/Damascus','MuslimWorldLeague'],['بغداد',33.3152,44.3661,'Asia/Baghdad','MuslimWorldLeague'],['صنعاء',15.3694,44.191,'Asia/Aden','MuslimWorldLeague'],['الخرطوم',15.5007,32.5599,'Africa/Khartoum','Egyptian'],['طرابلس',32.8872,13.1913,'Africa/Tripoli','MuslimWorldLeague'],['تونس',36.8065,10.1815,'Africa/Tunis','MuslimWorldLeague'],['الجزائر',36.7538,3.0588,'Africa/Algiers','MuslimWorldLeague'],['الرباط',34.0209,-6.8416,'Africa/Casablanca','MuslimWorldLeague'],['الدار البيضاء',33.5731,-7.5898,'Africa/Casablanca','MuslimWorldLeague'],['إسطنبول',41.0082,28.9784,'Europe/Istanbul','Turkey'],['لندن',51.5072,-0.1276,'Europe/London','MuslimWorldLeague'],['باريس',48.8566,2.3522,'Europe/Paris','MuslimWorldLeague'],['نيويورك',40.7128,-74.006,'America/New_York','NorthAmerica'],['كوالالمبور',3.139,101.6869,'Asia/Kuala_Lumpur','Singapore']];
function sPray(B){
 B.innerHTML=`<select id="pyc" style="width:100%">${CITIES.map((c,i)=>`<option value="${i}">${c[0]}</option>`).join('')}</select><div class="row" style="margin-top:10px"><select id="pym">${['Egyptian','UmmAlQura','MuslimWorldLeague','Kuwait','Qatar','Dubai','Turkey','NorthAmerica','Karachi','Singapore','Tehran'].map(m=>`<option>${m}</option>`).join('')}</select><select id="pyh">${SEL([['Shafi','العصر: شافعي'],['Hanafi','العصر: حنفي']])}</select></div><input type="date" id="pyd" style="margin-top:10px"><div class="out" id="pyo" style="font-size:17px;line-height:2"></div><div id="pya"></div>`;
 $('pyd').value=new Date().toISOString().slice(0,10);
 const run=async()=>{await need(LIB.adhan);const c=CITIES[+$('pyc').value],co=new adhan.Coordinates(c[1],c[2]),p=adhan.CalculationMethod[$('pym').value](),dt=$('pyd').value.split('-').map(Number);p.madhab=adhan.Madhab[$('pyh').value];
  const pt=new adhan.PrayerTimes(co,new Date(dt[0],dt[1]-1,dt[2],12),p),f=d=>new Intl.DateTimeFormat('ar-EG',{timeZone:c[3],hour:'numeric',minute:'2-digit',hour12:true}).format(d),q=Math.round(adhan.Qibla(co));
  $('pyo').textContent=`${c[0]} — ${$('pyd').value}\nالفجر: ${f(pt.fajr)}\nالشروق: ${f(pt.sunrise)}\nالظهر: ${f(pt.dhuhr)}\nالعصر: ${f(pt.asr)}\nالمغرب: ${f(pt.maghrib)}\nالعشاء: ${f(pt.isha)}\nاتجاه القبلة: ${q}° من الشمال (مع عقارب الساعة)`;acts($('pya'),()=>[sTxt($('pyo').textContent,'prayer_times.txt')])};
 const set=()=>{$('pym').value=CITIES[+$('pyc').value][4];run()};
 $('pyc').onchange=set;['pym','pyh','pyd'].forEach(id=>$(id).onchange=run);set();
}

/* --- Notes --- */
function sNotes(B){
 const L=()=>LS.g('fx_notes',[]),S=a=>LS.s('fx_notes',a);let cur=null;
 const list=()=>{const q=nz($('nsq')?$('nsq').value:''),a=L().filter(n=>!q||nz(n.t+' '+n.b).includes(q));$('nls').innerHTML=a.map(n=>`<div class="m" data-id="${n.id}" style="cursor:pointer"><div style="min-width:0"><b>${esc(n.t||'بدون عنوان')}</b><div class="mu" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:70vw">${esc(n.b).slice(0,80)}</div></div><span class="mu">${new Date(n.d).toLocaleDateString('ar-EG')}</span></div>`).join('')||'<p class="mu">لا توجد ملاحظات</p>';$('nls').querySelectorAll('[data-id]').forEach(e=>e.onclick=()=>edit(L().find(n=>n.id===+e.dataset.id)))};
 const edit=n=>{cur=n||{id:Date.now(),t:'',b:'',d:Date.now()};$('ned').classList.remove('hide');$('nlv').classList.add('hide');$('nti').value=cur.t;$('nbd').value=cur.b;acts($('nac'),()=>[sTxt(($('nti').value?$('nti').value+'\n\n':'')+$('nbd').value,'note_'+cur.id+'.txt')])};
 B.innerHTML=`<div id="nlv"><div class="row"><input type="search" id="nsq" placeholder="ابحث في الملاحظات" style="flex:1"><button class="btn s" id="nnw">+ جديدة</button></div><div id="nls"></div><div id="nall"></div></div><div id="ned" class="hide"><input type="text" id="nti" dir="auto" placeholder="العنوان"><textarea id="nbd" dir="auto" placeholder="اكتب ملاحظتك..." style="margin-top:8px;min-height:180px"></textarea><div class="row" style="margin-top:8px"><button class="btn s" id="nsv">حفظ</button><button class="btn o s" id="ndl">حذف</button><button class="btn o s" id="nbk2">رجوع</button></div><div id="nac"></div></div>`;
 $('nsq').oninput=list;$('nnw').onclick=()=>edit(null);$('nbk2').onclick=()=>{$('ned').classList.add('hide');$('nlv').classList.remove('hide');list()};
 $('nsv').onclick=()=>{cur.t=$('nti').value;cur.b=$('nbd').value;cur.d=Date.now();const a=L(),i=a.findIndex(n=>n.id===cur.id);if(i>=0)a[i]=cur;else a.unshift(cur);S(a);$('nbk2').click()};
 $('ndl').onclick=()=>{S(L().filter(n=>n.id!==cur.id));$('nbk2').click()};
 acts($('nall'),()=>[sTxt(L().map(n=>`# ${n.t}\n${n.b}`).join('\n\n---\n\n'),'notes_backup.txt')],'نسخة احتياطية:');list();
}

/* --- Timer / stopwatch / pomodoro --- */
function sTime(B){
 let mode='sw',t0=0,acc=0,run=false,lap=[],end=0,dur=300,pom='work';
 B.innerHTML=`<div class="seg"><button data-m="sw" class="on">ساعة إيقاف</button><button data-m="cd">مؤقت</button><button data-m="po">بومودورو</button></div><div id="tmr" style="font-size:46px;font-weight:800;text-align:center;margin:18px 0;font-variant-numeric:tabular-nums" dir="ltr">00:00.0</div><div class="row" id="tmc" style="justify-content:center"></div><div class="row hide" id="tmi" style="justify-content:center;margin-top:10px"><input type="number" id="tmin" min="1" value="5" style="width:90px"><span class="mu">دقيقة</span></div><div id="tml" class="mu" style="margin-top:10px;text-align:center"></div>`;
 const fmt=ms=>{ms=Math.max(0,ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60;return String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')+'.'+Math.floor(ms/100)%10};
 const beep=()=>{try{const a=new(window.AudioContext||window.webkitAudioContext)();for(let i=0;i<3;i++){const o=a.createOscillator(),g=a.createGain();o.connect(g);g.connect(a.destination);o.frequency.value=880;g.gain.value=.25;o.start(a.currentTime+i*.4);o.stop(a.currentTime+i*.4+.2)}}catch(e){}if(navigator.vibrate)navigator.vibrate([300,150,300])};
 const val=()=>mode==='sw'?acc+(run?Date.now()-t0:0):Math.max(0,end-Date.now());
 const draw=()=>{if(!$('tmr')){return}if(mode!=='sw'&&run&&end-Date.now()<=0){run=false;acc=0;$('tmr').textContent='00:00.0';beep();if(mode==='po'){pom=pom==='work'?'rest':'work';$('tml').textContent=pom==='rest'?'وقت الراحة 5 دقائق':'ابدأ جلسة تركيز';dur=pom==='rest'?300:1500}btns();return}$('tmr').textContent=mode==='sw'?fmt(val()):(run?fmt(val()):fmt(acc||dur*1000))};
 const btns=()=>{$('tmc').innerHTML=`<button class="btn" id="tgo2">${run?'إيقاف مؤقت':'ابدأ'}</button><button class="btn o" id="trs">${mode==='sw'?'جولة':'إعادة'}</button>`;
  $('tgo2').onclick=()=>{if(mode==='sw'){if(run){acc+=Date.now()-t0;run=false}else{t0=Date.now();run=true}}else{if(run){acc=end-Date.now();run=false}else{end=Date.now()+(acc||dur*1000);run=true}}btns()};
  $('trs').onclick=()=>{if(mode==='sw'&&run){lap.push(fmt(val()));$('tml').innerHTML=lap.map((l,i)=>`جولة ${i+1}: ${l}`).reverse().join('<br>')}else{run=false;acc=0;lap=[];$('tml').textContent='';if(mode==='cd')dur=(+$("tmin").value||5)*60;draw();btns()}}};
 B.querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{B.querySelectorAll('.seg button').forEach(x=>x.classList.toggle('on',x===b));mode=b.dataset.m;run=false;acc=0;lap=[];$('tml').textContent='';$('tmi').classList.toggle('hide',mode!=='cd');dur=mode==='cd'?(+$("tmin").value||5)*60:mode==='po'?1500:0;pom='work';btns();draw()});
 $("tmin").oninput=()=>{if(mode==='cd'&&!run){dur=(+$("tmin").value||1)*60;acc=0;draw()}};
 stIv.push(setInterval(draw,100));btns();draw();
}

/* --- Tasbih --- */
function sTasbih(B){
 const D=['سبحان الله','الحمد لله','الله أكبر','لا إله إلا الله','أستغفر الله','سبحان الله وبحمده','اللهم صل على محمد'];let st=LS.g('fx_tsb',{i:0,c:{},t:33});
 B.innerHTML=`<select id="tsz" style="width:100%">${D.map((d,i)=>`<option value="${i}">${d}</option>`).join('')}</select><div style="text-align:center;margin:18px 0"><button id="tsc" style="width:210px;height:210px;border-radius:50%;border:3px solid #fff;background:#0a0a0a;color:#fff;font-size:64px;font-weight:800">0</button></div><div class="row" style="justify-content:center"><span class="mu">الهدف</span><input type="number" id="tst" min="1" style="width:90px"><button class="btn o s" id="tsr">تصفير</button></div><div class="mu" id="tsm" style="text-align:center;margin-top:10px"></div>`;
 const up=()=>{$('tsz').value=st.i;$('tst').value=st.t;const c=st.c[st.i]||0;$('tsc').textContent=c;$('tsm').textContent=c&&c%st.t===0?'✓ أتممت الهدف':`${c%st.t}/${st.t}`;LS.s('fx_tsb',st)};
 $('tsc').onclick=()=>{st.c[st.i]=(st.c[st.i]||0)+1;if(navigator.vibrate)navigator.vibrate(st.c[st.i]%st.t===0?[60,40,60]:15);up()};
 $('tsz').onchange=()=>{st.i=+$('tsz').value;up()};$('tst').oninput=()=>{st.t=Math.max(1,+$('tst').value||33);up()};$('tsr').onclick=()=>{st.c[st.i]=0;up()};up();
}

/* --- registry + UI --- */
const STU=[
 ['ocr','🔤','نص من صورة (OCR)','استخراج النص العربي والإنجليزي من الصور',sOcr,'ocr نص صورة استخراج قراءة تصوير scan'],
 ['pdf','📄','أدوات PDF','دمج، فصل، حذف وتدوير صفحات، ترقيم، PDF إلى صور أو نص',sPdf,'pdf دمج فصل تقسيم تدوير ترقيم'],
 ['zipm','🗜️','ضغط ZIP','إنشاء ملف ZIP من عدة ملفات',sZipMake,'zip ضغط ارشيف rar'],
 ['zipo','📦','فك ZIP','فك الضغط وحفظ الملفات منفردة',sZipOpen,'zip فك ضغط استخراج unzip'],
 ['img','🖼️','محرر الصور','قص وتدوير وفلاتر وعلامة مائية وقص دائري',sImg,'صور تعديل قص فلتر علامة مائية دائري edit crop filter watermark'],
 ['vid','🎬','استوديو الفيديو والصوت','لقطة، تدوير، قص، عكس، ضغط لحجم، ضم ملفات، تسوية صوت',sVid,'فيديو صوت ضغط ضم دمج لقطة تدوير video audio merge compress'],
 ['bar','▮▯','مولّد باركود','Code128 وEAN وUPC وغيرها بصيغة PNG وSVG',sBar,'باركود barcode ean upc code128'],
 ['qrr','📷','قارئ QR من صورة','اقرأ أي QR من صورة محفوظة',sQrRead,'qr قراءة مسح scan'],
 ['pal','🎨','ألوان من صورة','لوحة ألوان وقطّارة ألوان',sPal,'ألوان لوحة قطارة palette eyedropper'],
 ['asc','🔠','صورة إلى ASCII','حوّل أي صورة لفن نصي',sAscii,'ascii فن نصي'],
 ['dox','📝','Word إلى نص','استخراج النص من ملفات docx',sDocx,'word docx ورد نص html'],
 ['pry','🕌','مواقيت الصلاة','أوقات الصلاة والقبلة لـ 31 مدينة بدون إنترنت',sPray,'صلاة مواقيت اذان قبلة prayer qibla adhan'],
 ['not','🗒️','الملاحظات','ملاحظات محفوظة على جهازك مع بحث ونسخة احتياطية',sNotes,'ملاحظات notes مفكرة'],
 ['tim','⏱️','المؤقت وساعة الإيقاف','ساعة إيقاف ومؤقت وبومودورو',sTime,'مؤقت ساعة ايقاف بومودورو timer stopwatch pomodoro'],
 ['tsb','📿','المسبحة','عدّاد أذكار بهدف قابل للتعديل',sTasbih,'مسبحة تسبيح اذكار tasbih counter']
];
function stOpen(id){const s=STU.find(x=>x[0]===id);if(!s)return;stClean();$('slist').classList.add('hide');$('span').classList.remove('hide');$('spt').textContent=s[1]+' '+s[2];s[4]($('sbody'))}
$('sgrid').innerHTML=STU.map(s=>`<button class="tb" data-s="${s[0]}"><div style="font-size:26px">${s[1]}</div>${s[2]}<div class="mu" style="font-weight:400;margin-top:4px;line-height:1.5">${s[3]}</div></button>`).join('');
$('sgrid').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>stOpen(b.dataset.s));
$('sbk').onclick=()=>{stClean();$('sbody').innerHTML='';$('span').classList.add('hide');$('slist').classList.remove('hide')};
STU.forEach(s=>ALL.push({c:'الاستوديو',n:s[2],f:'st:'+s[0],k:nz(s[2]+' '+s[3]+' '+s[5]+' الاستوديو')}));
SEC.includes('الاستوديو')||SEC.unshift('الاستوديو');drawT(true);
