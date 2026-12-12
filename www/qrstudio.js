const QRS=(()=>{
 const f=v=>+v.toFixed(3);
 const ALIGN=v=>{if(v<2)return[];const c=Math.floor(v/7)+2,last=4*v+10,st=v===32?26:Math.ceil((last-6)/(c-1)/2)*2,a=[6];for(let p=last;a.length<c;p-=st)a.splice(1,0,p);return a};
 const rr=(x,y,w,h,r)=>{r=Math.min(r,w/2,h/2);return `M${f(x+r)} ${f(y)}h${f(w-2*r)}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)}v${f(h-2*r)}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(r)}h${f(-(w-2*r))}a${f(r)} ${f(r)} 0 0 1 ${f(-r)} ${f(-r)}v${f(-(h-2*r))}a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)}z`};
 const ci=(cx,cy,r)=>`M${f(cx-r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 0 ${f(2*r)} 0a${f(r)} ${f(r)} 0 1 0 ${f(-2*r)} 0z`;
 const di=(cx,cy,h)=>`M${f(cx)} ${f(cy-h)}l${f(h)} ${f(h)}l${f(-h)} ${f(h)}l${f(-h)} ${f(-h)}z`;
 const sq=(x,y,s)=>`M${f(x)} ${f(y)}h${f(s)}v${f(s)}h${f(-s)}z`;
 const mod=(st,x,y)=>{const cx=x+.5,cy=y+.5;switch(st){case'rounded':return rr(x,y,1,1,.32);case'dots':return ci(cx,cy,.5);case'diamond':return di(cx,cy,.62);case'tight':return sq(cx-.44,cy-.44,.88);case'small':return ci(cx,cy,.36);default:return sq(x,y,1)}};
 const eye=(st,x,y)=>st==='circle'?ci(x+3.5,y+3.5,3.5)+ci(x+3.5,y+3.5,2.5)+ci(x+3.5,y+3.5,1.5):st==='rounded'?rr(x,y,7,7,2.2)+rr(x+1,y+1,5,5,1.3)+rr(x+2,y+2,3,3,.9):sq(x,y,7)+sq(x+1,y+1,5)+sq(x+2,y+2,3);
 function make(text,ec,minV){qrcode.stringToBytes=qrcode.stringToBytesFuncs['UTF-8'];let q=qrcode(0,ec);q.addData(text);q.make();let v=(q.getModuleCount()-17)/4;if(minV>v){q=qrcode(minV,ec);q.addData(text);q.make();v=minV}return{q,n:q.getModuleCount(),v}}
 function build(o){
  const {q,n,v}=make(o.text,o.ec||'M',o.minV||1),m=o.margin==null?4:o.margin,A=ALIGN(v),last=n-7,mask=o.maskFn?o.maskFn(n):null;
  const isEye=(r,c)=>(r<7&&c<7)||(r<7&&c>=n-7)||(r>=n-7&&c<7);
  const LP=4*v+10,isFn=(r,c)=>{if((r<9&&c<9)||(r<9&&c>=n-8)||(r>=n-8&&c<9)||r===6||c===6)return true;if(v>=7&&((r<6&&c>=n-11)||(r>=n-11&&c<6)))return true;for(const a of A)for(const b of A){if((a===6&&b===6)||(a===6&&b===LP)||(a===LP&&b===6))continue;if(Math.abs(r-a)<=2&&Math.abs(c-b)<=2)return true}return false};
  let lg=null;if(o.logo){let L=Math.max(5,Math.round(n*.2));if(L%2!==n%2)L++;lg={x:(n-L)/2,y:(n-L)/2,s:L}}
  const inLogo=(r,c)=>lg&&r>=lg.y&&r<lg.y+lg.s&&c>=lg.x&&c<lg.x+lg.s;
  const P={big:'',dot:'',fn:'',eye:''},fnSt=['diamond','small'].includes(o.style)?'tight':o.style,outR=o.outR||.3;
  for(let r=0;r<n;r++)for(let c=0;c<n;c++){
   if(isEye(r,c)||inLogo(r,c)||!q.isDark(r,c))continue;
   const x=c+m,y=r+m;
   if(isFn(r,c))P.fn+=mod(fnSt,x,y);
   else if(!mask||mask[r*n+c])P.big+=mod(o.style||'square',x,y);
   else P.dot+=ci(x+.5,y+.5,outR);
  }
  P.eye=eye(o.eye||'square',m,m)+eye(o.eye||'square',n-7+m,m)+eye(o.eye||'square',m,n-7+m);
  return {n,v,m,view:n+2*m,P,logo:lg?{x:lg.x+m,y:lg.y+m,s:lg.s}:null,text:o.text};
 }
 function draw(ctx,B,o,px){
  const sc=px/B.view;ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,px,px);ctx.setTransform(sc,0,0,sc,0,0);
  if(o.bg){ctx.fillStyle=o.bg;ctx.fillRect(0,0,B.view,B.view)}
  let fill=o.fg1;if(o.fg2&&o.fg2!==o.fg1){const g=ctx.createLinearGradient(0,0,B.view,B.view);g.addColorStop(0,o.fg1);g.addColorStop(1,o.fg2);fill=g}
  ctx.fillStyle=fill;for(const k of['big','fn','dot'])if(B.P[k])ctx.fill(new Path2D(B.P[k]));
  ctx.fillStyle=o.eyeColor||fill;ctx.fill(new Path2D(B.P.eye),'evenodd');
  if(B.logo){const l=B.logo;ctx.fillStyle=o.bg||'#fff';ctx.fill(new Path2D(rr(l.x,l.y,l.s,l.s,l.s*.22)));ctx.fillStyle=o.fg1;ctx.font=`${l.s*.62}px sans-serif`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(o.logo,l.x+l.s/2,l.y+l.s/2+l.s*.04)}
  ctx.restore();
 }
 function svg(B,o,px){
  const v=B.view,g=o.fg2&&o.fg2!==o.fg1,fl=g?'url(#g)':o.fg1,esc=s=>String(s).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  let lg='';if(B.logo){const l=B.logo;lg=`<path fill="${o.bg||'#fff'}" d="${rr(l.x,l.y,l.s,l.s,l.s*.22)}"/><text x="${f(l.x+l.s/2)}" y="${f(l.y+l.s/2+l.s*.04)}" font-size="${f(l.s*.62)}" text-anchor="middle" dominant-baseline="central" fill="${o.fg1}">${esc(o.logo)}</text>`}
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${v} ${v}">${g?`<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${v}" y2="${v}"><stop offset="0" stop-color="${o.fg1}"/><stop offset="1" stop-color="${o.fg2}"/></linearGradient></defs>`:''}${o.bg?`<rect width="${v}" height="${v}" fill="${o.bg}"/>`:''}<path fill="${fl}" d="${B.P.big+B.P.fn+B.P.dot}"/><path fill="${o.eyeColor||fl}" fill-rule="evenodd" d="${B.P.eye}"/>${lg}</svg>`;
 }
 /* emoji silhouette -> n*n grid (browser only) */
 const cache={};
 function emojiMask(emoji,n){
  const key=emoji+n;if(cache[key])return cache[key];
  const S=320,c=document.createElement('canvas');c.width=c.height=S;const x=c.getContext('2d',{willReadFrequently:true});
  x.textAlign='center';x.textBaseline='middle';x.font=`${S*.8}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;x.fillText(emoji,S/2,S/2+S*.04);
  const d=x.getImageData(0,0,S,S).data;let x0=S,y0=S,x1=0,y1=0;
  for(let y=0;y<S;y++)for(let xx=0;xx<S;xx++)if(d[(y*S+xx)*4+3]>40){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(y<y0)y0=y;if(y>y1)y1=y}
  if(x1<=x0||y1<=y0){const g=new Uint8Array(n*n).fill(1);return cache[key]=g}
  const side=Math.max(x1-x0,y1-y0)+1,ox=(x0+x1)/2-side/2,oy=(y0+y1)/2-side/2,g=new Uint8Array(n*n);
  for(let r=0;r<n;r++)for(let q=0;q<n;q++){let hit=0;for(let a=0;a<3;a++)for(let b=0;b<3;b++){const px=Math.floor(ox+(q+(a+.5)/3)/n*side),py=Math.floor(oy+(r+(b+.5)/3)/n*side);if(px>=0&&py>=0&&px<S&&py<S&&d[(py*S+px)*4+3]>40)hit++}g[r*n+q]=hit>=4?1:0}
  let cov=g.reduce((s,v)=>s+v,0)/(n*n),it=0;
  while(cov<.5&&it++<3){const h=g.slice();for(let r=0;r<n;r++)for(let q=0;q<n;q++)if(!h[r*n+q]){for(const[dr,dc]of[[1,0],[-1,0],[0,1],[0,-1]]){const rr2=r+dr,cc=q+dc;if(rr2>=0&&cc>=0&&rr2<n&&cc<n&&h[rr2*n+cc]){g[r*n+q]=1;break}}}cov=g.reduce((s,v)=>s+v,0)/(n*n)}
  return cache[key]=g;
 }
 return{build,draw,svg,emojiMask,ALIGN,rr,ci};
})();
if(typeof module!=='undefined')module.exports=QRS;
