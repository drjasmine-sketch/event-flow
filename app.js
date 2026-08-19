const seedEvents=[
{id:"techcamp",name:"TechCamp Nigeria 2026",date:"2026-09-12",time:"10:00",location:"Warri Innovation Hub",capacity:300,category:"Technology",description:"A practical day of technology, creativity and digital skills."},
{id:"creative",name:"Creative Futures Summit",date:"2026-10-03",time:"12:00",location:"Lagos Conference Centre",capacity:180,category:"Business",description:"Meet creators, founders and young professionals building the future."},
{id:"community",name:"Community Connect",date:"2026-10-17",time:"09:30",location:"Delta Civic Hall",capacity:250,category:"Community",description:"An open community event focused on ideas, networking and impact."}
];
let events=JSON.parse(localStorage.getItem("eventflow_events")||"null")||seedEvents;
let registrations=JSON.parse(localStorage.getItem("eventflow_regs")||"[]");
const save=()=>{localStorage.setItem("eventflow_events",JSON.stringify(events));localStorage.setItem("eventflow_regs",JSON.stringify(registrations))};
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
function show(id){$$(".view").forEach(v=>v.classList.remove("active"));$("#"+id).classList.add("active");window.scrollTo({top:0,behavior:"smooth"})}
document.addEventListener("click",e=>{const v=e.target.closest("[data-view]")?.dataset.view;if(v){if(v==="events")renderEvents();if(v==="host")renderDashboard();show(v)}});

function formatDate(d){return new Date(d+"T00:00:00").toLocaleDateString(undefined,{month:"short",day:"numeric",year:"numeric"})}
function renderEvents(){
  $("#eventGrid").innerHTML=events.map(e=>`<article class="event-card"><span class="tag">${e.category}</span><h3>${e.name}</h3><p>${e.description||""}</p><div class="event-meta"><span>📅 ${formatDate(e.date)} · ${e.time}</span><span>📍 ${e.location}</span><span>👥 ${registrations.filter(r=>r.eventId===e.id).length}/${e.capacity} registered</span></div><button class="primary" onclick="openRegister('${e.id}')">Register free</button></article>`).join("");
}
function openRegister(id){
 const e=events.find(x=>x.id===id);
 $("#registerCard").innerHTML=`<p class="eyebrow">ATTENDEE REGISTRATION</p><h2>${e.name}</h2><p class="lead">${formatDate(e.date)} · ${e.time} · ${e.location}</p><form class="form-card" onsubmit="register(event,'${e.id}')"><label>Full name<input name="name" required placeholder="Your name"></label><label>Email<input name="email" type="email" required placeholder="you@example.com"></label><label>Phone<input name="phone" placeholder="+234..."></label><button class="primary">Get my ticket</button></form>`;
 show("register");
}
function register(ev,eventId){
 ev.preventDefault(); const f=new FormData(ev.target); const code="EF-"+Math.random().toString(36).slice(2,8).toUpperCase();
 registrations.push({id:crypto.randomUUID(),eventId,name:f.get("name"),email:f.get("email"),phone:f.get("phone"),code,checkedIn:false,createdAt:new Date().toISOString()});save();
 const e=events.find(x=>x.id===eventId);
 $("#ticketCard").innerHTML=`<div class="ticket"><span class="tag">${e.category}</span><h2>You're registered! 🎉</h2><p>${e.name}</p><div class="qr" id="qr"></div><div class="ticket-code">${code}</div><p>Show this QR code or ticket code at check-in.</p><button class="secondary" onclick="window.print()">Print ticket</button> <button class="primary" data-view="events">Done</button></div>`;
 new QRCode($("#qr"),{text:code,width:180,height:180});show("ticket");
}
function renderDashboard(){
 const total=registrations.length, checked=registrations.filter(r=>r.checkedIn).length;
 $("#hostDashboard").innerHTML=`<div class="stats"><div class="stat"><strong>${events.length}</strong><span>Events</span></div><div class="stat"><strong>${total}</strong><span>Registrations</span></div><div class="stat"><strong>${checked}</strong><span>Checked in</span></div></div><div class="form-card"><h3>Recent attendees</h3>${registrations.slice().reverse().slice(0,10).map(r=>{const e=events.find(x=>x.id===r.eventId);return `<div class="attendee"><span><b>${r.name}</b><br><small>${e?.name||"Event"} · ${r.code}</small></span><span class="${r.checkedIn?"badge":""}">${r.checkedIn?"Checked in":"Registered"}</span></div>`}).join("")||"<p>No registrations yet.</p>"}</div>`;
}
$("#eventForm").addEventListener("submit",e=>{
 e.preventDefault();const f=new FormData(e.target);
 events.push({id:crypto.randomUUID(),name:f.get("name"),date:f.get("date"),time:f.get("time"),location:f.get("location"),capacity:Number(f.get("capacity")),category:f.get("category"),description:f.get("description")});save();e.target.reset();renderEvents();renderDashboard();alert("Event published successfully!");show("events");
});
$("#checkinForm").addEventListener("submit",e=>{
 e.preventDefault();const code=$("#ticketInput").value.trim().toUpperCase();const r=registrations.find(x=>x.code===code);
 if(!r){$("#checkinResult").innerHTML='<div class="error">Ticket not found. Check the code and try again.</div>';return}
 const ev=events.find(x=>x.id===r.eventId);
 if(r.checkedIn){$("#checkinResult").innerHTML=`<div class="error"><b>Already checked in.</b><br>${r.name} · ${ev?.name||""}</div>`;return}
 r.checkedIn=true;r.checkedInAt=new Date().toISOString();save();
 $("#checkinResult").innerHTML=`<div class="success"><b>✓ Check-in successful!</b><br>${r.name} is attending ${ev?.name||"the event"}.</div>`;
});
renderEvents();
