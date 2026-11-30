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
const icons={go:`<svg class="ic" viewBox="0 0 40 40"><path d="M6 20h24M22 10l10 10-10 10" stroke="#0d7a43" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
club:`<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#f6c33a" stroke="#1d2466" stroke-width="2.5"/><path d="M20 8l3.5 8 8.5.8-6.4 5.6 2 8.4L20 26l-7.6 4.8 2-8.4L8 16.8l8.5-.8z" fill="#e8334f" stroke="#1d2466" stroke-width="1.5" stroke-linejoin="round"/></svg>`,
util:`<svg class="ic" viewBox="0 0 40 40"><rect x="9" y="5" width="16" height="30" rx="2" fill="#f0b429" stroke="#1a2233" stroke-width="2.5"/><rect x="12" y="9" width="10" height="8" fill="#fff" stroke="#1a2233" stroke-width="1.5"/><path d="M25 14h5v14a3 3 0 0 0 6 0V16l-4-4" stroke="#1a2233" stroke-width="2.5" fill="none"/><rect x="6" y="34" width="22" height="3" fill="#1a2233"/></svg>`,
chance:`<svg class="ic" viewBox="0 0 40 40"><rect x="9" y="3" width="22" height="34" rx="4" fill="#f6c33a" stroke="#1d2466" stroke-width="2" transform="rotate(-6 20 20)"/><path d="M14 14c0-8 12-8 12 0c0 5-6 5-6 10" stroke="#e8334f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="20" cy="31" r="3" fill="#e8334f"/></svg>`,
chest:`<svg class="ic" viewBox="0 0 40 40"><g transform="rotate(-35 20 20)"><rect x="6" y="6" width="22" height="11" rx="3" fill="#f6c33a" stroke="#1d2466" stroke-width="2"/><rect x="16" y="16" width="4" height="24" rx="2" fill="#fde9b8" stroke="#1d2466" stroke-width="1.5"/></g><rect x="5" y="34" width="18" height="4" rx="1" fill="#f6c33a" stroke="#1d2466" stroke-width="1.5"/></svg>`,
luck:`<svg class="ic" viewBox="0 0 40 40"><circle cx="20" cy="20" r="15" fill="#f6c33a" stroke="#1d2466" stroke-width="2"/><path d="M20 8l3.5 7.5 8 1-6 5.5 1.7 8L20 26l-7.2 4 1.7-8-6-5.5 8-1z" fill="#e8334f"/></svg>`,
jail:`<svg class="ic" viewBox="0 0 40 40"><rect x="6" y="6" width="28" height="28" rx="3" fill="#ddd" stroke="#1a2233" stroke-width="2.5"/><path d="M14 8v24M20 8v24M26 8v24" stroke="#1a2233" stroke-width="3"/></svg>`,
park:`<svg class="ic" viewBox="0 0 40 40"><path d="M5 18L20 5l15 13v16H5z" fill="#5aa6e6" stroke="#1a2233" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="22" width="8" height="12" fill="#f0b429"/><rect x="9" y="20" width="5" height="5" fill="#fff"/><rect x="26" y="20" width="5" height="5" fill="#fff"/></svg>`,
gojail:`<svg class="ic" viewBox="0 0 48 40"><rect x="3" y="8" width="42" height="21" rx="5" fill="#f4f4f4" stroke="#1a2233" stroke-width="2.5"/><rect x="7" y="12" width="9" height="8" fill="#5aa6e6"/><rect x="19" y="12" width="9" height="8" fill="#5aa6e6"/><rect x="31" y="12" width="10" height="8" fill="#5aa6e6"/><circle cx="12" cy="31" r="4" fill="#1a2233"/><circle cx="36" cy="31" r="4" fill="#1a2233"/><path d="M3 24h42" stroke="#e5484d" stroke-width="3"/></svg>`};
const FLAGMAP={1:'qa',2:'kw',4:'ye',6:'eg',7:'eg',8:'om',9:'sd',11:'eg',12:'sy',13:'eg',15:'sy',16:'eg',18:'dz',19:'tn',21:'ma',23:'bh',25:'ye',26:'ly',28:'iq',29:'sa',30:'lb',32:'ps',33:'ps'};
function flagSvg(k){const bands=cs=>cs.map((c,j)=>`<rect y="${j*13.34}" width="60" height="13.4" fill="${c}"/>`).join('');let h='';
 if(k==='eg')h=bands(['#ce1126','#fff','#222'])+'<path d="M26 20h8v6h-8zM30 15l5 4h-10z" fill="#c09300"/>';
 else if(k==='sy')h=bands(['#ce1126','#fff','#222'])+'<path d="M17 20l1.5 3h3.3l-2.7 2 1 3.2-3.1-2-3.1 2 1-3.2-2.7-2h3.3zM41 20l1.5 3h3.3l-2.700 2 1 3.2-3.100-2-3.100 2 1-3.200-2.700-2h3.300z" fill="#168a4a"/>';
 else if(k==='iq')h=bands(['#ce1126','#fff','#222'])+'<path d="M16 22h8M28 22h8M40 22h8" stroke="#168a4a" stroke-width="3"/>';
 else if(k==='ye')h=bands(['#ce1126','#fff','#222']);
 else if(k==='ps'||k==='sd'){h=bands(k==='sd'?['#d21034','#fff','#222']:['#222','#fff','#168a4a'])+`<path d="M0 0L26 20 0 40Z" fill="${k==='sd'?'#168a4a':'#ce1126'}"/>`}
 else if(k==='kw')h=bands(['#168a4a','#fff','#ce1126'])+'<path d="M0 0L17 12v16L0 40Z" fill="#222"/>';
 else if(k==='sa')h='<rect width="60" height="40" fill="#0a7a45"/><path d="M14 17h32M17 22h26" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M16 30h28" stroke="#fff" stroke-width="2"/>';
 else if(k==='lb')h='<rect width="60" height="40" fill="#fff"/><rect width="60" height="9" fill="#ce1126"/><rect y="31" width="60" height="9" fill="#ce1126"/><path d="M30 11l8 16H22zM29 27h2v5h-2z" fill="#168a4a"/>';
 else if(k==='qa')h='<rect width="60" height="40" fill="#fff"/><path d="M14 0H60V40H14L21 36 14 32 21 28 14 24 21 20 14 16 21 12 14 8 21 4Z" fill="#7a1f45"/>';
 else if(k==='bh')h='<rect width="60" height="40" fill="#ce1126"/><path d="M0 0H18L26 4 18 8 26 12 18 16 26 20 18 24 26 28 18 32 26 36 18 40H0Z" fill="#fff"/>';
 else if(k==='om')h='<rect width="60" height="40" fill="#fff"/><rect y="13.3" width="60" height="13.4" fill="#ce1126"/><rect y="26.7" width="60" height="13.4" fill="#168a4a"/><rect width="16" height="40" fill="#ce1126"/>';
 else if(k==='tn')h='<rect width="60" height="40" fill="#e70013"/><circle cx="30" cy="20" r="11" fill="#fff"/><circle cx="31" cy="20" r="7.200" fill="#e70013"/><circle cx="33" cy="20" r="6" fill="#fff"/><path d="M33 16l1.200 3h3l-2.400 1.800 1 3-2.800-1.900-2.800 1.900 1-3-2.400-1.800h3z" fill="#e70013"/>';
 else if(k==='dz')h='<rect width="30" height="40" fill="#168a4a"/><rect x="30" width="30" height="40" fill="#fff"/><circle cx="31" cy="20" r="9" fill="#d21034"/><circle cx="34" cy="20" r="7.500" fill="#fff"/><path d="M34 16l1.200 3h3l-2.400 1.800 1 3-2.800-1.900-2.800 1.900 1-3-2.400-1.800h3z" fill="#d21034"/>';
 else if(k==='ma')h='<rect width="60" height="40" fill="#c1272d"/><path d="M30 8l7 22-18-13.500h22L23 30z" fill="none" stroke="#006233" stroke-width="2"/>';
 else if(k==='ly')h='<rect width="60" height="10" fill="#e70013"/><rect y="10" width="60" height="20" fill="#222"/><rect y="30" width="60" height="10" fill="#239e46"/><circle cx="30" cy="20" r="6" fill="#fff"/><circle cx="32" cy="20" r="4.800" fill="#222"/>';
 return`<svg class="flag" viewBox="0 0 60 40">${h}</svg>`}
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
async function startGame(){const st=Object.assign({cash:2000,maxRounds:0,auction:false,bots:0,timer:0},room.settings);const nb=Math.min(2,Number(st.bots)||0);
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
function lobbyH(){const host=room.host===uid,S=Object.assign({cash:2000,maxRounds:0,auction:false,bots:0,timer:0},room.settings);const nb=Number(S.bots)||0,tot=room.members.length+nb;
 const sel=(k,opts,cur)=>`<select data-set="${k}" ${host?'':'disabled'}>${opts.map(([v,l])=>`<option value="${v}" ${String(v)===String(cur)?'selected':''}>${l}</option>`).join('')}</select>`;
 return`<div class="screen on"><div class="bgpat"></div><div class="wrap lob"><div class="lobbyL">
<div style="display:flex;flex-direction:column;gap:8px"><div class="panel"><h3>كود الغرفة · شاركه مع صحابك</h3><div class="code">${room.code}</div>
<div class="row" style="display:flex;gap:8px;margin-top:8px"><button class="btn alt sm" style="flex:1" data-do="copy">نسخ الرابط</button><button class="btn alt sm" style="flex:1" data-do="leave">خروج</button>${host?'<button class="btn red sm" style="flex:1" data-do="closeroom">اقفل للكل</button>':''}</div></div>
<div class="panel"><h3>إعدادات اللعبة ${host?'':'(المضيف بس اللي يغيّر)'}</h3><div class="opts">
<div class="opt">الفلوس الابتدائية${sel('cash',[[1500,'1,500'],[2000,'2,000'],[3000,'3,000']],S.cash)}</div>
<div class="opt">نهاية اللعبة${sel('maxRounds',[[0,'آخر لاعب يفضل'],[20,'20 جولة'],[40,'40 جولة'],[60,'60 جولة']],S.maxRounds)}</div>
<div class="opt">مدة اللعبة${sel('minutes',[[0,'بدون حد'],[10,'10 دقايق'],[20,'20 دقيقة'],[30,'30 دقيقة'],[60,'60 دقيقة']],S.minutes||0)}</div>
<div class="opt">وقت الدور${sel('timer',[[0,'بدون'],[20,'20 ثانية'],[30,'30 ثانية'],[45,'45 ثانية'],[60,'60 ثانية']],S.timer||0)}</div>
<div class="opt">المزاد على العقار${sel('auction',[[true,'تخطي يفتح مزاد'],[false,'تخطي عادي']],S.auction)}</div></div></div></div>
<div style="display:flex;flex-direction:column;gap:8px"><div class="panel"><h3>اللاعبين (${tot} من 6)</h3>
${room.members.map((m,k)=>`<div class="pl">${char(k)}<div class="nm">${esc(m.name)}${m.uid===uid?' (انت)':''}</div>${m.uid===room.host?'<span class="tag host">المضيف</span>':''}</div>`).join('')}
${Array.from({length:nb},(_,j)=>`<div class="pl">${char(room.members.length+j)}<div class="nm">روبوت ${j+1}</div><span class="tag">روبوت</span></div>`).join('')}
${host?`<div class="row" style="display:flex;gap:6px;padding-top:6px"><button class="btn alt sm" style="flex:1" data-bot="1" ${tot>=6||nb>=2?'disabled':''}>+ روبوت</button><button class="btn alt sm" style="flex:1" data-bot="-1" ${nb<=0?'disabled':''}>- روبوت</button></div>`:''}
${tot<6?`<div class="pl" style="opacity:.5">${char(-1)}<div class="nm">في انتظار لاعب…</div></div>`:''}</div>
${host?`<button class="btn red" data-do="start" style="font-size:18px" ${tot<2?'disabled':''}>ابدأ اللعبة</button>`:'<div class="panel" style="text-align:center;color:var(--mut)">في انتظار المضيف يبدأ اللعبة…</div>'}</div></div></div></div>`}
const JAILI=SQ.findIndex(q=>q.t==='jail');
const BI=[`<svg viewBox="0 0 24 16" class="bi"><rect x="1" y="5" width="22" height="10" fill="#7fd0f0" stroke="#0e3a5c" stroke-width="1.2"/><path d="M0 5L12 0l12 5z" fill="#2f79c4" stroke="#0e3a5c" stroke-width="1"/><rect x="6" y="8" width="12" height="7" fill="#0e3a5c"/><path d="M8 8v7M12 8v7M16 8v7" stroke="#7fd0f0" stroke-width=".8"/></svg>`,
`<svg viewBox="0 0 24 16" class="bi"><path d="M2 8L12 1l10 7v7H2z" fill="#2fbf5b" stroke="#0a4a1f" stroke-width="1.2" stroke-linejoin="round"/><rect x="10" y="9" width="4" height="6" fill="#0a4a1f"/><rect x="4" y="9" width="3" height="3" fill="#d7f7c2"/><rect x="17" y="9" width="3" height="3" fill="#d7f7c2"/></svg>`,
`<svg viewBox="0 0 24 16" class="bi"><path d="M1 6h22l-2-5H3z" fill="#e8334f" stroke="#6b0f13" stroke-width="1" stroke-linejoin="round"/><path d="M3 1l1 5M9 1v5M15 1v5M21 1l-1 5" stroke="#fde9b8" stroke-width="1.6"/><rect x="3" y="6" width="18" height="9" fill="#f6c33a" stroke="#6b0f13" stroke-width="1.2"/><rect x="9" y="9" width="6" height="6" fill="#6b0f13"/></svg>`];
const HOUSE=BI[1],HOTEL=BI[2];
function sqH(i,s){const q=SQ[i],o=s.own[i];const corner=[0,10,17,27].includes(i);
 const cl=(i>=1&&i<=9)?'bt':(i>=18&&i<=26)?'tp':(i>=11&&i<=16)?'sl':(i>=28&&i<=33)?'sr':'';
 const fl=FLAGMAP[i]?flagSvg(FLAGMAP[i]):'';let h='';
 if(q.t==='prop')h=`<i class="band" style="background:${GROUPS[q.g].c}"></i><div class="in">${fl}<b class="nm">${q.n}</b><span class="pr">${q.p}</span></div>${o&&o.h?`<div class="bh">${BI[o.h-1]}</div>`:''}`;
 else h=`<div class="in">${icons[q.t]||''}<b class="nm">${q.n}</b>${q.p&&q.t!=='luck'?`<span class="pr">${q.p}</span>`:''}</div>`;
 if(q.t==='club'&&s.club&&s.club.length)h+=`<div class="cm">${s.club.map(k=>`<u style="background:${PC[k]}"></u>`).join('')}</div>`;
 if(o)h+=`<u class="ow" style="background:${PC[o.o]}"></u>`;
 const dp=ui.dpos||s.players.map(p=>p.pos);const tk=s.players.map((p,k)=>!p.out&&dp[k]===i?`<div class="pk ${ui.hop&&ui.hop[k]?'hop':''} ${s.turn===k&&s.phase!=='over'?'pkact':''}" style="--d:${k*.23}s">${char(k)}</div>`:'').join('');
 if(tk)h+=`<div class="pks">${tk}</div>`;
 const[r,c,w]=pos(i);return`<div class="gs ${cl} k-${q.t} ${corner?'corner':''} ${w?'dbl':''} ${o&&o.m?'mort':''}" style="grid-row:${r};grid-column:${c}${w?'/span '+w:''}" data-sq="${i}">${h}</div>`}
function pos(i){if(i===0)return[8,1];if(i<=4)return[8,i+1];if(i===5)return[8,6,2];if(i<=9)return[8,i+2];if(i===10)return[8,12];if(i<=16)return[18-i,12];if(i===17)return[1,12];if(i<=21)return[1,29-i];if(i===22)return[1,6,2];if(i<=26)return[1,28-i];if(i===27)return[1,1];return[i-26,1]}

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
 const board=SQ.map((_,i)=>sqH(i,s)).join('');
 const chips=s.players.map((p,k)=>{const idle=room.members[k]&&room.members[k].idle>40&&k!==me&&!p.out;
  return`<div class="pc ${k===s.turn?'turn':''} ${p.out?'out':''} ${k===me?'me':''}">${char(k)}<div class="pn"><span>${esc(p.name)}${p.jail?' ⛓':''}${idle?' ·غايب':''}</span><b>${fmt(p.cash)}</b></div></div>`}).join('');
 const center=`<div id="gc" class="gc"><div class="pst">${chips}</div>
 <div class="mid"><div class="dice ${ui.roll?'hid':''}">${dieF(s.dice[0])}</div><div class="tt">بنك الحظ</div><div class="dice ${ui.roll?'hid':''}">${dieF(s.dice[1])}</div></div>
 ${s.card?`<div class="cardb ${s.card.kind}"><b>${s.card.kind==='chance'?'حظك':'محاكمة'}</b>${s.card.x}</div>`:''}
 <div class="evt">${s.log.slice(-1).join('')}<span id="cd" class="cd">${cdText()}</span>${s.settings.maxRounds?` · الجولة ${s.round}/${s.settings.maxRounds}`:''}</div>
 ${actH(s,cp,mine)}
 <div class="mrow2"><button class="btn alt sm" data-do="props">عقاراتي</button><button class="btn alt sm" data-do="trade">تبادل${s.trade&&s.trade.to===me?' •':''}</button><button class="btn alt sm" data-do="rules">القواعد</button><button class="btn alt sm" data-do="menu">القائمة</button><button class="btn alt sm" data-do="leave">خروج</button></div></div>`;
 return`<div class="screen on" id="s-game"><div class="gb">${board}${center}</div>${modalH(s)}</div>`}
function actH(s,cp,mine){const P=s.players[me];if(!P||P.out)return`<div class="act"><div class="msg">${P?'انت خرجت من اللعبة، تقدر تتفرج':'متفرج'}</div></div>`;
 if(s.phase==='over')return`<div class="act"><div class="msg">اللعبة خلصت</div></div>`;
 const idleOf=k=>{const m=room.members[k];return m&&m.idle>40};
 if(s.phase==='debt'){if(s.debt.pi===me)return`<div class="act"><div class="msg">عليك دين <b>${fmt(s.debt.amt)}</b> وفلوسك ${fmt(P.cash)}. بيع أو ارهن عقارات</div><div class="row"><button class="btn alt" data-do="props">عقاراتي</button><button class="btn ${P.cash>=s.debt.amt?'':'dis'}" data-a="payDebt">سدد</button><button class="btn red" data-do="bk">أفلس</button></div></div>`;
  return`<div class="act"><div class="msg">${esc(s.players[s.debt.pi].name)} بيجيب فلوس لسداد دين…</div>${idleOf(s.debt.pi)?afkBtn(s.debt.pi):''}</div>`}
 if(s.phase==='auction')return`<div class="act"><div class="msg">مزاد على <b>${SQ[s.auction.i].n}</b></div></div>`;
 if(s.phase==='buy'){if(mine)return`<div class="act"><div class="msg">وقفت على <b>${SQ[s.buy.i].n}</b></div><div class="row"><button class="btn red ${P.cash>=SQ[s.buy.i].p?'':'dis'}" data-a="buy">${SQ[s.buy.i].t==='luck'?'اسحب كارتين':SQ[s.buy.i].t==='club'?'اشترك':'اشتري'} ${fmt(SQ[s.buy.i].p)}</button><button class="btn alt" data-a="decline">${SQ[s.buy.i].t==='club'?'ادفع '+SQ[s.buy.i].fee:SQ[s.buy.i].t==='luck'?'تخطي':s.settings.auction?'تخطي (مزاد)':'تخطي'}</button></div></div>`;
  return`<div class="act"><div class="msg">${esc(cp.name)} بيقرر يشتري ولا لأ…</div>${idleOf(s.turn)?afkBtn(s.turn):''}</div>`}
 if(!mine)return`<div class="act"><div class="msg">دور <b>${esc(cp.name)}</b></div>${idleOf(s.turn)?afkBtn(s.turn):''}</div>`;
 if(s.phase==='roll'){const j=P.jail;return`<div class="act"><div class="msg">${j?'انت في السجن':'دورك'}${s.again?' · رمية تانية':''}</div><div class="row"><button class="btn red" data-a="roll">${j?'ارمي (مزدوج يخرجك)':'ارمي النرد'}</button></div>${j?`<div class="row"><button class="btn alt ${P.cash>=50?'':'dis'}" data-a="payJail">ادفع 50</button><button class="btn alt ${P.jc?'':'dis'}" data-a="jailCard">كارت خروج (${P.jc})</button></div>`:''}</div>`}
 return`<div class="act"><div class="msg">${s.again?'رميت مزدوج، ارمي تاني بعد ما تخلص':'خلصت؟'}</div><div class="row"><button class="btn red" data-a="endTurn">${s.again?'ارمي تاني':'خلّص الدور'}</button></div></div>`}
function afkBtn(k){return`<div class="row"><button class="btn alt sm" data-afk="${k}">اللاعب غايب، تخطّاه</button></div>`}
function cardH(i,s){const q=SQ[i],o=s&&s.own[i];
 if(q.t==='prop'){const g=GROUPS[q.g];const B=['الجراج','الاستراحة','السوق'];return`<div class="pcard"><div class="hd" style="background:${g.c}"><small>${g.n}</small><b>${q.n}</b></div><table><tr><td>السعر</td><td>${q.p}</td></tr><tr><td>إيجار مرور فقط</td><td>${q.r[0]}</td></tr><tr><td>مجموعة كاملة</td><td>${q.r[0]*2}</td></tr>${B.map((n,k)=>`<tr><td>${n}</td><td>${q.r[k+1]}</td></tr>`).join('')}<tr><td colspan="2" class="sub">ثمن المبنى</td></tr>${B.map((n,k)=>`<tr><td>${n}</td><td>${q.bp[k]}</td></tr>`).join('')}<tr><td>الرهن</td><td>${Math.floor(q.p/2)}</td></tr></table>${ownTxt(o,s)}</div>`}
 if(false)return`<div class="pcard"><div class="hd" style="background:#333"><small>مواصلات</small><b>${q.n}</b></div><table><tr><td>إيجار (1)</td><td>250</td></tr><tr><td>إيجار (2)</td><td>500</td></tr><tr><td>إيجار (3)</td><td>1000</td></tr><tr><td>إيجار (4)</td><td>2000</td></tr><tr><td>الرهن</td><td>1000</td></tr></table>${ownTxt(o,s)}</div>`;
 if(q.t==='util')return`<div class="pcard"><div class="hd" style="background:#7a6a2a"><small>خدمات</small><b>${q.n}</b></div><table><tr><td>السعر</td><td>${q.p}</td></tr><tr><td>إيجار مرور</td><td>${q.r}</td></tr><tr><td>الرهن</td><td>${Math.floor(q.p/2)}</td></tr></table>${ownTxt(o,s)}</div>`;
 if(q.t==='club')return`<div class="pcard"><div class="hd" style="background:#1b1d5a"><small>نادي</small><b>${q.n}</b></div><table><tr><td>الاشتراك</td><td>${q.p}</td></tr><tr><td>غير المشترك يدفع</td><td>${q.fee}</td></tr><tr><td colspan="2" class="sub">اتنين بس يشتركوا</td></tr></table>${s&&s.club&&s.club.length?`<div class="own">المشتركين: ${s.club.map(k=>esc(s.players[k].name)).join('، ')}</div>`:''}</div>`;
 return`<div class="pcard"><div class="hd" style="background:#555"><b>${q.n}</b></div><div class="own" style="padding:14px">${q.a?'ادفع '+q.a:''}</div></div>`}
function ownTxt(o,s){if(!s)return'';if(!o)return'<div class="own">متاح للشراء</div>';return`<div class="own">المالك: <b style="color:${PC[o.o]}">${esc(s.players[o.o].name)}</b>${o.m?' · مرهون':''}${o.h?` · ${BLD[o.h-1]}`:''}</div>`}
function modalH(s){const m=ui.modal;let body='';
 const wrap=b=>`<div class="modal" data-bg="1"><div class="box">${b}</div></div>`;
 if(s.phase==='over'){const w=s.players[s.winner.i];const rank=s.players.map((p,k)=>({p,k,w:E.netWorth(s,k)})).sort((a,b)=>b.w-a.w);
  return wrap(`<div class="win"><h1>🏆 ${esc(w.name)} كسب!</h1><p style="color:var(--mut);margin:6px 0 10px">${s.winner.why==='last'?'آخر لاعب فاضل':s.winner.why==='time'?'أعلى ثروة بعد انتهاء الوقت':'أعلى ثروة بعد '+s.settings.maxRounds+' جولة'}</p>${rank.map(r=>`<div class="pmg"><div class="sw" style="background:${PC[r.k]}"></div><div class="t">${esc(r.p.name)}${r.p.out?' (أفلس)':''}</div><b>${fmt(r.w)}</b></div>`).join('')}<div class="row" style="display:flex;gap:8px;margin-top:10px"><button class="btn red" data-do="leave" style="flex:1">رجوع للرئيسية</button></div></div>`).replace('🏆','')}
 if(s.phase==='auction'){const a=s.auction,q=SQ[a.i],my=a.turn===me,P=s.players[me];
  return wrap(`<div class="mrow">${cardH(a.i,s)}<div class="mcol"><h2>مزاد: ${q.n}</h2><p>أعلى عرض: <b style="color:var(--gold)">${a.hi!=null?fmt(a.bid)+' من '+esc(s.players[a.hi].name):'لسه مفيش'}</b><br>الدور على: <b>${a.turn>=0?esc(s.players[a.turn].name):'-'}</b></p>
  ${my?`<div class="row" style="display:flex;gap:6px">${[5,25,50].map(x=>`<button class="btn ${P.cash>=a.bid+x?'':'dis'}" data-bid="${a.bid+x}">${fmt(a.bid+x)}</button>`).join('')}</div><button class="btn alt" data-a="passBid">انسحب</button>`:`<p>استنى دورك…</p>${a.turn>=0&&room.members[a.turn]&&room.members[a.turn].idle>40?afkBtn(a.turn):''}`}</div></div>`)}
 if(s.phase==='buy'&&s.turn===me&&!m)return wrap(`<div class="mrow">${cardH(s.buy.i,s)}<div class="mcol"><h2>${SQ[s.buy.i].n}</h2><p>السعر ${fmt(SQ[s.buy.i].p)} · فلوسك ${fmt(s.players[me].cash)}</p><button class="btn red ${s.players[me].cash>=SQ[s.buy.i].p?'':'dis'}" data-a="buy">${SQ[s.buy.i].t==='luck'?'اسحب كارتين':SQ[s.buy.i].t==='club'?'اشترك':'اشتري'}</button><button class="btn alt" data-a="decline">${SQ[s.buy.i].t==='club'?'ادفع '+SQ[s.buy.i].fee:SQ[s.buy.i].t==='luck'?'تخطي':s.settings.auction?'تخطي (مزاد)':'تخطي'}</button></div></div>`);
 if(!m)return'';
 if(m.t==='sq')return wrap(`<div class="mrow">${cardH(m.i,s)}<div class="mcol"><button class="btn alt" data-do="close">إغلاق</button></div></div>`);
 if(m.t==='menu')return wrap(`<div class="mcol"><h2>القائمة</h2><button class="btn alt" data-do="rules">طريقة اللعب</button>${room.host===uid?'<button class="btn alt" data-do="closeroom">اقفل الغرفة للكل</button>':''}<button class="btn alt" data-do="fs">شاشة كاملة</button><button class="btn alt" data-do="leave">اخرج من الغرفة (ترجع بالكود)</button><button class="btn red" data-do="resign">انسحب (افلس)</button><button class="btn alt" data-do="close">رجوع</button></div>`);
 if(m.t==='props'){const mineP=E.ownedBy(s,me).sort((a,b)=>a-b);const can=s.phase!=='auction'&&(s.phase!=='debt'||s.debt.pi===me);const turnOnly=s.phase!=='debt'&&s.phase!=='auction';
  return wrap(`<div class="mcol"><h2>عقاراتي · فلوسك ${fmt(s.players[me].cash)}</h2>${mineP.length?mineP.map(i=>{const q=SQ[i],o=s.own[i];const b=[];
   if(can&&q.t==='prop'){if(turnOnly&&!E.canBuild(s,me,i))b.push(`<button class="btn" data-a="build" data-i="${i}">${o.h?'رقّي':'ابني'} ${BLD[o.h]} ${E.stepCost(i,o.h)}</button>`);if(E.canSell(s,me,i)==null)b.push(`<button class="btn alt" data-a="sell" data-i="${i}">بيع ${BLD[o.h-1]||''}</button>`)}
   if(can&&!o.m&&!E.groupHasHouses(s,i))b.push(`<button class="btn alt" data-a="mortgage" data-i="${i}">ارهن ${Math.floor(q.p/2)}</button>`);
   if(turnOnly&&o.m&&s.players[me].cash>=E.unmortCost(i))b.push(`<button class="btn" data-a="unmortgage" data-i="${i}">فك ${E.unmortCost(i)}</button>`);
   return`<div class="pmg"><div class="sw" style="background:${q.g?GROUPS[q.g].c:'#667'}"></div><div class="t">${q.n}<small>${o.m?'مرهون':o.h?BLD[o.h-1]:'إيجار '+fmt(E.rentOf(s,i,s.dice)||q.r&&q.r[0]||0)}</small></div>${b.join('')}</div>`}).join(''):'<p>مفيش عقارات لسه</p>'}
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
function showRules(){let d=document.getElementById('rl');if(d)d.remove();d=document.createElement('div');d.id='rl';
 const S=(t,b)=>`<section><h3>${t}</h3>${b}</section>`;
 d.innerHTML=`<div class="rbox"><div class="rhd"><button class="btn alt sm" id="rlx">✕ إغلاق</button><h2>طريقة اللعب</h2></div><div class="rbody">
 ${S('الفكرة','<p>بنك الحظ لعبة تجارة من 2 إلى 6 لاعبين. تشتري المدن، وتاخد إيجار من اللي يقف عندها، وتبني عليها. اللي يفلّس الباقي أو يبقى الأغنى في الآخر هو الفايز.</p>')}
 ${S('البداية','<p>كل لاعب ياخد <b>2000 جنيه</b> وعربية بلونه، وكلكم تبدأوا من خانة "ابدأ من هنا". البنك بيدير الفلوس والكروت لوحده.</p>')}
 ${S('الدور','<p>ارمي النرد وتحرك مع عقارب الساعة بعدد النقط. لو نزل النردين زي بعض ترمي تاني. تلات مرات متتالية بنفس الرقمين = السجن. كل ما تعدي "ابدأ من هنا" ياخد لك البنك <b>250</b>.</p>')}
 ${S('شراء المدن والإيجار','<p>لو وقفت على مدينة مالهاش صاحب تقدر تشتريها بسعرها. لو رفضت، المدينة بتتباع بالمزاد لأعلى سعر. لو وقفت على مدينة حد مالكها تدفع له <b>إيجار المرور</b> المكتوب على كارتها. ولو صاحبها مالك كل مدن اللون، إيجار المرور بيتضاعف.</p>')}
 ${S('البناء','<p>لما تملك كل مدن اللون الواحد تقدر تبني في كل مدينة <b>مبنى واحد بس</b>: جراج، وبعده استراحة، وبعده سوق. لو عايز تكبّر المبنى بتدفع فرق السعر بس. الإيجار بيزيد حسب المبنى، والأرقام كلها على كارت المدينة.</p><p>المباني مبتتباعش للاعبين: لو احتجت فلوس بترجع للبنك بنص ثمنها. مدينة الأقصر لوحدها في لونها، فتقدر تبني فيها على طول.</p>')}
 ${S('السجن','<p>بتدخل السجن لو وقفت على "خش السجن"، أو سحبت كارت، أو رميت مزدوج تلات مرات. بتخرج لو رميت مزدوج، أو دفعت <b>50</b>، أو استخدمت كارت "قطار الحظ". وإلا بتفضل دورين، وفي التالت تدفع 50 وتتحرك.</p>')}
 ${S('الرهن والتبادل','<p>تقدر ترهن مدينة للبنك وتاخد نص ثمنها (بشرط ما يكونش على لونها مباني). المدينة المرهونة صاحبها ياخد ربع إيجارها بس. تفك الرهن بنص الثمن + 10 (للمدن لحد 250) أو + 50 (للأغلى). ولو عايز تبيع مدينة أو كارت لحد، استخدم زر "تبادل" واتفقوا على السعر.</p>')}
 ${S('نادي الحظ','<p>أول لاعبين يقفوا على النادي يقدروا يشتركوا فيه بـ <b>150</b>. بعد ما يشترك اتنين النادي بيتقفل. أي لاعب مش مشترك يقف في النادي يدفع <b>30</b> كل مرة.</p>')}
 ${S('محطة البنزين','<p>ثمنها <b>300</b> وإيجار المرور <b>40</b> ثابت.</p>')}
 ${S('حظك ومحكمة وحظك اليوم','<p>على "حظك" و"محكمة" بتسحب كارت وتنفذه، ويرجع آخر الكوتشينة. كارت "قطار الحظ" تحتفظ به وتخرج به من السجن في أي وقت. خانة "حظك اليوم": تدفع 50 وتسحب كارتين حظك.</p>')}
 ${S('الديون والإفلاس','<p>لو عليك دفع وفلوسك مش كفاية: بيع مبانيك أو ارهن مدنك. لو لسه مش كفاية تفلس وتطلع من اللعبة وممتلكاتك تروح لصاحب الدين أو تتباع بالمزاد.</p>')}
 ${S('النهاية','<p>اللعبة بتخلص لما يفلّس كل اللاعبين غير واحد، أو بالاتفاق، أو لما الوقت أو عدد الجولات اللي حددتوها يخلص. في الحالة دي الأغنى بيكسب: فلوسه + تمن مدنه ومبانيه.</p>')}
 </div></div>`;document.body.appendChild(d);document.getElementById('rlx').onclick=()=>d.remove();d.onclick=e=>{if(e.target===d)d.remove()}}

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
 case 'rules':ui.modal=null;showRules();return;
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
 case 'roll':return P.jail?(P.jc?{t:'jailCard'}:(P.cash>400?{t:'payJail'}:{t:'roll'})):{t:'roll'};
 case 'buy':{const q=SQ[s.buy.i];return P.cash-q.p>=60?{t:'buy'}:{t:'decline'}}
 case 'auction':{const a=s.auction,q=SQ[a.i];const max=Math.min(P.cash-30,Math.floor(q.p*.9));const nb=a.bid+5;return nb<=max&&a.hi!==i?{t:'bid',amt:nb}:{t:'passBid'}}
 case 'debt':{const d=s.debt;if(P.cash>=d.amt)return{t:'payDebt'};
  const mine=E.ownedBy(s,i);for(const k of mine)if(E.canSell(s,i,k)==null)return{t:'sell',i:k};
  for(const k of mine)if(!s.own[k].m&&!E.groupHasHouses(s,k))return{t:'mortgage',i:k};return{t:'bankrupt'}}
 case 'act':{const mine=E.ownedBy(s,i);
  for(const k of mine){const q=SQ[k];if(q.t==='prop'&&E.canBuild(s,i,k)==null&&P.cash-E.stepCost(k,s.own[k].h)>=150)return{t:'build',i:k}}
  for(const k of mine){if(s.own[k].m&&P.cash>E.unmortCost(k)+250)return{t:'unmortgage',i:k}}
  return{t:'endTurn'}}}
 return null}
function stepTokens(){const s=room.state;if(!ui.dpos){ui.dpos=s.players.map(p=>p.pos);return}
 if(ui.stepT)return;const need=s.players.some((p,k)=>ui.dpos[k]!==p.pos);if(!need){if(ui.hop){ui.hop=null}return}
 ui.stepT=setTimeout(()=>{ui.stepT=null;const s2=room&&room.state;if(!s2)return;ui.hop={};
  s2.players.forEach((p,k)=>{if(ui.dpos[k]!==p.pos){const d=(p.pos-ui.dpos[k]+SQ.length)%SQ.length;if(d>10||p.jail&&p.pos===JAILI)ui.dpos[k]=p.pos;else ui.dpos[k]=(ui.dpos[k]+1)%SQ.length;ui.hop[k]=true}});
  render()},170)}
function orient(){const p=window.innerHeight>window.innerWidth;document.body.classList.toggle('portrait',p)}
window.addEventListener('resize',orient);orient();$('#rotx').onclick=()=>{document.body.classList.add('skiprot')};
// ---------- boot
async function boot(){
 ui.t3=qs.get('t3')==='1'||localStorage.getItem('bh_t3')==='1';
 if(qs.get('tokens')){ui.t3=true;$('#app').innerHTML='<div class="show3">'+[0,1,2,3,4,5].map(k=>`<div>${char(k)}<b>${PN[k]}</b></div>`).join('')+'</div>';return}
 if(DEMO){uid='me';const names=['أحمد','سارة','يوسف','ندى'];const g=E.newGame(names.map((n,i)=>({id:'u'+i,name:n})),{});
  const set=(i,o,h)=>g.own[i]={o,h:h||0,m:false};set(1,0);set(2,0);set(4,0);set(6,1,2);set(8,1,1);set(7,1);set(9,1);set(11,2,3);set(12,2,3);set(13,2,2);set(15,3,1);set(16,3);set(18,0);set(19,2);set(21,2);set(28,3);set(30,3,1);set(32,1);set(33,1);set(20,0);g.club=[0,2];g.own[19].m=true;
  g.players[0].pos=6;g.players[1].pos=24;g.players[2].pos=14;g.players[3].pos=29;g.players[0].cash=1948;g.dice=[4,3];g.phase=qs.get('phase')||'act';if(qs.get('start')){g.players.forEach(p=>{p.pos=0;p.cash=2000});g.dice=[0,0];g.phase='roll';g.turn=0}
  if(qs.get('phase')==='buy'){g.players[0].pos=29;g.buy={i:29}}
  g.log=['سارة رمى 6 ووقف على الجزائر','أحمد رمى 7 ووصل بورسعيد'];if(qs.has('card'))g.card={kind:'chance',x:'اذهب إلى القاهرة',pi:0};
  if(qs.has('timer'))g.settings.timer=Number(qs.get('timer'));
  room={code:'4K7Q9M',host:'me',status:'playing',settings:g.settings,v:3,state:g,members:names.map((n,i)=>({uid:i?'u'+i:'me',name:n,seat:i,idle:0}))};me=0;
  ui.screen=qs.get('screen')||'game';ui.modal=qs.get('modal')==='sq'?{t:'sq',i:6}:qs.get('modal')==='props'?{t:'props'}:null;
  if(ui.screen==='lobby'){room.status='lobby'}document.body.classList.add('inroom');onNew(room);render();if(qs.get('clickroll'))setTimeout(()=>{const b=document.querySelector('[data-a=roll]');if(b)b.click()},100);if(qs.get('rules'))setTimeout(showRules,300);if(qs.get('throw'))setTimeout(()=>throwDice([4,3]),50);return}
 if(qs.get('fakeresume'))ui.resume={code:'4K7Q9M',status:'playing'};
 render();
 const saved=localStorage.getItem('bh_room');
 try{await ensureSession();
  if(ui.joinCode&&ui.name){join()}else if(saved&&!ui.joinCode){const r=await rpc('bh_get',{p_code:saved,p_since:-1});if(r.status==='playing'&&r.state&&r.state.phase==='over'){localStorage.removeItem('bh_room')}else{ui.resume=r;render()}}else if(saved&&ui.joinCode&&saved!==ui.joinCode){localStorage.removeItem('bh_room')}}
 catch(e){localStorage.removeItem('bh_room')}}
boot();
})();
