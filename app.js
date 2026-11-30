(function(){
const E=window.BH;
const SB='https://lfvsfrfpevrjmspjaycc.supabase.co',KEY='sb_publishable_opPmE74Sx_Mk23SyFGjz6g__Epa7UKo';
const PC=['#e5484d','#12a594','#f5b82e','#3e8cf0','#46c35f','#ff7a3d'],PN=['أحمر','تركواز','أصفر','أزرق','أخضر','برتقالي'];
const $=s=>document.querySelector(s);const fmt=n=>Number(n).toLocaleString('en');
const qs=new URLSearchParams(location.search),DEMO=qs.has('demo');
let ui={screen:'home',modal:null,name:localStorage.getItem('bh_name')||'',joinCode:(qs.get('room')||'').toUpperCase(),compose:null,seen:0,sel:null,err:''};
let room=null,uid=null,sess=null,me=-1,poll=null,busy=false,lastDice=null;
const pawn=c=>`<svg class="pawn" viewBox="0 0 30 30"><ellipse cx="15" cy="26" rx="9" ry="3" fill="#0006"/><path d="M15 3a6 6 0 0 1 3 11c4 2 7 6 7 11H5c0-5 3-9 7-11a6 6 0 0 1 3-11z" fill="${c}" stroke="#fff" stroke-width="1.6"/></svg>`;
const coin=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#f0b429" stroke="#7a5605" stroke-width="5"/><circle cx="50" cy="50" r="33" fill="none" stroke="#a97a0a" stroke-width="3" stroke-dasharray="4 4"/><path d="M34 68V34l16 20 16-20v34" fill="none" stroke="#1a2233" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const icons={go:`<svg class="ic" viewBox="0 0 40 40"><path d="M6 20h24M22 10l10 10-10 10" stroke="#c0392b" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
rail:`<svg class="ic" viewBox="0 0 40 40"><path d="M4 22l32-12-4 6-10 3 2 10-4 2-3-9-9 3z" fill="#1a2233"/></svg>`,
util:`<svg class="ic" viewBox="0 0 40 40"><path d="M22 3L9 23h9l-3 14 16-22h-9z" fill="#e0a800" stroke="#1a2233" stroke-width="2"/></svg>`,
chance:`<svg class="ic" viewBox="0 0 40 40"><text x="20" y="32" font-size="34" font-weight="900" text-anchor="middle" fill="#e67e22">؟</text></svg>`,
chest:`<svg class="ic" viewBox="0 0 40 40"><rect x="5" y="14" width="30" height="20" rx="3" fill="#2b7bb9"/><rect x="5" y="8" width="30" height="9" rx="4" fill="#3e8cf0"/><rect x="17" y="17" width="6" height="7" fill="#f0b429"/></svg>`,
tax:`<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#f0b429" stroke="#1a2233" stroke-width="2.5"/><path d="M13 27L27 13M14 14h1M25 26h1" stroke="#1a2233" stroke-width="3.5" stroke-linecap="round"/></svg>`,
jail:`<svg class="ic" viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="3" fill="#ddd" stroke="#1a2233" stroke-width="2.5"/><path d="M14 8v24M20 8v24M26 8v24" stroke="#1a2233" stroke-width="3"/></svg>`,
park:`<svg class="ic" viewBox="0 0 40 40"><path d="M8 32c0-8 4-12 12-12s12 4 12 12z" fill="#e67e22"/><path d="M20 4c4 5 8 8 0 16-8-8-4-11 0-16z" fill="#2fbf5b"/></svg>`,
gojail:`<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#e5484d" stroke="#1a2233" stroke-width="2.5"/><path d="M12 20h16M22 14l6 6-6 6" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`};
const SKIN='#ffd9a8',OL='#1a2233';
function char2(k){const c=k<0?'#35507a':PC[k];const H={
0:`<path d="M7 11.5a8 8 0 0 1 16 0z" fill="${c}" stroke="${OL}" stroke-width="1"/><rect x="14" y="10" width="13" height="2.6" rx="1.3" fill="${c}" stroke="${OL}" stroke-width=".8"/>`,
1:`<path d="M7 13a8 8 0 0 1 16 0" stroke="${c}" stroke-width="2.2" fill="none"/><rect x="4.5" y="11" width="3.5" height="7" rx="1.6" fill="${c}" stroke="${OL}" stroke-width=".8"/><rect x="22" y="11" width="3.5" height="7" rx="1.6" fill="${c}" stroke="${OL}" stroke-width=".8"/>`,
2:`<rect x="10" y="0.5" width="10" height="8.5" rx="1" fill="${c}" stroke="${OL}" stroke-width="1"/><rect x="6.5" y="8" width="17" height="2.6" rx="1.3" fill="${c}" stroke="${OL}" stroke-width="1"/><rect x="10" y="6.3" width="10" height="1.8" fill="#fff"/>`,
3:`<path d="M7 11.5a8 8 0 0 1 16 0z" fill="${c}" stroke="${OL}" stroke-width="1"/><rect x="6.5" y="9.5" width="17" height="3" rx="1.5" fill="#fff" stroke="${OL}" stroke-width=".8"/><circle cx="15" cy="3.2" r="2.4" fill="#fff" stroke="${OL}" stroke-width=".8"/>`,
4:`<path d="M8 10.5a7 6 0 0 1 14 0z" fill="${c}" stroke="${OL}" stroke-width="1"/>`,
5:`<circle cx="10.5" cy="5" r="3.6" fill="#fff" stroke="${OL}" stroke-width=".9"/><circle cx="19.5" cy="5" r="3.6" fill="#fff" stroke="${OL}" stroke-width=".9"/><circle cx="15" cy="3" r="3.8" fill="#fff" stroke="${OL}" stroke-width=".9"/><rect x="8" y="7.5" width="14" height="4" rx="1" fill="${c}" stroke="${OL}" stroke-width=".9"/>`}[k<0?9:k]||'';
 const eyes=k===4?`<rect x="8.5" y="11.2" width="6" height="3.6" rx="1.4" fill="${OL}"/><rect x="15.5" y="11.2" width="6" height="3.6" rx="1.4" fill="${OL}"/><path d="M14.5 12.5h1" stroke="${OL}"/>`:`<circle cx="11.7" cy="13.6" r="1.35" fill="${OL}"/><circle cx="18.3" cy="13.6" r="1.35" fill="${OL}"/>`;
 return`<svg class="chr" viewBox="0 0 30 36"><ellipse cx="15" cy="34" rx="8" ry="2" fill="#0005"/><rect x="9" y="20.5" width="12" height="11.5" rx="5" fill="${c}" stroke="${OL}" stroke-width="1.2"/><circle cx="7.5" cy="25" r="2.2" fill="${SKIN}" stroke="${OL}" stroke-width=".9"/><circle cx="22.5" cy="25" r="2.2" fill="${SKIN}" stroke="${OL}" stroke-width=".9"/><ellipse cx="12" cy="32.5" rx="3" ry="1.6" fill="${OL}"/><ellipse cx="18" cy="32.5" rx="3" ry="1.6" fill="${OL}"/><circle cx="15" cy="14" r="8" fill="${SKIN}" stroke="${OL}" stroke-width="1.2"/>${eyes}<path d="M12 17.4q3 2.6 6 0" stroke="${OL}" stroke-width="1.1" fill="none" stroke-linecap="round"/>${H}</svg>`}
function toast(t){const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(toast.t);toast.t=setTimeout(()=>e.style.display='none',2600)}
// ---------- backend
async function ensureSession(){
 if(DEMO)return;
 try{sess=JSON.parse(localStorage.getItem('bh_sess')||'null')}catch(e){}
 const now=Date.now()/1000;
 if(sess&&sess.expires_at>now+60){uid=sess.user.id;return}
 if(sess&&sess.refresh_token){const r=await fetch(SB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:sess.refresh_token})});
  if(r.ok){sess=await r.json();localStorage.setItem('bh_sess',JSON.stringify(sess));uid=sess.user.id;return}}
 const r=await fetch(SB+'/auth/v1/signup',{method:'POST',headers:{apikey:KEY,'Content-Type':'application/json'},body:'{}'});
 if(!r.ok)throw new Error('تعذر الاتصال بالسيرفر');
 sess=await r.json();localStorage.setItem('bh_sess',JSON.stringify(sess));uid=sess.user.id}
async function rpc(fn,args){await ensureSession();
 const r=await fetch(SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:KEY,Authorization:'Bearer '+sess.access_token,'Content-Type':'application/json'},body:JSON.stringify(args||{})});
 const j=await r.json().catch(()=>null);
 if(!r.ok){const m=(j&&j.message)||'خطأ';throw new Error(m)}return j}
const ERR={no_room:'الغرفة مش موجودة',started:'اللعبة بدأت بالفعل',full:'الغرفة مليانة (6 لاعبين)',not_member:'انت مش في الغرفة',denied:'مش مسموح',few:'محتاج لاعبين اتنين على الأقل',not_playing:'اللعبة مش شغالة'};
const emsg=e=>ERR[e.message]||e.message;
// ---------- room lifecycle
function setRoom(r){room=r;me=r.members.findIndex(m=>m.uid===uid)}
async function enter(r){setRoom(r);if(room.state)onNew(room);localStorage.setItem('bh_room',r.code);ui.screen=r.status==='lobby'?'lobby':'game';document.body.classList.add('inroom');startPoll();render()}
async function create(){const n=cleanName();if(!n)return;try{enter(await rpc('bh_create',{p_name:n}))}catch(e){toast(emsg(e))}}
async function join(){const n=cleanName();if(!n)return;const c=(ui.joinCode||'').trim().toUpperCase();if(c.length<4)return toast('اكتب كود الغرفة');try{enter(await rpc('bh_join',{p_code:c,p_name:n}))}catch(e){toast(emsg(e))}}
function cleanName(){const n=($('#nm')?$('#nm').value:ui.name).trim().slice(0,20);if(!n){toast('اكتب اسمك الأول');return''}ui.name=n;localStorage.setItem('bh_name',n);return n}
function startPoll(){clearInterval(poll);poll=setInterval(tick,1500)}
async function tick(){if(!room||busy||DEMO)return;
 try{const r=await rpc('bh_get',{p_code:room.code,p_since:room.v});
  if(r.state==null&&r.v===room.v){room.members=r.members;room.host=r.host;return softRefresh()}
  const old=room;setRoom(r);if(r.status!=='lobby'&&ui.screen==='lobby')ui.screen='game';onNew(old);render()}
 catch(e){if(['not_member','no_room'].includes(e.message)){leaveLocal();toast('الغرفة اتقفلت')}}}
function softRefresh(){if(ui.screen!=='lobby')return;const sig=room.members.map(m=>m.uid+m.name).join()+room.host;if(sig!==ui.sig){ui.sig=sig;render()}}
function onNew(old){const s=room.state;if(!s)return;
 const d=s.dice.join()+'|'+s.log.slice(-2).join('|');if(!s.dice[0]){if(lastDice==null)lastDice=d;return}if(d!==lastDice){const first=lastDice==null;lastDice=d;if(!first)throwDice(s.dice)}}
function leaveLocal(){clearInterval(poll);room=null;me=-1;localStorage.removeItem('bh_room');ui.screen='home';ui.modal=null;document.body.classList.remove('inroom');history.replaceState(null,'',location.pathname);render()}
async function leave(){if(room&&room.status!=='lobby'&&!confirm('تخرج من اللعبة؟ تقدر ترجع بنفس كود الغرفة.'))return;if(room&&room.status==='lobby'){try{await rpc('bh_leave',{p_code:room.code})}catch(e){}}leaveLocal()}
async function closeRoom(){if(!confirm('تقفل الغرفة للكل؟'))return;try{await rpc('bh_close',{p_code:room.code})}catch(e){}leaveLocal()}
async function saveSettings(patch){const s=Object.assign({},room.settings,patch);try{await rpc('bh_settings',{p_code:room.code,p_settings:s});room.settings=s;render()}catch(e){toast(emsg(e))}}
async function startGame(){const st=Object.assign({cash:15000,maxRounds:0,auction:true,bots:0,timer:0},room.settings);const nb=Math.min(2,Number(st.bots)||0);
 const pls=room.members.map(m=>({id:m.uid,name:m.name}));for(let j=0;j<nb;j++)pls.push({id:'bot'+(j+1),name:'روبوت '+(j+1)});
 const g=E.newGame(pls,st);
 try{enter(await rpc('bh_start',{p_code:room.code,p_state:g}))}catch(e){toast(emsg(e))}}
async function submit(action,as){
 const who=as==null?me:as;
 if(DEMO){const r=E.apply(room.state,Object.assign({p:who},action));if(!r.ok)toast(r.err);onNew(room);render();return}
 if(busy)return;busy=true;
 try{const s=JSON.parse(JSON.stringify(room.state));const r=E.apply(s,Object.assign({p:who},action));
  if(!r.ok){if(as==null)toast(r.err);busy=false;return}
  const res=await rpc('bh_act',{p_code:room.code,p_expected:room.v,p_state:s});
  if(res.conflict){toast('اتحدّثت اللعبة، جرب تاني');const f=await rpc('bh_get',{p_code:room.code,p_since:-1});setRoom(f)}
  else{room.state=s;room.v=res.v;onNew(room)}
 }catch(e){toast(emsg(e))}
 busy=false;render()}
// ---------- render
function morph(p,q){const pc=[...p.childNodes],qc=[...q.childNodes];
 qc.forEach((n,i)=>{const o=pc[i];
  if(!o){p.appendChild(document.importNode(n,true));return}
  if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){p.replaceChild(document.importNode(n,true),o);return}
  if(n.nodeType!==1){if(o.data!==n.data)o.data=n.data;return}
  [...o.attributes].forEach(at=>{if(!n.hasAttribute(at.name))o.removeAttribute(at.name)});
  [...n.attributes].forEach(at=>{if(o.getAttribute(at.name)!==at.value)o.setAttribute(at.name,at.value)});
  morph(o,n)});
 while(p.childNodes.length>qc.length)p.removeChild(p.lastChild)}
function render(){document.body.classList.toggle('ingame',ui.screen==='game');
 const ae=document.activeElement;if(ui.screen==='lobby'&&ae&&(ae.tagName==='SELECT'||ae.tagName==='INPUT')){ui.pend=true;return}
 const app=$('#app');
 if(ui.screen==='home')app.innerHTML=homeH();
 else if(ui.screen==='lobby')app.innerHTML=lobbyH();
 else{const h=gameH(),pg=app.firstElementChild&&app.firstElementChild.id==='s-game';if(pg){const t=document.createElement('template');t.innerHTML=h;morph(app,t.content)}else app.innerHTML=h}
 bind();
 if(ui.screen==='game'&&room&&room.state){stepTokens();botCheck()}
}
function homeH(){return`<div class="screen on"><div class="bgpat"></div><div class="wrap"><div class="logo"><img src="logo.svg" alt="بنك الحظ"><p>اشتري المدن · ابني الفنادق · أفلس صحابك</p></div>
${ui.resume?`<div class="panel"><h3>انت لسه في غرفة ${esc(ui.resume.code)}</h3><div class="row" style="display:flex;gap:8px"><button class="btn red" style="flex:1" data-do="resume">كمّل اللعب</button><button class="btn alt" style="flex:1" data-do="forget">انسى الغرفة</button></div></div>`:''}<div class="panel"><h3>اسمك</h3><input id="nm" maxlength="20" placeholder="اكتب اسمك" value="${esc(ui.name)}"></div>
<button class="btn red" data-do="create" style="font-size:18px">اعمل غرفة جديدة</button>
<div class="row" style="display:flex;gap:8px"><input id="jc" maxlength="6" placeholder="كود الغرفة" value="${esc(ui.joinCode)}" style="direction:ltr;letter-spacing:4px;text-transform:uppercase"><button class="btn alt" data-do="join" style="padding:10px 22px">ادخل</button></div>
<button class="btn alt sm" data-do="rules" style="align-self:center">طريقة اللعب</button></div></div>`}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function lobbyH(){const host=room.host===uid,S=Object.assign({cash:15000,maxRounds:0,auction:true,bots:0,timer:0},room.settings);const nb=Number(S.bots)||0,tot=room.members.length+nb;
 const sel=(k,opts,cur)=>`<select data-set="${k}" ${host?'':'disabled'}>${opts.map(([v,l])=>`<option value="${v}" ${String(v)===String(cur)?'selected':''}>${l}</option>`).join('')}</select>`;
 return`<div class="screen on"><div class="bgpat"></div><div class="wrap lob"><div class="lobbyL">
<div style="display:flex;flex-direction:column;gap:8px"><div class="panel"><h3>كود الغرفة · شاركه مع صحابك</h3><div class="code">${room.code}</div>
<div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn alt sm" style="flex:1" data-do="copy">نسخ الرابط</button><button class="btn alt sm" style="flex:1" data-do="leave">خروج</button>${host?'<button class="btn red sm" style="flex:1" data-do="closeroom">اقفل للكل</button>':''}</div></div>
<div class="panel"><h3>إعدادات اللعبة ${host?'':'(المضيف بس اللي يغيّر)'}</h3><div class="opts">
<div class="opt">الفلوس الابتدائية${sel('cash',[[10000,'10,000'],[15000,'15,000'],[20000,'20,000'],[30000,'30,000']],S.cash)}</div>
<div class="opt">نهاية اللعبة${sel('maxRounds',[[0,'آخر لاعب يفضل'],[20,'20 جولة'],[40,'40 جولة'],[60,'60 جولة']],S.maxRounds)}</div>
<div class="opt">مدة اللعبة${sel('minutes',[[0,'بدون حد'],[10,'10 دقايق'],[20,'20 دقيقة'],[30,'30 دقيقة'],[60,'60 دقيقة']],S.minutes||0)}</div>
<div class="opt">وقت الدور${sel('timer',[[0,'بدون'],[20,'20 ثانية'],[30,'30 ثانية'],[45,'45 ثانية'],[60,'60 ثانية']],S.timer||0)}</div>
<div class="opt">المزاد على العقار${sel('auction',[[true,'شغال'],[false,'مقفول']],S.auction)}</div></div></div></div>
<div style="display:flex;flex-direction:column;gap:8px"><div class="panel"><h3>اللاعبين (${tot} من 6)</h3>
${room.members.map((m,k)=>`<div class="pl">${char(k)}<div class="nm">${esc(m.name)}${m.uid===uid?' (انت)':''}</div>${m.uid===room.host?'<span class="tag host">المضيف</span>':''}</div>`).join('')}
${Array.from({length:nb},(_,j)=>`<div class="pl">${char(room.members.length+j)}<div class="nm">روبوت ${j+1}</div><span class="tag">روبوت</span></div>`).join('')}
${host?`<div class="row" style="display:flex;gap:6px;padding-top:6px"><button class="btn alt sm" style="flex:1" data-bot="1" ${tot>=6||nb>=2?'disabled':''}>+ روبوت</button><button class="btn alt sm" style="flex:1" data-bot="-1" ${nb<=0?'disabled':''}>- روبوت</button></div>`:''}
${tot<6?`<div class="pl" style="opacity:.5">${char(-1)}<div class="nm">في انتظار لاعب…</div></div>`:''}</div>
${host?`<button class="btn red" data-do="start" style="font-size:18px" ${tot<2?'disabled':''}>ابدأ اللعبة</button>`:'<div class="panel" style="text-align:center;color:var(--mut)">في انتظار المضيف يبدأ اللعبة…</div>'}</div></div></div></div>`}
const HOUSE=`<svg viewBox="0 0 12 11"><path d="M1 5.5L6 1l5 4.5V10H1z" fill="#2fbf5b" stroke="#0a4a1f" stroke-width="1"/><rect x="5" y="6.5" width="2.2" height="3.5" fill="#0a4a1f"/></svg>`;
const HOTEL=`<svg viewBox="0 0 26 12" class="htl"><rect x="2" y="1" width="22" height="10" rx="1" fill="#e5484d" stroke="#6b0f13" stroke-width="1"/><g fill="#ffe9a8"><rect x="5" y="3" width="3" height="2.4"/><rect x="11.5" y="3" width="3" height="2.4"/><rect x="18" y="3" width="3" height="2.4"/><rect x="5" y="7" width="3" height="2.4"/><rect x="18" y="7" width="3" height="2.4"/></g><rect x="11.5" y="7" width="3" height="4" fill="#6b0f13"/></svg>`;
function sqH(i,s){const q=SQ[i],o=s.own[i];const corner=[0,10,20,30].includes(i);let h='';
 if(q.t==='prop'){h=`<div class="band" style="background:${GROUPS[q.g].c}">${o&&o.h?`<div class="hs">${o.h===5?HOTEL:HOUSE.repeat(o.h)}</div>`:''}</div><div class="nm">${q.n}</div><div class="pr">${q.p}</div>`}
 else h=`${icons[q.t]||''}<div class="nm" style="flex:none">${q.n}</div>${q.p?`<div class="pr">${q.p}</div>`:''}`;
 if(o)h+=`<div class="own" style="background:${PC[o.o]}"></div>`;
 const dp=ui.dpos||s.players.map(p=>p.pos);const tk=s.players.map((p,k)=>!p.out&&dp[k]===i?`<div class="tk ${ui.hop&&ui.hop[k]?'hop':''} ${s.turn===k&&s.phase!=='over'?'tkact':''}" style="--d:${k*.23}s">${char(k)}</div>`:'').join('');
 if(tk)h+=`<div class="tks">${tk}</div>`;
 const[r,c]=pos(i);return`<div class="sq ${corner?'corner':''} ${o&&o.m?'mort':''}" style="grid-row:${r};grid-column:${c}" data-sq="${i}">${h}</div>`}
function pos(i){let r,c;if(i<=10){r=11;c=11-i}else if(i<=20){c=1;r=11-(i-10)}else if(i<=30){r=1;c=1+(i-20)}else{c=11;r=1+(i-30)}return[r,c]}

function shade(h,f){const n=parseInt(h.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=f<0?0:255,p=Math.abs(f);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}
(function(){let d='<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
 PC.forEach((c,k)=>{d+=`<radialGradient id="b${k}" cx=".33" cy=".28" r=".95"><stop offset="0" stop-color="${shade(c,.6)}"/><stop offset=".42" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.5)}"/></radialGradient>`});
 d+='<radialGradient id="sk" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff2de"/><stop offset=".45" stop-color="#ffd2a0"/><stop offset="1" stop-color="#d28f58"/></radialGradient><linearGradient id="bs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5166"/><stop offset="1" stop-color="#151925"/></linearGradient><radialGradient id="sh"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient><radialGradient id="hl"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><radialGradient id="wh" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c3d6"/></radialGradient></defs></svg>';
 document.body.insertAdjacentHTML('beforeend',d)})();
function char3(k){const c=PC[k],f=`url(#b${k})`,dk=shade(c,-.55);const H={
0:`<path d="M15.5 23C14 5 46 5 44.5 23Z" fill="${f}" stroke="${dk}" stroke-width="1"/><path d="M29 22.5h20q3.5 0 3.5 2.6t-3.5 2.6H29z" fill="${f}" stroke="${dk}" stroke-width="1"/><circle cx="30" cy="8.6" r="2" fill="${shade(c,.5)}"/><ellipse cx="24" cy="12" rx="5" ry="2.4" transform="rotate(-25 24 12)" fill="url(#hl)"/>`,
1:`<path d="M14.5 29C13 6 47 6 45.5 29" stroke="${dk}" stroke-width="4.6" fill="none"/><path d="M14.5 29C13 6 47 6 45.5 29" stroke="${f}" stroke-width="3" fill="none"/><rect x="10" y="25" width="8" height="13" rx="3.6" fill="${f}" stroke="${dk}" stroke-width="1"/><rect x="42" y="25" width="8" height="13" rx="3.6" fill="${f}" stroke="${dk}" stroke-width="1"/><ellipse cx="13" cy="29" rx="1.6" ry="3" fill="url(#hl)"/>`,
2:`<path d="M15.5 22C14 4 46 4 44.5 22Z" fill="${f}" stroke="${dk}" stroke-width="1"/><rect x="12" y="19.5" width="36" height="5" rx="2.5" fill="${f}" stroke="${dk}" stroke-width="1"/><rect x="26.5" y="6" width="7" height="15" rx="2.5" fill="${shade(c,.25)}" stroke="${dk}" stroke-width=".8"/><ellipse cx="22" cy="12" rx="4.5" ry="2.4" transform="rotate(-30 22 12)" fill="url(#hl)"/>`,
3:`<path d="M16 21C15 5 45 5 44 21Z" fill="${f}" stroke="${dk}" stroke-width="1"/><rect x="14" y="17.5" width="32" height="7" rx="3.5" fill="url(#wh)" stroke="#8a97b0" stroke-width=".9"/><circle cx="30" cy="5.8" r="4.8" fill="url(#wh)" stroke="#8a97b0" stroke-width=".9"/><ellipse cx="22" cy="11" rx="4.5" ry="2.2" transform="rotate(-30 22 11)" fill="url(#hl)"/>`,
4:`<path d="M16.5 22L17.5 3 31 14z" fill="${f}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"/><path d="M43.5 22L42.5 3 29 14z" fill="${f}" stroke="${dk}" stroke-width="1" stroke-linejoin="round"/><path d="M20 17L20.4 8.5 26 13.5z" fill="#ffb3c1"/><path d="M40 17L39.6 8.5 34 13.5z" fill="#ffb3c1"/><path d="M15.5 23C15 10 45 10 44.5 23Z" fill="${f}" stroke="${dk}" stroke-width="1"/><ellipse cx="23" cy="15.5" rx="4.5" ry="2" transform="rotate(-20 23 15.5)" fill="url(#hl)"/>`,
5:`<path d="M30 17V7" stroke="${dk}" stroke-width="2.4" stroke-linecap="round"/><circle cx="30" cy="5.2" r="4" fill="${f}" stroke="${dk}" stroke-width="1"/><circle cx="28.6" cy="3.9" r="1.2" fill="#fff" opacity=".85"/><path d="M15.5 23C14 8 46 8 44.5 23Z" fill="${f}" stroke="${dk}" stroke-width="1"/><rect x="15.5" y="18.5" width="29" height="5" rx="2.5" fill="${shade(c,-.18)}" stroke="${dk}" stroke-width=".8"/><ellipse cx="23" cy="13" rx="4.5" ry="2.2" transform="rotate(-25 23 13)" fill="url(#hl)"/>`}[k]||'';
 return`<svg class="chr c3" viewBox="0 0 60 84"><ellipse cx="30" cy="79" rx="23" ry="5" fill="url(#sh)"/><ellipse cx="30" cy="73.5" rx="20" ry="6.5" fill="#0b0e16"/><ellipse cx="30" cy="71.6" rx="20" ry="6.5" fill="url(#bs)"/><ellipse cx="30" cy="70.6" rx="16" ry="4.6" fill="none" stroke="#fff" stroke-opacity=".18"/><path d="M12.5 70C12.5 54 21 45 30 43C39 45 47.5 54 47.5 70C42 74 18 74 12.5 70Z" fill="${f}" stroke="${dk}" stroke-width="1"/><ellipse cx="22.5" cy="57" rx="4" ry="10" transform="rotate(-14 22.5 57)" fill="url(#hl)" opacity=".7"/><ellipse cx="30" cy="44" rx="11" ry="3.6" fill="${shade(c,-.3)}"/><ellipse cx="30" cy="44.4" rx="9.6" ry="3" fill="#000" opacity=".18"/><circle cx="30" cy="30" r="14.5" fill="url(#sk)" stroke="#a8693a" stroke-width=".9"/><circle cx="22" cy="35.5" r="3.2" fill="#ff8a8a" opacity=".38"/><circle cx="38" cy="35.5" r="3.2" fill="#ff8a8a" opacity=".38"/><ellipse cx="24.6" cy="31" rx="2.2" ry="2.9" fill="#1a2233"/><ellipse cx="35.4" cy="31" rx="2.2" ry="2.9" fill="#1a2233"/><circle cx="25.3" cy="29.8" r=".9" fill="#fff"/><circle cx="36.1" cy="29.8" r=".9" fill="#fff"/><path d="M25.5 37q4.5 4 9 0" stroke="#1a2233" stroke-width="1.5" fill="none" stroke-linecap="round"/><ellipse cx="23.5" cy="23.5" rx="5" ry="2.8" transform="rotate(-30 23.5 23.5)" fill="url(#hl)" opacity=".55"/>${H}</svg>`}
function char(k){return ui.t3&&k>=0?char3(k):char2(k)}
function dieInner(n){const P={0:[],1:[[50,50]],2:[[25,25],[75,75]],3:[[25,25],[50,50],[75,75]],4:[[25,25],[75,25],[25,75],[75,75]],5:[[25,25],[75,25],[50,50],[25,75],[75,75]],6:[[25,22],[75,22],[25,50],[75,50],[25,78],[75,78]]};return P[n||5].map(([x,y])=>`<i style="left:${x-10}%;top:${y-10}%"></i>`).join('')}
function dieF(n){return`<div class="die${n?'':' ghost'}">${dieInner(n)}</div>`}
const dl=document.createElement('div');dl.id='dl';document.body.appendChild(dl);
function throwDice(v){dl.innerHTML='';const W=innerWidth,H=innerHeight,sz=Math.round(Math.min(70,Math.max(36,Math.min(W,H)*.14)));
 v.forEach((val,j)=>{const el=document.createElement('div');el.className='dT';el.style.cssText=`width:${sz}px;height:${sz}px;margin:${-sz/2}px 0 0 ${-sz/2}px`;el.innerHTML=dieInner(1+Math.random()*6|0);dl.appendChild(el);
  const sg=j?-1:1,sx=j?W+sz:-sz,sy=H*(.15+Math.random()*.7),ex=W*(.22+Math.random()*.56),ey=H*(.2+Math.random()*.55),mx=(sx+ex)/2,my=Math.min(sy,ey)-H*.28,r0=Math.random()*360,rt=r0+sg*(600+Math.random()*420);
  const T=(x,y,r,s)=>`translate(${x}px,${y}px) rotate(${r}deg) scale(${s})`;
  el.animate([{transform:T(sx,sy,r0,1.15)},{transform:T(mx,my,(r0+rt)/2,1.35),offset:.42},{transform:T(ex,ey,rt,1),offset:.68},{transform:T(ex+sg*sz*.35,ey-sz*.3,rt+sg*14,1.08),offset:.8},{transform:T(ex+sg*sz*.5,ey,rt+sg*24,1)}],{duration:1300,easing:'cubic-bezier(.3,.6,.4,1)',fill:'forwards'});
  const iv=setInterval(()=>{el.innerHTML=dieInner(1+Math.random()*6|0)},85);setTimeout(()=>{clearInterval(iv);el.innerHTML=dieInner(val)},1050);
  setTimeout(()=>{el.animate([{opacity:1},{opacity:0}],{duration:500,fill:'forwards'})},3200)});
 setTimeout(()=>{dl.innerHTML=''},3800);ui.roll=true;clearTimeout(throwDice.t);throwDice.t=setTimeout(()=>{ui.roll=false;render()},1450)}

function gameH(){const s=room.state,cp=s.players[s.turn],mine=s.turn===me;
 const center=`<div class="center"><div class="tt">بنك الحظ</div><div class="dice ${ui.roll?'hid':''}">${dieF(s.dice[0])}${dieF(s.dice[1])}</div>
 ${s.card?`<div class="cardb ${s.card.kind}"><b>${s.card.kind==='chance'?'فرصة':'صندوق الحظ'}</b>${s.card.x}</div>`:''}
 <div class="cd" id="cd">${cdText()}</div><div class="evt">${s.log.slice(-2).join('<br>')}</div>${s.settings.maxRounds?`<div class="evt" style="min-height:0">الجولة ${s.round} من ${s.settings.maxRounds}</div>`:''}</div>`;
 const board=SQ.map((_,i)=>sqH(i,s)).join('');
 const plist=s.players.map((p,k)=>{const mini=E.ownedBy(s,k).map(i=>`<i style="background:${SQ[i].g?GROUPS[SQ[i].g].c:'#889'};${s.own[i].m?'opacity:.3':''}"></i>`).join('');
  const m=room.members[k];const idle=m&&m.idle>40&&k!==me&&!p.out;
  return`<div class="prow ${k===s.turn?'turn':''} ${p.out?'out':''} ${k===me?'me':''}">${char(k)}<div class="n">${esc(p.name)}${p.jail?' (سجن)':''}${idle?' (غايب)':''}</div><div class="mini">${mini}</div><div class="m">${fmt(p.cash)}</div></div>`}).join('');
 return`<div class="screen on" id="s-game"><div class="bgpat"></div><div class="boardwrap"><div class="board">${board}${center}</div></div>
 <div class="side"><div class="plist">${plist}</div>${actH(s,cp,mine)}<div class="logb">${s.log.slice(-8).map(l=>`<div>${l}</div>`).join('')}</div>
 <div class="row" style="display:flex;gap:6px"><button class="btn alt sm" style="flex:1" data-do="props">عقاراتي</button><button class="btn alt sm" style="flex:1" data-do="trade">تبادل${s.trade&&s.trade.to===me?' •':''}</button><button class="btn alt sm" style="flex:1" data-do="menu">القائمة</button><button class="btn alt sm" style="flex:1" data-do="leave">خروج</button></div></div>
 ${modalH(s)}</div>`}
function actH(s,cp,mine){const P=s.players[me];if(!P||P.out)return`<div class="act"><div class="msg">${P?'انت خرجت من اللعبة، تقدر تتفرج':'متفرج'}</div></div>`;
 if(s.phase==='over')return`<div class="act"><div class="msg">اللعبة خلصت</div></div>`;
 const idleOf=k=>{const m=room.members[k];return m&&m.idle>40};
 if(s.phase==='debt'){if(s.debt.pi===me)return`<div class="act"><div class="msg">عليك دين <b>${fmt(s.debt.amt)}</b> وفلوسك ${fmt(P.cash)}. بيع أو ارهن عقارات</div><div class="row"><button class="btn alt" data-do="props">عقاراتي</button><button class="btn ${P.cash>=s.debt.amt?'':'dis'}" data-a="payDebt">سدد</button><button class="btn red" data-do="bk">أفلس</button></div></div>`;
  return`<div class="act"><div class="msg">${esc(s.players[s.debt.pi].name)} بيجيب فلوس لسداد دين…</div>${idleOf(s.debt.pi)?afkBtn(s.debt.pi):''}</div>`}
 if(s.phase==='auction')return`<div class="act"><div class="msg">مزاد على <b>${SQ[s.auction.i].n}</b></div></div>`;
 if(s.phase==='buy'){if(mine)return`<div class="act"><div class="msg">وقفت على <b>${SQ[s.buy.i].n}</b></div><div class="row"><button class="btn red ${P.cash>=SQ[s.buy.i].p?'':'dis'}" data-a="buy">اشتري ${fmt(SQ[s.buy.i].p)}</button><button class="btn alt" data-a="decline">${s.settings.auction?'مزاد':'سيبه'}</button></div></div>`;
  return`<div class="act"><div class="msg">${esc(cp.name)} بيقرر يشتري ولا لأ…</div>${idleOf(s.turn)?afkBtn(s.turn):''}</div>`}
 if(!mine)return`<div class="act"><div class="msg">دور <b>${esc(cp.name)}</b></div>${idleOf(s.turn)?afkBtn(s.turn):''}</div>`;
 if(s.phase==='roll'){const j=P.jail;return`<div class="act"><div class="msg">${j?'انت في السجن':'دورك'}${s.again?' · رمية تانية':''}</div><div class="row"><button class="btn red" data-a="roll">${j?'ارمي (مزدوج يخرجك)':'ارمي النرد'}</button></div>${j?`<div class="row"><button class="btn alt ${P.cash>=500?'':'dis'}" data-a="payJail">ادفع 500</button><button class="btn alt ${P.jc?'':'dis'}" data-a="jailCard">كارت خروج (${P.jc})</button></div>`:''}</div>`}
 return`<div class="act"><div class="msg">${s.again?'رميت مزدوج، ارمي تاني بعد ما تخلص':'خلصت؟'}</div><div class="row"><button class="btn red" data-a="endTurn">${s.again?'ارمي تاني':'خلّص الدور'}</button></div></div>`}
function afkBtn(k){return`<div class="row"><button class="btn alt sm" data-afk="${k}">اللاعب غايب، تخطّاه</button></div>`}
function cardH(i,s){const q=SQ[i],o=s&&s.own[i];
 if(q.t==='prop'){const g=GROUPS[q.g];return`<div class="pcard"><div class="hd" style="background:${g.c}"><small>${g.n}</small><b>${q.n}</b></div><table><tr><td>الإيجار</td><td>${q.r[0]}</td></tr><tr><td>مجموعة كاملة</td><td>${q.r[0]*2}</td></tr><tr><td>مع بيت</td><td>${q.r[1]}</td></tr><tr><td>مع 2 بيت</td><td>${q.r[2]}</td></tr><tr><td>مع 3 بيوت</td><td>${q.r[3]}</td></tr><tr><td>مع 4 بيوت</td><td>${q.r[4]}</td></tr><tr><td>مع فندق</td><td>${q.r[5]}</td></tr><tr><td>سعر البيت/الفندق</td><td>${q.h}</td></tr><tr><td>الرهن</td><td>${q.p/2}</td></tr></table>${ownTxt(o,s)}</div>`}
 if(q.t==='rail')return`<div class="pcard"><div class="hd" style="background:#333"><small>مواصلات</small><b>${q.n}</b></div><table><tr><td>إيجار (1)</td><td>250</td></tr><tr><td>إيجار (2)</td><td>500</td></tr><tr><td>إيجار (3)</td><td>1000</td></tr><tr><td>إيجار (4)</td><td>2000</td></tr><tr><td>الرهن</td><td>1000</td></tr></table>${ownTxt(o,s)}</div>`;
 if(q.t==='util')return`<div class="pcard"><div class="hd" style="background:#7a6a2a"><small>خدمات</small><b>${q.n}</b></div><table><tr><td>لو تملك واحدة</td><td>40 × النرد</td></tr><tr><td>لو تملك الاتنين</td><td>100 × النرد</td></tr><tr><td>الرهن</td><td>750</td></tr></table>${ownTxt(o,s)}</div>`;
 return`<div class="pcard"><div class="hd" style="background:#555"><b>${q.n}</b></div><div class="own" style="padding:14px">${q.a?'ادفع '+q.a:''}</div></div>`}
function ownTxt(o,s){if(!s)return'';if(!o)return'<div class="own">متاح للشراء</div>';return`<div class="own">المالك: <b style="color:${PC[o.o]}">${esc(s.players[o.o].name)}</b>${o.m?' · مرهون':''}${o.h?` · ${o.h===5?'فندق':o.h+' بيت'}`:''}</div>`}
function modalH(s){const m=ui.modal;let body='';
 const wrap=b=>`<div class="modal" data-bg="1"><div class="box">${b}</div></div>`;
 if(s.phase==='over'){const w=s.players[s.winner.i];const rank=s.players.map((p,k)=>({p,k,w:E.netWorth(s,k)})).sort((a,b)=>b.w-a.w);
  return wrap(`<div class="win"><h1>🏆 ${esc(w.name)} كسب!</h1><p style="color:var(--mut);margin:6px 0 10px">${s.winner.why==='last'?'آخر لاعب فاضل':s.winner.why==='time'?'أعلى ثروة بعد انتهاء الوقت':'أعلى ثروة بعد '+s.settings.maxRounds+' جولة'}</p>${rank.map(r=>`<div class="pmg"><div class="sw" style="background:${PC[r.k]}"></div><div class="t">${esc(r.p.name)}${r.p.out?' (أفلس)':''}</div><b>${fmt(r.w)}</b></div>`).join('')}<div class="row" style="display:flex;gap:8px;margin-top:10px"><button class="btn red" data-do="leave" style="flex:1">رجوع للرئيسية</button></div></div>`).replace('🏆','')}
 if(s.phase==='auction'){const a=s.auction,q=SQ[a.i],my=a.turn===me,P=s.players[me];
  return wrap(`<div class="mrow">${cardH(a.i,s)}<div class="mcol"><h2>مزاد: ${q.n}</h2><p>أعلى عرض: <b style="color:var(--gold)">${a.hi!=null?fmt(a.bid)+' من '+esc(s.players[a.hi].name):'لسه مفيش'}</b><br>الدور على: <b>${a.turn>=0?esc(s.players[a.turn].name):'-'}</b></p>
  ${my?`<div class="row" style="display:flex;gap:6px">${[10,100,500].map(x=>`<button class="btn ${P.cash>=a.bid+x?'':'dis'}" data-bid="${a.bid+x}">${fmt(a.bid+x)}</button>`).join('')}</div><button class="btn alt" data-a="passBid">انسحب</button>`:`<p>استنى دورك…</p>${a.turn>=0&&room.members[a.turn]&&room.members[a.turn].idle>40?afkBtn(a.turn):''}`}</div></div>`)}
 if(s.phase==='buy'&&s.turn===me&&!m)return wrap(`<div class="mrow">${cardH(s.buy.i,s)}<div class="mcol"><h2>${SQ[s.buy.i].n}</h2><p>السعر ${fmt(SQ[s.buy.i].p)} · فلوسك ${fmt(s.players[me].cash)}</p><button class="btn red ${s.players[me].cash>=SQ[s.buy.i].p?'':'dis'}" data-a="buy">اشتري</button><button class="btn alt" data-a="decline">${s.settings.auction?'اعمل مزاد':'سيبه'}</button></div></div>`);
 if(!m)return'';
 if(m.t==='sq')return wrap(`<div class="mrow">${cardH(m.i,s)}<div class="mcol"><button class="btn alt" data-do="close">إغلاق</button></div></div>`);
 if(m.t==='rules')return wrap(`<div class="mcol"><h2>طريقة اللعب</h2><p>ارمي النرد وتحرك. تقدر تشتري أي عقار مش مملوك تقف عليه، حتى في أول دور حسب القواعد الكلاسيكية. رفض الشراء بيعمل مزاد لكل اللاعبين. خد 2000 كل ما تعدي أو تقف على انطلاق. اشتري المدن اللي توصلها، ولو حد وصل لمدينتك يدفعلك إيجار. لو جمعت كل مدن مجموعة لونية تقدر تبني بيوت (لحد 4) وبعدها فندق، والإيجار بيزيد. كروت "فرصة" و"صندوق الحظ" بتجيب مفاجآت. البناء والبيع بالتساوي على المجموعة، والرهن محتاج تبيع كل مباني المجموعة الأول. مفيش إيجار على العقار المرهون، وفك الرهن بقيمته + 10%. السجن بتدخله من مربع "اذهب للسجن" أو كارت أو 3 رميات مزدوجة متتالية. لو مديون ومعكش فلوس بيع مباني أو ارهن عقارات، ولو مفيش حل بتفلس. بتكسب لما كل اللاعبين يفلسوا غيرك، أو بأعلى ثروة لو الغرفة محددة بعدد جولات.</p><button class="btn" data-do="close">تمام</button></div>`);
 if(m.t==='menu')return wrap(`<div class="mcol"><h2>القائمة</h2><button class="btn alt" data-do="rules">طريقة اللعب</button>${room.host===uid?'<button class="btn alt" data-do="closeroom">اقفل الغرفة للكل</button>':''}<button class="btn alt" data-do="fs">شاشة كاملة</button><button class="btn alt" data-do="leave">اخرج من الغرفة (ترجع بالكود)</button><button class="btn red" data-do="resign">انسحب (افلس)</button><button class="btn alt" data-do="close">رجوع</button></div>`);
 if(m.t==='props'){const mineP=E.ownedBy(s,me).sort((a,b)=>a-b);const can=s.phase!=='auction'&&(s.phase!=='debt'||s.debt.pi===me);const turnOnly=s.phase!=='debt'&&s.phase!=='auction';
  return wrap(`<div class="mcol"><h2>عقاراتي · فلوسك ${fmt(s.players[me].cash)}</h2>${mineP.length?mineP.map(i=>{const q=SQ[i],o=s.own[i];const b=[];
   if(can&&q.t==='prop'){if(turnOnly&&!E.canBuild(s,me,i))b.push(`<button class="btn" data-a="build" data-i="${i}">ابني ${q.h}</button>`);if(E.canSell(s,me,i)==null)b.push(`<button class="btn alt" data-a="sell" data-i="${i}">بيع مبنى</button>`)}
   if(can&&!o.m&&!E.groupHasHouses(s,i))b.push(`<button class="btn alt" data-a="mortgage" data-i="${i}">ارهن ${q.p/2}</button>`);
   if(turnOnly&&o.m&&s.players[me].cash>=E.unmortCost(i))b.push(`<button class="btn" data-a="unmortgage" data-i="${i}">فك ${E.unmortCost(i)}</button>`);
   return`<div class="pmg"><div class="sw" style="background:${q.g?GROUPS[q.g].c:'#667'}"></div><div class="t">${q.n}<small>${o.m?'مرهون':o.h?(o.h===5?'فندق':o.h+' بيت'):'إيجار '+fmt(E.rentOf(s,i,s.dice)||q.r&&q.r[0]||0)}</small></div>${b.join('')}</div>`}).join(''):'<p>مفيش عقارات لسه</p>'}
   ${s.players[me].jc?`<p>كروت خروج من السجن: ${s.players[me].jc}</p>`:''}<button class="btn alt" data-do="close">إغلاق</button></div>`)}
 if(m.t==='trade')return wrap(tradeH(s));
 if(m.t==='bk')return wrap(`<div class="mcol"><h2>تأكيد الإفلاس</h2><p>هتخرج من اللعبة وعقاراتك هتروح للدائن أو البنك.</p><button class="btn red" data-a="bankrupt">أفلس</button><button class="btn alt" data-do="close">لأ</button></div>`);
 return''}
function tradeH(s){const t=s.trade;
 if(t){const A=s.players[t.from],B=s.players[t.to],names=l=>l.length?l.map(i=>SQ[i].n).join('، '):'-';
  const txt=`<p><b>${esc(A.name)}</b> يدي: ${t.gc?fmt(t.gc)+' فلوس · ':''}${names(t.gp)}${t.gj?' · '+t.gj+' كارت سجن':''}<br><b>${esc(B.name)}</b> يدي: ${t.rc?fmt(t.rc)+' فلوس · ':''}${names(t.rp)}${t.rj?' · '+t.rj+' كارت سجن':''}</p>`;
  if(t.to===me)return`<div class="mcol"><h2>عرض تبادل ليك</h2>${txt}<div class="row" style="display:flex;gap:8px"><button class="btn red" data-a="accept">وافق</button><button class="btn alt" data-a="reject">ارفض</button></div><button class="btn alt sm" data-do="close">لاحقاً</button></div>`;
  return`<div class="mcol"><h2>عرض تبادل</h2>${txt}<p style="color:var(--mut)">${t.from===me?'مستني الرد…':''}</p>${t.from===me?'<button class="btn alt" data-a="reject">اسحب العرض</button>':''}<button class="btn alt sm" data-do="close">إغلاق</button></div>`}
 const c=ui.compose||(ui.compose={to:s.players.findIndex((p,k)=>k!==me&&!p.out),gc:0,rc:0,gp:[],rp:[],gj:0,rj:0});
 const T=s.players[c.to];const list=(k,sel,key)=>E.ownedBy(s,k).filter(i=>!E.groupHasHouses(s,i)).sort((a,b)=>a-b).map(i=>`<label class="chk"><input type="checkbox" data-tp="${key}" data-i="${i}" ${sel.includes(i)?'checked':''}><span style="width:8px;height:14px;background:${SQ[i].g?GROUPS[SQ[i].g].c:'#667'};display:inline-block"></span>${SQ[i].n}</label>`).join('')||'<p style="font-size:11px;color:var(--mut)">مفيش عقارات متاحة</p>';
 return`<div class="mcol"><h2>اعرض تبادل</h2><select data-tto>${s.players.map((p,k)=>k!==me&&!p.out?`<option value="${k}" ${k===c.to?'selected':''}>${esc(p.name)}</option>`:'').join('')}</select>
 <div class="tcols"><div><h4>انت تدي</h4><input type="number" min="0" data-tc="gc" value="${c.gc}" placeholder="فلوس"><div class="scr">${list(me,c.gp,'gp')}</div></div>
 <div><h4>${esc(T?T.name:'')} يدي</h4><input type="number" min="0" data-tc="rc" value="${c.rc}" placeholder="فلوس"><div class="scr">${T?list(c.to,c.rp,'rp'):''}</div></div></div>
 <div class="row" style="display:flex;gap:8px"><button class="btn red" data-send>ابعت العرض</button><button class="btn alt" data-do="close">إلغاء</button></div></div>`}
// ---------- events
function bind(){
 const g=(s)=>document.querySelectorAll(s);
 g('[data-do]').forEach(e=>e.onclick=()=>doIt(e.dataset.do));
 g('[data-a]').forEach(e=>e.onclick=()=>{const a={t:e.dataset.a};if(e.dataset.i!=null)a.i=+e.dataset.i;if(['buy','decline','roll','endTurn','payDebt','accept','reject','bankrupt','passBid'].includes(a.t)||ui.modal&&ui.modal.t!=='props')ui.modal=(a.t==='buy'||a.t==='decline'||a.t==='bankrupt')?null:ui.modal;
  if(a.t==='accept'||a.t==='reject'||a.t==='bankrupt')ui.modal=null;submit(a)});
 g('[data-bot]').forEach(e=>e.onclick=()=>{const n=Math.max(0,Math.min(2,(Number(room.settings.bots)||0)+Number(e.dataset.bot)));if(room.members.length+n<=6)saveSettings({bots:n})});
 g('[data-bid]').forEach(e=>e.onclick=()=>submit({t:'bid',amt:+e.dataset.bid}));
 g('[data-afk]').forEach(e=>e.onclick=()=>submit({t:'afk',target:+e.dataset.afk}));
 g('[data-sq]').forEach(e=>e.onclick=()=>{ui.modal={t:'sq',i:+e.dataset.sq};render()});
 const bg=document.querySelector('[data-bg]');if(bg)bg.onclick=ev=>{if(ev.target===bg&&room&&room.state&&room.state.phase!=='over'&&room.state.phase!=='auction'){ui.modal=null;render()}};
 g('[data-set]').forEach(e=>{e.onblur=()=>{if(ui.pend){ui.pend=false;render()}};e.onchange=()=>{e.blur();let v=e.value;if(v==='true')v=true;else if(v==='false')v=false;else v=Number(v);saveSettings({[e.dataset.set]:v})}});
 const c=ui.compose;
 g('[data-tto]').forEach(e=>e.onchange=()=>{c.to=+e.value;c.rp=[];render()});
 g('[data-tc]').forEach(e=>e.onchange=()=>{c[e.dataset.tc]=Math.max(0,Math.floor(+e.value||0))});
 g('[data-tp]').forEach(e=>e.onchange=()=>{const arr=c[e.dataset.tp],i=+e.dataset.i;const x=arr.indexOf(i);if(e.checked&&x<0)arr.push(i);if(!e.checked&&x>=0)arr.splice(x,1)});
 g('[data-send]').forEach(e=>e.onclick=()=>{const o=Object.assign({t:'offer'},c);ui.compose=null;ui.modal={t:'trade'};submit(o)});
 const jc=$('#jc');if(jc)jc.oninput=()=>ui.joinCode=jc.value;
}
async function doIt(d){
 switch(d){
 case 'create':return create();case 'join':return join();case 'leave':return leave();case 'start':return startGame();
 case 'copy':{const u=location.origin+location.pathname+'?room='+room.code;(navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(()=>toast('اتنسخ الرابط')).catch(()=>prompt('انسخ الرابط',u));return}
 case 'rules':ui.modal={t:'rules'};if(ui.screen==='home'){alert('ارمي النرد، اشتري المدن، خد إيجار، ابني بيوت وفنادق، وأفلس الباقي!');return}return render();
 case 'close':ui.modal=null;ui.compose=null;return render();
 case 'fs':{const el=document.documentElement;try{(el.requestFullscreen?el.requestFullscreen():Promise.reject()).then(()=>{try{screen.orientation.lock('landscape')}catch(e){}}).catch(()=>toast('المتصفح مش بيدعم ملء الشاشة'))}catch(e){}return}
 case 'props':case 'trade':case 'menu':case 'bk':ui.modal={t:d};return render();
 case 'closeroom':return closeRoom();
 case 'resume':{const r=ui.resume;ui.resume=null;return enter(r)}
 case 'forget':{const r=ui.resume;ui.resume=null;localStorage.removeItem('bh_room');if(r&&r.status==='lobby'){try{await rpc('bh_leave',{p_code:r.code})}catch(e){}}return render()}
 case 'resign':if(confirm('تنسحب من اللعبة؟')){ui.modal=null;submit({t:'resign'})}return}
}
let botTimer=null,botKey='';
const isBot=(s,k)=>String(s.players[k].id).startsWith('bot');
function botActor(s){if(s.trade&&isBot(s,s.trade.to))return s.trade.to;
 if(s.phase==='debt')return isBot(s,s.debt.pi)?s.debt.pi:-1;
 if(s.phase==='auction')return s.auction.turn>=0&&isBot(s,s.auction.turn)?s.auction.turn:-1;
 return isBot(s,s.turn)?s.turn:-1}
function humanActor(s){if(s.phase==='debt')return s.debt.pi;if(s.phase==='auction')return s.auction.turn;return s.turn}
function timerLimit(){return room&&room.settings&&Number(room.settings.timer)>0?Number(room.settings.timer):0}
function timerKey(s){return s.v+':'+s.phase+':'+humanActor(s)}
function cdLeft(){const s=room&&room.state,L=timerLimit();if(!s||!L||s.phase==='over'||room.status==='lobby')return null;const k=timerKey(s);if(ui.tkey!==k){ui.tkey=k;ui.tstart=Date.now();ui.tfired=false}return Math.max(0,Math.ceil(L-(Date.now()-ui.tstart)/1000))}
function cdText(){const l=cdLeft(),end=room&&room.state&&room.state.endsAt,rem=end?Math.max(0,Math.ceil((end-Date.now())/1000)):null,match=rem==null?'':` · اللعبة ${Math.floor(rem/60)}:${String(rem%60).padStart(2,'0')}`;if(l==null)return match;const s=room.state,a=humanActor(s);const n=s.players[a]?s.players[a].name:'';return`<span class="${l<=5?'warn':''}">${l}</span> ث · ${esc(n)}${match}`}
setInterval(()=>{if(ui.screen!=='game'||!room||!room.state)return;const l=cdLeft();const el=document.getElementById('cd');if(el){const h=cdText();if(el.innerHTML!==h)el.innerHTML=h}
 if(room.state.endsAt&&Date.now()>=room.state.endsAt&&room.state.phase!=='over'&&room.host===uid&&!busy&&!DEMO){submit({t:'finishClock'},room.state.players.findIndex(p=>!p.out));return}
 if(l===0&&!ui.tfired&&room.host===uid&&!DEMO&&!busy){const s=room.state,a=humanActor(s);ui.tfired=true;if(s.phase==='over'||isBot(s,a))return;
  let m=null;switch(s.phase){case 'roll':m={t:'roll'};break;case 'buy':m={t:'decline'};break;case 'auction':m={t:'passBid'};break;case 'act':m={t:'endTurn'};break;case 'debt':m=botMove(s,a);break}
  if(m)submit(m,a).finally(()=>{ui.tfired=false;ui.tstart=Date.now()})}},500);
function botCheck(){if(DEMO||!room||room.status==='lobby'||room.host!==uid)return;const s=room.state;if(!s||s.phase==='over')return;
 const bi=botActor(s);if(bi<0)return;const key=room.v+':'+bi;if(key===botKey&&botTimer)return;botKey=key;clearTimeout(botTimer);
 botTimer=setTimeout(()=>{botTimer=null;if(busy){botKey='';return botCheck()}const m=botMove(room.state,bi);if(m)submit(m,bi)},1200)}
function botMove(s,i){const P=s.players[i];
 if(s.trade&&s.trade.to===i)return{t:'reject'};
 switch(s.phase){
 case 'roll':return P.jail?(P.jc?{t:'jailCard'}:(P.cash>4000?{t:'payJail'}:{t:'roll'})):{t:'roll'};
 case 'buy':{const q=SQ[s.buy.i];return P.cash-q.p>=600?{t:'buy'}:{t:'decline'}}
 case 'auction':{const a=s.auction,q=SQ[a.i];const max=Math.min(P.cash-300,Math.floor(q.p*.9));const nb=a.bid+100;return nb<=max&&a.hi!==i?{t:'bid',amt:nb}:{t:'passBid'}}
 case 'debt':{const d=s.debt;if(P.cash>=d.amt)return{t:'payDebt'};
  const mine=E.ownedBy(s,i);for(const k of mine)if(E.canSell(s,i,k)==null)return{t:'sell',i:k};
  for(const k of mine)if(!s.own[k].m&&!E.groupHasHouses(s,k))return{t:'mortgage',i:k};return{t:'bankrupt'}}
 case 'act':{const mine=E.ownedBy(s,i);
  for(const k of mine){const q=SQ[k];if(q.t==='prop'&&E.canBuild(s,i,k)==null&&P.cash-q.h>=1500)return{t:'build',i:k}}
  for(const k of mine){if(s.own[k].m&&P.cash>E.unmortCost(k)+2500)return{t:'unmortgage',i:k}}
  return{t:'endTurn'}}}
 return null}
function stepTokens(){const s=room.state;if(!ui.dpos){ui.dpos=s.players.map(p=>p.pos);return}
 if(ui.stepT)return;const need=s.players.some((p,k)=>ui.dpos[k]!==p.pos);if(!need){if(ui.hop){ui.hop=null}return}
 ui.stepT=setTimeout(()=>{ui.stepT=null;const s2=room&&room.state;if(!s2)return;ui.hop={};
  s2.players.forEach((p,k)=>{if(ui.dpos[k]!==p.pos){const d=(p.pos-ui.dpos[k]+40)%40;if(d>14||p.jail&&p.pos===10)ui.dpos[k]=p.pos;else ui.dpos[k]=(ui.dpos[k]+1)%40;ui.hop[k]=true}});
  render()},170)}
function orient(){const p=window.innerHeight>window.innerWidth;document.body.classList.toggle('portrait',p)}
window.addEventListener('resize',orient);orient();$('#rotx').onclick=()=>{document.body.classList.add('skiprot')};
// ---------- boot
async function boot(){
 ui.t3=qs.get('t3')==='1'||localStorage.getItem('bh_t3')==='1';
 if(qs.get('tokens')){ui.t3=true;$('#app').innerHTML='<div class="show3">'+[0,1,2,3,4,5].map(k=>`<div>${char(k)}<b>${PN[k]}</b></div>`).join('')+'</div>';return}
 if(DEMO){uid='me';const names=['أحمد','سارة','يوسف','ندى'];const g=E.newGame(names.map((n,i)=>({id:'u'+i,name:n})),{});
  const set=(i,o,h)=>g.own[i]={o,h:h||0,m:false};set(1,0);set(3,0);set(6,1,2);set(8,1,2);set(9,1,2);set(21,3,1);set(23,3);set(5,2);set(11,2,3);set(37,0);set(39,0,5);set(26,1);
  g.players[0].pos=7;g.players[1].pos=21;g.players[2].pos=13;g.players[3].pos=34;g.players[0].cash=14480;g.dice=[4,3];g.phase=qs.get('phase')||'act';if(qs.get('start')){g.players.forEach(p=>{p.pos=0;p.cash=15000});g.dice=[0,0];g.phase='roll';g.turn=0}
  if(qs.get('phase')==='buy'){g.players[0].pos=16;g.buy={i:16}}
  g.log=['سارة رمى 6 ووقف على الأقصر','أحمد رمى 7 ووصل فرصة'];if(qs.has('card'))g.card={kind:'chance',x:'اذهب إلى القاهرة',pi:0};
  if(qs.has('timer'))g.settings.timer=Number(qs.get('timer'));
  room={code:'4K7Q9M',host:'me',status:'playing',settings:g.settings,v:3,state:g,members:names.map((n,i)=>({uid:i?'u'+i:'me',name:n,seat:i,idle:0}))};me=0;
  ui.screen=qs.get('screen')||'game';ui.modal=qs.get('modal')==='sq'?{t:'sq',i:16}:qs.get('modal')==='props'?{t:'props'}:null;
  if(ui.screen==='lobby'){room.status='lobby'}document.body.classList.add('inroom');onNew(room);render();if(qs.get('clickroll'))setTimeout(()=>{const b=document.querySelector('[data-a=roll]');if(b)b.click()},100);if(qs.get('throw'))setTimeout(()=>throwDice([4,3]),50);return}
 if(qs.get('fakeresume'))ui.resume={code:'4K7Q9M',status:'playing'};
 render();
 const saved=localStorage.getItem('bh_room');
 try{await ensureSession();
  if(ui.joinCode&&ui.name){join()}else if(saved&&!ui.joinCode){const r=await rpc('bh_get',{p_code:saved,p_since:-1});if(r.status==='playing'&&r.state&&r.state.phase==='over'){localStorage.removeItem('bh_room')}else{ui.resume=r;render()}}else if(saved&&ui.joinCode&&saved!==ui.joinCode){localStorage.removeItem('bh_room')}}
 catch(e){localStorage.removeItem('bh_room')}}
boot();
})();
