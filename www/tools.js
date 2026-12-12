const num=s=>{const n=parseFloat(String(s).replace(/,/g,'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)));if(isNaN(n))throw 0;return n};
const parts=s=>String(s).trim().split(/[\s,،]+/).filter(Boolean).map(num);
const fx=(n,d=2)=>Number.isInteger(n)?String(n):n.toFixed(d).replace(/\.?0+$/,'');
const wd=a=>a.match(/[\p{L}\p{N}]+/gu)||[];
const hexRgb=h=>{h=h.trim().replace('#','');if(h.length===3)h=[...h].map(c=>c+c).join('');if(!/^[0-9a-f]{6}$/i.test(h))throw 0;return[0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const rgbHex=(r,g,b)=>'#'+[r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('').toUpperCase();
const lum=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
const shaH=async(a,t)=>[...new Uint8Array(await crypto.subtle.digest(a,new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('');
const B64E=a=>{let s='';new TextEncoder().encode(a).forEach(b=>s+=String.fromCharCode(b));return btoa(s)};
const B64D=a=>new TextDecoder().decode(Uint8Array.from(atob(a.trim().replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));
const shuf=l=>{for(let i=l.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};
const MC={A:'.-',B:'-...',C:'-.-.',D:'-..',E:'.',F:'..-.',G:'--.',H:'....',I:'..',J:'.---',K:'-.-',L:'.-..',M:'--',N:'-.',O:'---',P:'.--.',Q:'--.-',R:'.-.',S:'...',T:'-',U:'..-',V:'...-',W:'.--',X:'-..-',Y:'-.--',Z:'--..',0:'-----',1:'.----',2:'..---',3:'...--',4:'....-',5:'.....',6:'-....',7:'--...',8:'---..',9:'----.'};
const MR=Object.fromEntries(Object.entries(MC).map(([k,v])=>[v,k]));
const sk=o=>Array.isArray(o)?o.map(sk):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).sort().map(k=>[k,sk(o[k])])):o;
const UD={
'الطول':[['m',1,'متر','meter'],['km',1e3,'كيلومتر','kilometer'],['cm',.01,'سنتيمتر','centimeter'],['mm',.001,'ملليمتر','millimeter'],['µm',1e-6,'ميكرومتر','micrometer'],['nm',1e-9,'نانومتر','nanometer'],['mi',1609.344,'ميل','mile'],['yd',.9144,'ياردة','yard'],['ft',.3048,'قدم','foot'],['in',.0254,'بوصة','inch'],['nmi',1852,'ميل بحري','nautical mile'],['fur',201.168,'فرلنغ','furlong'],['fath',1.8288,'قامة','fathom'],['ch',20.1168,'سلسلة','chain'],['rod',5.0292,'قصبة','rod'],['hand',.1016,'شبر','hand'],['mil',2.54e-5,'ثو','mil thou'],['cubit',.4572,'ذراع','cubit'],['ly',9.4607304725808e15,'سنة ضوئية','light year'],['au',1.495978707e11,'وحدة فلكية','astronomical unit'],['pc',3.0856775814913673e16,'فرسخ فلكي','parsec']],
'الوزن':[['kg',1,'كيلوجرام','kilogram'],['g',.001,'جرام','gram'],['mg',1e-6,'ملليجرام','milligram'],['µg',1e-9,'ميكروجرام','microgram'],['t',1000,'طن متري','metric ton tonne'],['lb',.45359237,'رطل','pound'],['oz',.028349523125,'أونصة','ounce'],['st',6.35029318,'ستون','stone'],['ton-us',907.18474,'طن أمريكي','us short ton'],['ton-uk',1016.0469088,'طن بريطاني','uk long ton'],['gr',6.479891e-5,'حبة','grain'],['ct',2e-4,'قيراط','carat'],['q',100,'قنطار','quintal'],['dr',1.7718451953125e-3,'درهم أفوردوبوا','dram'],['ozt',.0311034768,'أونصة تروي','troy ounce'],['dwt',.00155517384,'بنيويت','pennyweight'],['tola',.0116638038,'تولة','tola'],['slug',14.593903,'سلاج','slug']],
'المساحة':[['m²',1,'متر مربع','square meter'],['km²',1e6,'كيلومتر مربع','square kilometer'],['cm²',1e-4,'سنتيمتر مربع','square centimeter'],['mm²',1e-6,'ملليمتر مربع','square millimeter'],['ha',1e4,'هكتار','hectare'],['acre',4046.8564224,'أكر','acre'],['ft²',.09290304,'قدم مربع','square foot'],['in²',6.4516e-4,'بوصة مربعة','square inch'],['yd²',.83612736,'ياردة مربعة','square yard'],['mi²',2589988.110336,'ميل مربع','square mile'],['fed',4200.83,'فدان مصري','feddan'],['qrt',175.0346,'قيراط مصري','qirat'],['sah',7.2931,'سهم مصري','sahm'],['dn',1000,'دونم','dunam'],['rood',1011.7141056,'روود','rood']],
'الحجم':[['L',1,'لتر','liter'],['mL',.001,'ملليلتر','milliliter'],['m³',1000,'متر مكعب','cubic meter'],['cm³',.001,'سنتيمتر مكعب','cubic centimeter'],['mm³',1e-6,'ملليمتر مكعب','cubic millimeter'],['gal-us',3.785411784,'جالون أمريكي','us gallon'],['gal-uk',4.54609,'جالون بريطاني','uk gallon'],['qt-us',.946352946,'كوارت أمريكي','us quart'],['pt-us',.473176473,'باينت أمريكي','us pint'],['cup-us',.2365882365,'كوب أمريكي','us cup'],['floz-us',.0295735295625,'أونصة سائلة أمريكية','us fluid ounce'],['tbsp',.01478676478,'ملعقة كبيرة','tablespoon'],['tsp',.00492892159,'ملعقة صغيرة','teaspoon'],['ft³',28.316846592,'قدم مكعب','cubic foot'],['in³',.016387064,'بوصة مكعبة','cubic inch'],['yd³',764.554857984,'ياردة مكعبة','cubic yard'],['bbl',158.987294928,'برميل نفط','oil barrel'],['bu',35.23907017,'مكيال بوشل','bushel'],['pt-uk',.56826125,'باينت بريطاني','uk pint'],['qt-uk',1.1365225,'كوارت بريطاني','uk quart'],['floz-uk',.0284130625,'أونصة سائلة بريطانية','uk fluid ounce'],['cL',.01,'سنتيلتر','centiliter'],['dL',.1,'ديسيلتر','deciliter'],['hL',100,'هكتولتر','hectoliter']],
'الوقت':[['s',1,'ثانية','second'],['ms',.001,'ملي ثانية','millisecond'],['µs',1e-6,'ميكرو ثانية','microsecond'],['ns',1e-9,'نانو ثانية','nanosecond'],['min',60,'دقيقة','minute'],['h',3600,'ساعة','hour'],['day',86400,'يوم','day'],['wk',604800,'أسبوع','week'],['ftn',1209600,'أسبوعان','fortnight'],['mo',2629800,'شهر','month'],['yr',31557600,'سنة','year'],['dec',315576000,'عقد','decade'],['cent',3155760000,'قرن','century'],['mill',31557600000,'ألفية','millennium']],
'السرعة':[['m/s',1,'متر/ثانية','meters per second'],['km/h',1/3.6,'كيلومتر/ساعة','kilometers per hour kph'],['mph',.44704,'ميل/ساعة','miles per hour'],['kn',.5144444444,'عقدة','knot'],['ft/s',.3048,'قدم/ثانية','feet per second'],['mach',340.29,'ماخ','mach'],['c',299792458,'سرعة الضوء','speed of light'],['km/s',1000,'كيلومتر/ثانية','kilometers per second'],['cm/s',.01,'سنتيمتر/ثانية','cm per second'],['in/s',.0254,'بوصة/ثانية','inches per second']],
'الضغط':[['Pa',1,'باسكال','pascal'],['kPa',1e3,'كيلوباسكال','kilopascal'],['MPa',1e6,'ميجاباسكال','megapascal'],['bar',1e5,'بار','bar'],['mbar',100,'مليبار','millibar'],['atm',101325,'ضغط جوي','atmosphere'],['psi',6894.757293168,'رطل/بوصة²','psi'],['mmHg',133.322387415,'ملم زئبق','mmhg'],['inHg',3386.388640341,'بوصة زئبق','inhg'],['torr',133.3223684211,'تور','torr'],['kgf/cm²',98066.5,'كجم قوة/سم²','kgf per cm2'],['hPa',100,'هكتوباسكال','hectopascal']],
'الطاقة':[['J',1,'جول','joule'],['kJ',1e3,'كيلوجول','kilojoule'],['MJ',1e6,'ميجاجول','megajoule'],['GJ',1e9,'جيجاجول','gigajoule'],['cal',4.184,'سعر حراري','calorie'],['kcal',4184,'كيلو سعر','kilocalorie'],['Wh',3600,'وات ساعة','watt hour'],['kWh',3.6e6,'كيلوات ساعة','kilowatt hour'],['eV',1.602176634e-19,'إلكترون فولت','electronvolt'],['BTU',1055.05585262,'وحدة حرارية بريطانية','btu'],['ft·lbf',1.3558179483,'قدم·رطل قوة','foot pound'],['therm',105480400,'ثيرم','therm'],['erg',1e-7,'إرج','erg']],
'القدرة':[['W',1,'وات','watt'],['kW',1e3,'كيلووات','kilowatt'],['MW',1e6,'ميجاوات','megawatt'],['GW',1e9,'جيجاوات','gigawatt'],['mW',.001,'ميلي وات','milliwatt'],['hp',745.69987158,'حصان بخاري','horsepower'],['hp-m',735.49875,'حصان متري','metric horsepower'],['BTU/h',.29307107,'وحدة حرارية/ساعة','btu per hour'],['cal/s',4.184,'سعر/ثانية','calorie per second'],['ft·lbf/s',1.3558179483,'قدم·رطل/ثانية','foot pound per second']],
'القوة':[['N',1,'نيوتن','newton'],['kN',1e3,'كيلونيوتن','kilonewton'],['lbf',4.4482216153,'رطل قوة','pound force'],['kgf',9.80665,'كيلوجرام قوة','kilogram force'],['dyn',1e-5,'داين','dyne'],['pdl',.138254954376,'باوندال','poundal'],['ozf',.2780138509537,'أونصة قوة','ounce force'],['tonf',8896.443230521,'طن قوة','ton force']],
'البيانات':[['bit',.125,'بت','bit'],['Kbit',125,'كيلوبت','kilobit'],['Mbit',125000,'ميجابت','megabit'],['Gbit',1.25e8,'جيجابت','gigabit'],['Tbit',1.25e11,'تيرابت','terabit'],['B',1,'بايت','byte'],['KB',1e3,'كيلوبايت','kilobyte'],['MB',1e6,'ميجابايت','megabyte'],['GB',1e9,'جيجابايت','gigabyte'],['TB',1e12,'تيرابايت','terabyte'],['PB',1e15,'بيتابايت','petabyte'],['EB',1e18,'إكسابايت','exabyte'],['KiB',1024,'كيبيبايت','kibibyte'],['MiB',1048576,'ميبيبايت','mebibyte'],['GiB',1073741824,'جيبيبايت','gibibyte'],['TiB',1099511627776,'تيبيبايت','tebibyte'],['PiB',1125899906842624,'بيبيبايت','pebibyte'],['EiB',1152921504606846976,'إكسبيبايت','exbibyte']],
'التردد':[['Hz',1,'هرتز','hertz'],['kHz',1e3,'كيلوهرتز','kilohertz'],['MHz',1e6,'ميجاهرتز','megahertz'],['GHz',1e9,'جيجاهرتز','gigahertz'],['THz',1e12,'تيراهرتز','terahertz'],['rpm',1/60,'دورة/دقيقة','rpm'],['rad/s',.15915494309,'راديان/ثانية','radians per second'],['bpm',1/60,'نبضة/دقيقة','beats per minute']],
'الزاوية':[['deg',1,'درجة','degree'],['rad',57.295779513,'راديان','radian'],['grad',.9,'غراد','gradian'],['arcmin',1/60,'دقيقة قوسية','arcminute'],['arcsec',1/3600,'ثانية قوسية','arcsecond'],['turn',360,'دورة كاملة','turn revolution'],['mrad',.057295779513,'ميلي راديان','milliradian'],['mil-nato',.05625,'ميل ناتو','nato mil']],
'الحرارة':[['°C',1,'مئوية','celsius'],['°F',1,'فهرنهايت','fahrenheit'],['K',1,'كلفن','kelvin'],['°R',1,'رانكين','rankine'],['°Ré',1,'ريومر','reaumur']],
'الكثافة':[['kg/m³',1,'كجم/م³','kg per cubic meter'],['g/cm³',1000,'جم/سم³','g per cubic cm'],['g/mL',1000,'جم/مل','g per ml'],['kg/L',1000,'كجم/لتر','kg per liter'],['g/L',1,'جم/لتر','g per liter'],['lb/ft³',16.01846337,'رطل/قدم³','lb per cubic foot'],['lb/in³',27679.9047,'رطل/بوصة³','lb per cubic inch'],['oz/in³',1729.99404,'أونصة/بوصة³','oz per cubic inch']]
};
const UN={},UNM={};for(const k in UD){UN[k]={};UNM[k]={};UD[k].forEach(u=>{UN[k][u[0]]=u[1];UNM[k][u[0]]=u[2]})}
const toC=(v,f)=>f==='°C'?v:f==='°F'?(v-32)*5/9:f==='K'?v-273.15:f==='°R'?(v-491.67)*5/9:v*1.25;
const unitConv=(cat,v,f,t)=>{if(cat==='الحرارة'){const c=toC(v,f);return t==='°C'?c:t==='°F'?c*9/5+32:t==='K'?c+273.15:t==='°R'?c*9/5+491.67:c*.8}return v*UN[cat][f]/UN[cat][t]};
const T=[];const add=(c,n,f,pa,pb,ea,eb)=>T.push({c,n,f,pa:pa===undefined?'النص':pa,pb,ea,eb});
/* نصوص */
add('نصوص','حروف كبيرة',a=>a.toUpperCase(),0,0,'hello world');
add('نصوص','حروف صغيرة',a=>a.toLowerCase(),0,0,'HELLO World');
add('نصوص','بداية كل كلمة كبيرة',a=>a.toLowerCase().replace(/(^|\s)(\S)/g,(m,p,c)=>p+c.toUpperCase()),0,0,'hello big world');
add('نصوص','بداية الجملة كبيرة',a=>a.toLowerCase().replace(/(^\s*|[.!?؟]\s+)(\S)/g,(m,p,c)=>p+c.toUpperCase()),0,0,'hello. how are you? fine');
add('نصوص','عكس النص',a=>[...a].reverse().join(''),0,0,'مرحبا abc');
add('نصوص','عكس ترتيب الكلمات',a=>a.split(/\s+/).reverse().join(' '),0,0,'one two three');
add('نصوص','حذف الأسطر المكررة',a=>[...new Set(a.split('\n'))].join('\n'),0,0,'a\nb\na\nc\nb');
add('نصوص','ترتيب الأسطر تصاعديًا',a=>a.split('\n').sort((x,y)=>x.localeCompare(y)).join('\n'),0,0,'c\na\nb');
add('نصوص','ترتيب الأسطر تنازليًا',a=>a.split('\n').sort((x,y)=>y.localeCompare(x)).join('\n'),0,0,'c\na\nb');
add('نصوص','خلط الأسطر عشوائيًا',a=>shuf(a.split('\n')).join('\n'),0,0,'1\n2\n3\n4');
add('نصوص','حذف الأسطر الفارغة',a=>a.split('\n').filter(l=>l.trim()).join('\n'),0,0,'a\n\nb\n  \nc');
add('نصوص','تنظيف المسافات الزائدة',a=>a.replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').trim(),0,0,'  a    b   \n   c  ');
add('نصوص','ترقيم الأسطر',a=>a.split('\n').map((l,i)=>`${i+1}. ${l}`).join('\n'),0,0,'تفاحة\nموز\nبرتقال');
add('نصوص','إزالة التشكيل',a=>a.replace(/[\u064B-\u065F\u0670]/g,''),0,0,'مَرْحَبًا بِكُمْ');
add('نصوص','إزالة التطويل (ـ)',a=>a.replace(/\u0640/g,''),0,0,'مرحبـــا');
add('نصوص','أرقام عربية ⇄ إنجليزية',a=>/[0-9]/.test(a)?a.replace(/[0-9]/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]):a.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),0,0,'سنة 2026');
add('نصوص','إحصائيات النص',a=>{const w=wd(a),f={};w.forEach(x=>{x=x.toLowerCase();f[x]=(f[x]||0)+1});const top=Object.entries(f).sort((x,y)=>y[1]-x[1]).slice(0,5).map(([k,v])=>`${k} (${v})`).join('، ');return `الأحرف: ${a.length}\nبدون مسافات: ${a.replace(/\s/g,'').length}\nالكلمات: ${w.length}\nالأسطر: ${a?a.split('\n').length:0}\nالجمل: ${(a.match(/[.!?؟]+/g)||[]).length}\nوقت القراءة: ~${Math.max(1,Math.round(w.length/200))} دقيقة\nأكثر الكلمات: ${top||'-'}`},0,0,'this is a test. this is only a test');
add('نصوص','استخراج الإيميلات',a=>(a.match(/[\w.+-]+@[\w-]+\.[\w.-]+/g)||['لا يوجد']).join('\n'),0,0,'contact a@b.com or x.y@z.org');
add('نصوص','استخراج الروابط',a=>(a.match(/https?:\/\/[^\s"'<>]+/g)||['لا يوجد']).join('\n'),0,0,'see https://a.com/x and http://b.org');
add('نصوص','استخراج الأرقام',a=>(a.match(/-?\d+(?:[.,]\d+)?/g)||['لا يوجد']).join('\n'),0,0,'عندي 3 تفاح و 12.5 كيلو');
add('نصوص','بحث واستبدال',(a,b)=>{const i=b.indexOf('=>');if(i<0)throw 0;return a.split(b.slice(0,i)).join(b.slice(i+2))},0,'القديم=>الجديد','a cat and a cat','cat=>dog');
add('نصوص','تكرار النص',(a,b)=>Array(Math.min(500,Math.max(1,num(b)))).fill(a).join('\n'),0,'عدد المرات','سلام','3');
add('نصوص','نص تجريبي (Lorem)',a=>{const w='lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud'.split(' ');return Array.from({length:Math.min(20,num(a||3))},()=>{const s=Array.from({length:45},()=>w[Math.floor(Math.random()*w.length)]).join(' ');return s[0].toUpperCase()+s.slice(1)+'.'}).join('\n\n')},'عدد الفقرات',0,'2');
add('نصوص','هل النص متماثل؟',a=>{const s=[...a.toLowerCase()].filter(c=>/[\p{L}\p{N}]/u.test(c)).join('');return s&&s===[...s].reverse().join('')?'نعم، متماثل ✓':'لا، غير متماثل'},0,0,'A man a plan a canal Panama');
add('نصوص','تحويل إلى Slug',a=>a.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g,'').replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-|-$/g,''),0,0,'Hello World! My Page');
add('نصوص','camelCase',a=>wd(a.toLowerCase()).map((x,i)=>i?x[0].toUpperCase()+x.slice(1):x).join(''),0,0,'hello big world');
add('نصوص','snake_case',a=>wd(a.toLowerCase()).join('_'),0,0,'Hello Big World');
add('نصوص','kebab-case',a=>wd(a.toLowerCase()).join('-'),0,0,'Hello Big World');
add('نصوص','نص → ثنائي (Binary)',a=>[...new TextEncoder().encode(a)].map(b=>b.toString(2).padStart(8,'0')).join(' '),0,0,'Hi');
add('نصوص','ثنائي → نص',a=>new TextDecoder().decode(Uint8Array.from(a.trim().split(/\s+/),b=>parseInt(b,2))),'أرقام ثنائية',0,'01001000 01101001');
add('نصوص','نص → Hex',a=>[...new TextEncoder().encode(a)].map(b=>b.toString(16).padStart(2,'0')).join(' '),0,0,'Hello');
add('نصوص','Hex → نص',a=>new TextDecoder().decode(Uint8Array.from(a.trim().split(/[\s,]+/),h=>parseInt(h,16))),'Hex',0,'48 65 6c 6c 6f');
add('نصوص','نص → مورس',a=>a.toUpperCase().split('').map(c=>c===' '?'/':MC[c]||'').filter(Boolean).join(' '),'نص إنجليزي',0,'SOS HELP');
add('نصوص','مورس → نص',a=>a.trim().split(' ').map(c=>c==='/'?' ':MR[c]||'?').join(''),'رموز مورس',0,'... --- ...');
add('نصوص','ROT13',a=>a.replace(/[a-z]/gi,c=>String.fromCharCode((c<='Z'?90:122)>=(c=c.charCodeAt(0)+13)?c:c-26)),0,0,'Hello');
add('نصوص','شفرة قيصر',(a,b)=>{const k=((num(b)%26)+26)%26;return a.replace(/[a-z]/gi,c=>{const s=c<='Z'?65:97;return String.fromCharCode((c.charCodeAt(0)-s+k)%26+s)})},0,'الإزاحة (رقم)','Hello','3');
add('نصوص','اختصار الأحرف الأولى',a=>wd(a).map(w=>w[0]).join('').toUpperCase(),0,0,'portable document format');
add('نصوص','عدّ تكرار كلمة',(a,b)=>{if(!b)throw 0;return a.split(b).length-1+' مرة'},0,'الكلمة','the cat and the dog','the');
/* ترميز */
add('ترميز','Base64 ترميز',B64E,0,0,'مرحبا');
add('ترميز','Base64 فك',B64D,'Base64',0,'2YXYsdit2KjYpw==');
add('ترميز','ترميز URL',a=>encodeURIComponent(a),0,0,'a b&c=د');
add('ترميز','فك ترميز URL',a=>decodeURIComponent(a),0,0,'a%20b%26c');
add('ترميز','HTML Escape',a=>a.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),0,0,'<b class="x">hi</b>');
add('ترميز','HTML Unescape',a=>a.replace(/&(amp|lt|gt|quot|#39);/g,(m,e)=>({amp:'&',lt:'<',gt:'>',quot:'"','#39':"'"}[e])),0,0,'&lt;b&gt;hi&lt;/b&gt;');
add('ترميز','تنسيق JSON',a=>JSON.stringify(JSON.parse(a),null,2),'JSON',0,'{"a":1,"b":[1,2]}');
add('ترميز','تصغير JSON',a=>JSON.stringify(JSON.parse(a)),'JSON',0,'{ "a": 1,\n "b": [1, 2] }');
add('ترميز','فحص صحة JSON',a=>{try{JSON.parse(a);return 'JSON صالح ✓'}catch(e){return 'غير صالح: '+e.message}},'JSON',0,'{"a":}');
add('ترميز','ترتيب مفاتيح JSON',a=>JSON.stringify(sk(JSON.parse(a)),null,2),'JSON',0,'{"b":1,"a":2}');
add('ترميز','SHA-1',a=>shaH('SHA-1',a),0,0,'hello');
add('ترميز','SHA-256',a=>shaH('SHA-256',a),0,0,'hello');
add('ترميز','SHA-512',a=>shaH('SHA-512',a),0,0,'hello');
add('ترميز','مولّد UUID',a=>Array.from({length:Math.min(50,num(a||1))},()=>crypto.randomUUID()).join('\n'),'العدد',0,'3');
add('ترميز','فك JWT',a=>{const p=a.trim().split('.');if(p.length<2)throw 0;return p.slice(0,2).map(x=>JSON.stringify(JSON.parse(B64D(x)),null,2)).join('\n\n')},'JWT',0,'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.x');
add('ترميز','Unicode Escape',a=>[...a].map(c=>c.charCodeAt(0)>127?'\\u'+c.charCodeAt(0).toString(16).padStart(4,'0'):c).join(''),0,0,'مرحبا');
/* أرقام */
add('أرقام','تحويل بين الأنظمة العددية',(a,b)=>{const p=b.trim().split(/\s+/).map(Number);if(!(p[0]>=2&&p[0]<=36&&p[1]>=2&&p[1]<=36))throw 0;const n=parseInt(a.trim(),p[0]);if(isNaN(n))throw 0;return n.toString(p[1]).toUpperCase()},'الرقم','من أساس إلى أساس','255','10 16');
add('أرقام','أرقام رومانية ⇄ عادية',a=>{const s=a.trim();if(/^\d+$/.test(s)){let n=+s;if(n<1||n>3999)throw 0;return [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].reduce((r,[v,l])=>{while(n>=v){r+=l;n-=v}return r},'')}const m={I:1,V:5,X:10,L:50,C:100,D:500,M:1000},u=s.toUpperCase();let r=0;for(let i=0;i<u.length;i++){const c=m[u[i]],d=m[u[i+1]];if(!c)throw 0;r+=d>c?-c:c}return String(r)},'رقم أو رومانية',0,'1994');
add('أرقام','حاسبة النسبة المئوية',(a,b)=>{const x=num(a),p=num(b);return `${fx(p)}% من ${fx(x)} = ${fx(x*p/100)}\n${fx(x)} هي ${fx(x/p*100)}% من ${fx(p)}\nزيادة ${fx(p)}%: ${fx(x*(1+p/100))}\nنقص ${fx(p)}%: ${fx(x*(1-p/100))}`},'الرقم','النسبة','200','15');
add('أرقام','إحصاء قائمة أرقام',a=>{const n=parts(a);if(!n.length)throw 0;const s=n.reduce((x,y)=>x+y,0),r=[...n].sort((x,y)=>x-y),m=r.length%2?r[(r.length-1)/2]:(r[r.length/2-1]+r[r.length/2])/2;return `العدد: ${n.length}\nالمجموع: ${fx(s)}\nالمتوسط: ${fx(s/n.length)}\nالوسيط: ${fx(m)}\nأصغر: ${fx(r[0])}\nأكبر: ${fx(r[r.length-1])}`},'أرقام بينها مسافة أو فاصلة',0,'4 8 15 16 23 42');
add('أرقام','عدد أولي وتحليل العوامل',a=>{let n=Math.floor(num(a));if(n<2)throw 0;const o=n,f=[];for(let p=2;p*p<=n;p++)while(n%p===0){f.push(p);n/=p}if(n>1)f.push(n);return f.length===1?`${o} عدد أولي ✓`:`${o} ليس أوليًا\nالعوامل: ${f.join(' × ')}`},'رقم',0,'360');
add('أرقام','ق.م.أ و م.م.أ',a=>{const n=parts(a).map(Math.floor);if(n.length<2)throw 0;const g=(x,y)=>y?g(y,x%y):x;return `القاسم المشترك الأكبر: ${n.reduce(g)}\nالمضاعف المشترك الأصغر: ${n.reduce((x,y)=>x/g(x,y)*y)}`},'أرقام',0,'12 18 24');
add('أرقام','المضروب (Factorial)',a=>{const n=Math.floor(num(a));if(n<0||n>170)throw 0;let r=1n;for(let i=2n;i<=BigInt(n);i++)r*=i;return r.toString()},'رقم',0,'20');
add('أرقام','رقم عشوائي',(a,b)=>{const lo=Math.ceil(num(a)),hi=Math.floor(num(b));return String(lo+Math.floor(Math.random()*(hi-lo+1)))},'الحد الأدنى','الحد الأعلى','1','100');
add('أرقام','آلة حاسبة',a=>{const s=a.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/×/g,'*').replace(/÷/g,'/').replace(/\^/g,'**');if(!/^[0-9+\-*/().%\s]*$/.test(s))throw 0;const r=Function('"use strict";return ('+s+')')();if(!isFinite(r))throw 0;return String(+r.toFixed(10))},'العملية',0,'(12+8)*3/4');
add('أرقام','تبسيط الكسور',(a,b)=>{const x=Math.floor(num(a)),y=Math.floor(num(b));if(!y)throw 0;const g=(p,q)=>q?g(q,p%q):Math.abs(p),d=g(x,y);return `${x/d}/${y/d}\n= ${fx(x/y,6)}`},'البسط','المقام','18','24');
add('أرقام','تنسيق الرقم بفواصل',a=>num(a).toLocaleString('en-US',{maximumFractionDigits:10}),'رقم',0,'1234567.891');
/* تاريخ */
add('تاريخ ووقت','Timestamp → تاريخ',a=>{let n=num(a);if(n<1e11)n*=1000;const d=new Date(n);return `${d.toISOString()}\n${d.toLocaleString('ar-EG')}`},'Unix timestamp',0,'1700000000');
add('تاريخ ووقت','تاريخ → Timestamp',a=>{const d=new Date(a.trim());if(isNaN(d))throw 0;return `${Math.floor(d/1000)} (ثواني)\n${+d} (مللي ثانية)`},'YYYY-MM-DD',0,'2026-01-01');
add('تاريخ ووقت','الفرق بين تاريخين',(a,b)=>{const x=new Date(a.trim()),y=new Date(b.trim());if(isNaN(x)||isNaN(y))throw 0;const d=Math.abs(Math.round((y-x)/864e5));return `${d} يوم\n≈ ${fx(d/7,1)} أسبوع\n≈ ${fx(d/30.44,1)} شهر\n≈ ${fx(d/365.25,2)} سنة`},'من (YYYY-MM-DD)','إلى (YYYY-MM-DD)','2026-01-01','2026-12-31');
add('تاريخ ووقت','حاسبة العمر',a=>{const b=new Date(a.trim());if(isNaN(b))throw 0;const n=new Date();let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),d=n.getDate()-b.getDate();if(d<0){m--;d+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}return `${y} سنة و ${m} شهر و ${d} يوم\nإجمالي الأيام: ${Math.floor((n-b)/864e5)}`},'تاريخ الميلاد (YYYY-MM-DD)',0,'1995-05-20');
add('تاريخ ووقت','إضافة أيام لتاريخ',(a,b)=>{const d=new Date(a.trim());if(isNaN(d))throw 0;d.setDate(d.getDate()+num(b));return d.toISOString().slice(0,10)+'\n'+d.toLocaleDateString('ar-EG',{weekday:'long',year:'numeric',month:'long',day:'numeric'})},'التاريخ','عدد الأيام (يقبل سالب)','2026-01-01','45');
add('تاريخ ووقت','معرفة اليوم من التاريخ',a=>{const d=new Date(a.trim());if(isNaN(d))throw 0;return d.toLocaleDateString('ar-EG',{weekday:'long'})},'YYYY-MM-DD',0,'2026-12-12');
add('تاريخ ووقت','التاريخ الهجري',a=>{const d=a.trim()?new Date(a.trim()):new Date();if(isNaN(d))throw 0;return new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura',{dateStyle:'full'}).format(d)},'التاريخ الميلادي (فارغ = اليوم)',0,'');
/* ألوان */
add('ألوان','HEX → RGB',a=>{const c=hexRgb(a);return `rgb(${c.join(', ')})\n${rgbHex(...c)}`},'#FF8800',0,'#FF8800');
add('ألوان','RGB → HEX',a=>{const n=parts(a);if(n.length<3)throw 0;return rgbHex(...n)},'255 136 0',0,'255 136 0');
add('ألوان','HEX → HSL',a=>{const [r,g,b]=hexRgb(a).map(v=>v/255),mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2;let h=0,s=0;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=(mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4)*60}return `hsl(${Math.round(h)}, ${Math.round(s*100)}%, ${Math.round(l*100)}%)`},'#FF8800',0,'#FF8800');
add('ألوان','تباين الألوان (WCAG)',(a,b)=>{const x=lum(hexRgb(a)),y=lum(hexRgb(b)),r=(Math.max(x,y)+.05)/(Math.min(x,y)+.05);return `النسبة ${r.toFixed(2)}:1\nنص عادي AA: ${r>=4.5?'✓':'✗'}  AAA: ${r>=7?'✓':'✗'}\nنص كبير AA: ${r>=3?'✓':'✗'}`},'لون النص','لون الخلفية','#FFFFFF','#777777');
add('ألوان','لون عشوائي',()=>rgbHex(...[0,0,0].map(()=>Math.random()*256)),false);
add('ألوان','تفتيح / تغميق لون',(a,b)=>{const p=num(b)/100;return rgbHex(...hexRgb(a).map(v=>p>=0?v+(255-v)*p:v*(1+p)))},'#336699','نسبة (+30 أو -30)','#336699','30');
/* مالية وصحة */
add('مالية وصحة','القسط الشهري للقرض',(a,b)=>{const P=num(a),[rt,yr]=parts(b),r=rt/1200,n=yr*12,m=r?P*r/(1-(1+r)**-n):P/n;return `القسط الشهري: ${fx(m)}\nالإجمالي: ${fx(m*n)}\nإجمالي الفوائد: ${fx(m*n-P)}`},'مبلغ القرض','الفائدة% ثم السنوات','100000','12 5');
add('مالية وصحة','تقسيم الفاتورة والإكرامية',(a,b)=>{const B=num(a),[t,p]=parts(b),tip=B*t/100;return `الإكرامية: ${fx(tip)}\nالإجمالي: ${fx(B+tip)}\nنصيب الفرد: ${fx((B+tip)/(p||1))}`},'قيمة الفاتورة','الإكرامية% ثم عدد الأشخاص','450','10 4');
add('مالية وصحة','ضريبة القيمة المضافة',(a,b)=>{const x=num(a),r=num(b);return `الصافي: ${fx(x)}\nالضريبة: ${fx(x*r/100)}\nالإجمالي: ${fx(x*(1+r/100))}\nلو كان المبلغ شامل الضريبة، الصافي: ${fx(x/(1+r/100))}`},'المبلغ','النسبة%','1000','14');
add('مالية وصحة','حاسبة الخصم',(a,b)=>{const x=num(a),d=num(b);return `بعد الخصم: ${fx(x*(1-d/100))}\nالتوفير: ${fx(x*d/100)}`},'السعر','الخصم%','800','25');
add('مالية وصحة','الفائدة المركبة',(a,b)=>{const P=num(a),[r,y,n=12]=parts(b),A=P*(1+r/100/n)**(n*y);return `القيمة النهائية: ${fx(A)}\nالأرباح: ${fx(A-P)}`},'المبلغ','الفائدة% ثم السنوات ثم مرات التركيب سنويًا','10000','8 5 12');
add('مالية وصحة','مؤشر كتلة الجسم BMI',(a,b)=>{const w=num(a),h=num(b)/100,v=w/(h*h);return `BMI = ${v.toFixed(1)}\n${v<18.5?'نحافة':v<25?'وزن طبيعي':v<30?'وزن زائد':'سمنة'}`},'الوزن (كجم)','الطول (سم)','70','175');
add('مالية وصحة','حاسبة الزكاة',a=>{const x=num(a);return `الزكاة (2.5%): ${fx(x*.025)}\nالباقي: ${fx(x*.975)}\nتنبيه: تجب إذا بلغ المال النصاب ومرّ عليه الحول.`},'المبلغ',0,'50000');
add('مالية وصحة','السعرات اليومية (BMR)',(a,b)=>{const w=num(a),p=b.trim().split(/\s+/),h=num(p[0]),age=num(p[1]),f=/^(f|أ)/i.test(p[2]||''),r=10*w+6.25*h-5*age+(f?-161:5);return `السعرات الأساسية: ${Math.round(r)}\nنشاط خفيف: ${Math.round(r*1.375)}\nنشاط متوسط: ${Math.round(r*1.55)}\nنشاط عالٍ: ${Math.round(r*1.725)}`},'الوزن (كجم)','الطول العمر الجنس (m أو f)','70','175 30 m');
add('مالية وصحة','احتياج الماء اليومي',a=>`${fx(num(a)*35/1000,1)} لتر يوميًا (تقريبي)`,'الوزن (كجم)',0,'70');
/* مولدات */
add('مولدات','مولّد كلمات مرور',a=>{const n=Math.min(128,Math.max(4,num(a||16))),s='abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!@#$%^&*-_?',r=new Uint32Array(n);crypto.getRandomValues(r);return [...r].map(v=>s[v%s.length]).join('')},'الطول',0,'16');
add('مولدات','مولّد PIN',a=>{const n=Math.min(12,Math.max(3,num(a||6))),r=new Uint32Array(n);crypto.getRandomValues(r);return [...r].map(v=>v%10).join('')},'عدد الأرقام',0,'6');
add('مولدات','رمي النرد',(a,b)=>{const s=Math.max(2,num(a||6)),c=Math.min(20,num(b||1)),r=Array.from({length:c},()=>1+Math.floor(Math.random()*s));return r.join(' , ')+(c>1?`\nالمجموع: ${r.reduce((x,y)=>x+y)}`:'')},'عدد أوجه النرد','عدد الرميات','6','2');
add('مولدات','صورة أم كتابة',()=>Math.random()<.5?'صورة':'كتابة',false);
add('مولدات','اختيار عشوائي من قائمة',a=>{const l=a.split('\n').filter(x=>x.trim());if(!l.length)throw 0;return l[Math.floor(Math.random()*l.length)]},'كل اسم في سطر',0,'أحمد\nمحمد\nسارة');
add('مولدات','تقسيم فرق عشوائيًا',(a,b)=>{const l=shuf(a.split('\n').filter(x=>x.trim())),n=Math.max(2,num(b||2)),t=Array.from({length:n},()=>[]);l.forEach((x,i)=>t[i%n].push(x));return t.map((x,i)=>`الفريق ${i+1}: ${x.join('، ')}`).join('\n')},'كل اسم في سطر','عدد الفرق','أحمد\nمحمد\nسارة\nعلي\nمنى','2');
/* وحدات */
Object.keys(UN).forEach(k=>T.push({c:'وحدات',n:'محوّل '+k,f:'unit:'+k}));
/* ملفات و QR */
[['file:hash','بصمة الملف (SHA)'],['file:b64','ملف إلى Base64'],['file:info','معلومات الصورة'],['file:exif','إزالة EXIF والموقع من الصورة'],['file:kb','تصغير الصورة لحجم محدد (KB)']].forEach(([f,n])=>T.push({c:'ملفات',n,f}));
T.push({c:'مولدات',n:'مولّد رمز QR',f:'qr'});
if(typeof module!=='undefined')module.exports={T,UN,UD,unitConv};
