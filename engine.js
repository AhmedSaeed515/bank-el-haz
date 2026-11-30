// Bank El Haz game engine. Pure state machine: apply(state, action, rng) mutates and returns {ok,err}
(function(root){
const D=(typeof require!=='undefined'&&typeof module!=='undefined')?require('./data.js'):root;
const {SQ,GROUPS,CHANCE,CHEST}=D;const BLDN=['جراج','استراحة','سوق'];
const N=SQ.length,GO_SALARY=250,JAIL_FINE=50,JAIL_POS=SQ.findIndex(q=>q.t==='jail');
const bc=(i,h)=>h<1?0:SQ[i].bp[h-1],stepCost=(i,h)=>bc(i,h+1)-bc(i,h);
const groupOf=g=>SQ.map((s,i)=>s.g===g?i:-1).filter(i=>i>=0);
const SETS={};Object.keys(GROUPS).forEach(g=>SETS[g]=groupOf(g));
const RAILS=SQ.map((s,i)=>s.t==='rail'?i:-1).filter(i=>i>=0);
const UTILS=SQ.map((s,i)=>s.t==='util'?i:-1).filter(i=>i>=0);

function newGame(players,settings){
 settings=Object.assign({cash:2000,maxRounds:0,auction:false,freeParkingPot:false},settings||{});
 const rn=()=>Math.random();
 const sh=n=>{const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rn()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const startedAt=Date.now();
 return {v:0,startedAt,endsAt:settings.minutes?startedAt+settings.minutes*60000:null,settings,players:players.map((p,i)=>({id:p.id,name:p.name,color:i,cash:settings.cash,pos:0,jail:false,jt:0,jc:0,out:false,lap:false})),
  own:{},club:[],turn:0,phase:'roll',dice:[0,0],again:false,dbl:0,round:1,log:[],winner:null,
  deck:{chance:sh(CHANCE.length),chest:sh(CHEST.length),ci:0,hi:0},auction:null,trade:null,debt:null,buy:null,card:null,pot:0,lastEvt:null};
}
const cur=s=>s.players[s.turn];
const alive=s=>s.players.filter(p=>!p.out);
function log(s,t){s.log.push(t);if(s.log.length>80)s.log.shift();s.lastEvt=t}
function ownedBy(s,pi){return Object.keys(s.own).map(Number).filter(i=>s.own[i].o===pi)}
function hasSet(s,pi,g){return SETS[g].every(i=>s.own[i]&&s.own[i].o===pi)}
function countRails(s,pi){return RAILS.filter(i=>s.own[i]&&s.own[i].o===pi).length}
function countUtils(s,pi){return UTILS.filter(i=>s.own[i]&&s.own[i].o===pi).length}
function housesUsed(s){let h=0;for(const k in s.own)h+=s.own[k].h||0;return{h,H:0}}
function netWorth(s,pi){const p=s.players[pi];let w=p.cash+((s.club||[]).includes(pi)?150:0);for(const i of ownedBy(s,pi)){const o=s.own[i],q=SQ[i];w+=o.m?Math.floor(q.p/2):q.p;if(q.bp)w+=Math.floor(bc(i,o.h||0)/2)}return w}
function rentOf(s,i,dice){const o=s.own[i],q=SQ[i];if(!o)return 0;let r=0;
 if(q.t==='prop'){r=(o.h===0&&hasSet(s,o.o,q.g))?q.r[0]*2:q.r[o.h]}
 else if(q.t==='util'){r=q.r}
 return o.m?Math.floor(r/4):r}
function pay(s,pi,amt,to,reason){// to: player index or null(bank)
 const p=s.players[pi];
 if(p.cash>=amt){p.cash-=amt;if(to!=null)s.players[to].cash+=amt;else if(s.settings.freeParkingPot)s.pot+=amt;return true}
 s.debt={pi,amt,to,reason};s.phase='debt';log(s,`${p.name} مديون بـ ${amt} ${reason||''} ولازم يجيب فلوس`);return false}
function passGo(s,pi){s.players[pi].lap=true;s.players[pi].cash+=GO_SALARY;log(s,`${s.players[pi].name} عدى انطلاق واستلم ${GO_SALARY}`)}
function moveTo(s,pi,dest,collect){const p=s.players[pi];if(collect&&(dest<p.pos||dest===0&&p.pos!==0))passGo(s,pi);p.pos=dest}
function land(s,pi,mult,rng){// resolve landing square; sets phase
 const p=s.players[pi],q=SQ[p.pos],i=p.pos;s.phase='act';
 switch(q.t){
 case 'prop':case 'rail':case 'util':{
  const o=s.own[i];
  if(!o&&!p.lap){log(s,`${p.name} وقف على ${q.n}: اللفة الأولى مفيش شراء`);return}
  if(!o){s.phase='buy';s.buy={i};log(s,`${p.name} وقف على ${q.n} (${q.p})`);return}
  if(o.o===pi){log(s,`${p.name} وقف على ملكه ${q.n}`);return}
  let r=rentOf(s,i,s.dice);if(mult)r*=mult;
  log(s,`${p.name} يدفع إيجار ${r} لـ ${s.players[o.o].name} في ${q.n}`);pay(s,pi,r,o.o,'إيجار');return}
 case 'tax':log(s,`${p.name} يدفع ${q.n} ${q.a}`);pay(s,pi,q.a,null,'ضريبة');return;
 case 'gojail':sendJail(s,pi);return;
 case 'chance':case 'chest':drawCard(s,pi,q.t,rng);return;
 case 'luck':s.phase='buy';s.buy={i,luck:true};log(s,`${p.name} وقف على ${q.n}: اسحب كارتين بـ ${q.p}`);return;
 case 'club':{const c=s.club||(s.club=[]);if(c.includes(pi)){log(s,`${p.name} وقف في ناديه ${q.n}`);return}if(!p.lap){log(s,`${p.name} وقف على ${q.n}: اللفة الأولى مفيش اشتراك`);return}if(c.length<2){s.phase='buy';s.buy={i,club:true};log(s,`${p.name} وقف على ${q.n}: اشتراك ${q.p}`);return}log(s,`${p.name} غير مشترك في ${q.n}: يدفع ${q.fee}`);pay(s,pi,q.fee,null,'النادي');return}
 case 'park':if(s.settings.freeParkingPot&&s.pot>0){p.cash+=s.pot;log(s,`${p.name} أخد جوايز الاستراحة ${s.pot}`);s.pot=0}return;
 default:return}}
function sendJail(s,pi){const p=s.players[pi];p.pos=JAIL_POS;p.jail=true;p.jt=0;s.again=false;s.dbl=0;log(s,`${p.name} راح السجن`);s.phase='act'}
function drawCard(s,pi,kind,rng){
 rng=rng||Math.random;
 const d=s.deck,list=kind==='chance'?CHANCE:CHEST,order=kind==='chance'?d.chance:d.chest,key=kind==='chance'?'ci':'hi';
 d.held=d.held||[];let c,cardId;for(let tries=0;tries<order.length;tries++){const ix=order[d[key]%order.length];d[key]++;cardId=kind+':'+ix;if(!d.held.includes(cardId)){c=list[ix];break}}if(!c)return;const p=s.players[pi];
 s.card={kind,x:c.x,pi};log(s,`${p.name} سحب كارت: ${c.x}`);
 switch(c.a){
 case 'gain':p.cash+=c.v;break;
 case 'pay':pay(s,pi,c.v,null,'كارت');break;
 case 'goto':moveTo(s,pi,c.v,true);land(s,pi,null,rng);break;
 case 'move':p.pos=(p.pos+c.v+N)%N;land(s,pi,null,rng);break;
 case 'nearRail':{let t=RAILS.find(i=>i>p.pos);if(t==null){t=RAILS[0];passGo(s,pi)}p.pos=t;land(s,pi,2);break}
 case 'nearUtil':{let t=UTILS.find(i=>i>p.pos);if(t==null){t=UTILS[0];passGo(s,pi)}p.pos=t;if(s.own[t]&&s.own[t].o!==pi&&!s.own[t].m){s.utilityDice=[1+Math.floor(rng()*6),1+Math.floor(rng()*6)];log(s,`رمية الخدمات: ${s.utilityDice.join('+')}`)}else s.utilityDice=null;land(s,pi,2);delete s.utilityDice;break}
 case 'jailcard':p.jc++;p.jcards=p.jcards||[];p.jcards.push(cardId);d.held.push(cardId);break;
 case 'gojail':sendJail(s,pi);break;
 case 'repairs':{let a=0;for(const i of ownedBy(s,pi)){const h=s.own[i].h;a+=h===5?c.H:h*c.h}if(a)pay(s,pi,a,null,'صيانة');break}
 case 'payEach':s.pendingDebts=s.players.map((q,k)=>({pi,amt:c.v,to:k,reason:'كارت'})).filter(d=>d.to!==pi&&!s.players[d.to].out);advanceDebts(s);break;
 case 'collectEach':s.pendingDebts=s.players.map((q,k)=>({pi:k,amt:c.v,to:pi,reason:'عيد ميلاد'})).filter(d=>d.pi!==pi&&!s.players[d.pi].out);advanceDebts(s);break}
}
function nextTurn(s){
 const n=s.players.length;let t=s.turn,prev=t;
 do{t=(t+1)%n}while(s.players[t].out);
 if(t<=prev){s.round++}
 s.turn=t;s.phase='roll';s.again=false;s.dbl=0;s.buy=null;s.card=null;
 if(s.settings.maxRounds&&s.round>s.settings.maxRounds){finish(s,'rounds')}
}
function finish(s,why){
 if(why==='last'){const w=alive(s)[0];s.winner={i:s.players.indexOf(w),why}}
 else{let b=-1,bw=-1;s.players.forEach((p,i)=>{if(!p.out){const w=netWorth(s,i);if(w>bw){bw=w;b=i}}});s.winner={i:b,why,worth:bw}}
 s.phase='over';log(s,`انتهت اللعبة. الفائز: ${s.players[s.winner.i].name}`)}
function releaseCard(s,p){const id=(p.jcards||[]).shift();if(id&&s.deck.held)s.deck.held=s.deck.held.filter(x=>x!==id);p.jc=Math.max(0,p.jc-1)}
function advanceDebts(s){while(s.pendingDebts&&s.pendingDebts.length){const d=s.pendingDebts.shift();if(s.players[d.pi].out||d.to!=null&&s.players[d.to].out)continue;if(!pay(s,d.pi,d.amt,d.to,d.reason))return}delete s.pendingDebts;s.phase='act'}
function bankrupt(s,pi,to){
 const p=s.players[pi],oldDebt=s.debt;log(s,`${p.name} أفلس!`);const repos=[];let interest=0;
 for(const i of ownedBy(s,pi)){const o=s.own[i];p.cash+=Math.floor(bc(i,o.h||0)/2);o.h=0;if(to!=null){o.o=to;if(o.m)interest+=Math.ceil(SQ[i].p/20)}else{repos.push(i);delete s.own[i]}}
 if(to!=null){s.players[to].cash+=Math.max(0,p.cash);s.players[to].jc+=p.jc;s.players[to].jcards=(s.players[to].jcards||[]).concat(p.jcards||[])}else{while(p.jc>0)releaseCard(s,p)}
 p.cash=0;p.jc=0;p.jcards=[];p.out=true;s.debt=null;if(s.jailMove&&s.jailMove.pi===pi)delete s.jailMove;
 if(s.trade&&(s.trade.from===pi||s.trade.to===pi))s.trade=null;
 if(alive(s).length<=1){s.auction=null;finish(s,'last');return}
 if(s.turn===pi){nextTurn(s);if(s.pendingDebts){advanceDebts(s);if(s.phase!=='debt')s.phase='roll'}}else if(s.phase==='debt')advanceDebts(s);else if(s.phase==='auction'&&s.auction){const a=s.auction;if(a.hi===pi){a.hi=null;a.bid=0}if(!a.passed.includes(pi))a.passed.push(pi);if(a.turn===pi)auctionNext(s);auctionCheck(s)}
 if(interest&&to!=null){const resume=s.phase;if(!pay(s,to,interest,null,'فائدة استلام عقارات مرهونة'))s.debtResume=resume;}
 if(repos.length){s.bankAuctions=(s.bankAuctions||[]).concat(repos);if(s.phase!=='debt')beginBankAuctions(s)}
}
function beginBankAuctions(s){if(!s.bankAuctions||!s.bankAuctions.length)return;s.auctionResume=s.auctionResume||{phase:s.phase};auctionStart(s,s.bankAuctions.shift());auctionNext(s);if(s.auction.turn===-1)auctionCheck(s)}
function auctionDone(s){s.auction=null;if(s.bankAuctions&&s.bankAuctions.length){s.phase='act';beginBankAuctions(s)}else{s.phase=s.auctionResume?s.auctionResume.phase:'act';delete s.auctionResume;delete s.bankAuctions}}
function afterDebt(s){s.debt=null;if(s.jailMove){const m=s.jailMove;delete s.jailMove;const p=s.players[m.pi],np=p.pos+m.steps;if(np>=N)passGo(s,m.pi);p.pos=np%N;land(s,m.pi)}else{advanceDebts(s);if(s.phase!=='debt'&&s.debtResume){s.phase=s.debtResume;delete s.debtResume}}if(s.phase!=='debt'&&s.bankAuctions&&s.bankAuctions.length)beginBankAuctions(s)}
function canBuild(s,pi,i){const q=SQ[i],o=s.own[i];if(!o||o.o!==pi||q.t!=='prop'||o.m)return'مش ممكن';
 if(!hasSet(s,pi,q.g))return'لازم تملك المجموعة كلها';
 if(SETS[q.g].some(k=>s.own[k].m))return'في عقار مرهون في المجموعة';
 if(o.h>=3)return'ده أعلى مبنى (سوق)';
 if(s.players[pi].cash<stepCost(i,o.h))return'فلوسك مش كفاية';return null}
function canSell(s,pi,i){const q=SQ[i],o=s.own[i];if(!o||o.o!==pi||q.t!=='prop'||o.h<1)return'مفيش مباني';return null}
function groupHasHouses(s,i){const q=SQ[i];return q.t==='prop'&&SETS[q.g].some(k=>s.own[k]&&s.own[k].h>0)}
function unmortCost(i){const p=SQ[i].p;return Math.floor(p/2)+(p<=250?10:50)}
// ---- auction
function auctionStart(s,i){s.auction={i,bid:0,hi:null,passed:[],turn:s.turn};s.phase='auction';s.buy=null;
 const a=s.auction;a.turn=s.turn;log(s,`مزاد على ${SQ[i].n}`)}
function auctionNext(s){const a=s.auction,n=s.players.length;let t=a.turn;
 for(let k=0;k<n;k++){t=(t+1)%n;const p=s.players[t];if(!p.out&&!a.passed.includes(t)&&t!==a.hi){a.turn=t;return}}
 a.turn=-1}
function auctionCheck(s){const a=s.auction;
 const act=s.players.map((p,i)=>i).filter(i=>!s.players[i].out&&!a.passed.includes(i));
 if(a.hi!=null&&act.length===1&&act[0]===a.hi||a.hi!=null&&a.turn===-1){
  const w=s.players[a.hi];w.cash-=a.bid;s.own[a.i]={o:a.hi,h:0,m:false};log(s,`${w.name} كسب ${SQ[a.i].n} بـ ${a.bid}`);auctionDone(s);return}
 if(a.hi==null&&act.length===0){log(s,`محدش اشترى ${SQ[a.i].n}`);auctionDone(s);return}
 if(a.turn===-1&&a.hi==null){log(s,`محدش اشترى ${SQ[a.i].n}`);auctionDone(s)}}
// ---- trade
function validTrade(s,t){const A=s.players[t.from],B=s.players[t.to];if(!A||!B||A.out||B.out||t.from===t.to)return'تبادل غير صالح';
 if(t.gc<0||t.rc<0||t.gc>A.cash||t.rc>B.cash)return'الفلوس مش كفاية';
 for(const i of t.gp)if(!s.own[i]||s.own[i].o!==t.from||groupHasHouses(s,i))return'عقار مش متاح (فيه مباني؟)';
 for(const i of t.rp)if(!s.own[i]||s.own[i].o!==t.to||groupHasHouses(s,i))return'عقار مش متاح (فيه مباني؟)';
 if(new Set(t.gp).size!==t.gp.length||new Set(t.rp).size!==t.rp.length)return'عقار مكرر';
 const fee=ids=>ids.reduce((v,i)=>v+(s.own[i]&&s.own[i].m?Math.ceil(SQ[i].p/20):0),0);if(A.cash+t.rc-t.gc<fee(t.rp)||B.cash+t.gc-t.rc<fee(t.gp))return'فلوس فائدة الرهن مش كفاية';
 if(t.gj>A.jc||t.rj>B.jc)return'كارت السجن مش متاح';
 if(!t.gc&&!t.rc&&!t.gp.length&&!t.rp.length&&!t.gj&&!t.rj)return'العرض فاضي';return null}
function cleanInt(x,max){x=Math.floor(Number(x)||0);return Math.max(0,Math.min(x,max))}

function apply(s,a,rng){
 rng=rng||Math.random;const me=a.p;
 if(s.phase==='over')return{ok:false,err:'اللعبة خلصت'};
 const P=s.players[me];if(!P||P.out)return{ok:false,err:'مش لاعب'};
 const mine=s.turn===me;const fail=e=>({ok:false,err:e});
 const done=()=>{s.v++;return{ok:true}};
 if(a.t==='finishClock'){if(!s.endsAt||Date.now()<s.endsAt)return fail('لسه الوقت مخلصش');finish(s,'time');return done()}
 switch(a.t){
 case 'roll':{if(!mine||s.phase!=='roll')return fail('مش دورك');
  const d1=1+Math.floor(rng()*6),d2=1+Math.floor(rng()*6);s.dice=[d1,d2];s.card=null;const dbl=d1===d2;
  if(P.jail){
   if(dbl){P.jail=false;P.jt=0;s.again=false;log(s,`${P.name} رمى ${d1}+${d2} (متشابه) وخرج من السجن`);moveTo(s,me,(P.pos+d1+d2)%N,true);land(s,me,null,rng);return done()}
   P.jt++;if(P.jt>=3){log(s,`${P.name} رمى ${d1}+${d2}، ثالث محاولة: غرامة ${JAIL_FINE}`);P.jail=false;P.jt=0;s.again=false;
     if(!pay(s,me,JAIL_FINE,null,'غرامة السجن')){s.jailMove={pi:me,steps:d1+d2};return done();}moveTo(s,me,(P.pos+d1+d2)%N,true);land(s,me,null,rng);return done()}
   log(s,`${P.name} رمى ${d1}+${d2} وفضل في السجن`);s.phase='act';s.again=false;return done()}
  if(dbl){s.dbl++;if(s.dbl>=3){log(s,`${P.name} رمى 3 نردات متشابهة`);sendJail(s,me);return done()}s.again=true}else{s.again=false}
  log(s,`${P.name} رمى ${d1}+${d2}`);
  const np=P.pos+d1+d2;if(np>=N)passGo(s,me);P.pos=np%N;land(s,me,null,rng);return done()}
 case 'payJail':{if(!mine||s.phase!=='roll'||!P.jail)return fail('مش ممكن');if(P.cash<JAIL_FINE)return fail('فلوسك مش كفاية');
  P.cash-=JAIL_FINE;P.jail=false;P.jt=0;log(s,`${P.name} دفع غرامة السجن`);return done()}
 case 'jailCard':{if(!mine||s.phase!=='roll'||!P.jail||P.jc<1)return fail('مش ممكن');releaseCard(s,P);P.jail=false;P.jt=0;log(s,`${P.name} استخدم كارت الخروج`);return done()}
 case 'buy':{if(!mine||s.phase!=='buy')return fail('مش ممكن');const i=s.buy.i,q=SQ[i];if(P.cash<q.p)return fail('فلوسك مش كفاية');
  if(q.t==='club'){P.cash-=q.p;(s.club=s.club||[]).push(me);s.buy=null;s.phase='act';log(s,`${P.name} اشترك في ${q.n} بـ ${q.p}`);return done()}
  if(q.t==='luck'){P.cash-=q.p;s.buy=null;s.phase='act';log(s,`${P.name} دفع ${q.p} وسحب كارتين`);drawCard(s,me,'chance',rng);if(s.phase==='act'&&!P.jail&&!s.pendingDebts&&!s.debt){const at=P.pos;drawCard(s,me,'chance',rng)}return done()}
  P.cash-=q.p;s.own[i]={o:me,h:0,m:false};s.buy=null;s.phase='act';log(s,`${P.name} اشترى ${q.n} بـ ${q.p}`);return done()}
 case 'decline':{if(!mine||s.phase!=='buy')return fail('مش ممكن');const i=s.buy.i;
  if(SQ[i].t==='club'){s.buy=null;s.phase='act';log(s,`${P.name} رفض الاشتراك: يدفع ${SQ[i].fee}`);pay(s,me,SQ[i].fee,null,'النادي')}else if(SQ[i].t==='luck'){s.buy=null;s.phase='act'}else if(s.settings.auction){auctionStart(s,i);auctionNext(s);if(s.auction.turn===-1)auctionCheck(s)}else{s.buy=null;s.phase='act'}return done()}
 case 'bid':{if(s.phase!=='auction')return fail('مفيش مزاد');const A=s.auction;if(A.turn!==me)return fail('مش دورك في المزاد');
  const amt=Math.floor(a.amt);if(!(amt>=A.bid+5&&amt>=5))return fail('المزايدة لازم تزيد 5 على الأقل');if(amt>P.cash)return fail('فلوسك مش كفاية');
  A.bid=amt;A.hi=me;log(s,`${P.name} زايد بـ ${amt}`);auctionNext(s);auctionCheck(s);return done()}
 case 'passBid':{if(s.phase!=='auction')return fail('مفيش مزاد');const A=s.auction;if(A.turn!==me)return fail('مش دورك في المزاد');
  A.passed.push(me);log(s,`${P.name} انسحب من المزاد`);auctionNext(s);auctionCheck(s);return done()}
 case 'endTurn':{if(!mine||s.phase!=='act')return fail('مش ممكن');
  if(s.again&&!P.jail){s.phase='roll';s.again=false;s.card=null;log(s,`${P.name} يرمي تاني`);return done()}
  nextTurn(s);if(s.phase==='roll')log(s,`دور ${cur(s).name}`);return done()}
 case 'build':{if(s.phase==='debt'||s.phase==='auction')return fail('استنى تسوية الدين أو المزاد');const e=canBuild(s,me,a.i);if(e)return fail(e);
  P.cash-=stepCost(a.i,s.own[a.i].h);s.own[a.i].h++;log(s,`${P.name} بنى ${BLDN[s.own[a.i].h-1]} في ${SQ[a.i].n}`);return done()}
 case 'sell':{if(s.phase==='auction'||s.phase==='debt'&&s.debt.pi!==me)return fail('استنى تسوية الدين أو المزاد');const e=canSell(s,me,a.i);if(e)return fail(e);
  s.own[a.i].h--;P.cash+=Math.floor(stepCost(a.i,s.own[a.i].h)/2);log(s,`${P.name} باع مبنى في ${SQ[a.i].n}`);return done()}
 case 'mortgage':{if(s.phase==='auction'||s.phase==='debt'&&s.debt.pi!==me)return fail('استنى تسوية الدين أو المزاد');const o=s.own[a.i];if(!o||o.o!==me||o.m)return fail('مش ممكن');
  if(groupHasHouses(s,a.i))return fail('بيع المباني الأول');o.m=true;P.cash+=Math.floor(SQ[a.i].p/2);log(s,`${P.name} رهن ${SQ[a.i].n}`);return done()}
 case 'unmortgage':{if(s.phase==='debt'||s.phase==='auction')return fail('استنى تسوية الدين أو المزاد');const o=s.own[a.i];if(!o||o.o!==me||!o.m)return fail('مش ممكن');const c=unmortCost(a.i);if(P.cash<c)return fail('فلوسك مش كفاية');
  P.cash-=c;o.m=false;log(s,`${P.name} فك رهن ${SQ[a.i].n}`);return done()}
 case 'payDebt':{if(!s.debt||s.debt.pi!==me)return fail('مفيش دين');const d=s.debt;if(P.cash<d.amt)return fail('لسه فلوسك مش كفاية');
  P.cash-=d.amt;if(d.each){d.each.ids.forEach(k=>s.players[k].cash+=d.each.v)}else if(d.to!=null)s.players[d.to].cash+=d.amt;else if(s.settings.freeParkingPot)s.pot+=d.amt;
  log(s,`${P.name} سدد الدين`);afterDebt(s);return done()}
 case 'bankrupt':{if(!s.debt||s.debt.pi!==me)return fail('مش مديون');let available=P.cash;for(const i of ownedBy(s,me)){const o=s.own[i];available+=Math.floor(bc(i,o.h||0)/2);if(!o.m)available+=Math.floor(SQ[i].p/2)}if(available>=s.debt.amt)return fail('تقدر تسدد: بيع المباني وارهن العقارات الأول');bankrupt(s,me,s.debt.each?null:s.debt.to);return done()}
 case 'resign':{if(s.phase==='debt'&&s.debt.pi===me){bankrupt(s,me,s.debt.to);return done()}
  bankrupt(s,me,null);if(s.phase==='auction'&&s.auction)auctionCheck(s);return done()}
 case 'offer':{if(s.phase==='over'||s.phase==='debt'||s.phase==='auction'||s.trade)return fail('مش ممكن دلوقتي');const to=a.to;if(to===me||!s.players[to])return fail('لاعب غلط');
  const t={from:me,to,gc:cleanInt(a.gc,1e9),rc:cleanInt(a.rc,1e9),gp:(a.gp||[]).map(Number),rp:(a.rp||[]).map(Number),gj:cleanInt(a.gj,9),rj:cleanInt(a.rj,9)};
  const e=validTrade(s,t);if(e)return fail(e);s.trade=t;log(s,`${P.name} عرض تبادل على ${s.players[to].name}`);return done()}
 case 'accept':{if(s.phase==='auction'||s.phase==='debt')return fail('استنى تسوية الدين أو المزاد');const t=s.trade;if(!t||t.to!==me)return fail('مفيش عرض');const e=validTrade(s,t);if(e){s.trade=null;return fail(e)}
  const A=s.players[t.from],B=P;const fee=ids=>ids.reduce((v,i)=>v+(s.own[i].m?Math.ceil(SQ[i].p/20):0),0);A.cash+=t.rc-t.gc-fee(t.rp);B.cash+=t.gc-t.rc-fee(t.gp);t.gp.forEach(i=>s.own[i].o=t.to);t.rp.forEach(i=>s.own[i].o=t.from);
  A.jcards=A.jcards||[];B.jcards=B.jcards||[];const ac=A.jcards.splice(0,t.gj),bc=B.jcards.splice(0,t.rj);A.jcards.push(...bc);B.jcards.push(...ac);A.jc+=t.rj-t.gj;B.jc+=t.gj-t.rj;s.trade=null;log(s,`${B.name} وافق على التبادل مع ${A.name}`);return done()}
 case 'reject':{const t=s.trade;if(!t||(t.to!==me&&t.from!==me))return fail('مفيش عرض');s.trade=null;log(s,t.from===me?`${P.name} سحب العرض`:`${P.name} رفض العرض`);return done()}
 case 'afk':{const t=a.target,T=s.players[t];if(!T||T.out||t===me)return fail('مش ممكن');
  if(s.phase==='debt'&&s.debt.pi===t){bankrupt(s,t,s.debt.to);log(s,`${T.name} غايب: أفلس`);return done()}
  if(s.phase==='auction'&&s.auction.turn===t){s.auction.passed.push(t);auctionNext(s);auctionCheck(s);return done()}
  if(s.turn!==t)return fail('مش دوره');
  if(s.phase==='buy'){if(SQ[s.buy.i].t==='club'){const f=SQ[s.buy.i].fee;s.buy=null;s.phase='act';pay(s,t,f,null,'النادي')}else if(SQ[s.buy.i].t==='luck'){s.buy=null;s.phase='act'}else if(s.settings.auction){auctionStart(s,s.buy.i);auctionNext(s);if(s.auction.turn===-1)auctionCheck(s)}else{s.buy=null;s.phase='act'}return done()}
  if(s.phase==='roll'||s.phase==='act'){log(s,`${T.name} غايب: تخطي دوره`);s.again=false;nextTurn(s);return done()}
  return fail('مش ممكن')}
 default:return fail('أمر غير معروف')}
}
const api={stepCost,bc,newGame,apply,rentOf,netWorth,ownedBy,hasSet,canBuild,canSell,unmortCost,SETS,GO_SALARY,JAIL_FINE,housesUsed,cur,groupHasHouses};
if(typeof module!=='undefined')module.exports=api;else root.BH=api;
})(typeof window!=='undefined'?window:globalThis);
