/* ===== STUDIO helpers ===== */
const _ld={};
const need=src=>_ld[src]||(_ld[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete _ld[src];no(new Error('تعذر تحميل المكتبة'))};document.head.appendChild(s)}));
const LIB={zip:'lib/jszip.min.js',pdf:'lib/pdf-lib.min.js',pdfjs:'lib/pdf.min.js',bar:'lib/JsBarcode.all.min.js'};
const stIv=[];const stClean=()=>{while(stIv.length)clearInterval(stIv.pop());window.__pg=null;window.__ffp=null};
const stAbs=p=>new URL(p,location.href).href;
let stCtx={tool:'',inputs:[]};
const sBase=f=>f.name.replace(/\.[^.]+$/,'');
const sLoadImg=async f=>{try{return await createImageBitmap(f)}catch(e){return await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('تعذر قراءة الصورة'));i.src=URL.createObjectURL(f)})}};
const sCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const sBlob=(c,m,q)=>new Promise(r=>c.toBlob(r,m,q));
const SEL=o=>o.map(([v,l])=>`<option value="${v}">${l}</option>`).join('');
const sTxt=(t,n)=>({blob:new Blob([t],{type:'text/plain;charset=utf-8'}),name:n});
/* results list: per-file actions + "all as ZIP" */
function sFiles(host,list,opt){
 opt=opt||{};const MAXV=40;let shown=Math.min(MAXV,list.length);
 const draw=()=>{
  host.innerHTML=`<div class="mu" style="margin-top:12px">${list.length} ملف — ${mb(list.reduce((s,o)=>s+o.blob.size,0))}</div>`+list.slice(0,shown).map((o,i)=>`<div class="m" style="flex-wrap:wrap"><div style="min-width:0;flex:1"><div style="word-break:break-all;font-weight:700">${esc(o.name)}</div><div class="mu">${mb(o.blob.size)}</div></div><div data-i="${i}" style="width:100%"></div></div>`).join('')+(list.length>shown?`<button class="btn o s" id="smr" style="margin-top:10px;width:100%">عرض باقي الملفات (${list.length-shown})</button>`:'')+(list.length>1?'<div class="m" style="flex-wrap:wrap;margin-top:12px;border-color:#fff"><div style="width:100%;font-weight:700">تحميل الكل</div><div id="sall" style="width:100%"></div><div id="szip" style="width:100%"></div></div>':'');
  host.querySelectorAll('[data-i]').forEach(d=>acts(d,()=>[list[+d.dataset.i]]));
  if(list.length>1){acts(host.querySelector('#sall'),()=>list,'كملفات منفصلة:');acts(host.querySelector('#szip'),async()=>{await need(LIB.zip);const z=new JSZip();for(const o of list)z.file(o.name,await o.blob.arrayBuffer());return[{blob:await z.generateAsync({type:'blob',compression:'STORE'}),name:'Fluxa_'+Date.now()+'.zip'}]},'كملف ZIP واحد:')}
  const b=host.querySelector('#smr');if(b)b.onclick=()=>{shown=list.length;draw()};
 };
 draw();
 if(!opt.nolog)hxLog({tool:stCtx.tool,inputs:stCtx.inputs,files:list});
}
function sPanel(B,c){
 B.innerHTML=`<input type="file" id="sf" class="hide" ${c.accept?`accept="${c.accept}"`:''} ${c.multi?'multiple':''}><div class="row"><button class="btn s" id="spk">${c.pick||'اختر ملف'}</button><span class="mu" id="sfn"></span></div>${c.pre||''}<div class="row" style="margin-top:12px"><button class="btn" id="sgo" disabled>${c.btn||'تنفيذ'}</button></div><div class="bar hide" id="sbar"><b id="sbb"></b></div><div class="mu" id="smsg" style="margin-top:8px"></div><div id="sout"></div>`;
 let SF=[];const u={msg:t=>$('smsg').textContent=t,prog:p=>{$('sbar').classList.remove('hide');$('sbb').style.width=p+'%'},out:h=>$('sout').innerHTML=h,files:l=>sFiles($('sout'),l)};
 $('spk').onclick=()=>$('sf').click();
 $('sf').onchange=e=>{SF=[...e.target.files];$('sfn').textContent=SF.length>1?SF.length+' ملفات':(SF[0]?SF[0].name:'');$('sgo').disabled=!SF.length;stCtx.inputs=SF.map(f=>f.name)};
 $('sgo').onclick=async()=>{$('sgo').disabled=true;u.msg('جاري التنفيذ...');u.out('');$('sbar').classList.add('hide');window.__pg=u.prog;try{await c.run(SF,u)}catch(e){u.msg('تعذّر: '+(e&&e.message||e))}window.__pg=null;$('sgo').disabled=false};
}
/* --- Barcode generator --- */
function sBar(B){
 B.innerHTML=`<div class="mu" style="line-height:1.8">أنشئ باركود جاهز للطباعة أو المنتجات (Code128 وEAN وUPC وغيرها) بصيغة PNG أو SVG مع التحكم في الألوان والحجم.</div><input type="text" id="bct" dir="ltr" value="Fluxa 123" placeholder="القيمة" style="margin-top:12px"><div class="row" style="margin-top:10px"><select id="bcf">${SEL([['CODE128','Code 128 (نصوص وأرقام)'],['EAN13','EAN-13'],['EAN8','EAN-8'],['UPC','UPC-A'],['CODE39','Code 39'],['ITF14','ITF-14'],['codabar','Codabar'],['MSI','MSI'],['pharmacode','Pharmacode']])}</select></div>
 <div class="row" style="margin-top:10px"><span class="mu">العرض</span><input type="range" id="bcw" min="1" max="4" value="2" style="width:100px"><span class="mu">الارتفاع</span><input type="range" id="bch" min="40" max="200" value="100" style="width:100px"></div>
 <div class="row" style="margin-top:10px"><label class="row"><input type="checkbox" id="bcd" checked><span>إظهار النص</span></label><input type="color" id="bcl" value="#000000"><input type="color" id="bcb" value="#ffffff"></div>
 <div style="text-align:center;margin-top:12px"><canvas id="bcv" style="max-width:100%;border-radius:10px;background:#fff"></canvas></div><div class="mu" id="bcm"></div><div id="bco"></div>`;
 let ok=false;const opt=()=>({format:$('bcf').value,width:+$('bcw').value,height:+$('bch').value,displayValue:$('bcd').checked,lineColor:$('bcl').value,background:$('bcb').value,margin:14});
 const draw=async()=>{try{await need(LIB.bar);JsBarcode($('bcv'),$('bct').value,opt());$('bcm').textContent='';ok=true}catch(e){ok=false;$('bcm').textContent='القيمة غير صالحة لهذا النوع (EAN-13 يحتاج 12–13 رقمًا مثلًا)'}$('bco').innerHTML='';if(ok){$('bco').innerHTML='<div class="row" style="margin-top:10px"><button class="btn s" id="bcp">إنشاء PNG</button><button class="btn s" id="bcs">إنشاء SVG</button></div><div id="bcf2"></div>';
  $('bcp').onclick=async()=>sFiles($('bcf2'),[{blob:await sBlob($('bcv'),'image/png'),name:'barcode_'+Date.now()+'.png'}]);
  $('bcs').onclick=()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');JsBarcode(s,$('bct').value,opt());s.setAttribute('xmlns','http://www.w3.org/2000/svg');sFiles($('bcf2'),[{blob:new Blob([new XMLSerializer().serializeToString(s)],{type:'image/svg+xml'}),name:'barcode_'+Date.now()+'.svg'}])}}};
 ['bct','bcf','bcw','bch','bcd','bcl','bcb'].forEach(id=>{$(id).oninput=draw;$(id).onchange=draw});draw();
}
/* --- QR reader (from an image) --- */
function sQrRead(B){sPanel(B,{accept:'image/*',multi:true,pick:'اختر صورة أو أكثر فيها QR',btn:'قراءة',async run(fs,u){const R=[];for(const f of fs){const bm=await sLoadImg(f),w=bm.width||bm.naturalWidth,h=bm.height||bm.naturalHeight,s=Math.min(1,1600/Math.max(w,h)),c=sCv(Math.round(w*s),Math.round(h*s)),x=c.getContext('2d');x.drawImage(bm,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height),r=jsQR(d.data,c.width,c.height,{inversionAttempts:'attemptBoth'});R.push([f.name,r?r.data:'— لم يُعثر على QR —'])}
 u.msg('تمت القراءة');u.out(`<div id="qrr"></div><div class="row" style="margin-top:8px"><button class="btn o s" id="qrc">نسخ الكل</button></div><div id="qrf"></div>`);$('qrr').innerHTML=R.map(r=>`<div class="m" style="flex-direction:column;align-items:flex-start"><div class="mu">${esc(r[0])}</div><div dir="auto" style="word-break:break-all;font-weight:700">${esc(r[1])}</div></div>`).join('');const t=R.map(r=>r[1]).join('\n');$('qrc').onclick=async()=>{$('smsg').textContent=await cpTxt(t)};acts($('qrf'),()=>[sTxt(R.map(r=>r[0]+'\t'+r[1]).join('\n'),'qr_results.txt')]);hxLog({tool:'قارئ QR',inputs:fs.map(f=>f.name),text:t})}})}
