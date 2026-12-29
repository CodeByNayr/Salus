const KEY='salus_db_v1';
const THEME='salus_theme';
const SESSION='salus_session';
const theme=()=>localStorage.getItem(THEME)||'system';
const applyTheme=t=>{if(t==='system')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t};
applyTheme(theme());
let db=JSON.parse(localStorage.getItem(KEY)||'null');
let S={user:null,view:'signin',tab:'',flt:{min:'',max:'',spec:'',sort:'price-asc'},edit:null,rstep:0,remail:''};
const $=s=>document.querySelector(s);
const save=()=>localStorage.setItem(KEY,JSON.stringify(db));
const uid=()=>Math.random().toString(36).slice(2,10);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const peso=n=>'₱'+Number(n).toLocaleString();
const MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const pad=n=>String(n).padStart(2,'0');
const ds=n=>`${n.getFullYear()}-${pad(n.getMonth()+1)}-${pad(n.getDate())}`;
const nowKey=()=>{const n=new Date();return ds(n)+pad(n.getHours())+':'+pad(n.getMinutes())};
const dim=(y,m)=>new Date(y||2000,m,0).getDate();
const longD=d=>{const[y,m,x]=d.split('-').map(Number);return`${MON[m-1]} ${x}, ${y}`};
const tm=t=>{const[h,i]=t.split(':').map(Number);return`${h%12||12}:${pad(i)} ${h<12?'AM':'PM'}`};
const when=(d,t)=>`${longD(d)}, ${tm(t)}`;
/* ---- Grid pickers (v1.06): replace native selects and date inputs ---- */
const sv=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const ICON={video:sv('<rect x="3" y="6" width="12" height="12" rx="2.5"/><path d="M15 10.5l6-3.5v10l-6-3.5"/>'),audio:sv('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 15h3v5H4zM17 15h3v5h-3z"/>')};
ICON.fire='<svg class="fire" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M12 2c1 4 6 6.5 6 12a6 6 0 0 1-12 0c0-2.500 1-4.500 2.500-6 0 2 1 3 2 3.500C10 8 10.500 5 12 2z"/></svg>';
const TICO={system:sv('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),light:sv('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/>'),dark:sv('<path d="M20 14.5A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>')};
const specHtml=x=>(x==='General Medicine'?ICON.fire:'')+esc(x);
const CHK=sv('<path d="M5 12.5l4.5 4.5L19 7.5"/>').replace('width="22" height="22"','width="18" height="18" class="ck"');
const CH=sv('<path d="M6 9l6 6 6-6"/>').replace('width="22" height="22"','width="18" height="18" class="chev"');
const GENDER={t:'grid',title:'Gender',cols:2,ph:'Select gender',opts:['Male','Female','Other','Prefer not to say'].map(g=>[g,g])};
const MODE={t:'grid',title:'Session type',cols:2,opts:[['video','Video session','Face to face over camera','video'],['audio','Audio session','Voice only, uses less data','audio']]};
const SORT={t:'grid',title:'Sort by',cols:2,opts:[['price-asc','Price: Low to High'],['price-desc','Price: High to Low'],['name','Name: A-Z'],['spec','Specialty'],['soon','Soonest Available']]};
/* ---- Concern search (v1.08). Order = priority when a concern fits several specialties ---- */
const CONCERNS=[
['Nephrology','Kidney|Kidney function|Kidney stones|Dialysis'],
['Hematology','Blood|Bone marrow|Blood disorders|Anemia'],
['Dermatology','Skin|Hair|Scalp|Nails|Sweat glands|Oil glands|Skin infections|Acne|Rashes'],
['Cardiology','Heart|Arteries|Veins|Capillaries|Heart valves|Heart rhythm|Blood circulation|High blood pressure'],
['ENT','Ear|Nose|Throat|Sinuses|Tonsils|Adenoids|Voice box|Larynx|Pharynx|Vocal cords'],
['Endocrinology','Thyroid|Hormones|Parathyroid|Pituitary gland|Adrenal glands|Hypothalamus|Diabetes|Metabolism'],
['Gastroenterology','Stomach|Digestion|Mouth|Esophagus|Intestine|Colon|Rectum|Anus|Liver|Gallbladder|Bile ducts|Pancreas'],
['Neurology','Brain|Spinal cord|Nerves|Headache|Migraine|Seizures'],
['Nutrition and Dietetics','Nutrition|Diet|Meal planning|Weight management|Vitamins|Nutrient deficiency'],
['Obstetrics and Gynecology','Pregnancy|Childbirth|Menstruation|Uterus|Ovaries|Fallopian tubes|Cervix|Vagina|Vulva|Placenta|Female breast'],
['Ophthalmology','Eyes|Vision|Cornea|Retina|Iris|Pupil|Lens|Optic nerve|Eyelids|Conjunctiva|Tear glands|Eye muscles'],
['Urology','Urinary bladder|Ureters|Urethra|Prostate|Testes|Epididymis|Penis|Seminal vesicles|Male reproductive|Kidney|Kidney stones'],
['Orthopedics','Bones|Joints|Muscles|Ligaments|Tendons|Cartilage|Spine|Back pain|Shoulder|Arm|Hand|Hip|Leg|Foot'],
['Pediatrics','Child health|Newborn|Infant development|Child growth|Vaccination|Childhood infections'],
['Psychiatry','Mental health|Mood|Anxiety|Depression|Bipolar disorder|Schizophrenia|Behavior|Sleep problems'],
['Pulmonology','Lungs|Breathing|Cough|Asthma|Bronchi|Trachea|Alveoli|Pleura|Diaphragm|Airways'],
['Oncology','Cancer|Tumor'],
['Rheumatology','Autoimmune disease|Connective tissue|Arthritis|Joints'],
['Infectious Disease','Infection|Bacterial infection|Viral infection|Fungal infection|Parasites'],
['Allergology and Immunology','Allergy|Immune system'],
['Geriatrics','Older adults|Elderly care'],
['Dentistry','Teeth|Tooth|Gums|Oral health'],
['General Surgery','Surgery consultation|Hernia'],
['Neurosurgery','Brain surgery|Spine surgery'],
['Pain Medicine','Pain|Chronic pain'],
['Physical Medicine and Rehabilitation','Rehabilitation|Mobility|Physical therapy'],
['General Medicine','General checkup|Fever|Flu|Chronic disease|Heart|Lungs|Kidney|Liver|Blood|Common infections']];
const words=t=>t.toLowerCase().match(/[a-z]+/g)||[];
function findConcerns(q){const w=words(q);
 const all=CONCERNS.flatMap(([sp,l])=>l.split('|').map(t=>[t,sp]));if(!w.length)return q.trim()?[]:all;
 const rank=([t])=>{const tw=words(t);if(tw.join(' ')===w.join(' '))return 0;if(w.every(a=>tw.some(b=>b.startsWith(a))))return 1;return tw.every(b=>w.includes(b))?2:9};
 return all.map(x=>[rank(x),x]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
const URGENT=/chest pain|breath|stroke|bleeding|unconscious|consciousness|faint/i;
const conList=q=>{const l=findConcerns(q);return (URGENT.test(q)?'<div class="note" role="alert">Chest pain, severe difficulty breathing, stroke symptoms, severe bleeding or loss of consciousness need emergency care now. Do not wait for an online session.</div>':'')+(l.length?`<div class="grid">${l.map(([t,sp])=>`<button type="button" class="opt" data-act="pcon" data-v="${esc(t+'~'+sp)}"><span class="ot"><b>${esc(t)}</b><small>${esc(sp)}</small></span></button>`).join('')}</div>`:'<div class="empty">No matching concern.</div>')};
function drawConcern(){return pkHead('Concern','Search to select a specialty')+`<div class="pk-body"><input id="con-q" type="search" placeholder="e.g. Kidney" aria-label="Search concern" autocomplete="off" enterkeyhint="done"><div class="mu" id="con-pick" role="status"></div><div id="con-list">${conList('')}</div></div>`}
function setConcern(concern,spec){const f=PK.w.closest('form'),sp=f.querySelector('input[name=spec]'),set=(i,v,t)=>{i.value=v;const e=i.closest('.pk').querySelector('.pv');e.textContent=t;e.classList.toggle('ph',t==='Search a concern')};
 set(PK.inp,concern,concern||'Search a concern');set(sp,spec,spec||'All');H.filter(Object.fromEntries(new FormData(f)))}
function typeConcern(q){const m=words(q).join('').length>1?findConcerns(q)[0]:null;
 setConcern(m?m[0]:PK.old[0],m?m[1]:PK.old[1]);$('#con-list').innerHTML=conList(q);
 $('#con-pick').textContent=m?'Specialty selected: '+m[1]:''}
const PKD=$('#picker');let PK=null,PKC=0;
function pk(label,n,val,cfg){const id='pk'+(++PKC);let txt='';
 if(cfg.t==='slot'){const x=cfg.slots.find(x=>x[0]===val);txt=x?when(x[1],x[2]):''}else if(cfg.t==='concern'){txt=val||''}else{const o=cfg.opts.find(o=>o[0]===val);txt=o?o[1]:''}
 return `<div class="pk" data-cfg="${esc(JSON.stringify(cfg))}"><label for="${id}">${label}</label><input type="hidden" name="${n}" value="${esc(val)}"><button type="button" id="${id}" class="pkb" data-act="pick" aria-haspopup="dialog"><span class="pv ${txt?'':'ph'}">${esc(txt||cfg.ph||'Select')}</span>${CH}</button></div>`}
function dpk(label,n,val,id){const[y,m,d]=val?val.split('-').map(Number):[];
 return `<div class="pk" data-cfg='{"t":"date","title":"${label}"}'><label>${label}</label><input type="hidden" id="${id}" name="${n}" value="${esc(val)}"><div class="pkd3">${[['m','Month',m?MON[m-1].slice(0,3):''],['d','Day',d||''],['y','Year',y||'']].map(([k,l,v])=>`<button type="button" class="pkb" data-act="pick" data-step="${k}" data-l="${l}" aria-haspopup="dialog" aria-label="${label}: ${l}"><span class="pv ${v?'':'ph'}">${v||l}</span>${CH}</button>`).join('')}</div></div>`}
const pkHead=(t,s='')=>`<div class="pk-head"><div><h3 id="pk-title">${t}</h3>${s?`<div class="mu">${s}</div>`:''}</div><button type="button" class="ghost x" data-act="pclose" aria-label="Close">✕</button></div>`;
function pkSet(v,txt){const{w,inp}=PK;inp.value=v;const s=w.querySelector('.pv');if(s){s.textContent=txt;s.classList.remove('ph')}['input','change'].forEach(n=>inp.dispatchEvent(new Event(n,{bubbles:true})))}
function pkDate(){const{w,inp,t}=PK;inp.value=t.y&&t.m&&t.d?`${t.y}-${pad(t.m)}-${pad(t.d)}`:'';
 w.querySelectorAll('[data-step]').forEach(b=>{const k=b.dataset.step,v=t[k],sp=b.querySelector('.pv');sp.textContent=v?(k==='m'?MON[v-1].slice(0,3):v):b.dataset.l;sp.classList.toggle('ph',!v)});
 ['input','change'].forEach(n=>inp.dispatchEvent(new Event(n,{bubbles:true})))}
function drawGrid(){const{cfg,inp}=PK;
 return pkHead(cfg.title)+`<div class="pk-body"><div class="grid g${cfg.cols||2}">${cfg.opts.map((o,i)=>{const on=o[0]===inp.value;return `<button type="button" class="opt ${on?'on':''} ${o[3]?'ic':''}" data-act="pv" data-v="${i}" aria-pressed="${on}">${o[3]?`<span class="oi">${ICON[o[3]]}</span>`:''}<span class="ot"><b>${cfg.title==='Specialty'?specHtml(o[1]):esc(o[1])}</b>${o[2]?`<small>${esc(o[2])}</small>`:''}</span>${on?CHK:''}</button>`}).join('')}</div></div>`}
function drawDate(){const{t,step}=PK,n=new Date(),cy=n.getFullYear(),cm=n.getMonth()+1,cd=n.getDate();
 const tabs=[['m','Month',t.m?MON[t.m-1]:'—'],['d','Day',t.d||'—'],['y','Year',t.y||'—']].map(([k,l,v])=>`<button type="button" class="ptab ${step===k?'on':''}" data-act="pstep" data-v="${k}" aria-pressed="${step===k}"><small>${l}</small><b>${v}</b></button>`).join('');
 let g;
 if(step==='m')g=`<div class="grid g3">${MON.map((x,i)=>{const m=i+1;return `<button type="button" class="opt c ${t.m===m?'on':''}" data-act="pset" data-v="${m}" ${t.y===cy&&m>cm?'disabled':''}>${x}</button>`}).join('')}</div>`;
 else if(step==='d'){const N=t.m?dim(t.y,t.m):31;g=`<div class="grid g7">${Array.from({length:N},(_,i)=>i+1).map(d=>`<button type="button" class="opt c ${t.d===d?'on':''}" data-act="pset" data-v="${d}" ${t.y===cy&&t.m===cm&&d>cd?'disabled':''}>${d}</button>`).join('')}</div>`}
 else{const ys=Array.from({length:12},(_,i)=>PK.yp-i).filter(y=>y>=1900);
  g=`<div class="ynav"><button type="button" class="ico" data-act="pyp" data-v="-12" aria-label="Earlier years" ${PK.yp-12<1911?'disabled':''}>${sv('<path d="M15 6l-6 6 6 6"/>')}</button><b>${ys[0]} – ${ys[ys.length-1]}</b><button type="button" class="ico" data-act="pyp" data-v="12" aria-label="Later years" ${PK.yp>=cy?'disabled':''}>${sv('<path d="M9 6l6 6-6 6"/>')}</button></div><div class="grid g4">${ys.map(y=>`<button type="button" class="opt c ${t.y===y?'on':''}" data-act="pset" data-v="${y}">${y}</button>`).join('')}</div>`}
 const sub=t.y&&t.m&&t.d?longD(`${t.y}-${pad(t.m)}-${pad(t.d)}`):'Select month, day and year';
 return pkHead(PK.cfg.title,sub)+`<div class="ptabs" role="group" aria-label="Date part">${tabs}</div><div class="pk-body">${g}</div>`}
function drawSlot(){const{cfg,inp}=PK,dates=[...new Set(cfg.slots.map(s=>s[1]))],times=cfg.slots.filter(s=>s[1]===PK.sd);
 const chip=d=>{const[y,m,x]=d.split('-').map(Number),wd=new Date(y,m-1,x).toLocaleDateString('en-US',{weekday:'short'}),on=d===PK.sd;return `<button type="button" class="opt dch ${on?'on':''}" data-act="psd" data-v="${d}" aria-pressed="${on}"><small>${wd}</small><b>${x}</b><small>${MON[m-1].slice(0,3)}</small></button>`};
 return pkHead(cfg.title,'Pick a date, then a time')+`<div class="pk-body"><div class="pk-sec">Date</div><div class="grid g4">${dates.map(chip).join('')}</div><div class="pk-sec">Times on ${longD(PK.sd)}</div><div class="grid g3">${times.map(s=>{const on=s[0]===inp.value;return `<button type="button" class="opt c ${on?'on':''}" data-act="pst" data-v="${s[0]}" aria-pressed="${on}">${tm(s[2])}</button>`}).join('')}</div></div>`}
function pkDraw(){if(PK.cfg.t==='concern'){PKD.innerHTML=drawConcern();PKD.setAttribute('aria-labelledby','pk-title');return}PKD.innerHTML=PK.cfg.t==='date'?drawDate():PK.cfg.t==='slot'?drawSlot():drawGrid();PKD.setAttribute('aria-labelledby','pk-title');const f=PKD.querySelector('.opt.on')||PKD.querySelector('.opt:not(:disabled)');if(f)f.focus()}
function openPick(v,b){const w=b.closest('.pk'),cfg=JSON.parse(w.dataset.cfg),inp=w.querySelector('input[type=hidden]'),cy=new Date().getFullYear();
 PK={w,cfg,inp,step:b.dataset.step};
 if(cfg.t==='date'){const t=w._p||(inp.value?Object.fromEntries(inp.value.split('-').map((x,i)=>['ymd'[i],+x])):{});w._p=t;PK.t=t;PK.yp=Math.max(1911,t.y?Math.min(cy,t.y+5):cy-12)}
 if(cfg.t==='slot')PK.sd=(cfg.slots.find(s=>s[0]===inp.value)||cfg.slots[0])[1];
 if(cfg.t==='concern')PK.old=[inp.value,w.closest('form').querySelector('input[name=spec]').value];
 pkDraw();PKD.showModal();if(cfg.t==='concern')$('#con-q').focus()}
const PKA={pcon(v){const[t,sp]=v.split('~');setConcern(t,sp);PKD.close()},pick:openPick,pclose(){PKD.close()},
 pv(i){const o=PK.cfg.opts[+i];pkSet(o[0],o[1]);PKD.close()},
 pstep(k){PK.step=k;pkDraw()},
 pset(v){const t=PK.t,k=PK.step,n=new Date(),cy=n.getFullYear(),cm=n.getMonth()+1,cd=n.getDate();t[k]=+v;
  if(t.y===cy&&t.m>cm){t.m=0;t.d=0}
  if(t.m&&t.d&&t.d>dim(t.y,t.m))t.d=0;
  if(t.y===cy&&t.m===cm&&t.d>cd)t.d=0;
  pkDate();const o=['m','d','y'],i=o.indexOf(k),nx=[...o.slice(i+1),...o.slice(0,i+1)].find(x=>!t[x]);
  if(!nx){PKD.close();return}PK.step=nx;pkDraw()},
 pyp(v){PK.yp=Math.max(1911,Math.min(new Date().getFullYear(),PK.yp+ +v));pkDraw()},
 psd(d){PK.sd=d;pkDraw()},
 pst(id){const x=PK.cfg.slots.find(s=>s[0]===id);pkSet(x[0],when(x[1],x[2]));PKD.close()}};
PKD.addEventListener('input',e=>{if(e.target.id==='con-q')typeConcern(e.target.value)});
PKD.addEventListener('keydown',e=>{if(e.target.id==='con-q'&&e.key==='Enter'){e.preventDefault();PKD.close()}});
PKD.addEventListener('click',e=>{if(e.target===PKD)PKD.close()});
const user=id=>db.users.find(u=>u.id===id)||{first:'?',last:''};
const name=u=>u.role==='doctor'?`Dr. ${esc(u.first)} ${esc(u.last)}`:`${esc(u.first)} ${esc(u.last)}`;
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.className='show';clearTimeout(toastT);toastT=setTimeout(()=>t.className='',3500)}
async function hash(p){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(p));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return btoa(unescape(encodeURIComponent(p)))}}
function age(d){const b=new Date(d+'T00:00'),n=new Date();if(!d||isNaN(b)||b>n)return null;let y=n.getFullYear()-b.getFullYear(),m=n.getMonth()-b.getMonth(),dy=n.getDate()-b.getDate();if(dy<0){m--;dy+=new Date(n.getFullYear(),n.getMonth(),0).getDate()}if(m<0){y--;m+=12}return{y,m,dy}}
const ageTxt=d=>{const a=age(d);return a?`${a.y} years, ${a.m} months, ${a.dy} days`:'—'};
const DEMO=[['Maria','Reyes','reyes','Cardiology',1500,'Female'],['Jose','Tan','tan','General Medicine',500,'Male'],['Ana','Cruz','cruz','Pediatrics',900,'Female'],
['Liza','Santos','santos','Dermatology',1200,'Female'],['Miguel','Garcia','garcia','Neurology',1800,'Male'],['Carla','Mendoza','mendoza','Psychiatry',1600,'Female'],
['Paolo','Ramos','ramos','Orthopedics',1400,'Male'],['Grace','Lim','lim','Obstetrics and Gynecology',1300,'Female'],['Ramon','Bautista','bautista','Ophthalmology',1000,'Male'],
['Nina','Flores','flores','ENT',1100,'Female'],['Carlo','Villanueva','villanueva','Gastroenterology',1500,'Male'],['Joy','Aquino','aquino','Endocrinology',1400,'Female'],
['Mark','Navarro','navarro','Pulmonology',1300,'Male'],['Bea','Castillo','castillo','Nutrition and Dietetics',700,'Female'],['Luis','Domingo','domingo','Urology',1350,'Male'],
['Ella','Salazar','salazar','General Medicine',450,'Female'],['Diego','Rivera','rivera','Cardiology',1700,'Male'],['Sofia','Perez','perez','Pediatrics',850,'Female'],
['Noel','Ocampo','ocampo','Nephrology',1600,'Male'],['Irene','Valdez','valdez','Hematology',1500,'Female'],['Victor','Manalo','manalo','Oncology',2000,'Male'],
['Teresa','Ignacio','ignacio','Rheumatology',1450,'Female'],['Allan','Soriano','soriano','Infectious Disease',1400,'Male'],['Mae','Pascual','pascual','Allergology and Immunology',1200,'Female'],
['Ernesto','Aguilar','aguilar','Geriatrics',1000,'Male'],['Kim','Torres','torres','Dentistry',600,'Female'],['Rafael','Mercado','mercado','General Surgery',1700,'Male'],
['Andrea','Velasco','velasco','Neurosurgery',2500,'Female'],['Jerome','Fajardo','fajardo','Pain Medicine',1300,'Male'],['Clara','Robles','robles','Physical Medicine and Rehabilitation',1100,'Female']];
/* ---- Affordable doctors (v1.09): one per price for every specialty ---- */
const LOW=[199,200,250,299,300,399,450,499];
const FN='Alma Benito Carmen Dante Elena Felix Gloria Hector Imelda Julio Katrina Lorenzo Marites Nestor Olivia Pablo Rosario Samuel Trisha Ulysses Vilma Wilfredo Yasmin Zandro'.split(' ');
const LN='Abad Beltran Cabrera Dizon Enriquez Francisco Galang Hernandez Ilagan Javier Lacson Magsino Natividad Ortega Panganiban Quiambao Roxas Salonga Tolentino Umali Vergara Yambao Zamora'.split(' ');
[...new Set(DEMO.map(x=>x[3]))].forEach((sp,s)=>LOW.forEach((fee,p)=>{const n=s*LOW.length+p;DEMO.push([FN[n%FN.length],LN[n%LN.length],'low'+(s+1)+'-'+fee,sp,fee,n%2?'Male':'Female'])}));
async function init(){
 if(!db)db={users:[],slots:[],appts:[],records:[],resets:[]};
 if(db.seed!==4){const h=await hash('doctor123');
  DEMO.forEach(([f,l,k,sp,fee,g],i)=>{const e=`dr.${k}@salus.test`;if(db.users.some(u=>u.email===e))return;
   const id=uid();db.users.push({id,role:'doctor',first:f,last:l,email:e,birth:'1980-05-'+pad(i%28+1),gender:g,pw:h,spec:sp,fee});
   for(let d=1;d<=3;d++){const dt=ds(new Date(Date.now()+d*864e5));['09:00','10:00','14:00'].forEach(t=>db.slots.push({id:uid(),docId:id,date:dt,time:t}))}});
  db.seed=4;save()}
 S.user=db.users.find(u=>u.id===localStorage.getItem(SESSION))||null;
 render();splash(false)}
const splash=on=>$('#splash').classList.toggle('hide',!on);
/* v1.17: on laptop and desktop the section tabs sit in the top bar, beside the notification and settings icons */
const wide=matchMedia('(min-width:1024px)');
function placeTabs(){const t=document.querySelector('.tabs');if(!t)return;
 if(wide.matches){t.id='topnav';$('#who').before(t)}else{t.removeAttribute('id');$('#app').prepend(t)}}
wide.addEventListener('change',placeTabs);
/* v1.19: keep the sticky offsets matched to the bar heights, and show the scroll-to-top button after scrolling down */
const stickH=()=>{const r=document.documentElement.style,t=$('#app>.tabs');r.setProperty('--navh',$('header').offsetHeight+'px');r.setProperty('--tabh',(t?t.offsetHeight:0)+'px')};
new ResizeObserver(stickH).observe($('header'));wide.addEventListener('change',()=>setTimeout(stickH));
addEventListener('scroll',()=>$('#totop').classList.toggle('show',scrollY>400),{passive:true});
$('#totop').addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}));
function render(){const u=S.user;$('#who').innerHTML=u?`<button class="ghost sm" data-act="settings" aria-haspopup="dialog" aria-label="Settings" title="Settings"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="3"/><circle cx="8" cy="17" r="3"/></svg></button>`:'';$('#topnav')?.remove();$('#app').innerHTML=u?dash():auth();document.body.classList.toggle('authing',!u);placeTabs();stickH();scrollTo(0,0)}
const fld=(l,n,t,x='')=>`<label for="f-${n}">${l}</label><input id="f-${n}" name="${n}" type="${t}" required ${x}>`;
const pwf=(l,n,x)=>`<label for="f-${n}">${l}</label><div class="pw"><input id="f-${n}" name="${n}" type="password" required ${x}><button type="button" data-act="eye" data-v="f-${n}" aria-pressed="false">Show</button></div>`;
const newPw=l=>pwf(l,'pw','minlength="6" autocomplete="new-password"')+'<div class="meter"><i></i></div><div class="mu" id="hint">Use at least 6 characters.</div>'+pwf('Confirm password','pw2','autocomplete="new-password"');
const mail=(v='')=>fld('Email','email','email',`autocomplete="email" placeholder="name@example.com" value="${esc(v)}"`);
const err='<div class="err" role="alert"></div>';
const fail=m=>{const e=$('.err');if(e){e.textContent=m;e.scrollIntoView({block:'nearest'})}else toast(m)};
const link=(v,t)=>`<button type="button" class="link" data-act="v" data-v="${v}">${t}</button>`;
function auth(){
 let h,sub,body;
 if(S.view==='forgot'){const two=S.rstep==1;h=two?'Set a new password':'Forgot password';sub=two?`Enter the code for ${esc(S.remail)}.`:'Enter your account email to get a reset code.';
  body=`<ol class="steps"><li class="${two?'done':'on'}">Your email</li><li class="${two?'on':''}">New password</li></ol>`+(two?`<div class="note">Demo mode (no mail server). Your code is <b>${S.code}</b></div><form data-f="reset">${err}${fld('Reset code','code','text','inputmode="numeric" maxlength="6" autocomplete="one-time-code"')}${newPw('New password')}<button class="full">Reset password</button></form><p class="alt">${link('forgot','Use a different email')}</p>`:`<form data-f="forgot">${err}${mail()}<button class="full">Send reset code</button></form>`)+`<p class="alt">${link('signin','Back to sign in')}</p>`}
 else if(S.view==='signup'){h='Create account';sub='Consult a doctor online, or run your online sessions.';
  body=`<form data-f="signup">${err}<fieldset class="seg"><legend>I am a</legend><label><input type="radio" name="role" value="patient" checked><span>Patient</span></label><label><input type="radio" name="role" value="doctor"><span>Doctor</span></label></fieldset>
<div class="row"><div>${fld('First name','first','text','autocomplete="given-name"')}</div><div>${fld('Surname','last','text','autocomplete="family-name"')}</div></div>${mail()}
<div>${dpk('Birthdate','birth','','bd')}<div class="mu" id="age">Age: —</div></div>${pk('Gender','gender','',GENDER)}
${newPw('Password')}<button class="full">Create account</button></form><p class="alt">Already registered? ${link('signin','Sign in')}</p>`}
 else{h='Sign in';sub='Welcome back. Enter your details to continue.';
  body=`<form data-f="signin">${err}${mail(S.remail)}${pwf('Password','pw','autocomplete="current-password"')}<p class="right">${link('forgot','Forgot password?')}</p><button class="full">Sign in</button></form><p class="alt">New to Salus? ${link('signup','Create an account')}</p><p class="demo mu">Demo doctor: dr.reyes@salus.test / doctor123</p>`}
 return `<div class="shell ${S.view}"><aside><img class="brand" src="assets/logo-horizontal.png" alt="Salus"><p class="lead">See a doctor online, from wherever you are.</p><ul><li>Find doctors by specialty and fee</li><li>Book a video or audio session</li><li>Read your medical records</li></ul></aside><section><div class="panel"><h1>${h}</h1><p class="sub">${sub}</p>${body}</div></section></div>`}
function dash(){const u=S.user,doc=u.role==='doctor';
 const tabs=doc?[['schedule','My schedule'],['appts','Sessions'],['records','Medical records']]:[['doctors','Find doctors'],['appts','My sessions'],['records','Medical records']];
 if(!tabs.some(t=>t[0]===S.tab))S.tab=tabs[0][0];
 return `<div class="tabs">${tabs.map(t=>`<button class="${S.tab==t[0]?'on':''}" data-act="tab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div>`+({doctors,schedule,appts,records}[S.tab])()}
const taken=id=>db.appts.some(a=>a.slotId===id&&a.status!=='Cancelled');
const nowStr=()=>ds(new Date());
/* ---- v1.14: favorites, reviews, rescheduling. Render helpers live here; dialogs and handlers are in features.js ---- */
const STAR='M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z';
const star=(on,x=20)=>`<svg class="star${on?' on':''}" viewBox="0 0 24 24" width="${x}" height="${x}" aria-hidden="true"><path d="${STAR}"/></svg>`;
const isFav=id=>!!S.user&&(S.user.favs||[]).includes(id);
const favBtn=d=>`<button type="button" class="favb${isFav(d.id)?' on':''}" data-act="fav" data-v="${d.id}" aria-pressed="${isFav(d.id)}" aria-label="Favorite: ${name(d)}" title="${isFav(d.id)?'Remove from favorites':'Save as favorite'}">${star(isFav(d.id),22)}</button>`;
const revs=id=>(db.reviews||[]).filter(r=>r.docId===id).sort((a,b)=>b.at-a.at);
const stars=n=>`<span class="stars" role="img" aria-label="${n} out of 5 stars">${[1,2,3,4,5].map(i=>star(i<=n,16)).join('')}</span>`;
function ratingLine(id){const l=revs(id),n=l.length;if(!n)return '<span class="rate none">No reviews yet</span>';const v=(l.reduce((s,r)=>s+r.rating,0)/n).toFixed(1);
 return `<span class="rate" role="img" aria-label="Rated ${v} out of 5 from ${n} review${n>1?'s':''}">${star(true,16)}<b>${v}</b><small>(${n})</small></span>`}
function revList(id,max=5,open=''){const l=revs(id);if(!l.length)return '';
 return `<details class="revs"${open}><summary>Reviews (${l.length})</summary>${l.slice(0,max).map(r=>{const p=user(r.patientId);return `<div class="rev"><div class="rev-h">${stars(r.rating)}<small>${esc(p.first)} ${esc((p.last||'')[0]||'')}. · ${longD(r.date)}</small></div>${r.text?`<p>${esc(r.text)}</p>`:''}</div>`}).join('')}${l.length>max?`<div class="mu">Showing the latest ${max} of ${l.length}.</div>`:''}</details>`}
const myRev=a=>(db.reviews||[]).find(r=>r.apptId===a.id);
const rvBtn=a=>S.user.role!=='doctor'&&a.status==='Completed'?`<button type="button" class="ghost sm fubtn" data-act="rv" data-v="${a.id}">${myRev(a)?'Edit review':'Rate doctor'}</button>`:'';
const rvNote=a=>{const r=myRev(a);return r?`<div class="rev-line">${stars(r.rating)}<span class="mu">${S.user.role==='doctor'?'Patient review':'Your review'}</span>${r.text?`<p>${esc(r.text)}</p>`:''}</div>`:''};
const docBtns=a=>a.status==='Completed'?`<button type="button" class="ghost sm fubtn" data-act="sum" data-v="${a.id}">Summary</button>${a.date+a.time<=nowKey()?`<button type="button" class="ghost sm fubtn" data-act="cert" data-v="${a.id}">Certificate</button>`:''}`:'';
const rsBtn=a=>['Pending','Confirmed'].includes(a.status)&&a.date+a.time>=nowKey()?`<button type="button" class="ghost sm fubtn" data-act="rs" data-v="${a.id}">Reschedule</button>`:'';
const rsNote=a=>{if(!a.resched||!['Pending','Confirmed'].includes(a.status))return '';const r=a.resched,mine=r.by===S.user.role;
 return `<div class="fu-note">Rescheduled from ${when(r.date,r.time)}${a.status==='Pending'?(mine?', waiting for a reply':', waiting for your reply'):''}${r.note?`<div class="mu">Reason: ${esc(r.note)}</div>`:''}</div>`};
const myRatings=()=>`<div class="card"><h3>My ratings</h3><div class="rsum">${ratingLine(S.user.id)}</div>${revList(S.user.id,10,' open')}</div>`;
function docCard({d,slots}){const cfg={t:'slot',title:'Choose a schedule',slots:slots.map(x=>[x.id,x.date,x.time])};
 return `<article class="doc"><div class="doc-top"><div class="av" aria-hidden="true">${esc((d.first[0]||'')+(d.last[0]||''))}</div><div class="di"><div class="dn"><h4${(d.first+d.last).length>20?' class="long"':''} title="${name(d)}">${name(d)}</h4>${favBtn(d)}</div><div class="dmeta"><span class="chip">${specHtml(d.spec)}</span>${ratingLine(d.id)}</div></div><div class="fee"><b>${peso(d.fee)}</b><small>per session</small></div></div>
${revList(d.id)||'<div class="revs revs-none" aria-hidden="true">No reviews</div>'}
${slots.length?`<div class="mu next">Next available: <b>${when(slots[0].date,slots[0].time)}</b> · ${slots.length} open slot${slots.length>1?'s':''}</div>
<form data-f="book" class="bk"><input type="hidden" name="doc" value="${d.id}">${pk('Schedule','slot',slots[0].id,cfg)}<label for="r-${d.id}">Reason for consultation</label><textarea id="r-${d.id}" name="reason" rows="2" required placeholder="Describe your symptoms or concern"></textarea>${pk('Session type','mode','video',MODE)}<button class="full">Book online session</button></form>`:'<div class="mu next">No open schedules right now. Check again later.</div>'}</article>`}
function docList(){const f=S.flt,now=nowKey();
 const list=db.users.filter(u=>u.role==='doctor').map(d=>({d,slots:db.slots.filter(s=>s.docId===d.id&&s.date+s.time>=now&&!taken(s.id)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))})).filter(x=>x.slots.length||isFav(x.d.id))
  .filter(x=>(!f.fav||isFav(x.d.id))&&(f.min===''||x.d.fee>=+f.min)&&(f.max===''||x.d.fee<=+f.max)&&(!f.spec||x.d.spec===f.spec));
 const so={'price-asc':(a,b)=>a.d.fee-b.d.fee,'price-desc':(a,b)=>b.d.fee-a.d.fee,name:(a,b)=>a.d.last.localeCompare(b.d.last),spec:(a,b)=>a.d.spec.localeCompare(b.d.spec),soon:(a,b)=>((a.slots[0]?a.slots[0].date+a.slots[0].time:'9')).localeCompare(b.slots[0]?b.slots[0].date+b.slots[0].time:'9')};
 list.sort(so[f.sort]);
 return `<div class="sec-h"><h3>Available doctors</h3><span class="count">${list.length}</span></div>`+(list.length?`<div class="dgrid">${list.map(docCard).join('')}</div>`:`<div class="card empty">${f.fav?'No favorite doctors match. Tap the star on a doctor to save them.':'No doctors match your filters.'}<br><button type="button" class="link" data-act="resetflt">Reset filters</button></div>`)}
function doctors(){
 const f=S.flt,specs=[...new Set(db.users.filter(u=>u.role==='doctor').map(u=>u.spec))].sort();
 const SPEC={t:'grid',title:'Specialty',cols:2,opts:[['','All'],...specs.map(x=>[x,x])]};
 return `<div class="card fbar"><div class="fbar-h"><h3>Filter doctors</h3><div class="acts"><button type="button" class="ghost sm favonly" data-act="favonly" aria-pressed="${!!f.fav}">${star(!!f.fav,16)} Favorites</button><button type="button" class="ghost sm" data-act="resetflt">Reset</button></div></div><form data-f="filter" class="row3 fgrid"><div><label for="f-min">Min price (₱)</label><input id="f-min" name="min" type="number" min="0" inputmode="numeric" value="${esc(f.min)}" placeholder="0"></div><div><label for="f-max">Max price (₱)</label><input id="f-max" name="max" type="number" min="0" inputmode="numeric" value="${esc(f.max)}" placeholder="Any"></div>${pk('Concern','concern',f.concern||'',{t:'concern',ph:'Search a concern'})}${pk('Specialty','spec',f.spec,SPEC)}${pk('Sort by','sort',f.sort,SORT)}</form></div>
<div id="docs">${docList()}</div>`}
function schedule(){const mine=db.slots.filter(s=>s.docId===S.user.id).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return `<div class="card"><h3>Add availability</h3><form data-f="slot" class="row3"><div><label>Date</label><input name="date" type="date" min="${nowStr()}" required></div><div><label>Start time</label><input name="time" type="time" required></div><button>Add slot</button></form></div>
 <div class="card"><h3>My schedule</h3>${mine.map(s=>{const a=db.appts.find(a=>a.slotId===s.id&&a.status!=='Cancelled');return `<div class="item"><div><b>${when(s.date,s.time)}</b><div class="mu">${a?'Booked by '+name(user(a.patientId)):'Open'}</div></div>${a?'':`<button class="bad sm" data-act="delslot" data-v="${s.id}">Remove</button>`}</div>`}).join('')||'<div class="empty">No slots yet.</div>'}</div>`}
const svg=d=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ico=(act,id,label,d,c='')=>`<button type="button" class="ico ${c}" data-act="${act}" data-v="${id}" aria-label="${label}" title="${label}">${svg(d)}</button>`;
const BOX='M3 4h18v4H3zM5 8v12h14V8M10 12h4',BIN='M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',BACK='M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2';
const has=(a,k)=>(a[k]||[]).includes(S.user.id),closed=a=>['Cancelled','Completed'].includes(a.status);
function archive(){const doc=S.user.role==='doctor',l=db.appts.filter(a=>(doc?a.docId:a.patientId)===S.user.id&&has(a,'arch')&&!has(a,'gone')).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
 $('#arch').innerHTML=`<summary>Archive (${l.length})</summary>${l.map(a=>`<div class="item sess"><div><b>${when(a.date,a.time)}</b> <span class="tag ${a.status}">${a.status}</span><div>${name(user(doc?a.patientId:a.docId))}</div><div class="mu">Reason: ${esc(a.reason)}</div></div><div class="acts">${docBtns(a)}${ico('unarch',a.id,'Restore session',BACK)}${ico('delses',a.id,'Delete session',BIN,'del')}</div></div>`).join('')||'<div class="empty">No archived sessions. Archive a completed or cancelled session to keep it here.</div>'}`}
const mark=(id,k)=>{const a=db.appts.find(a=>a.id===id);a[k]=[...(a[k]||[]),S.user.id];save()};
function appts(){const doc=S.user.role==='doctor',mine=db.appts.filter(a=>doc?a.docId===S.user.id:a.patientId===S.user.id).filter(a=>!has(a,'arch')&&!has(a,'gone')).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 return (doc?myRatings():'')+`<div class="card"><h3>Online sessions</h3>${mine.map(a=>{const o=user(doc?a.patientId:a.docId);return `<div class="item sess"><div><b>${when(a.date,a.time)}</b> <span class="tag ${a.status}">${a.status}</span><div>${name(o)}${doc?'':` · ${esc(o.spec)} · ${peso(o.fee)}`}</div><div class="mu">Online ${a.mode==='audio'?'audio':'video'} session</div><div class="mu">Reason: ${esc(a.reason)}</div>${fuNote(a)}${rsNote(a)}${rvNote(a)}</div><div class="acts">${a.status==='Confirmed'?`<button class="sm" data-act="join" data-v="${a.id}">Join session</button>`:''}${canReply(a)?`<button class="sm" data-act="st" data-v="${a.id}|Confirmed">${a.followUpOf||a.resched?'Accept':'Confirm'}</button>`:''}${doc&&a.status==='Confirmed'?`<button class="sm" data-act="st" data-v="${a.id}|Completed">Complete</button>`:''}${['Pending','Confirmed'].includes(a.status)?`<button class="bad sm" data-act="st" data-v="${a.id}|Cancelled">Cancel</button>`:''}${rsBtn(a)}${fuBtn(a)}${rvBtn(a)}${docBtns(a)}${closed(a)?ico('arch',a.id,'Archive session',BOX)+ico('delses',a.id,'Delete session',BIN,'del'):''}</div></div>`}).join('')||'<div class="empty">No online sessions yet.</div>'}</div>`}
function records(){const doc=S.user.role==='doctor';
 if(!doc){const r=db.records.filter(r=>r.patientId===S.user.id).sort((a,b)=>b.date.localeCompare(a.date));return `<div class="card"><h3>My medical records</h3>${r.map(recHtml).join('')||'<div class="empty">No records yet.</div>'}</div>`}
 const pids=[...new Set(db.appts.filter(a=>a.docId===S.user.id&&a.status!=='Cancelled').map(a=>a.patientId))],e=S.edit,v=e?db.records.find(r=>r.id===e):{};
 const r=db.records.filter(r=>r.docId===S.user.id).sort((a,b)=>b.date.localeCompare(a.date));
 return `<div class="card"><h3>${e?'Edit':'New'} record</h3><form data-f="rec"><label>Patient</label><select name="pid" required ${e?'disabled':''}>${pids.map(p=>`<option value="${p}" ${v.patientId===p?'selected':''}>${name(user(p))}</option>`).join('')||'<option value="">No patients yet</option>'}</select><label>Diagnosis</label><input name="dx" required value="${esc(v.dx)}"><label>Prescription / treatment</label><textarea name="rx">${esc(v.rx)}</textarea><label>Notes</label><textarea name="notes">${esc(v.notes)}</textarea><div class="acts"><button>${e?'Save changes':'Add record'}</button>${e?'<button type="button" class="ghost" data-act="canc">Cancel</button>':''}</div></form></div>
 <div class="card"><h3>Records I created</h3>${r.map(x=>recHtml(x,1)).join('')||'<div class="empty">None yet.</div>'}</div>`}
function recHtml(r,d){const p=user(r.patientId);return `<div class="item"><div><b>${esc(r.dx)}</b> <span class="mu">${r.date}</span><div class="mu">${d?`Patient: ${name(p)} (age ${age(p.birth)?.y??'?'}, ${esc(p.gender)})`:'By '+name(user(r.docId))}</div>${r.rx?`<div>Rx: ${esc(r.rx)}</div>`:''}${r.notes?`<div class="mu">${esc(r.notes)}</div>`:''}</div>${d?`<div class="acts"><button class="sm" data-act="edrec" data-v="${r.id}">Edit</button><button class="bad sm" data-act="delrec" data-v="${r.id}">Delete</button></div>`:''}</div>`}
const TERMS=`<p>Salus lets patients book online medical sessions and lets doctors manage schedules and medical records. All consultations are online; Salus does not book face-to-face visits.</p><p>Give accurate information and keep your password to yourself. Use only your own account.</p><p>Bookings are requests until a doctor confirms them. Salus does not give medical advice and is not for emergencies.</p><p>This is a demo version and comes with no warranty.</p>`;
const PRIVACY=`<p>Salus stores your name, email, birthdate, gender, password, appointments and medical records in this browser on this device. It does not send them to a Salus server. Video and audio sessions open in Jitsi Meet (meet.jit.si), a separate service with its own terms and privacy policy.</p><p>Anyone with access to this browser may be able to read that data, and password protection in this demo is basic. Do not reuse a real password or enter real medical information.</p><p>Clearing this site's data in your browser deletes it.</p>`;
const ABOUT=`<p>Salus – Online Medical Consultations</p><p>Version 1.15</p>`;
function settings(){const u=S.user,doc=u.role==='doctor';
 const inp=(l,n,ty,v,x='')=>`<label for="s-${n}">${l}</label><input id="s-${n}" name="${n}" type="${ty}" value="${esc(v)}" required ${x}>`;
 const sec=(t,h)=>`<details><summary>${t}</summary>${h}</details>`;
 $('#settings').innerHTML=`<div class="set-head"><h2 id="set-title">Settings</h2><button class="ghost x" data-act="closeset" aria-label="Close settings">✕</button></div>
<div class="set-body"><div class="card"><h3>Profile details</h3><div class="mu">${doc?'Doctor':'Patient'} account · Age: ${ageTxt(u.birth)}</div><form data-f="prof">
<div class="row"><div>${inp('First name','first','text',u.first)}</div><div>${inp('Surname','last','text',u.last)}</div></div>${inp('Email','email','email',u.email)}
${dpk('Birthdate','birth',u.birth,'s-birth')}${pk('Gender','gender',u.gender,GENDER)}
${doc?inp('Specialty','spec','text',u.spec)+inp('Consultation fee (₱)','fee','number',u.fee,'min="0"'):''}<div class="mu" id="set-msg" role="status"></div><button class="full">Save changes</button></form></div>
<fieldset class="card seg themes"><legend class="sr">Display</legend><h3 aria-hidden="true">Display</h3>${['system','light','dark'].map(m=>`<label><input type="radio" name="theme" value="${m}" ${theme()===m?'checked':''}><span>${TICO[m]}${m[0].toUpperCase()+m.slice(1)}</span></label>`).join('')}</fieldset>
<details class="card" id="arch"></details>
<div class="card menu">${sec('Terms of Service',TERMS)}${sec('Privacy Policy',PRIVACY)}${sec('About',ABOUT)}</div><button class="bad full" data-act="out">Log out</button></div>`;archive()}
const H={
 async signin(d){const u=db.users.find(u=>u.email===d.email.trim().toLowerCase());if(!u||u.pw!==await hash(d.pw))return fail('Incorrect email or password.');splash(true);S.user=u;localStorage.setItem(SESSION,u.id);S.tab='';await new Promise(r=>setTimeout(r,700));render();splash(false)},
 async signup(d){if(d.pw!==d.pw2)return fail('Passwords do not match.');const e=d.email.trim().toLowerCase();if(db.users.some(u=>u.email===e))return fail('This email is already registered. Sign in instead.');if(!age(d.birth))return fail('Enter a valid birthdate.');if(!d.gender)return fail('Select your gender.');
  db.users.push({id:uid(),role:d.role,first:d.first.trim(),last:d.last.trim(),email:e,birth:d.birth,gender:d.gender,pw:await hash(d.pw),...(d.role==='doctor'?{spec:'General Medicine',fee:500}:{})});save();S.remail=e;S.view='signin';render();toast('Account created. Please sign in.')},
 forgot(d){const e=d.email.trim().toLowerCase();if(!db.users.some(u=>u.email===e))return fail('No account uses that email.');S.code=String(Math.floor(1e5+Math.random()*9e5));db.resets=db.resets.filter(r=>r.email!==e);db.resets.push({email:e,code:S.code});save();S.remail=e;S.rstep=1;render()},
 async reset(d){if(d.pw!==d.pw2)return fail('Passwords do not match.');const r=db.resets.find(r=>r.email===S.remail&&r.code===d.code.trim());if(!r)return fail('That code is not correct.');db.users.find(u=>u.email===S.remail).pw=await hash(d.pw);db.resets=db.resets.filter(x=>x!==r);save();S.rstep=0;S.view='signin';render();toast('Password reset. Please sign in.')},
 filter(d){S.flt={...d,fav:S.flt.fav};$('#docs').innerHTML=docList()},
 book(d){const s=db.slots.find(s=>s.id===d.slot);if(!s||taken(s.id))return toast('Slot no longer available.');db.appts.push({id:uid(),slotId:s.id,docId:s.docId,patientId:S.user.id,date:s.date,time:s.time,reason:d.reason,status:'Pending',mode:d.mode,room:uid()+uid()});save();render();toast('Online session requested.')},
 slot(d){if(db.slots.some(s=>s.docId===S.user.id&&s.date===d.date&&s.time===d.time))return toast('Slot already exists.');db.slots.push({id:uid(),docId:S.user.id,date:d.date,time:d.time});save();render()},
 prof(d){const u=S.user,e=d.email.trim().toLowerCase(),say=m=>$('#set-msg').textContent=m;
  if(!d.first.trim()||!d.last.trim())return say('Enter your first name and surname.');if(db.users.some(x=>x!==u&&x.email===e))return say('Another account already uses that email.');if(!age(d.birth))return say('Enter a valid birthdate.');
  Object.assign(u,{first:d.first.trim(),last:d.last.trim(),email:e,birth:d.birth,gender:d.gender},u.role==='doctor'?{spec:d.spec.trim(),fee:+d.fee}:{});save();render();settings();say('Changes saved.')},
 rec(d){if(S.edit){Object.assign(db.records.find(r=>r.id===S.edit),{dx:d.dx,rx:d.rx,notes:d.notes});S.edit=null}else{if(!d.pid)return toast('No patient selected.');db.records.push({id:uid(),docId:S.user.id,patientId:d.pid,date:nowStr(),dx:d.dx,rx:d.rx,notes:d.notes})}save();render();toast('Record saved.')}};
const A={...PKA,resetflt(){S.flt={min:'',max:'',concern:'',spec:'',sort:'price-asc'};render()},eye(id){const i=$('#'+id),b=i.nextElementSibling,on=i.type==='password';i.type=on?'text':'password';b.textContent=on?'Hide':'Show';b.setAttribute('aria-pressed',on)},settings(){settings();$('#settings').showModal();$('#settings').scrollTop=0},closeset(){$('#settings').close()},
 out(){$('#settings').close();localStorage.removeItem(SESSION);S.user=null;S.remail='';S.view='signin';render()},v(v){S.view=v;S.rstep=0;render()},tab(v){S.tab=v;S.edit=null;render()},
 delslot(v){db.slots=db.slots.filter(s=>s.id!==v);save();render()},
 join(v){const a=db.appts.find(a=>a.id===v);if(!a.room){a.room=uid()+uid();save()}window.open('https://meet.jit.si/Salus-'+a.room+(a.mode==='audio'?'#config.startWithVideoMuted=true':''),'_blank','noopener')},
 st(v){const[i,s]=v.split('|');db.appts.find(a=>a.id===i).status=s;save();render()},
 arch(v){mark(v,'arch');render();toast('Moved to Archive. Find it in Settings.')},
 unarch(v){const a=db.appts.find(a=>a.id===v);a.arch=a.arch.filter(i=>i!==S.user.id);save();render();archive();toast('Session restored.')},
 delses(v){if(confirm('Delete this session from your list? This cannot be undone.')){mark(v,'gone');render();if($('#settings').open)archive();toast('Session deleted.')}},
 edrec(v){S.edit=v;render()},canc(){S.edit=null;render()},
 delrec(v){if(confirm('Delete this record?')){db.records=db.records.filter(r=>r.id!==v);save();render()}}};
document.addEventListener('submit',async e=>{const f=e.target.dataset.f;if(!f)return;e.preventDefault();const fd=new FormData(e.target);if(e.target.pid?.disabled&&S.edit)fd.delete('pid');await H[f](Object.fromEntries(fd))});
document.addEventListener('change',e=>{if(e.target.name==='theme'){localStorage.setItem(THEME,e.target.value);applyTheme(e.target.value);return}const f=e.target.form;if(f&&f.dataset.f==='filter'&&e.target.name==='spec'){const c=f.querySelector('input[name=concern]'),v=c.closest('.pk').querySelector('.pv');c.value='';v.textContent='Search a concern';v.classList.add('ph')}if(f&&f.dataset.f==='filter')H.filter(Object.fromEntries(new FormData(f)))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b)A[b.dataset.act](b.dataset.v,b)});
document.addEventListener('input',e=>{if(e.target.id==='f-pw'&&$('.meter')){const v=e.target.value,n=v.length<6?0:1+(v.length>=10)+(/\d/.test(v)&&/[a-z]/i.test(v))+/[^a-z0-9]/i.test(v);$('.meter i').style.width=n*25+'%';$('#hint').textContent=v.length<6?'Use at least 6 characters.':'Strength: '+['','weak','fair','good','strong'][n]}if(e.target.id==='bd')$('#age').textContent='Age: '+ageTxt(e.target.value)});
init();
