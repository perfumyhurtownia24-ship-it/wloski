{
const ALLS=[...new Map([...WORDS.flatMap(w=>w.s),...EXTRA].map(s=>[s[0],s])).values()];
const $=i=>document.getElementById(i),app=$('app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const mark=s=>esc(s).replace(/\*(.+?)\*/g,'<b style="color:var(--word)">$1</b>');
const W=Object.fromEntries(WORDS.map(w=>[w.id,w]));
const today=()=>{const d=new Date();return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
// Po ilu dniach wraca słowo na danym stopniu. Stopień 6 = zapamiętane na dobre.
const IV={1:1,2:3,3:7,4:16,5:35},NEW=5;

// ---------- postępy: zapisane w tym telefonie ----------
let saveNote='';
const KEY='wloski1';
let D={};try{D=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch{}
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(D));saveNote=''}catch{saveNote='Telefon nie pozwala zapisać postępów. Zrób kopię, zanim zamkniesz apkę.'}};
const save=(k,o)=>{D[k]={...D[k],...o,t:Date.now()};local()};
const rec=id=>D[id]||{L:0,due:0,lapses:0};
const dayNew=()=>D._day?.d===today()?D._day.n:0;
const learned=()=>WORDS.filter(w=>rec(w.id).L>0);
const due=()=>WORDS.filter(w=>{const r=rec(w.id);return r.L>0&&r.L<6&&r.due<=today()}).sort((a,b)=>rec(a.id).due-rec(b.id).due);
const fresh=()=>WORDS.filter(w=>!rec(w.id).L);

// ---------- zdania: wymowa, obrazki i „dlaczego” ----------
// Skrócone i odmienione formy prowadzą do słowa z obrazkiem.
const plain=s=>s.toLowerCase().replace(/ł/g,'l').normalize('NFD').replace(/[\u0300-\u036f'’]/g,'').trim();
const FORM={e:'and',mia:'mio',buona:'buono',bella:'bello',una:'un',questa:'questo',"dov'":'dove',"cos'":'cosa',"com'":'come'};
const FSAY={mia:'MI-a',buona:'BŁO-na',bella:'BEL-la',una:'U-na',questa:'KŁE-sta',"dov'":'dow',"cos'":'kos',"com'":'kom',"l'":'l'};
const MASC=['caffe','amico','tempo','lavoro','giorno','italiano'],NOUN=[...MASC,'casa','acqua','notte','donna'];
// Dzieli zdanie na słowa. „Dov'è” to dwa słowa sklejone apostrofem.
const toks=s=>{const a=s.replace(/’/g,"'").replace(/[.?!]/g,'').replace(/'/g,"' ").split(' ').filter(Boolean);
  return a.map((x,i)=>{const c=x.endsWith(',')?',':'',t=x.replace(',',''),l=t.toLowerCase(),nx=plain((a[i+1]||'').replace(',',''));
    return{t,c,l,id:l==="l'"?(MASC.includes(nx)?'il':'la'):FORM[l]||plain(l),glue:l.endsWith("'")}})};
const join=(a,f)=>a.map((x,i)=>f(x,i)+x.c+(x.glue||i===a.length-1?'':' ')).join('');
const tsay=(x,prev)=>prev?.glue&&x.id==='e'?'E':FSAY[x.l]||W[x.id].say;
const GSAY={"dov'":'do-W',"cos'":'ko-S',"com'":'ko-M'};
const pron=s=>{const a=toks(s);return join(a,(x,i)=>GSAY[x.l]||tsay(x,a[i-1]))};
function tiles(s){
  const a=toks(s[0]);
  return a.map((x,i)=>{
    const w=W[x.id],p=a[i-1],n=a[i+1],inf=['mangiare','fare'].includes(n?.id),h=a.slice(i+1).find(y=>NOUN.includes(y.id))||n;
    const why={un:x.l==='una'?`„${h?.t}” jest rodzaju żeńskiego, więc mówisz „una”, a nie „un”.`:`„${h?.t}” jest rodzaju męskiego, więc mówisz „un”. Przy słowach żeńskich byłoby „una”, np. una casa.`,
      il:x.glue?`Przed samogłoską „il” skraca się do „l’” i skleja ze słowem: l’${n?.t}.`:`Chodzi o konkretną rzecz, a „${h?.t}” jest rodzaju męskiego. Dlatego „il”. Po polsku tego słówka nie ma.`,
      la:x.glue?`Przed samogłoską „la” skraca się do „l’” i skleja ze słowem: l’${n?.t}.`:`Chodzi o konkretną rzecz, a „${h?.t}” jest rodzaju żeńskiego. Dlatego „la”. Po polsku tego słówka nie ma.`,
      e:'„È” znaczy „jest”. Po polsku czasem to pomijasz, po włosku nigdy. Kreska nad literą jest ważna, bo samo „e” znaczy „i”.',
      sono:s[1].includes('jestem')?'„Sono” to jedno słowo na całe „ja jestem”. Nie musisz dodawać „ja”.':'',
      ho:'Końcówka mówi, kto coś robi: ho to „ja mam”, hai to „ty masz”. Nie musisz dodawać „ja”.',
      hai:'Końcówka mówi, kto coś robi: hai to „ty masz”, ho to „ja mam”.'+(s[0].endsWith('?')?' Pytanie robisz samym głosem, bez słówka „czy”.':''),
      non:inf?'„Non” i czasownik w formie „jeść” to zakaz: nie jedz!':'„Non” stawiasz tuż przed czasownikiem, tak jak polskie „nie”.',
      a:n?.id==='casa'?'„A casa” znaczy i „do domu”, i „w domu”. Nie dajesz tu „la”.':`Po „${p?.t.toLowerCase()}” wstawiasz „a”, gdy mówisz, co idziesz robić.`,
      voglio:inf?'Po „voglio” drugi czasownik zostaje w zwykłej formie, tak jak po polsku po „chcę”.':'',
      posso:inf?'Po „posso” drugi czasownik zostaje w zwykłej formie, tak jak po polsku po „mogę”.':'',
      dove:x.glue?'„Dove è” skleja się w „dov’è”, bo tak łatwiej to powiedzieć.':'',
      cosa:x.glue?'„Cosa è” skleja się w „cos’è”.':'',
      come:x.glue?'„Come è” skleja się w „com’è”.':'',
      questo:x.l==='questa'?'Przy słowie rodzaju żeńskiego „questo” zmienia się w „questa”.':'',
      perche:'„Perché” znaczy i „dlaczego”, i „bo”. W pytaniu to „dlaczego”.',
      tempo:'„Tempo” znaczy „czas”, ale też „pogoda”.',
      caffe:'„Caffè” to kawa, ale też kawiarnia.',
      and:'„E” bez kreski znaczy „i”. „È” z kreską znaczy „jest”.',
      sei:'„Sei” to jedno słowo na całe „ty jesteś”. Nie musisz dodawać „ty”.',
      vuoi:'Końcówka mówi, kto coś robi: vuoi to „ty chcesz”, voglio to „ja chcę”.',
      puoi:'Końcówka mówi, kto coś robi: puoi to „ty możesz”, posso to „ja mogę”.',
      parlo:n?.id==='italiano'?'Mówisz „parlo italiano”, bez „po” i bez „il”.':'„Parlo” znaczy i „mówię”, i „rozmawiam”.',
      mio:(x.l==='mia'?`„${h?.t}” jest rodzaju żeńskiego, więc „mio” zmienia się w „mia”. `:'')+`Przed „${x.l}” Włosi dodają jeszcze „${x.l==='mia'?'la':'il'}”.`,
      buono:x.l==='buona'?'Przy słowie rodzaju żeńskiego „buono” zmienia się w „buona”.':'Przy słowie rodzaju żeńskiego powiesz „buona”.',
      bello:x.l==='bella'?'Przy słowie rodzaju żeńskiego albo o kobiecie „bello” zmienia się w „bella”.':'Przy słowie rodzaju żeńskiego powiesz „bella”.',
      molto:NOUN.includes(n?.id)?'Przed rzeczą „molto” znaczy „dużo”.':'„Molto” znaczy tu „bardzo”.',
      niente:p&&a.some(y=>y.id==='non')?'Mówisz „non” i „niente” razem, tak jak po polsku: nie mam nic.':'',
      piu:a.some(y=>y.id==='non')?'„Non… più” znaczy „już nie”.':'',
      lavoro:'„Lavoro” to „praca”, ale też „pracuję”.',
      prego:'„Prego” mówisz też, gdy ktoś Ci dziękuje. Wtedy znaczy „nie ma za co”.',
      ciao:'„Ciao” mówisz na powitanie i na pożegnanie, do osób, które dobrze znasz.',
      con:'„Con” znaczy „z”, gdy jesteś z kimś albo coś jest z dodatkiem.'}[x.id]||'';
    return{k:x.id,en:x.t,say:tsay(x),voice:x.glue?x.t+n.t:x.t,pl:w.pl,mn:rec(x.id).own?esc(rec(x.id).own):mark(w.mn),why,c:x.c,glue:x.glue};
  });
}

// ---------- głos ----------
const itVoice=()=>{const l=(window.speechSynthesis?.getVoices()||[]).filter(v=>/^it/i.test(v.lang));return l.find(v=>/premium|enhanced|siri/i.test(v.name+v.voiceURI))||l.find(v=>/alice|federica|emma/i.test(v.name))||l[0]};
window.speechSynthesis?.getVoices();
const phone=(text,slow)=>new Promise((ok,no)=>{
  const s=window.speechSynthesis;if(!s||!window.SpeechSynthesisUtterance)return no();
  s.cancel();const u=new SpeechSynthesisUtterance(text);u.lang='it-IT';u.rate=slow?.5:.95;
  const v=itVoice();if(v)u.voice=v;phone.u=u;
  let started=false;u.onstart=()=>{started=true};u.onend=ok;u.onerror=e=>/interrupted|canceled/.test(e.error)?ok():no();s.speak(u);setTimeout(()=>{if(!started&&phone.u===u)no()},4000)});
const vo=()=>$('zoom').open?$('voice2'):$('voice');
async function say(text,slow){
  const m=vo();if(m)m.textContent='';
  try{await phone(text,slow)}catch{const n=vo();if(n)n.textContent='Głos tu nie zadziałał. Sprawdź głośność i przełącznik wyciszenia z boku telefonu, potem spróbuj jeszcze raz.'}
}
const play=t=>`<div class="row"><button data-say="${esc(t)}" data-slow="1">▶ Wolno</button><button data-say="${esc(t)}">▶ Normalnie</button></div>`;
const voice='<p id="voice" class="soft" aria-live="polite"></p>';

// ---------- zdanie z miniaturkami ----------
const lipsTip=id=>{const k=WT[id]||[];return k.length?`<div class="tips">${k.map(x=>`<details><summary>Jak czytać: ${TIPS[x][0]}</summary><p>${TIPS[x][1]}</p></details>`).join('')}</div>`:''};
const thumbs=(s,bare,abc)=>`<div class="thumbs">${tiles(s).map((x,i)=>[x,i]).sort((p,q)=>abc?p[0].k.localeCompare(q[0].k):0).map(([x,i])=>`<button data-th="${i}" data-s="${esc(s.join('|'))}" ${bare?'data-bare="1"':''} aria-label="Powiększ obrazek${bare?'':': '+esc(x.en)}">${pic(x.k)}${bare?'':`<span lang="it">${esc(x.en)}</span>`}</button>`).join('')}</div>`;
const sentence=s=>`<div class="sen"><p class="st" lang="it">${join(tiles(s),(x,i)=>`<span data-w="${i}">${esc(x.en)}</span>`)}${/[.?!]$/.exec(s[0])||''}</p><p class="how center">czytaj: ${esc(pron(s[0]))}</p><p class="center">${esc(s[1])}</p>${play(s[0])}${thumbs(s)}</div>`;
function zoom(b){
  const s=b.dataset.s.split('|'),x=tiles(s)[+b.dataset.th],sen=b.closest('.sen')||b.closest('.card');
  sen.querySelectorAll('[data-th],[data-w]').forEach(e=>e.classList.toggle('on',(e.dataset.th??e.dataset.w)===b.dataset.th));
  $('zbody').innerHTML=pic(x.k)+(b.dataset.bare?'':`<div class="in center"><p class="big" lang="it">${esc(x.en)}</p>${x.say?`<p class="how">czytaj: ${x.say}</p>`:''}<h3>${esc(x.pl)}</h3>${x.mn?`<p>${x.mn}</p>`:''}${x.why?`<p class="box good">${esc(x.why)}</p>`:''}${play(x.voice)+lipsTip(x.k)}<p id="voice2" class="soft" aria-live="polite"></p></div>`);
  $('zoom').showModal();$('zoom').scrollTop=0;
}

// ---------- sprawdzanie ----------
const norm=s=>s.toLowerCase().replace(/[’`´]/g,"'").normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\bche (?=cos)/g,'').replace(/'/g,"' ").replace(/[^a-z' ]/g,' ').split(/\s+/).filter(x=>x&&!['io','tu','lo'].includes(x));
const exact=s=>s.toLowerCase().replace(/[’`´]/g,"'").replace(/[.,?!]/g,'').replace(/\s+/g,' ').trim();
const ART=['un','una','il','la',"l'"],ADV=['oggi','adesso'];
const near=(a,b)=>{let p=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){const c=[i];for(let j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=c}return p[b.length]};
const sent=t=>t.s||W[t.id].s[t.n||0];
// Do powtórek: dowolne zdanie z tym słowem, w którym znasz już wszystkie słowa, inne niż ostatnio.
function vary(id){
  const r=rec(id),ok=ALLS.filter(s=>{const t=toks(s[0]).map(x=>x.id);return t.length>1&&t.includes(id)&&t.every(k=>k===id||rec(k).L>0)}),l=ok.filter(s=>s[0]!==r.ls);
  return l.length?l[Math.floor(Math.random()*l.length)]:ok[0]||W[id].s[0];
}
// Które słowo znika ze zdania w ćwiczeniu z luką.
const gapAt=t=>toks(sent(t)[0]).find(x=>x.id===t.id);
const whole=t=>t.k==='build'||t.k==='blocks';
function check(text,t){
  const w=W[t.id],raw=norm(text);
  if(!whole(t)){
    const g=t.k==='gap'?gapAt(t):null,goal=norm(g?g.l:w.en)[0],has=raw.includes(goal)||raw.includes(goal+"'")||raw.includes(goal.replace("'",''))||(g?.glue&&raw.includes(norm(w.en)[0]));
    const show=g?g.l:w.en;
    if(has)return{ok:true,msg:/[àèéìòù]/.test(show)&&!exact(text).includes(show)?`Dobrze. Zapamiętaj tylko kreskę: ${show}.`:''};
    if(ART.includes(goal)&&raw.some(x=>ART.includes(x)))return{ok:false,msg:'Prawie! Sprawdź, czy słowo obok jest rodzaju męskiego, czy żeńskiego.'};
    return{ok:false,msg:goal.length>2&&raw.some(x=>near(x,goal)===1)?'Prawie! Sprawdź pisownię, różni się jedna litera.':'To jeszcze nie to słowo.'};
  }
  const s=sent(t)[0],goal=norm(s),h=raw,same=a=>a.map(x=>ART.includes(x)?'*':x).join(' '),full=a=>a.map(x=>({"dov'":'dove',"cos'":'cosa',"com'":'come'}[x]||x)).join(''),glued=a=>a.join('').replace(/'/g,'');
  if(glued(h)===glued(goal)||full(h)===full(goal))return{ok:true,msg:exact(text)===exact(s)?'':'Dobrze. Dokładny zapis masz poniżej.'};
  // „oggi” i „adesso” mogą stać na początku albo na końcu
  const adv=goal.find(x=>ADV.includes(x)),no=a=>a.filter(x=>x!==adv);
  if(adv&&(h[0]===adv||h[h.length-1]===adv)&&glued(no(h))===glued(no(goal)))return{ok:true,msg:'Dobrze. Tak też można powiedzieć.'};
  if(same(h)===same(goal))return{ok:true,msg:'Dobrze, tylko zwróć uwagę na małe słówko (un, una, il, la) w zdaniu poniżej.'};
  const miss=goal.filter(x=>!h.includes(x)),extra=h.filter(x=>!goal.includes(x));
  const typo=extra.find(x=>x.length>2&&miss.some(y=>y.length>2&&near(x,y)===1));
  if(typo)return{ok:false,msg:`Sprawdź pisownię słowa „${typo}”.`};
  const msg=(miss.length?`Brakuje: ${toks(s).filter(x=>miss.includes(norm(x.l)[0])).map(x=>x.t.toLowerCase()).join(', ')}.`:'')+(extra.length?` Nie pasuje: ${extra.join(', ')}.`:'');
  return{ok:false,msg:msg.trim()||'Słowa są dobre, ale sprawdź ich kolejność i czy żadnego nie brakuje.'};
}

// ---------- nauka i ćwiczenia ----------
// Każda zakładka ma swoją trwającą sesję: lekcję (home) albo ćwiczenia (drill).
let V='home',S=null,live={home:null,drill:null},typed='',cat='Wszystkie',open=null,find='',back=0;
const kind=w=>w.gram?'gap':'recall';
// Jeden dzień = jedna lekcja, zapisana razem z postępami. Kolejność: zaległe (p:'o'), powtórki na dzisiaj (p:'t'), nowe słowa (p:'n').
// Niezrobione powtórki przechodzą na następny dzień jako zaległe. Dopóki są zaległe, następna lekcja się nie układa.
const MAXREV=15;
const saved=()=>{try{const p=JSON.parse(D._lesson?.j||'null');return p&&p.q.every(t=>W[t.id]&&['intro','recall','gap','build','blocks'].includes(t.k)&&(!t.s||toks(t.s[0]).every(x=>W[x.id])&&toks(t.s[0]).some(x=>x.id===t.id)))?{...p,q:p.q.map(t=>({...t,p:t.p||(t.g?'t':'n'),k:t.k==='intro'||t.w?t.k:'blocks'}))}:null}catch{return null}};
const keep=()=>{if(S&&!S.ex&&!S.isTest)save('_lesson',{j:JSON.stringify({q:S.q.slice(S.i),n:S.i+(S.n||0),d:S.d,good:S.good,hard:S.hard})})};
const left=(q,p)=>new Set(q.filter(t=>t.p===p&&(p==='n'?!rec(t.id).L:t.g)).map(t=>t.id)).size;
// Cała nauka to klocki: nowe słowa dwa razy (z obrazkami i bez), potem powtórki.
function newTasks(l){
  const q=[],re=w=>q.push({id:w.id,k:'blocks',s:w.s[0],x:1,p:'n'});
  l.forEach((w,i)=>{q.push({id:w.id,k:'intro',p:'n'});if(i)re(l[i-1])});if(l.length)re(l[l.length-1]);
  l.forEach(w=>q.push({id:w.id,k:'blocks',s:vary(w.id),p:'n'}));return q;
}
function plan(){
  const p=saved();if(p&&p.d===today())return p;
  const q=p?p.q:[];let old=q.filter(t=>t.p==='o'),now_=q.filter(t=>t.p==='t'),nw=q.filter(t=>t.p==='n');
  if(!left(old,'o')){
    old=[...old,...now_.map(t=>({...t,p:'o'}))];
    const has=new Set(q.map(t=>t.id));
    now_=due().filter(w=>!has.has(w.id)).slice(0,MAXREV).map(w=>({id:w.id,k:'blocks',s:vary(w.id),g:1,p:'t'}));
  }
  const has=new Set(nw.map(t=>t.id)),want=(left(now_,'t')>10?2:NEW)-dayNew()-left(nw,'n');
  nw=[...nw,...newTasks(fresh().filter(w=>!has.has(w.id)).slice(0,Math.max(0,want)))];
  return{q:[...old,...now_,...nw],d:today()};
}
function start(extra){
  const p=plan();if(extra)p.q=[...p.q,...newTasks(fresh().filter(w=>!p.q.some(t=>t.id===w.id)).slice(0,extra))];
  if(!p.q.length)return;begin(p.q);Object.assign(S,{d:p.d,n:extra?0:p.n||0,good:extra?[]:p.good||[],hard:extra?[]:p.hard||[]});keep();draw();
}
const test=()=>begin(learned().map(w=>[Math.random(),w]).sort((a,b)=>a[0]-b[0]).map(x=>({id:x[1].id,k:kind(x[1]),s:vary(x[1].id),test:1})));
// ---------- klocki ----------
const mix=l=>l.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
// Klocek to słowo między spacjami, więc „dov’è” i „l’amico” są jednym klockiem.
const wordsOf=s=>s.replace(/[.?!,]/g,'').toLowerCase().split(' ');
const idsOf=s=>toks(s).map(x=>x.id);
const know=k=>rec(k).L>0;
// Dokłada 1-2 klocki dla zmyłki. Bez drobnych słówek, które też mogłyby pasować.
function setBlocks(t){
  const a=wordsOf(sent(t)[0]),ids=idsOf(sent(t)[0]),no=['il','la','un','a','and','ma','si','adesso','oggi','qui','sempre','anche','ancora','molto','bene','ciao','grazie','prego','piu','tutto','niente','bello','buono','mio'];
  const pool=mix(learned().filter(w=>!ids.includes(w.id)&&!no.includes(w.id))),verb=pool.filter(w=>w.cat==='Czasowniki'||w.cat==='Pytania'),thing=pool.filter(w=>!verb.includes(w));
  const add=[verb[0]||thing[0],a.length>4?thing[0]:null].filter((x,i,l)=>x&&l.indexOf(x)===i).map(w=>w.en);
  let b=mix([...a,...add]);for(let i=0;i<9&&a.length>1&&b.slice(0,a.length).join()===a.join();i++)b=mix(b);
  S.bl=b;S.pick=[];S.bad=-1;S.of=S.i;
}
// Pisanie z pamięci wypada losowo co czwarte albo piąte ułożone zdanie. Licznik przechodzi między lekcjami.
const gapLen=()=>4+Math.floor(Math.random()*2);
function writeNow(){const n=(D._write?.n||gapLen())-1;save('_write',{n:n||gapLen()});return!n}
const easy=t=>t.k==='blocks'&&(t.g?rec(t.id).L<=1:t.p==='n'&&!!t.x);
const blockBtn=(i,at)=>`<button lang="it" data-${at===undefined?'b':'u'}="${at===undefined?i:at}" class="${at!==undefined&&at===S.bad?'off':''}" ${at===undefined&&S.pick.includes(i)?'disabled':''}>${esc(S.bl[i])}</button>`;
const layHtml=()=>S.pick.map((i,n)=>blockBtn(i,n)).join('')||'<span class="soft">Tu pojawi się zdanie</span>';
const poolHtml=()=>S.bl.map((_,i)=>blockBtn(i)).join('');
function paint(){$('lay').innerHTML=layHtml();$('pool').innerHTML=poolHtml();$('fb').innerHTML=S.st==='wrong'?`<div class="box bad"><p>${esc(S.msg)}</p></div>`:''}
const small=(s,n)=>wordsOf(s).slice(0,n).join(' ');
function checkBlocks(t){
  const goal=sent(t)[0],a=wordsOf(goal),got=S.pick.map(i=>S.bl[i]),r=check(got.join(' '),t);
  if(r.ok)return r;
  const i=got.findIndex((x,n)=>x!==a[n]);S.bad=i;
  if(i<0)return{ok:false,msg:'Na razie dobrze. Dołóż jeszcze coś.'};
  const x=got[i];
  if(!a.includes(x))return{ok:false,msg:`„${x}” znaczy „${idsOf(x).map(k=>W[k]?.pl).join(' + ')}”. Tu nie pasuje.`};
  if(a[i]==='non')return{ok:false,msg:'Tuż przed czasownikiem brakuje „nie”.'};
  if(i===0&&goal.endsWith('?')&&W[idsOf(a[0])[0]].cat==='Pytania')return{ok:false,msg:'To pytanie. Zacznij od słowa, którym pytasz.'};
  return{ok:false,msg:i?`Początek „${small(goal,i)}” jest dobry. „${x}” pasuje gdzie indziej.`:`„${x}” pasuje dalej, nie na początku.`};
}
// ---------- ćwiczenia: każde zadanie inne ----------
const VERBS=WORDS.filter(w=>w.cat==='Czasowniki'&&w.id!=='e').map(w=>w.id);
const TYPES=['blocks','change','blocks','change','blocks','other'];
const pickW=(l,wt)=>{let r=Math.random()*l.reduce((a,x)=>a+wt(x),0);return l.find(x=>(r-=wt(x))<0)||l[0]};
const soft=(l,f)=>{const x=l.filter(f);return x.length?x:l};
// Ostatnie słowa i zdania są zapisane, żeby po przerwie nie zaczynać od tych samych.
function nextTask(){
  const m={w:[],s:[],...(D._mix?.m||{})},all=learned(),lastT=m.t,lastS=m.s[m.s.length-1]||'',lastV=idsOf(lastS).filter(k=>VERBS.includes(k)),lastC=W[m.w[m.w.length-1]]?.cat;
  const known=ALLS.filter(s=>idsOf(s[0]).every(know)),old=m.w.slice(-Math.min(8,Math.floor(all.length/2)));
  const busy=x=>idsOf(x).some(k=>lastV.includes(k)),age=x=>m.s.lastIndexOf(x);
  const hard=w=>1+Math.min(4,(rec(w.id).miss||0)+(rec(w.id).lapses||0));
  // zdanie z tym słowem: najpierw nieużywane, z innym czasownikiem niż przed chwilą
  const sentFor=id=>{let l=known.filter(s=>idsOf(s[0]).includes(id));l=soft(l,s=>!busy(s[0]));l=soft(l,s=>age(s[0])<0);return l.map(s=>[age(s[0])+Math.random()*.5,s]).sort((a,b)=>a[0]-b[0])[0]?.[1]};
  const word=ok=>pickW(soft(soft(all.filter(ok),w=>!old.includes(w.id)),w=>w.cat!==lastC),hard);
  const inS=w=>known.some(s=>idsOf(s[0]).length>2&&idsOf(s[0]).includes(w.id));
  // próbuje kilku słów i bierze zdanie, którego nie było najdłużej
  const fresh_=()=>{let best=null;for(let i=0;i<14;i++){const w=word(inS);if(!w)return null;const s=sentFor(w.id);if(idsOf(s[0]).length<3)continue;const g=age(s[0]);if(!best||g<best.g)best={w,s,g};if(g<0)break}return best};
  const make={
    recall(){const w=word(w=>!w.gram);return w&&{id:w.id,k:'recall',s:W[w.id].s[0]}},
    gap(){const b=fresh_();return b&&{id:b.w.id,k:'gap',s:b.s}},
    blocks(){const b=fresh_();return b&&{id:b.w.id,k:'blocks',s:b.s}},
    change(){
      let l=TURNS.filter(t=>idsOf(t.was+' '+t.s[0]).every(know));if(!l.length)return;
      l=soft(l,t=>!busy(t.s[0])&&!busy(t.was));l=soft(l,t=>age(t.s[0])<0);
      const t=l.map(t=>[age(t.s[0])+Math.random()*.5,t]).sort((a,b)=>a[0]-b[0])[0][1],v=idsOf(t.s[0]);
      return{...t,k:'blocks',id:v.find(k=>VERBS.includes(k))||v[0]}}
  };
  let bag=(m.bag||[]).filter(x=>TYPES.includes(x));if(!bag.length)bag=mix(TYPES);
  let t;for(const ty of [...soft(bag,x=>x!=='other'||lastT!=='other'),'blocks','other']){t=ty==='other'?make[Math.random()<.5?'gap':'recall']()||make.recall():make[ty]();if(t){t.ty=ty;break}}
  t=t||make.recall()||{id:all[0].id,k:kind(all[0]),s:W[all[0].id].s[0],ty:'other'};
  if(bag.includes(t.ty))bag.splice(bag.indexOf(t.ty),1);
  save('_mix',{m:{w:[...m.w,t.id].slice(-12),s:t.k==='recall'?m.s:[...m.s.filter(x=>x!==t.s[0]),t.s[0]].slice(-Math.max(5,Math.floor(known.length*.7))),t:t.ty,bag}});
  return{...t,ex:1};
}
function practice(){begin([nextTask()]);S.ex=1;draw()}
function begin(q){S={q,i:0,hint:0,st:'ask',msg:'',good:[],hard:[],isTest:!!q[0]?.test};typed='';live[V]=S;draw();scrollTo(0,0)}
const later=t=>S.q.splice(Math.min(S.q.length,S.i+4),0,t);
function finish(ok){
  const t=S.q[S.i],r=rec(t.id);
  // w:1 to pisanie zdania zaraz po klockach. To trening, więc nie zmienia planu powtórek.
  if(t.w){if(t.ex)(ok?S.good:S.hard).push(t.id);return}
  if(t.k==='blocks'&&ok&&writeNow())S.q.splice(S.i+1,0,{id:t.id,k:'build',s:sent(t),w:1,p:t.p,...(t.ex?{ex:1}:{}),lead:'Teraz napisz to zdanie z pamięci'});
  if(t.ex){(ok?S.good:S.hard).push(t.id);const m=Math.max(0,(r.miss||0)+(ok&&!S.hint?-1:ok?0:1));if(m!==(r.miss||0)||t.k!=='recall')save(t.id,{...r,miss:m,ls:t.k==='recall'?r.ls||'':sent(t)[0]})}
  else if(t.test)(ok?S.good:S.hard).push(t.id);
  else if(t.g){
    if(ok){const L=S.hint?r.L:r.L+1;save(t.id,{...r,L,due:today()+(S.hint?1:IV[L]||0),ls:t.k==='recall'?r.ls||'':sent(t)[0]});S.good.push(t.id)}
    else{save(t.id,{...r,L:Math.max(1,r.L-1),due:today()+1,lapses:(r.lapses||0)+1});S.hard.push(t.id);later({id:t.id,k:'blocks',s:t.s,x:1,p:t.p})}
  }else if(!ok){if(!S.hard.includes(t.id))S.hard.push(t.id);later({...t})}
  else if(t.k==='blocks'&&!t.x&&!r.L){save(t.id,{...r,L:1,due:today()+1});if(!D._first)save('_first',{d:today()});save('_day',{d:today(),n:dayNew()+1});S.good.push(t.id)}
}
function next(){if(S.ex&&S.i>=S.q.length-1)S.q.push(nextTask());S.i++;S.hint=0;S.st='ask';S.msg='';typed='';S.typed='';keep();draw();scrollTo(0,0)}
const story=w=>{const r=rec(w.id);return`<p>${mark((r.lapses||0)>=3?w.wild:w.mn)}</p>${r.own?`<p>Twoje skojarzenie: <b>${esc(r.own)}</b></p>`:''}`};
const wordCard=w=>`<div class="center"><p class="big" lang="it">${w.en}</p><p class="how">czytaj: ${w.say}</p><h3>${w.pl}</h3></div><div class="center">${story(w)}</div>${play(w.en)}${lipsTip(w.id)}`;

const blank=(s,id)=>{let done=0;return join(toks(s),x=>x.id===id&&!done++?'_____':x.t)+(/[.?!]$/.exec(s)||'')};
const burger='<button class="burger" data-a="menu" aria-label="Menu">☰</button>';
const head=t=>`<div class="head"><h1>${t}</h1>${burger}</div>`;
function learn(){
  if(S.i>=S.q.length)return done();
  const t=S.q[S.i],w=W[t.id],s=sent(t),bl=t.k==='blocks';
  const top=`<div class="top"><button data-a="quit">Zakończ</button>${S.ex?`<b>Dobrze: ${S.good.length} z ${S.i}</b>`:`<div class="bar" role="img" aria-label="Krok ${S.i+1+(S.n||0)} z ${S.q.length+(S.n||0)}"><i style="width:${100*(S.i+(S.n||0))/(S.q.length+(S.n||0))}%"></i></div>`}${burger}</div>`;
  if(t.k==='intro')return top+`<div class="card">${pic(w.id)}<div class="in">${wordCard(w)}<hr>${sentence(s)}${voice}<button class="main" data-a="next">Dalej</button><button class="quiet" data-a="known">Już znam to słowo</button></div></div>`;
  const ask=t.k==='recall'?['Jak jest po włosku',w.pl+'?']:t.k==='gap'?['Jakiego słowa brakuje?',blank(s[0],t.id)]:[t.lead||(bl?'Ułóż to zdanie po włosku':'Napisz po włosku całe zdanie'),s[1]];
  const shown=S.st==='right'||S.st==='show',whole=t.k!=='recall';if(bl&&!shown&&(S.of!==S.i||!S.bl))setBlocks(t);
  let h=top+'<div class="card">';
  if((S.hint&&t.k!=='build'&&!bl&&!shown)||(shown&&!whole))h+=pic(w.id);
  h+=`<div class="in">${shown&&whole?'':`<div class="center"><p class="soft">${ask[0]}</p><h2 ${t.k==='gap'?'lang="it"':''}>${esc(ask[1])}</h2>${t.k==='gap'?`<p class="soft">${esc(s[1])}</p>`:''}</div>`}`;
  if(!shown){
    if(S.hint&&!bl)h+=t.k==='build'?thumbs(s,1):`<div class="center">${story(w)}</div>`;
    if(bl)h+=`${t.was?`<p class="center soft">Masz zdanie: <b lang="it">${esc(t.was)}</b></p>`:''}<div id="lay" class="lay" aria-label="Twoje zdanie">${layHtml()}</div><div id="pool" class="pool" aria-label="Klocki">${poolHtml()}</div>${easy(t)||S.hint?thumbs(s,1,1):''}`;
    h+=`${bl?'':`<input id="ans" aria-label="Twoja odpowiedź po włosku" lang="it" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Wpisz po włosku" value="${esc(typed)}">`}<div id="fb" aria-live="polite">${S.st==='wrong'?`<div class="box bad"><p>${esc(S.msg)}</p></div>`:''}</div>
    <button class="main" data-a="check">Sprawdź</button>${S.st==='wrong'&&t.k==='build'&&typed.trim()?'<button data-a="said">Uznaj, że dobrze</button>':''}
    <div class="row">${S.hint||t.test||easy(t)?'':`<button data-a="hint">${t.k==='build'||bl?'Pokaż obrazki':'Pokaż obrazek'}</button>`}<button data-a="show" ${S.hint||t.test||easy(t)?'style="grid-column:1/-1"':''}>Pokaż odpowiedź</button></div>${t.w?'<button class="quiet" data-a="skip">Pomiń pisanie</button>':''}`;
  }else{
    if(S.st==='right')h+=`<div class="box good center" aria-live="polite"><p><b>Dobrze!</b></p>${S.msg?`<p>${esc(S.msg)}</p>`:''}</div>`;
    h+=(whole?sentence(s):wordCard(w))+voice;
    h+=S.st==='right'?'<button class="main" data-a="ok">Dalej</button>':t.w?'<button class="main" data-a="again">Napisz jeszcze raz</button><button data-a="no">Dalej</button>':'<p class="center soft">Pamiętałaś, zanim odsłoniłaś odpowiedź?</p><div class="row"><button data-a="no">Nie pamiętałam</button><button data-a="ok">Pamiętałam</button></div>';
  }
  return h+'</div></div>';
}
const names=l=>l.map(x=>W[x].en).join(', ');
function done(){
  const g=[...new Set(S.good)],b=[...new Set(S.hard)],more=fresh().length;
  return`${head(S.isTest?`Pamiętasz ${g.length} z ${S.q.length}`:'Lekcja na dziś zrobiona')}<div class="card"><div class="in">
  ${g.length?`<div><h3>${S.isTest?'Pamiętasz':'Zaliczone'}</h3><p lang="it">${names(g)}</p></div>`:''}${b.length?`<div><h3>Sprawiły kłopot</h3><p lang="it">${names(b)}</p><p class="soft">To normalne. Najlepiej wrócić do nich w Ćwiczeniach.</p></div>`:''}
  <button class="main" data-a="home">Wróć do początku</button>${more&&!S.isTest?`<button data-a="extra">Chcę jeszcze ${Math.min(5,more)} nowych słów</button>`:''}</div></div>`;
}

// ---------- ekrany ----------
function home(){
  const q=plan().q,l=learned().length,n=left(q,'n'),t=left(q,'t'),o=left(q,'o'),p=W[q[0]?.id]||fresh()[0]||WORDS[0],f=Math.min(5,fresh().length);
  const row=(name,x,c='')=>`<div class="${c}"><dt>${name}</dt><dd>${x}</dd></div>`;
  return`${head('Włoski z obrazkiem')}${remind()}<div class="card">${pic(p.id)}<div class="in">
  ${q.length?`<dl class="plan">${row('Słowa na dzisiaj',n)}${row('Powtórki na dzisiaj',t)}${row('Zaległe powtórki',o,o?'late':'')}</dl>${n+t+o?'':'<p class="soft">Zostało jeszcze krótkie utrwalenie.</p>'}<button class="main" data-a="start">Zacznij</button>`:`<h2>Lekcja na dziś zrobiona</h2><p>Następna lekcja czeka jutro.</p>${f?`<button data-a="extra">Chcę jeszcze ${f} nowych słów</button>`:''}`}
  <h3>Poznane słowa: ${l} z ${WORDS.length}</h3><div class="bar" style="background:var(--line)" role="img" aria-label="${l} z ${WORDS.length}"><i style="width:${100*l/WORDS.length}%"></i></div>${saveNote?`<p class="soft">${esc(saveNote)}</p>`:''}</div></div>`;
}
function drill(){
  const l=learned().length;
  return`${head('Ćwiczenia')}<div class="card"><div class="in">${l?`<p>Układasz zdania z klocków, za każdym razem inne. Tylko ze słów, które już znasz (${l}).</p><button class="main" data-a="practice">Zacznij ćwiczyć</button>${l>=5?'<button data-a="test">Sprawdzian: ile pamiętam?</button>':''}`:'<p>Najpierw poznaj kilka słów w Nauce. Potem poćwiczysz je tutaj.</p><button class="main" data-a="tohome">Przejdź do Nauki</button>'}</div></div>`;
}
function words(){
  if(open){const w=W[open],r=rec(open);return`<div class="top"><button data-a="close">Wróć do listy</button><span class="sp"></span>${burger}</div><div class="card">${pic(w.id)}<div class="in">${wordCard(w)}<hr>${sentence(w.s[0])}${voice}<hr><label for="assoc"><b>Moje własne skojarzenie</b></label><input id="assoc" maxlength="200" placeholder="Np. karp w kapciach na dywanie" value="${esc(r.own||'')}"><button data-a="assoc">Zapisz skojarzenie</button><p id="saved" class="soft" aria-live="polite"></p></div></div>`}
  const cats=['Wszystkie',...new Set(WORDS.map(w=>w.cat))];
  return`${head('Słowa')}<div class="find"><input id="find" type="text" aria-label="Szukaj słowa po polsku albo po włosku" placeholder="Szukaj słowa" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="40" value="${esc(find)}"><button id="fx" data-a="fclear" aria-label="Wyczyść wyszukiwanie" ${find?'':'hidden'}>✕</button></div>
  <div class="chips" id="cats" ${find.trim()?'hidden':''}>${cats.map(c=>`<button data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join('')}</div><p id="fcount" class="soft" aria-live="polite"></p><div class="grid" id="wl">${wordList()}</div>`;
}
// Szukanie po polsku i włosku, bez zwracania uwagi na polskie znaki.
function found(){
  const q=plain(find);if(!q)return WORDS.filter(w=>cat==='Wszystkie'||w.cat===cat);
  const score=w=>{const t=[plain(w.en),...plain(w.pl).split(/[\s,()]+/),plain(w.pl)];return t.includes(q)?0:t.some(x=>x.startsWith(q))?1:q.length>2&&t.some(x=>x.includes(q))?2:9};
  return WORDS.map(w=>[score(w),w]).filter(x=>x[0]<9).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
}
function wordList(){
  const st=L=>!L?'jeszcze nowe':L>=6?'zapamiętane':L>=3?'trzyma się':'w nauce';
  return found().map(w=>`<button data-open="${w.id}">${pic(w.id)}<span><b lang="it">${w.en}</b><br>${w.pl}<br><small class="soft">${st(rec(w.id).L)}</small></span></button>`).join('');
}
function search(){
  $('wl').innerHTML=wordList();$('fx').hidden=!find;$('cats').hidden=!!find.trim();
  $('fcount').textContent=find.trim()&&!found().length?'Nie ma jeszcze takiego słowa w apce. Sprawdź pisownię albo wpisz krótszy początek.':'';
}
// ---------- kopia postępów ----------
const count=n=>n===1?'1 słowo':n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?n+' słowa':n+' słów';
// Po tygodniu bez kopii apka o niej przypomina.
const remind=()=>{const l=learned().length,c=D._copy?.d,f=D._first?.d;if(!l||today()-(c??f??today())<7||D._later?.d===today())return'';
  return`<div class="box good note"><p><b>Zrób kopię postępów.</b> ${c?'Ostatnia jest sprzed ponad tygodnia.':'Nie masz jeszcze żadnej.'}</p><div class="row"><button data-a="backup">Zapisz kopię</button><button data-a="later">Nie dzisiaj</button></div></div>`};
const info=t=>{$('minfo').textContent=t;if(!$('menu').open)$('menu').showModal()};
async function backup(){
  if(!learned().length&&!Object.keys(D).some(k=>W[k]))return info('Nie ma jeszcze czego zapisywać. Najpierw poznaj kilka słów.');
  const d=new Date(),name=`wloski-kopia-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.json`,text=JSON.stringify({app:'wloski-z-obrazkiem',v:1,D});
  const ok=()=>{save('_copy',{d:today()});draw();info(`Kopia gotowa (${count(learned().length)}). Zapisz ją w Plikach albo wyślij sobie.`)};
  try{
    const f=new File([text],name,{type:'application/json'});
    if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return ok()}catch(e){if(e?.name==='AbortError')return info('Kopia nie została zapisana.')}}
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);ok();
  }catch{info('Nie udało się zrobić kopii. Spróbuj jeszcze raz.')}
}
// Przyjmuje tylko znane pola, żeby zły plik niczego nie zepsuł. Wygrywa nowszy zapis każdego słowa.
function restore(text){
  let j;try{j=JSON.parse(text)}catch{}
  if(j?.app!=='wloski-z-obrazkiem'||!j.D||typeof j.D!=='object')return info('To nie jest kopia z tej apki. Wybierz plik, który zaczyna się od „wloski-kopia”.');
  const num=(x,a,b)=>Math.min(b,Math.max(a,Math.floor(+x)||0));let n=0;
  for(const[k,v]of Object.entries(j.D)){
    if(!v||typeof v!=='object'||(D[k]?.t||0)>=(+v.t||0))continue;
    const t=num(v.t,0,Date.now());
    if(Object.hasOwn(W,k)){D[k]={L:num(v.L,0,6),due:num(v.due,0,today()+60),lapses:num(v.lapses,0,999),miss:num(v.miss,0,999),ls:String(v.ls||'').slice(0,200),t,...(v.own?{own:String(v.own).slice(0,200)}:{})};n++}
    else if(k==='_lesson'&&typeof v.j==='string')D[k]={j:v.j,t};
    else if(k==='_day')D[k]={d:num(v.d,0,1e6),n:num(v.n,0,999),t};
    else if(['_copy','_first'].includes(k))D[k]={d:num(v.d,0,1e6),t};
  }
  local();live={home:null,drill:null};S=null;V='home';open=null;draw();
  info(n?`Wczytane. Znasz ${count(learned().length)}.`:'W telefonie są już nowsze postępy, więc apka nic nie zmieniła.');
}
function draw(){
  if(app.contains(document.activeElement))document.activeElement.blur();
  if($('zoom').open)$('zoom').close();
  S=live[V]||null;app.innerHTML=S?learn():V==='words'?words():V==='drill'?drill():home();
  document.querySelectorAll('#menu [data-v]').forEach(b=>{if(!b.dataset.v)return;b.dataset.v===V?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current')});
}
const go=v=>{
  $('menu').close();
  if(v===V&&live[v])return scrollTo(0,0);
  if(S){S.typed=typed;S.y=scrollY}
  V=v;open=null;find='';typed=live[v]?.typed||'';draw();scrollTo(0,live[v]?.y||0);
};
const leave=()=>{live[V]=null;S=null;typed='';draw();scrollTo(0,0)};
const act={
  start:()=>start(),menu(){$('minfo').textContent='';$('menu').showModal()},mclose:()=>$('menu').close(),backup,restore:()=>$('file').click(),later(){save('_later',{d:today()});draw()},extra:()=>start(5),skip:()=>next(),again(){S.st='ask';S.msg='';typed='';draw();scrollTo(0,0)},test,practice,home:leave,quit:leave,tohome:()=>go('home'),next,close:()=>{open=null;draw();if(find.trim())search();scrollTo(0,back)},fclear(){find='';$('find').value='';search();$('find').focus()},zclose:()=>$('zoom').close(),
  known(){const id=S.q[S.i].id;save(id,{...rec(id),L:1,due:today()+1});S.q=S.q.filter((t,i)=>i<S.i||t.id!==id);S.good.push(id);S.i--;next()},
  hint(){S.hint=1;draw()},show(){S.st='show';draw()},said(){S.st='right';S.msg='';draw()},
  check(){const b=S.q[S.i];if(b.k==='blocks'){if(!S.pick.length){S.st='wrong';S.msg='Dotknij słów po kolei, żeby ułożyć zdanie.';return paint()}const r=checkBlocks(b);S.st=r.ok?'right':'wrong';S.msg=r.msg||'';if(!r.ok)return paint();draw();scrollTo(0,0);if(b.ex)say(sent(b)[0]);return}if(!typed.trim()){S.st='wrong';S.msg='Najpierw wpisz odpowiedź.';return draw()}const t=S.q[S.i],r=check(typed,t);S.st=r.ok?'right':'wrong';S.msg=r.msg||'';draw();if(r.ok&&t.ex)say(t.k==='recall'?W[t.id].en:sent(t)[0])},
  ok(){finish(true);next()},no(){finish(false);next()},
  assoc(){save(open,{...rec(open),own:$('assoc').value.trim()});$('saved').textContent='Zapisane.'}
};
$('zoom').addEventListener('close',()=>window.speechSynthesis?.cancel());
$('file').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(f)restore(await f.text().catch(()=>''))});
document.addEventListener('click',e=>{
  if(e.target===$('zoom')||e.target===$('menu'))return e.target.close();
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.say)return void say(d.say,!!d.slow);
  if(d.b!==undefined||d.u!==undefined){if(d.b!==undefined)S.pick.push(+d.b);else S.pick.splice(+d.u,1);S.st='ask';S.bad=-1;return paint()}
  if(d.th!==undefined)return zoom(b);
  if(d.v)return go(d.v);if(d.cat){cat=d.cat;return draw()}if(d.open){back=scrollY;open=d.open;draw();return scrollTo(0,0)}
  act[d.a]?.();
});
document.addEventListener('input',e=>{if(e.target.id==='ans')typed=e.target.value;if(e.target.id==='find'){find=e.target.value;search()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='ans'){e.preventDefault();act.check()}});
draw();
// Apka otwarta od wczoraj: po powrocie pokaż dzisiejszy plan.
let shown=today();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&shown!==today()){shown=today();if(!S)draw()}});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
