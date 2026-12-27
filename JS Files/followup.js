/* Follow-up Scheduling (v1.13). A follow-up is a Pending appointment with followUpOf and by. */
const hasFu=a=>db.appts.some(x=>x.followUpOf===a.id&&x.status!=='Cancelled');
const canReply=a=>a.status==='Pending'&&(a.by==='doctor')===(S.user.role!=='doctor');
const fuBtn=a=>['Confirmed','Completed'].includes(a.status)&&!hasFu(a)?`<button type="button" class="ghost sm fubtn" data-act="fu" data-v="${a.id}">Schedule follow-up</button>`:'';
function fuNote(a){if(!a.followUpOf)return '';const p=db.appts.find(x=>x.id===a.followUpOf);
 return `<div class="fu-note">Follow-up${p?' to '+longD(p.date):''}${a.status==='Pending'?(canReply(a)?', waiting for your reply':', waiting for a reply'):''}</div>`}
const openSlots=id=>db.slots.filter(s=>s.docId===id&&s.date+s.time>=nowKey()&&!taken(s.id)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
A.fu=id=>{const a=db.appts.find(x=>x.id===id),doc=S.user.role==='doctor',o=user(doc?a.patientId:a.docId),s=doc?[]:openSlots(a.docId);
 const pick=doc?`<div class="row"><div><label for="fu-d">Date</label><input id="fu-d" name="date" type="date" min="${nowStr()}" required></div><div><label for="fu-t">Start time</label><input id="fu-t" name="time" type="time" required></div></div>`
  :s.length?pk('Schedule','slot',s[0].id,{t:'slot',title:'Choose a schedule',slots:s.map(x=>[x.id,x.date,x.time])}):'';
 $('#fu').innerHTML=`<div class="fu-head"><h2 id="fu-title">Schedule follow-up</h2><button type="button" class="ghost x" data-act="fuclose" aria-label="Close">✕</button></div><p class="mu">With ${name(o)}, after your ${longD(a.date)} session.</p>`+
 (pick?`<form data-f="fu"><input type="hidden" name="of" value="${a.id}">${pick}${pk('Session type','mode',a.mode||'video',MODE)}<label for="fu-r">Reason</label><textarea id="fu-r" name="reason" rows="2" required>Follow-up consultation</textarea><div class="err" role="alert"></div><button class="full">${doc?'Send to patient':'Request follow-up'}</button></form>`
  :'<p>This doctor has no open schedules right now. Check again later.</p>');
 $('#fu').showModal()};
A.fuclose=()=>$('#fu').close();
H.fu=d=>{const p=db.appts.find(x=>x.id===d.of),doc=S.user.role==='doctor',say=m=>$('#fu .err').textContent=m;if(hasFu(p))return say('A follow-up is already scheduled.');
 let s,made=false;
 if(doc){if(d.date+d.time<nowKey())return say('Choose a time in the future.');s=db.slots.find(x=>x.docId===p.docId&&x.date===d.date&&x.time===d.time);
  if(s&&taken(s.id))return say('You already have a session at that time.');if(!s){s={id:uid(),docId:p.docId,date:d.date,time:d.time};db.slots.push(s);made=true}}
 else{s=db.slots.find(x=>x.id===d.slot);if(!s||taken(s.id))return say('That schedule was just taken. Close and try again.')}
 const a={id:uid(),slotId:s.id,docId:p.docId,patientId:p.patientId,date:s.date,time:s.time,reason:d.reason,status:'Pending',mode:d.mode,room:uid()+uid(),followUpOf:p.id,by:S.user.role,madeSlot:made};
 db.appts.push(a);save();push(doc?a.patientId:a.docId,'followup',`${name(user(S.user.id))} asked for a follow-up on ${when(a.date,a.time)}`);
 $('#fu').close();S.tab='appts';render();toast('Follow-up request sent.')};
NT.followup=['Follow-up request','appts','M4 12a8 8 0 1 0 3-6M4 4v4h4M12 8v4l3 2'];
const fuSt=A.st;A.st=v=>{fuSt(v);const[i,s]=v.split('|'),a=db.appts.find(x=>x.id===i);
 if(s==='Cancelled'&&a.madeSlot){db.slots=db.slots.filter(x=>x.id!==a.slotId);save();render()}};
