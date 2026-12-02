/* Shangri-La View Hotel shared Concierge + reliable live booking bridge + admin enhancement loader. */
(()=>{
'use strict';
if(window.__svhConciergeLoaded)return;window.__svhConciergeLoaded=true;
const firebaseConfig={apiKey:'AIzaSyDhwIAmuZr5Xqo6Ql7LDKxrPiklpG5GTE',authDomain:'shangrila-booking.firebaseapp.com',projectId:'shangrila-booking',storageBucket:'shangrila-booking.firebasestorage.app',messagingSenderId:'981170210173',appId:'1:981170210173:web:4d74cb3f6109fe1c0a3814',measurementId:'G-ZYB3J8BW72'};
function loadScript(src){return new Promise((resolve,reject)=>{if(document.querySelector(`script[src="${src}"]`)){resolve();return}const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.appendChild(s)})}
async function getDb(){await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');await loadScript('https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore-compat.js');if(!window.firebase.apps.length)window.firebase.initializeApp(firebaseConfig);return window.firebase.firestore()}
function textOf(sel){const e=document.querySelector(sel);return e?e.value.trim():''}
function parseRoom(v){return /^Room\s+(\d+)\s+-\s+(.+?)\s+-\s+₦([\d,]+)/.exec(v||'')}
function bootConcierge(){
 const path=location.pathname.toLowerCase(),admin=/admin|login/.test(path);if(document.getElementById('svh-concierge-host'))return;
 const host=document.createElement('div');host.id='svh-concierge-host';document.body.appendChild(host);const root=host.attachShadow?host.attachShadow({mode:'open'}):host;
 root.innerHTML=`<style>:host{all:initial;position:fixed;right:20px;bottom:20px;z-index:2147483000;font-family:Inter,Arial,sans-serif;color:#f8f2e8}.wrap{display:flex;flex-direction:column;align-items:flex-end;gap:10px}.panel{display:none;width:min(370px,calc(100vw - 28px));max-height:min(620px,calc(100vh - 100px));overflow:hidden;flex-direction:column;border:1px solid #c7a86b55;border-radius:20px;background:#0c090af7;box-shadow:0 25px 80px #0009}.panel.open{display:flex}.head{display:flex;align-items:center;gap:11px;padding:15px 16px;background:linear-gradient(135deg,#4f111c,#7f1d2d)}.avatar{width:39px;height:39px;display:grid;place-items:center;border:1px solid #e0c894aa;border-radius:50%;color:#e0c894;font:20px Georgia}.head strong{display:block;font:600 16px Georgia}.head small{display:block;margin-top:2px;color:#dfd1bf;font-size:10px}.close{margin-left:auto;width:32px;height:32px;border:0;border-radius:9px;background:#ffffff14;color:#e0c894;font-size:20px;cursor:pointer}.messages{display:flex;flex-direction:column;gap:9px;overflow:auto;padding:14px;background:#100b0c;min-height:150px}.msg{max-width:88%;padding:10px 12px;border-radius:13px;font-size:12px;line-height:1.55}.bot{align-self:flex-start;background:#1a1113;border:1px solid #c7a86b22;color:#eee6db}.user{align-self:flex-end;background:#7f1d2d;color:#fff}.quick{display:flex;gap:7px;overflow:auto;padding:9px 12px 3px;background:#100b0c}.quick button{white-space:nowrap;border:1px solid #c7a86b4d;border-radius:999px;padding:7px 10px;background:#1a1113;color:#e0c894;font-size:10px;font-weight:600;cursor:pointer}.form{display:flex;gap:7px;padding:10px 12px 12px;border-top:1px solid #c7a86b26;background:#120d0e}.input{min-width:0;flex:1;border:1px solid #c7a86b40;border-radius:10px;padding:10px 11px;outline:0;background:#090707;color:#f8f2e8;font:12px Inter,Arial}.send{width:43px;border:0;border-radius:10px;background:#7f1d2d;color:#fff;font-weight:800;cursor:pointer}.links{display:flex;gap:7px;padding:0 12px 10px;background:#120d0e}.links a{flex:1;text-align:center;padding:8px;border-radius:9px;background:#1a1113;color:#e0c894;text-decoration:none;font-size:9px;font-weight:700}.launcher{position:relative;width:60px;height:60px;border:1px solid #c7a86b;border-radius:50%;display:grid;place-items:center;background:linear-gradient(145deg,#7f1d2d,#4f111c);color:#e0c894;box-shadow:0 15px 40px #0007;cursor:pointer;font:25px Georgia}.badge{position:absolute;right:-1px;top:-2px;width:16px;height:16px;border:2px solid #090707;border-radius:50%;background:#4ade80}@media(max-width:480px){:host{right:10px;bottom:10px}.panel{width:calc(100vw - 20px)}.launcher{width:55px;height:55px}}</style><div class="wrap"><section class="panel" id="panel"><div class="head"><div class="avatar">✦</div><div><strong>Shangri-La Concierge</strong><small>Online • ready to assist</small></div><button class="close" id="close">×</button></div><div class="messages" id="messages"></div><div class="quick" id="quick"></div><div class="links"><a href="booking.html">Book a Room</a><a href="contact.html">Contact</a></div><form class="form" id="form"><input class="input" id="input" autocomplete="off" placeholder="Ask about the hotel..."><button class="send" type="submit">➤</button></form></section><button class="launcher" id="launcher" aria-expanded="false">✦<span class="badge"></span></button></div>`;
 const $=id=>root.getElementById(id),panel=$('panel'),messages=$('messages'),quick=$('quick');
 // Automatically read the hotel's currently published public pages. This is retrieval, not model training.
 let websiteKnowledgeCache=null,websiteKnowledgeAt=0,websiteKnowledgePromise=null;
 async function getWebsiteKnowledge(){
  if(websiteKnowledgeCache&&Date.now()-websiteKnowledgeAt<180000)return websiteKnowledgeCache;
  if(websiteKnowledgePromise)return websiteKnowledgePromise;
  websiteKnowledgePromise=(async()=>{
   const origin=location.origin,queue=['/'],seen=new Set(),docs=[];
   while(queue.length&&seen.size<35){
    const path=queue.shift();if(seen.has(path))continue;seen.add(path);
    if(/admin|login|owner-app|private|dashboard/i.test(path))continue;
    try{
     const response=await fetch(origin+path,{cache:'no-store',credentials:'same-origin'});
     if(!response.ok||!/text\/html/i.test(response.headers.get('content-type')||''))continue;
     const html=await response.text(),doc=new DOMParser().parseFromString(html,'text/html');
     doc.querySelectorAll('script,style,noscript,svg,nav,footer,form,button,input,textarea,select,[aria-hidden="true"]').forEach(el=>el.remove());
     const title=(doc.querySelector('h1')?.textContent||doc.title||'').trim();
     const body=(doc.querySelector('main')||doc.querySelector('#content')||doc.body);
     const blocks=[...body.querySelectorAll('h1,h2,h3,p,li,dt,dd,article,section')].map(el=>(el.innerText||el.textContent||'').replace(/\\s+/g,' ').trim()).filter(t=>t.length>24&&t.length<900);
     const unique=[...new Set(blocks)];
     if(unique.length)docs.push({path,title,blocks:unique});
     for(const a of doc.querySelectorAll('a[href]')){
      try{
       const u=new URL(a.getAttribute('href'),origin);
       if(u.origin!==origin||u.search||u.hash)continue;
       let p=u.pathname;if(p.endsWith('/'))p+='index.html';
       if((p==='/'||/\\.html?$/i.test(p))&&!/admin|login|owner-app|private|dashboard/i.test(p)&&!seen.has(p))queue.push(p);
      }catch(_){}
     }
    }catch(_){}
   }
   websiteKnowledgeCache=docs;websiteKnowledgeAt=Date.now();return docs;
  })().finally(()=>{websiteKnowledgePromise=null});
  return websiteKnowledgePromise;
 }
 async function searchWebsiteKnowledge(question){
  const docs=await getWebsiteKnowledge();
  const stop=new Set(['the','and','for','with','what','where','when','how','does','can','you','your','are','is','this','that','from','about','hotel','please','tell','me','have','has','does','there','their','they','our','into','would','could','will']);
  const terms=String(question).toLowerCase().replace(/[^a-z0-9₦ ]/g,' ').split(/\\s+/).filter(w=>w.length>2&&!stop.has(w));
  if(!terms.length)return '';
  const hits=[];
  for(const d of docs)for(const block of d.blocks){
   const low=block.toLowerCase();let score=0;
   for(const term of terms)if(low.includes(term))score+=term.length>5?2:1;
   if(score>=2)hits.push({score,text:block,page:d.title||d.path});
  }
  hits.sort((a,b)=>b.score-a.score);
  const best=[];for(const h of hits){if(!best.some(x=>x.text===h.text))best.push(h);if(best.length===3)break}
  if(!best.length)return '';
  return 'I found this in the hotel’s currently published website information:\\n'+best.map(h=>'• '+h.text).join('\\n')+'\\nPage: '+best[0].page;
 }const add=(t,who='bot')=>{const e=document.createElement('div');e.className='msg '+who;e.textContent=t;messages.appendChild(e);messages.scrollTop=messages.scrollHeight};const answer=async q=>{
 q=String(q||'').toLowerCase();\n const publishedInfo=await searchWebsiteKnowledge(q);if(publishedInfo)return publishedInfo;
 const eventLink='https://shangrilaviewhotel.github.io/december-giveaway.html';
 const countdownLink='https://shangrilaviewhotel.github.io/giveaway-countdown.html';
 if(/guess.?\s*&?\s*win|give.?away|100\s*k|100,000|one hundred thousand|december event|december competition|winning number|pick a number|choose a number|event date|event time/.test(q))
  return 'GUESS & WIN — ₦100,000 CASH PRIZE. To participate, open '+eventLink+'; enter your name, choose one number from 1 to 1,000, and submit. The event reveal is scheduled for Saturday, 12 December 2026 at 6:00 PM (Nigeria time). The countdown/event page is '+countdownLink+'. The winning number is secret until the reveal. If your entry does not confirm, do not assume it has been recorded.';
 if(/countdown|big reveal|12\s*december|12th|saturday.*6|6\s*pm/.test(q))
  return 'The Guess & Win countdown is for Saturday, 12 December 2026 at 6:00 PM (Nigeria time). View it here: '+countdownLink+'. To enter the ₦100,000 giveaway, visit '+eventLink+'.';
 if(/book|reservation|room|stay|check.?in|check.?out/.test(q))
  return 'Use the hotel Booking page to view the current room options, select your dates and submit a reservation request: https://shangrilaviewhotel.github.io/booking.html. A reservation request is not confirmed until the hotel contacts you.';
 if(/price|rate|cost|how much/.test(q))
  return 'Room rates and availability can change. Please check the live Booking page for the current room catalogue and rates: https://shangrilaviewhotel.github.io/booking.html, or contact the hotel to confirm.';
 if(/location|address|where|direction|airport road|rumuosi/.test(q))
  return 'Shangri-La View Hotel is at Rumuosi Victory Estate, Airport Road, Port Harcourt, Rivers State, Nigeria.';
 if(/phone|call|contact|email|whatsapp/.test(q))
  return 'Contact Shangri-La View Hotel by phone: +234 811 084 4173 or email: shangrilaviewhotel@gmail.com. You can also visit the Contact page: https://shangrilaviewhotel.github.io/contact.html.';
 if(/website|web.?site|admin|dashboard|manage|online|link/.test(q))
  return 'The official hotel website is https://shangrilaviewhotel.github.io/. Visitors can use the Booking page for accommodation enquiries, the Contact page for enquiries, and the Guess & Win page for the December giveaway. The hotel admin dashboard is for authorised staff only.';
 if(/facility|facilities|bar|bush bar|lobby|reception|restaurant|pool|gym|wifi|wi.?fi|parking|conference/.test(q))
  return 'I can provide confirmed information about the hotel, but I do not yet have verified details for every facility or service. Please contact the hotel directly at +234 811 084 4173 or shangrilaviewhotel@gmail.com to confirm a specific facility.';
 return 'I am the Shangri-La View Hotel website assistant. I can help with room enquiries, booking links, location and contact details, the December ₦100,000 Guess & Win event, and the hotel website. If I do not have a verified answer, I will direct you to the hotel instead of guessing.';
};const send=t=>{if(!t)return;add(t,'user');add('Checking the hotel’s latest published information…');const pending=messages.lastElementChild;Promise.resolve(answer(t)).then(reply=>{if(pending&&pending.parentNode)pending.remove();add(reply)}).catch(()=>{if(pending&&pending.parentNode)pending.remove();add('I could not load the latest website information right now. Please try again or contact the hotel directly.')})};['Booking','Contact','Help'].forEach(label=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>send(label);quick.appendChild(b)});$('form').onsubmit=e=>{e.preventDefault();const i=$('input'),t=i.value.trim();i.value='';send(t)};$('launcher').onclick=()=>{const open=!panel.classList.contains('open');panel.classList.toggle('open',open);$('launcher').setAttribute('aria-expanded',String(open));if(open)$('input').focus()};$('close').onclick=()=>$('launcher').click();add(admin?'Welcome to the hotel concierge.':'Welcome to Shangri-La View Hotel. How may I assist you today?');
}
async function wireBookingForm(){
 const form=document.querySelector('form[action*="formspree"], form');if(!form||!document.querySelector('#room')||form.dataset.svhBridge)return;form.dataset.svhBridge='true';
 form.addEventListener('submit',async e=>{e.preventDefault();
   const room=textOf('#room'),m=parseRoom(room),checkIn=textOf('#checkin'),checkOut=textOf('#checkout'),name=textOf('#name'),email=textOf('#email'),phone=textOf('#phone'),message=textOf('#message');
   if(!m||!name||!email||!phone||!checkIn||!checkOut||new Date(checkOut)<=new Date(checkIn)){form.reportValidity();return}
   const btn=form.querySelector('button[type="submit"]'),old=btn?btn.textContent:'';if(btn){btn.disabled=true;btn.textContent='Saving reservation...'}
   try{
     const firestore=await getDb();const now=window.firebase.firestore.FieldValue.serverTimestamp();
     const saved=await firestore.collection('bookings').add({name,email,phone,room,roomNumber:m[1],roomType:m[2],price:Number(m[3].replace(/,/g,'')),checkIn,checkOut,message,status:'pending',createdAt:now,updatedAt:now});
     console.log('Shangri-La booking saved:',saved.id);
     try{await firestore.collection('messages').add({name,email,phone,subject:`Booking enquiry for Room ${m[1]}`,message:message||`${name} requested ${room} from ${checkIn} to ${checkOut}.`,source:'Booking form',status:'new',roomNumber:m[1],checkIn,checkOut,createdAt:now})}catch(msgErr){console.warn('Booking message mirror failed:',msgErr)}
     if(btn)btn.textContent='Reservation Saved';
     let notice=document.getElementById('svh-booking-success');if(!notice){notice=document.createElement('div');notice.id='svh-booking-success';notice.style.cssText='margin-top:18px;padding:16px;border:1px solid #c8a96b66;background:#172016;color:#fff;border-radius:4px;line-height:1.6;font-size:13px';form.parentNode.insertBefore(notice,form.nextSibling)}notice.innerHTML='<strong>Reservation request received.</strong><br>The hotel has received your booking request and will contact you to confirm the reservation.';form.reset();
   }catch(err){console.error('Shangri-La booking save failed:',err);if(btn)btn.textContent='Try Again';let notice=document.getElementById('svh-booking-error');if(!notice){notice=document.createElement('div');notice.id='svh-booking-error';notice.style.cssText='margin-top:18px;padding:14px;border:1px solid #c41e3a66;background:#241116;color:#fff';form.parentNode.insertBefore(notice,form.nextSibling)}notice.textContent='We could not save this reservation. Please try again or use WhatsApp to contact the hotel.'}
   finally{if(btn){btn.disabled=false;if(btn.textContent==='Saving reservation...')btn.textContent=old||'Reserve Now'}}
 });
}
async function loadAdminEnhancements(){if(!/admin/.test(location.pathname.toLowerCase()))return;try{await loadScript('admin-enhancements.js');await loadScript('admin-history.js')}catch(e){console.error('Admin enhancement/history loader failed:',e)}}
function start(){bootConcierge();if(/booking/.test(location.pathname.toLowerCase()))wireBookingForm();loadAdminEnhancements()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();