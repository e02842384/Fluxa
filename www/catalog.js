function buildCatalog(X){
 const {CODES,LG,EN,targetsFor,IN,VAUD,nz,UD}=X,R=[];
 const push=(c,n,f,al)=>R.push({c,n,f,k:nz(n+' '+c+' '+(al||''))});
 const KIND={image:'صور image',video:'فيديو video',audio:'صوت audio',data:'بيانات data',doc:'نصوص document'};
 for(const a of ['auto',...CODES])for(const b of CODES){if(a===b)continue;push('ترجمة بين اللغات',`ترجمة من ${LG[a]} إلى ${LG[b]}`,`pair:${a}:${b}`,`translate ${EN[a]||'auto detect'} to ${EN[b]} ${a} ${b} ${a}-${b} ${a}>${b} translator مترجم`)}
 for(const cat in UD){const U=UD[cat];for(const u of U)for(const v of U){if(u===v)continue;push('أزواج الوحدات',`${u[2]} إلى ${v[2]}`,`u2:${cat}:${u[0]}:${v[0]}`,`${cat} ${u[0]} to ${v[0]} ${u[3]} to ${v[3]} ${u[0]}>${v[0]} convert converter محول`)}}
 const BS=[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,20,32,36],BN={2:'الثنائي binary bin',8:'الثماني octal oct',10:'العشري decimal dec',16:'السداسي عشر hexadecimal hex'};
 const bn=n=>BN[n]?BN[n].split(' ')[0]:'الأساس '+n;
 for(const a of BS)for(const b of BS){if(a===b)continue;push('الأنظمة العددية',`من ${bn(a)} (${a}) إلى ${bn(b)} (${b})`,`b2:${a}:${b}`,`base radix ${a} to ${b} ${BN[a]||''} ${BN[b]||''} ${a}>${b}`)}
 for(const c of ['image','video','audio','data','doc'])for(const e of IN[c]){let t=targetsFor(c,e);if(c==='video')t=[...t,...VAUD];for(const x of t)push('تحويل الملفات',`تحويل ${e.toUpperCase()} إلى ${x.toUpperCase()}`,`cv:${e}:${x}`,`convert ${e} to ${x} ${e}>${x} ${KIND[c]} محول ملف`)}
 let Z=[];try{Z=Intl.supportedValuesOf('timeZone')}catch(e){}if(!Z.includes('UTC'))Z.push('UTC');
 for(const z of Z)push('الوقت حول العالم',`الوقت الآن في ${z.replace(/_/g,' ')}`,`tz:${z}`,`time clock timezone ساعة توقيت ${z} ${z.split('/').pop().replace(/_/g,' ')}`);
 for(let n=1;n<=100;n++)push('جداول الضرب',`جدول ضرب ${n}`,`mt:${n}`,`multiplication table times ${n} ${n}x`);
 'aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkturquoise darkviolet deeppink deepskyblue dimgray dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray snow springgreen steelblue tan teal thistle tomato turquoise violet wheat white whitesmoke yellow yellowgreen'.split(' ').forEach(c=>push('ألوان CSS',`اللون ${c}`,`col:${c}`,`css color hex rgb hsl لون ${c}`));
 const dn=(l,t)=>{try{return new Intl.DisplayNames(l,{type:t})}catch(e){return null}};
 const ra=dn('ar','region'),re=dn('en','region');
 if(ra&&re)for(let i=65;i<91;i++)for(let j=65;j<91;j++){const c=String.fromCharCode(i,j),e=re.of(c);if(e&&e!==c&&!/^Unknown/.test(e))push('دول العالم',`${ra.of(c)} (${e})`,`reg:${c}`,`country ${e} ${c} دولة علم flag`)}
 const ca=dn('ar','currency'),ce=dn('en','currency');let CU=[];try{CU=Intl.supportedValuesOf('currency')}catch(e){}
 if(ca&&ce)CU.forEach(c=>push('العملات',`${ca.of(c)} (${c})`,`cur:${c}`,`currency ${ce.of(c)} ${c} عملة نقد money`));
 const la=dn('ar','language'),le=dn('en','language');
 if(la&&le)for(let i=97;i<123;i++)for(let j=97;j<123;j++){const c=String.fromCharCode(i,j);let e;try{e=le.of(c)}catch(x){continue}if(e&&e!==c)push('اللغات',`${la.of(c)} (${e})`,`lng:${c}`,`language ${e} ${c} لغة`)}
 return R;
}
if(typeof module!=='undefined')module.exports={buildCatalog};
