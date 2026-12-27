/* Notification Center (v1.12). Notifications live in db.notes, per user. */
const BELL=svg('M6 9a6 6 0 0 1 12 0c0 6 2 7 2 8H4c0-1 2-2 2-8M10 20.500a2 2 0 0 0 4 0');
const NT={confirm:['Appointment confirmed','appts','M5 12.500l4.500 4.500L19 7.500'],cancel:['Appointment cancelled','appts','M6 6l12 12M18 6L6 18'],
 request:['New booking request','appts','M12 5v14M5 12h14'],remind:['Upcoming consultation','appts','M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18'],
 rx:['Prescription update','records','M8 8l8 8M5 11l6-6a4.200 4.200 0 0 1 6 6l-6 6a4.200 4.200 0 0 1-6-6'],
 record:['New medical record','records','M6 3h9l4 4v14H6zM9 12h7M9 16h7'],msg:['Message from your doctor','','M4 5h16v11H9l-5 4z']};
const FILTERS=[['all','All'],['unread','Unread'],['appts','Appointments'],['rx','Prescriptions'],['record','Records'],['msg','Messages']];
let nf='all';
const notes=()=>db.notes||(db.notes=[]);
const mine=()=>notes().filter(n=>n.to===S.user.id).sort((a,b)=>b.at-a.at);
function push(to,type,text,key,read=false){if(key&&notes().some(n=>n.to===to&&n.key===key))return;notes().push({id:uid(),to,type,text,key,read,at:Date.now()});save()}
function reminders(){const now=Date.now();db.appts.forEach(a=>{const left=new Date(a.date+'T'+a.time)-now;
 if(a.status!=='Confirmed'||left<0||left>864e5)return;
 [[a.patientId,a.docId],[a.docId,a.patientId]].forEach(([to,other])=>push(to,'remind',`With ${name(user(other))} on ${when(a.date,a.time)}`,'r'+a.id))})}
function badge(){if(!S.user)return;reminders();const b=$('#bell');if(!b)return;const n=mine().filter(x=>!x.read).length;
 b.querySelector('b').textContent=n>9?'9+':n||'';b.setAttribute('aria-label',n?`Notifications, ${n} unread`:'Notifications')}
function center(){const all=mine(),doc=S.user.role==='doctor';
 const list=all.filter(n=>nf==='all'||(nf==='unread'?!n.read:nf==='appts'?NT[n.type][1]==='appts':n.type===nf));
 const pts=doc?[...new Set(db.appts.filter(a=>a.docId===S.user.id&&a.status!=='Cancelled').map(a=>a.patientId))]:[];
 $('#notif').innerHTML=`<div class="set-head"><h2 id="nt-title">Notifications</h2><button class="ghost x" data-act="closenotif" aria-label="Close notifications">✕</button></div>
<div class="set-body">${pts.length?`<details class="card"><summary>Send a message to a patient</summary><form data-f="msg"><label for="m-to">Patient</label><select id="m-to" name="to">${pts.map(p=>`<option value="${p}">${name(user(p))}</option>`).join('')}</select><label for="m-text">Message</label><textarea id="m-text" name="text" rows="3" required maxlength="500"></textarea><button class="full">Send message</button></form></details>`:''}
<div class="nchips" role="group" aria-label="Filter notifications">${FILTERS.filter(f=>!(doc&&f[0]==='msg')).map(([k,l])=>`<button type="button" data-act="nfilt" data-v="${k}" aria-pressed="${nf===k}">${l}</button>`).join('')}</div>
${all.some(n=>!n.read)?'<button type="button" class="link nall" data-act="nall">Mark all as read</button>':''}
<ul class="nlist">${list.map(n=>`<li><button type="button" class="nitem ${n.type}${n.read?'':' new'}" data-act="nopen" data-v="${n.id}"><span class="nic">${svg(NT[n.type][2])}</span><span><b>${NT[n.type][0]}</b>${n.read?'':'<span class="sr">, unread</span>'}<span class="ntx">${n.text}</span><small>${new Date(n.at).toLocaleString([], {dateStyle:'medium',timeStyle:'short'})}</small></span></button></li>`).join('')||`<li class="card empty">${nf==='all'?'No notifications yet. Updates about your appointments and records will show here.':'Nothing under this filter.'}</li>`}</ul></div>`}
const redraw=()=>{center();badge()};
Object.assign(A,{notif(){nf='all';badge();center();$('#notif').showModal()},closenotif(){$('#notif').close()},
 nfilt(v){nf=v;center();$(`#notif [data-v="${v}"]`).focus()},nall(){mine().forEach(n=>n.read=true);save();redraw()},
 nopen(v){const n=notes().find(n=>n.id===v);n.read=true;save();const tab=NT[n.type][1];if(!tab)return redraw();$('#notif').close();S.tab=tab;render()}});
H.msg=d=>{const t=d.text.trim();if(!t)return;push(d.to,'msg',`<em>${name(user(S.user.id))}:</em> ${esc(t)}`);center();toast('Message sent.')};
const oSt=A.st;A.st=v=>{const[i,s]=v.split('|');oSt(v);const a=db.appts.find(a=>a.id===i),type={Confirmed:'confirm',Cancelled:'cancel'}[s];if(!type)return;
 [[a.patientId,a.docId],[a.docId,a.patientId]].forEach(([to,other])=>push(to,type,`With ${name(user(other))} on ${when(a.date,a.time)}`,type+a.id,to===S.user.id));badge()};
const oBook=H.book;H.book=d=>{const c=db.appts.length;oBook(d);if(db.appts.length>c){const a=db.appts.at(-1);push(a.docId,'request',`${name(user(a.patientId))} asked for ${when(a.date,a.time)}`)}};
const oRec=H.rec;H.rec=d=>{const id=S.edit,old=id?db.records.find(r=>r.id===id).rx:'',c=db.records.length;oRec(d);
 const r=id?db.records.find(r=>r.id===id):db.records.length>c&&db.records.at(-1);if(!r)return;const by=name(user(r.docId));
 if(!id)push(r.patientId,'record',`${by} added a record: ${esc(r.dx)}`);
 if((r.rx||'')!==(old||''))push(r.patientId,'rx',`${by} updated your prescription for ${esc(r.dx)}`)};
const oRender=render;render=()=>{oRender();if(!S.user)return;$('#who').insertAdjacentHTML('afterbegin',`<button type="button" id="bell" class="ghost sm" data-act="notif" aria-haspopup="dialog" title="Notifications">${BELL}<b></b></button>`);badge()};
if(S.user)render();
setInterval(badge,60000);
