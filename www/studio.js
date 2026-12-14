/* ===== STUDIO: big offline tools ===== */
const _ld={};
const need=src=>_ld[src]||(_ld[src]=new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>{delete _ld[src];no(new Error('تعذر تحميل المكتبة'))};document.head.appendChild(s)}));
const LIB={zip:'lib/jszip.min.js',pdf:'lib/pdf-lib.min.js',pdfjs:'lib/pdf.min.js',bar:'lib/JsBarcode.all.min.js',beau:'lib/beautifier.min.js'};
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

/* --- Video / audio ops (ffmpeg) --- */
async function ffDur(m,n){let d=0;const h=({message})=>{const r=/Duration: (\d+):(\d+):([\d.]+)/.exec(message);if(r)d=+r[1]*3600+ +r[2]*60+ +r[3]};m.on('log',h);try{await m.exec(['-i',n])}catch(e){}m.off('log',h);return d}
async function ffJob(f,e,build){const m=await ffm(),inn='in.'+e;await m.writeFile(inn,new Uint8Array(await f.arrayBuffer()));const dur=await ffDur(m,inn),{pre=[],args,out}=build(dur);const r=await m.exec(['-y',...pre,'-i',inn,...args,out]);if(r!==0){try{await m.deleteFile(inn)}catch(x){}throw new Error('فشل المحرك، جرّب ملفًا أصغر أو إعدادات مختلفة')}const d=await m.readFile(out);try{await m.deleteFile(inn);await m.deleteFile(out)}catch(x){}return d}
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

