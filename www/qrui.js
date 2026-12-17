/* ===== QR STUDIO UI ===== */
const QS={type:'text',vals:{t:'https://example.com'},fg1:'#000000',fg2:'#2563eb',grad:false,bg:'#ffffff',transp:false,style:'square',eye:'square',eo:false,ce:'#000000',ec:'M',margin:4,size:1024,minV:1,shape:'',logo:'',sec:'الكل',show:48,tq:''};
let qTimer,qBuild=null,qO=null,qPay='';
const qOpts=()=>({bg:QS.transp?'':QS.bg,fg1:QS.fg1,fg2:QS.grad?QS.fg2:QS.fg1,eyeColor:QS.eo?QS.ce:'',logo:QS.logo});
function qForm(){
 const t=QRD.TYPES.find(x=>x.id===QS.type),h=t.f.map(f=>f.o?`<select data-k="${f.k}" style="width:100%;margin-top:8px">${f.o.map(o=>`<option>${o}</option>`).join('')}</select>`:f.m?`<textarea data-k="${f.k}" dir="auto" placeholder="${f.l}" style="margin-top:8px;min-height:80px"></textarea>`:`<input type="text" data-k="${f.k}" dir="auto" placeholder="${f.l}" style="margin-top:8px">`).join('');
 $('qf').innerHTML=h;
 $('qf').querySelectorAll('[data-k]').forEach(el=>{el.value=QS.vals[el.dataset.k]||(el.tagName==='SELECT'?el.options[0].value:'');const up=()=>{QS.vals[el.dataset.k]=el.value;qRender()};el.oninput=up;el.onchange=up});
}
function qSync(){
 $('qc1').value=QS.fg1;$('qc2').value=QS.fg2;$('qg2').checked=QS.grad;$('qcb').value=QS.bg;$('qtr').checked=QS.transp;$('qce').value=QS.ce;$('qeo').checked=QS.eo;
 $('qst').value=QS.style;$('qey').value=QS.eye;$('qec').value=QS.ec;$('qsz').value=QS.size;$('qmg').value=QS.margin;$('qmgv').textContent=QS.margin;$('qmv').value=QS.minV;$('qmvv').textContent=QS.minV;$('qlg').value=QS.logo;
 $('qsn').textContent=QS.shape?'الشكل: '+QS.shape:'بدون شكل';
}
function qRender(){clearTimeout(qTimer);qTimer=setTimeout(qDo,120)}
function qDo(){
 const t=QRD.TYPES.find(x=>x.id===QS.type);qPay=t.make(QS.vals);const cv=$('qcv'),x=cv.getContext('2d');
 if(!qPay){x.clearRect(0,0,cv.width,cv.height);$('qm').textContent='اكتب المحتوى لتظهر المعاينة';$('qi').textContent='';qBuild=null;return}
 const ec=QS.logo?'H':QS.ec;
 try{qBuild=QRS.build({text:qPay,ec,minV:QS.minV,margin:QS.margin,style:QS.style,eye:QS.eye,logo:QS.logo,maskFn:QS.shape?n=>QRS.emojiMask(QS.shape,n):null})}
 catch(e){qBuild=null;$('qm').textContent='المحتوى طويل جدًا لرمز QR، اختصره أو قلّل مستوى التصحيح';return}
 qO=qOpts();QRS.draw(x,qBuild,qO,cv.width);
 const w=[];
 if(!QS.transp&&QRD.contrast(QS.fg1,QS.bg)<3||QS.grad&&!QS.transp&&QRD.contrast(QS.fg2,QS.bg)<3)w.push('⚠ التباين بين اللون والخلفية ضعيف وقد لا يُقرأ الكود');
 else if(!QS.transp){const L=c=>{const a=[1,3,5].map(i=>parseInt(c.substr(i,2),16));return a[0]*.3+a[1]*.59+a[2]*.11};if(L(QS.fg1)>L(QS.bg))w.push('⚠ الكود فاتح على خلفية داكنة، بعض القارئات لا تقرأه')}
 if(QS.size/qBuild.view<6)w.push('⚠ الكود كثيف، اختر حجمًا أكبر');
 $('qm').textContent=w.join('\n');$('qi').textContent=`${qBuild.n}×${qBuild.n} — إصدار ${qBuild.v}`;
}
function qCanvas(px){const c=document.createElement('canvas');c.width=c.height=px;QRS.draw(c.getContext('2d'),qBuild,qO,px);return c}
const qName=e=>{const n=($('qnm').value||'').trim().replace(/[\\/:*?"<>|]+/g,'_').replace(/\.(png|svg)$/i,'');return(n||'qr_'+Date.now())+'.'+e};
async function qFiles(kind){
 if(!qBuild)throw new Error('اكتب المحتوى أولًا');
 const f=kind==='svg'?[{blob:new Blob([QRS.svg(qBuild,qO,QS.size)],{type:'image/svg+xml'}),name:qName('svg')}]:[{blob:await new Promise(r=>qCanvas(QS.size).toBlob(r,'image/png')),name:qName('png')}];
 hxLog({tool:'مولّد QR',inputs:[qPay.slice(0,80)],files:f});
 return f;
}
function qAct(id,fn,busy){$(id).onclick=async()=>{$('qs2').textContent=busy;try{$('qs2').textContent=await fn()}catch(e){$('qs2').textContent='تعذّر: '+(e.message||e)}}}
qAct('qd1',async()=>dlFiles(await qFiles('png')),'جاري الحفظ...');
qAct('qd2',async()=>dlFiles(await qFiles('svg')),'جاري الحفظ...');
qAct('qsh',async()=>shFiles(await qFiles('png')),'جاري التجهيز...');
qAct('qck',async()=>{
 if(!qBuild)throw new Error('اكتب المحتوى أولًا');
 const c=qCanvas(640),d=c.getContext('2d').getImageData(0,0,640,640);
 let r=jsQR(d.data,640,640,{inversionAttempts:'dontInvert'});
 if(r&&r.data===qPay)return '✓ الكود اتقرا بنجاح وبيطابق المحتوى';
 r=jsQR(d.data,640,640,{inversionAttempts:'attemptBoth'});
 if(r&&r.data===qPay)return '⚠ بيتقرا في بعض القارئات فقط. غيّر الألوان لتباين أعلى';
 return '✗ ما اتقراش. زوّد التباين أو التصحيح (Q/H) أو قلّل الشكل المعقد';
},'جاري الفحص...');
/* templates */
function qTiles(){
 const q=nzq($('qtq').value),all=QRD.T.map((t,i)=>({t,i})).filter(x=>q.every(w=>nz(x.t.k).includes(w))),cnt={};
 all.forEach(x=>cnt[x.t.sec]=(cnt[x.t.sec]||0)+1);if(QS.sec!=='الكل'&&!cnt[QS.sec])QS.sec='الكل';
 $('qtc2').innerHTML=[['الكل',all.length],...['ألوان وأنماط','حيوانات','أشكال'].filter(s=>cnt[s]).map(s=>[s,cnt[s]])].map(([s,n])=>`<button class="chp ${s===QS.sec?'on':''}" data-s="${s}">${s} (${n})</button>`).join('');
 $('qtc2').querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{QS.sec=b.dataset.s;QS.show=48;qTiles()});
 const L=QS.sec==='الكل'?all:all.filter(x=>x.t.sec===QS.sec);
 $('qtc').textContent=`(${QRD.T.length} قالب)`;
 $('qtg').innerHTML=L.slice(0,QS.show).map(x=>x.t.kind==='style'?`<button class="tb" data-i="${x.i}" style="text-align:center"><div style="height:26px;border-radius:8px;border:1px solid #333;background:linear-gradient(135deg,${x.t.fg1},${x.t.fg2})"></div><div style="margin-top:6px">${x.t.n}</div></button>`:`<button class="tb" data-i="${x.i}" style="text-align:center"><div style="font-size:30px;line-height:1.3">${x.t.e}</div>${x.t.n}</button>`).join('')||'<p class="mu">لا نتائج</p>';
 $('qmore').classList.toggle('hide',L.length<=QS.show);
 $('qtg').querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{
  const t=QRD.T[+b.dataset.i];
  if(t.kind==='style'){QS.fg1=t.fg1;QS.fg2=t.fg2;QS.grad=t.fg1!==t.fg2;QS.bg=t.bg;QS.transp=false;QS.style=t.style;QS.eye=t.eye}
  else{QS.shape=t.e;if(QS.minV<9)QS.minV=9;if(QS.ec==='L'||QS.ec==='M')QS.ec='Q'}
  qSync();qRender();$('qcv').scrollIntoView({behavior:'smooth',block:'center'});
 });
}
$('qtq').oninput=()=>{QS.show=48;qTiles()};$('qmore').onclick=()=>{QS.show+=48;qTiles()};
/* controls */
$('qk').innerHTML=QRD.TYPES.map(t=>`<option value="${t.id}">${t.n}</option>`).join('');
$('qk').onchange=()=>{QS.type=$('qk').value;QS.vals={};qForm();qRender()};
const qBind=(id,fn)=>{const el=$(id);const h=()=>{fn(el);qRender()};el.oninput=h;el.onchange=h};
qBind('qc1',e=>QS.fg1=e.value);qBind('qc2',e=>QS.fg2=e.value);qBind('qg2',e=>QS.grad=e.checked);qBind('qcb',e=>QS.bg=e.value);qBind('qtr',e=>QS.transp=e.checked);
qBind('qce',e=>QS.ce=e.value);qBind('qeo',e=>QS.eo=e.checked);qBind('qst',e=>QS.style=e.value);qBind('qey',e=>QS.eye=e.value);qBind('qec',e=>QS.ec=e.value);
qBind('qsz',e=>QS.size=+e.value);qBind('qmg',e=>{QS.margin=+e.value;$('qmgv').textContent=e.value});qBind('qmv',e=>{QS.minV=+e.value;$('qmvv').textContent=e.value});qBind('qlg',e=>QS.logo=[...e.value].slice(0,2).join(''));
$('qsx').onclick=()=>{QS.shape='';qSync();qRender()};
qForm();qSync();qTiles();qDo();
