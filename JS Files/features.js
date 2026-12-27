/* v1.14: Favorite doctors, Doctor reviews, Appointment rescheduling. Render helpers are in logic.js. */
NT.resched=['Appointment rescheduled','appts','M4 12a8 8 0 1 0 3-6M4 4v4h4M12 8v4l3 2'];
NT.review=['New review','appts','M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z'];
NT.rate=['Rate your session','appts','M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1 5.900L12 16.900l-5.200 2.800 1-5.900-4.300-4.100 5.900-.800z'];
const find=id=>db.appts.find(x=>x.id===id);
const dropNotes=(...keys)=>{db.notes=(db.notes||[]).filter(n=>!keys.includes(n.key))};
const head=(id,t)=>`<div class="fu-head"><h2 id="${id}-title">${t}</h2><button type="button" class="ghost x" data-act="dlgclose" data-v="${id}" aria-label="Close">✕</button></div>`;
A.dlgclose=id=>$('#'+id).close();

/* ---- Favorite doctors ---- */
A.fav=id=>{const u=S.user,l=u.favs||(u.favs=[]),i=l.indexOf(id);i<0?l.push(id):l.splice(i,1);save();
 $('#docs').innerHTML=docList();$(`#docs [data-act="fav"][data-v="${id}"]`)?.focus();
 toast(i<0?'Saved to favorites.':'Removed from favorites.')};
A.favonly=()=>{S.flt.fav=!S.flt.fav;const b=$('.favonly');b.setAttribute('aria-pressed',!!S.flt.fav);b.innerHTML=star(!!S.flt.fav,16)+' Favorites';$('#docs').innerHTML=docList()};

/* ---- Appointment rescheduling ----
   Either side can propose a new time. The session returns to Pending and the other side Accepts or Cancels. */
A.rs=id=>{const a=find(id),doc=S.user.role==='doctor',o=user(doc?a.patientId:a.docId),s=doc?[]:openSlots(a.docId);
 const pick=doc?`<div class="row"><div><label for="rs-d">New date</label><input id="rs-d" name="date" type="date" min="${nowStr()}" value="${a.date}" required></div><div><label for="rs-t">New start time</label><input id="rs-t" name="time" type="time" value="${a.time}" required></div></div>`
  :s.length?pk('New schedule','slot',s[0].id,{t:'slot',title:'Choose a new schedule',slots:s.map(x=>[x.id,x.date,x.time])}):'';
 $('#rs').innerHTML=head('rs','Reschedule session')+`<p class="mu">With ${name(o)}. Currently <b>${when(a.date,a.time)}</b>.</p>`+
 (pick?`<form data-f="rs"><input type="hidden" name="of" value="${a.id}">${pick}<label for="rs-n">Reason (optional)</label><textarea id="rs-n" name="note" rows="2" maxlength="200" placeholder="Let ${doc?'the patient':'the doctor'} know why"></textarea><div class="err" role="alert"></div><button class="full">${doc?'Send new time to patient':'Request new time'}</button></form><p class="mu">The session returns to Pending until the other person accepts.</p>`
  :'<p>This doctor has no other open schedules right now. Check again later.</p>');
 $('#rs').showModal()};
H.rs=d=>{const a=find(d.of),doc=S.user.role==='doctor',say=m=>$('#rs .err').textContent=m;
 if(!a||!['Pending','Confirmed'].includes(a.status))return say('This session can no longer be rescheduled.');
 let s,made=false;
 if(doc){if(d.date+d.time<nowKey())return say('Choose a time in the future.');
  s=db.slots.find(x=>x.docId===a.docId&&x.date===d.date&&x.time===d.time);
  if(s&&s.id===a.slotId)return say('Choose a different time from the current one.');
  if(s&&taken(s.id))return say('You already have a session at that time.');
  if(!s){s={id:uid(),docId:a.docId,date:d.date,time:d.time};db.slots.push(s);made=true}}
 else{s=db.slots.find(x=>x.id===d.slot);if(!s||taken(s.id)||s.date+s.time<nowKey())return say('That schedule is no longer available. Choose another.')}
 const was={date:a.date,time:a.time},note=(d.note||'').trim();
 if(a.madeSlot)db.slots=db.slots.filter(x=>x.id!==a.slotId);
 Object.assign(a,{slotId:s.id,date:s.date,time:s.time,status:'Pending',by:S.user.role,madeSlot:made,resched:{...was,by:S.user.role,note}});
 dropNotes('confirm'+a.id,'r'+a.id);
 push(doc?a.patientId:a.docId,'resched',`${name(user(S.user.id))} moved the session from ${when(was.date,was.time)} to ${when(a.date,a.time)}${note?'. Reason: '+esc(note):''}`);
 save();$('#rs').close();S.tab='appts';render();toast('New time sent. Waiting for a reply.')};

/* ---- Doctor reviews ---- */
const RW=['','Poor','Fair','Good','Very good','Excellent'];
A.rv=id=>{const a=find(id),r=myRev(a),o=user(a.docId);
 $('#rv').innerHTML=head('rv',r?'Edit your review':'Rate your session')+`<p class="mu">With ${name(o)}, ${longD(a.date)}.</p>
<form data-f="rv"><input type="hidden" name="of" value="${a.id}"><fieldset class="rin"><legend>Rating</legend><div class="rin-row">${[5,4,3,2,1].map(i=>`<input type="radio" class="rr" id="rv-${i}" name="rating" value="${i}" ${r&&r.rating===i?'checked':''}><label for="rv-${i}" title="${i} star${i>1?'s':''}">${star(true,36)}<span class="sr">${i} star${i>1?'s':''}</span></label>`).join('')}</div><div class="mu rin-t" id="rv-t" role="status">${r?RW[r.rating]:'Select 1 to 5 stars'}</div></fieldset>
<label for="rv-x">Feedback (optional)</label><textarea id="rv-x" name="text" rows="3" maxlength="500" placeholder="How was your consultation?">${esc(r?.text)}</textarea><div class="err" role="alert"></div><button class="full">${r?'Save review':'Submit review'}</button></form>${r?'<button type="button" class="link rvdel" data-act="rvdel" data-v="'+a.id+'">Delete review</button>':''}`;
 $('#rv').showModal()};
document.addEventListener('change',e=>{if(e.target.name==='rating'&&$('#rv-t')){$('#rv-t').textContent=RW[+e.target.value];$('#rv .err').textContent=''}});
H.rv=d=>{const a=find(d.of),say=m=>$('#rv .err').textContent=m,n=+d.rating;
 if(!a||a.status!=='Completed'||a.patientId!==S.user.id)return say('Only completed sessions can be reviewed.');
 if(!(n>=1&&n<=5))return say('Choose a star rating from 1 to 5.');
 const l=db.reviews||(db.reviews=[]),old=myRev(a),text=(d.text||'').trim();
 if(old)Object.assign(old,{rating:n,text,at:Date.now(),date:nowStr()});else l.push({id:uid(),apptId:a.id,docId:a.docId,patientId:a.patientId,rating:n,text,date:nowStr(),at:Date.now()});
 dropNotes('review'+a.id,'rate'+a.id);
 push(a.docId,'review',`${name(user(S.user.id))} rated your session ${n} out of 5${text?': '+esc(text.length>120?text.slice(0,120)+'…':text):''}`,'review'+a.id);
 save();$('#rv').close();render();toast(old?'Review updated.':'Thanks for your review.')};
A.rvdel=id=>{if(!confirm('Delete your review?'))return;const a=find(id);db.reviews=(db.reviews||[]).filter(r=>r.apptId!==a.id);dropNotes('review'+a.id);save();$('#rv').close();render();toast('Review deleted.')};
/* ask the patient to rate once the doctor completes a session */
const rSt=A.st;A.st=v=>{rSt(v);const[i,s]=v.split('|'),a=find(i);if(s==='Completed'&&a)push(a.patientId,'rate',`How was your session with ${name(user(a.docId))}? Tap to leave a rating.`,'rate'+a.id)};
