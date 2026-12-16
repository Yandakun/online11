(function(){
'use strict';
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const root=$('#app');if(!root)return;
const pref=(key,def)=>{try{const v=localStorage.getItem('elf-'+key);return v===null?def:v==='1'}catch{return def}};
const save=(key,v)=>{try{localStorage.setItem('elf-'+key,v?'1':'0')}catch{}};
let enabled=pref('sound',true),motion=pref('motion',true),bgm=pref('bgm',false),audio=null,musicTimer=0,musicStep=0,installEvent=null,ready=false,onlineReady=false;
const reduce=()=>!motion||matchMedia('(prefers-reduced-motion: reduce)').matches;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const css=document.createElement('style');css.textContent=
'.elfInstall{position:absolute;bottom:max(5px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:30;min-height:29px;padding:4px 12px;border:1.5px solid #3d281e;border-radius:6px;background:#f8df9b;color:#39271e;font-weight:800;font-size:12px;box-shadow:0 2px 0 #78502b;white-space:nowrap}'+
'.elfFlight{position:fixed!important;pointer-events:none!important;z-index:85!important;margin:0!important;transform-origin:center!important;box-shadow:0 4px 10px #0005!important}'+
'.elfPanel{background:#f8e5ba;color:#35241b;border:3px solid #412b1d;border-radius:12px;padding:15px;width:min(92%,420px);max-height:85dvh;overflow:auto;box-shadow:0 6px 0 #906330}'+
'.elfPanel::backdrop{background:#11281fb8}.elfPanel h2{font-size:19px;margin:0 0 10px}.elfPanel p{font-size:13px;line-height:1.65;margin:8px 0}.elfPanel button,.elfSetting{border:1px solid #795028;border-radius:6px;background:#f5cf61;color:#35241b;font-weight:800;padding:9px 12px;min-height:36px}.elfPanel button{margin-top:6px;width:100%}'+
'.elfSpark{position:fixed;pointer-events:none;z-index:100;background:#e9b92f;width:7px;height:7px;border-radius:2px}'+
'.elfToggle{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid #c4a777}.elfToggle button{width:auto;min-width:70px;margin:0}.elfOnlineSettings{font-size:11px;white-space:nowrap;min-height:32px;padding:4px 7px}';
document.head.appendChild(css);
function unlock(){if(!audio){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{audio=new AC()}catch{return}}if(audio.state==='suspended')audio.resume().then(()=>{if(bgm)startMusic()}).catch(()=>{});else if(bgm)startMusic()}
document.addEventListener('pointerdown',unlock,{passive:true});document.addEventListener('keydown',unlock);
function note(f,when,duration,volume,type='triangle'){if(!audio||audio.state!=='running')return;const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f,when);g.gain.setValueAtTime(0.0001,when);g.gain.exponentialRampToValueAtTime(volume,when+.008);g.gain.exponentialRampToValueAtTime(.0001,when+duration);o.connect(g);g.connect(audio.destination);o.start(when);o.stop(when+duration+.015)}
function rustle(duration=.08,volume=.08){if(!audio||audio.state!=='running')return;const len=Math.max(1,Math.floor(audio.sampleRate*duration)),b=audio.createBuffer(1,len,audio.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);const src=audio.createBufferSource(),g=audio.createGain(),f=audio.createBiquadFilter();f.type='bandpass';f.frequency.value=1100;f.Q.value=.65;g.gain.value=volume;src.buffer=b;src.connect(f);f.connect(g);g.connect(audio.destination);src.start()}
const motifs={select:[[440,0,.06,.045]],place:[[330,0,.075,.055]],submit:[[392,0,.085,.06],[523,.075,.12,.055]],take:[[262,0,.11,.055],[196,.08,.13,.05]],bull:[[523,0,.12,.07],[659,.09,.14,.07],[784,.18,.24,.075]],turn:[[587,0,.08,.045],[784,.08,.12,.04]],round:[[392,0,.12,.055],[494,.12,.12,.055],[587,.24,.25,.06]],win:[[523,0,.14,.065],[659,.13,.14,.065],[784,.26,.17,.065],[1047,.43,.32,.07]],deal:[[330,0,.08,.04],[392,.1,.08,.04],[494,.2,.13,.04]],back:[[330,0,.09,.04]]};
function fx(name){if(!enabled||!audio||audio.state!=='running'||document.hidden)return;if(['select','place','take','deal','back'].includes(name))rustle(name==='take'?.15:.07,name==='take'?.10:.055);const t=audio.currentTime;for(const [f,d,l,v] of motifs[name]||[])note(f,t+d,l,v)}
// Original western swing instrumental: 32-bar loop, 138 BPM.
let musicBus=null,musicNext=0,musicNoise=null;
const musicChords={
 G:{root:43,fifth:38,third:47,voicing:[55,59,62,67]},
 C:{root:36,fifth:43,third:40,voicing:[55,60,64,67]},
 D:{root:38,fifth:45,third:42,voicing:[57,60,62,66]},
 Em:{root:40,fifth:47,third:43,voicing:[55,59,64,67]},
 Am:{root:45,fifth:40,third:48,voicing:[57,60,64,69]}
};
const musicBars=['G','G','C','G','D','C','G','D','G','Em','C','G','Am','D','G','D','C','C','G','G','Em','Am','D','D','G','G','C','G','D','C','G','D'];
// Each entry is a MIDI note on a swung eighth; null is a rest.
const musicMelody=[
[67,69,71,null,74,71,69,null],[67,null,62,64,67,69,71,null],
[72,71,69,null,67,64,67,null],[71,69,67,null,62,64,67,null],
[69,69,74,null,76,74,72,null],[72,71,69,null,67,64,67,null],
[71,74,76,74,71,69,67,null],[66,69,72,null,74,72,69,null],
[79,null,76,74,71,74,76,null],[76,74,71,null,67,69,71,null],
[72,76,79,null,76,72,69,null],[71,69,67,null,74,71,67,null],
[69,72,76,72,69,67,64,null],[66,69,74,null,72,69,66,null],
[67,null,71,74,79,76,74,null],[72,69,66,null,62,null,66,null],
[76,76,79,null,84,79,76,null],[72,74,76,null,79,76,72,null],
[74,71,67,null,71,74,76,null],[79,76,74,null,71,69,67,null],
[71,74,76,null,79,76,74,null],[72,76,81,null,79,76,72,null],
[74,74,78,null,81,78,76,null],[74,72,69,null,66,69,72,null],
[79,76,74,71,74,76,79,null],[83,81,79,null,76,74,71,null],
[72,76,79,null,84,79,76,null],[74,71,67,null,69,71,74,null],
[69,72,74,null,76,74,72,null],[72,71,69,null,67,64,67,null],
[71,74,79,null,74,71,67,null],[66,69,72,74,72,69,66,null]
];
const musicHz=n=>440*Math.pow(2,(n-69)/12);
function musicTone(midi,t,len,vol,kind){
 if(!musicBus)return;
 const g=audio.createGain();g.connect(musicBus);
 const f=musicHz(midi),partials=kind==='bass'?[[1,1],[2,.22]]:kind==='lead'?[[1,1],[2,.38],[3,.2]]:[[1,1],[2,.32],[3,.13]];
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+len);
 for(const [harm,amp] of partials){const o=audio.createOscillator(),a=audio.createGain();o.type=kind==='bass'?'triangle':'sine';o.frequency.setValueAtTime(f*harm,t);a.gain.value=amp;o.connect(a);a.connect(g);o.start(t);o.stop(t+len+.02)}
}
function musicDrum(t,kind){
 if(!musicBus)return;
 if(kind==='kick'){const o=audio.createOscillator(),g=audio.createGain();o.frequency.setValueAtTime(125,t);o.frequency.exponentialRampToValueAtTime(48,t+.085);g.gain.setValueAtTime(.045,t);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+.13);return}
 if(!musicNoise){const b=audio.createBuffer(1,Math.ceil(audio.sampleRate*.12),audio.sampleRate),d=b.getChannelData(0);let seed=1759;for(let i=0;i<d.length;i++){seed=(seed*16807)%2147483647;d[i]=(seed/2147483647)*2-1}musicNoise=b}
 const src=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();src.buffer=musicNoise;f.type=kind==='hat'?'highpass':'bandpass';f.frequency.value=kind==='hat'?6500:1800;f.Q.value=.65;const len=kind==='hat'?.036:.09;g.gain.setValueAtTime(kind==='hat'?.012:.028,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);src.connect(f);f.connect(g);g.connect(musicBus);src.start(t);src.stop(t+len+.005)
}
function musicBeat(t,step){
 const bar=Math.floor(step/8)%musicBars.length,i=step%8,ch=musicChords[musicBars[bar]],beat=60/138;
 if(i%2===0){const bass=[ch.root,ch.fifth,ch.root,i===6?ch.third:ch.fifth][i/2];musicTone(bass,t,beat*.78,.037,'bass');if(i===0||i===4)musicDrum(t,'kick');else musicDrum(t,'snare')}
 musicDrum(t,'hat');
 if(i%2===1){const voicing=i===7?[...ch.voicing].reverse():ch.voicing;voicing.forEach((n,j)=>musicTone(n,t+j*.012,.17,.010,'pluck'))}
 if(i===2||i===6)musicTone(ch.voicing[0],t+.015,.13,.009,'pluck');
 const lead=musicMelody[bar][i];if(lead!==null)musicTone(lead,t,.20,.036,'lead');
 if(bar>=16&&bar<24&&i%4===2&&lead!==null)musicTone(lead-12,t+.015,.16,.009,'pluck');
}
function startMusic(){
 if(musicTimer||!bgm||!audio||audio.state!=='running'||document.hidden)return;
 musicBus=audio.createGain();musicBus.gain.value=.72;musicBus.connect(audio.destination);
 musicNext=audio.currentTime+.045;
 const tick=()=>{if(!bgm||document.hidden||!audio||audio.state!=='running')return;if(musicNext<audio.currentTime)musicNext=audio.currentTime+.035;
 let budget=8;while(musicNext<audio.currentTime+.15&&budget--){const step=musicStep++%(musicBars.length*8);musicBeat(musicNext,step);musicNext+=(60/138)*(step%2===0?.58:.42)}};
 tick();musicTimer=setInterval(tick,40)
}
function stopMusic(){if(musicTimer)clearInterval(musicTimer);musicTimer=0;if(musicBus){try{musicBus.disconnect()}catch{}musicBus=null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopMusic();audio?.suspend().catch(()=>{})}else if(audio){audio.resume().then(startMusic).catch(()=>{})}});
function toggle(key){if(key==='sound'){enabled=!enabled;save(key,enabled);if(enabled){unlock();fx('select')}}if(key==='motion'){motion=!motion;save(key,motion)}if(key==='bgm'){bgm=!bgm;save(key,bgm);if(bgm){unlock();startMusic()}else stopMusic()}}
function animate(el,keyframes,ms=260,delay=0){if(!el||reduce()||typeof el.animate!=='function')return;el.animate(keyframes,{duration:ms,delay,easing:'cubic-bezier(.2,.7,.25,1)',fill:'none'})}
function pulse(el,ms=340){animate(el,[{filter:'brightness(1)'},{filter:'brightness(1.28)',offset:.35},{filter:'brightness(1)'}],ms)}
function capture(el){if(!el)return null;const rect=el.getBoundingClientRect();if(!rect.width||!rect.height)return null;return {rect,clone:el.cloneNode(true)}}
function fly(snap,dest,reverse=false){if(!snap||!dest||reduce())return;const a=snap.rect,b=dest.getBoundingClientRect();if(!b.width||!b.height)return;const c=snap.clone;c.className+=' elfFlight';c.removeAttribute('id');c.removeAttribute('onclick');c.setAttribute('aria-hidden','true');Object.assign(c.style,{position:'fixed',left:a.left+'px',top:a.top+'px',bottom:'auto',width:a.width+'px',height:a.height+'px',opacity:'1',transform:'none'});c.style.setProperty('--cw',a.width+'px');document.body.appendChild(c);if(!c.animate){c.remove();return}const dx=b.left+b.width/2-a.left-a.width/2,dy=b.top+b.height/2-a.top-a.height/2,ratio=Math.max(.25,Math.min(1.3,b.width/a.width));const anim=c.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:'translate('+dx+'px,'+dy+'px) scale('+ratio+')',opacity:.92}],{duration:230,easing:'cubic-bezier(.2,.75,.25,1)'});anim.onfinish=()=>c.remove();anim.oncancel=()=>c.remove();setTimeout(()=>c.remove(),400)}

const flightWait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function flightCard(n){const t=document.createElement('template');t.innerHTML=card(n);return t.content.firstElementChild}
function updatePileFace(dest,n){const next=flightCard(n);dest.className=dest.className.replace(/\bp[1357]\b/,'p'+Engine.penalty(n));dest.innerHTML=next.innerHTML;dest.setAttribute('aria-label',next.getAttribute('aria-label'))}
async function playFlights(actor,groupsArg){
 if(reduce()||document.hidden||actor<=0||!root.classList.contains('game'))return;
 const origin=$$('.opp',root)[actor-1];if(!origin)return;
 const board=$('.board',root);if(!board)return;
 const previousInert=root.inert;root.inert=true;
 try{
  for(const g of groupsArg){
   const pile=$('[data-pile="'+g.id+'"]',root),dest=pile?.querySelector('.basePile');if(!dest)continue;
   const br=board.getBoundingClientRect(),pr=pile.getBoundingClientRect();
   if(pr.top<br.top||pr.bottom>br.bottom){board.scrollTop+=pr.top<br.top?pr.top-br.top-4:pr.bottom-br.bottom+4;await flightWait(40)}
   for(const n of g.cards){
    if(!root.isConnected||!dest.isConnected||document.hidden)return;
    const a=(origin.querySelector('img')||origin).getBoundingClientRect(),b=dest.getBoundingClientRect();
    if(!b.width||!b.height)continue;
    const width=Math.min(88,Math.max(70,b.width*1.45)),height=width*1.5,fromX=a.left+a.width/2-width/2,fromY=a.top+a.height/2-height/2;
    const el=flightCard(n);el.classList.add('elfFlight');el.setAttribute('aria-hidden','true');
    Object.assign(el.style,{position:'fixed',left:fromX+'px',top:fromY+'px',width:width+'px',height:height+'px',bottom:'auto',pointerEvents:'none',margin:'0',zIndex:'120'});el.style.setProperty('--cw',width+'px');document.body.append(el);
    const dx=b.left+b.width/2-fromX-width/2,dy=b.top+b.height/2-fromY-height/2,scale=b.width/width;
    try{
     if(el.animate){const motion=el.animate([{transform:'translate(0,0) rotate(-7deg) scale(.70)',opacity:0},{transform:'translate('+dx*.38+'px,'+dy*.38+'px) rotate(0deg) scale(1)',opacity:1,offset:.34},{transform:'translate('+dx+'px,'+dy+'px) rotate(0deg) scale('+scale+')',opacity:1}],{duration:370,easing:'cubic-bezier(.25,.65,.35,1)',fill:'forwards'});await motion.finished.catch(()=>{})}
     else await flightWait(370);
     if(dest.isConnected){updatePileFace(dest,n);fx('place')}
    }finally{el.remove()}
    await flightWait(110);
   }
  }
  await flightWait(500);
 }finally{root.inert=previousInert}
}

function spark(el){if(!el||reduce())return;const r=el.getBoundingClientRect();for(let i=0;i<12;i++){const angle=i*Math.PI/6,x=Math.cos(angle)*85,y=Math.sin(angle)*60,p=document.createElement('i');p.className='elfSpark';p.style.left=r.left+r.width/2+'px';p.style.top=r.top+r.height/2+'px';p.style.background=i%2?'#fff0a2':'#eab72a';document.body.appendChild(p);const a=p.animate?.([{transform:'translate(0,0) scale(.7)',opacity:1},{transform:'translate('+x+'px,'+y+'px) rotate(120deg)',opacity:0}],{duration:520,easing:'ease-out'});if(a)a.onfinish=()=>p.remove();setTimeout(()=>p.remove(),650)}}
function wrap(name,fn){const original=window[name];if(typeof original!=='function')return false;window[name]=function(...a){return fn(original,a,this)};return true}
function settingsRows(){return [['sound','효과음',enabled],['bgm','배경음악',bgm],['motion','애니메이션',motion]].map(([k,l,v])=>'<div class="elfToggle"><b>'+l+'</b><button class="btn '+(v?'gold':'')+'" data-elf-toggle="'+k+'">'+(v?'켜짐':'꺼짐')+'</button></div>').join('')}
function panel(html){let d=$('#elfExtraPanel');if(!d){d=document.createElement('dialog');d.id='elfExtraPanel';d.className='elfPanel';document.body.appendChild(d)}d.innerHTML=html;if(!d.open){if(d.showModal)d.showModal();else d.setAttribute('open','')}return d}
function closePanel(){const d=$('#elfExtraPanel');if(d?.open){if(d.close)d.close();else d.removeAttribute('open')}}
function installHelp(){const ios=/iPad|iPhone|iPod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),samsung=/SamsungBrowser/i.test(navigator.userAgent);panel('<h2>엘프님트 앱 설치</h2><img src="/elf/icons/192.png" width="70" height="70" alt="엘프님트 아이콘" style="border-radius:14px;display:block;margin:auto"><p>'+(standalone()?'이미 앱으로 실행 중입니다.':ios?'Safari 공유 메뉴 → 홈 화면에 추가 → 웹 앱으로 열기(표시되는 경우) → 추가. Chrome에서 설치 메뉴가 없으면 Safari에서 열어 주세요.':samsung?'삼성 인터넷 메뉴(☰) → 페이지 추가/홈 화면에 추가. 주소창에 설치 아이콘이 표시되면 앱 설치를 선택하세요.':'Chrome 메뉴(⋮) → 앱 설치 또는 홈 화면에 추가 → 설치.')+'</p><p>앱을 설치한 뒤 홈 화면 아이콘으로 실행하면 지원되는 브라우저에서 주소창 없이 사용할 수 있습니다.</p><button data-elf-close>닫기</button>')}
async function install(){if(standalone()){installHelp();return}if(installEvent){const e=installEvent;installEvent=null;try{await e.prompt();await e.userChoice}catch{installHelp()}return}installHelp()}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});window.addEventListener('appinstalled',()=>{installEvent=null;$$('.elfInstall').forEach(x=>x.remove())});
document.addEventListener('click',e=>{const btn=e.target.closest('button');if(!btn)return;if(btn.dataset.elfToggle){e.preventDefault();toggle(btn.dataset.elfToggle);if(btn.closest('#elfExtraPanel'))panel('<h2>소리 및 애니메이션</h2>'+settingsRows()+'<button data-elf-install>앱 설치</button><button data-elf-close>닫기</button>');else window.settings?.()}else if(btn.hasAttribute('data-elf-install')){e.preventDefault();install()}else if(btn.hasAttribute('data-elf-close')){closePanel()}else if(btn.hasAttribute('data-elf-settings')){panel('<h2>소리 및 애니메이션</h2>'+settingsRows()+'<button data-elf-install>앱 설치</button><button data-elf-close>닫기</button>')}});
function installChip(){if(standalone())return;const home=$('#homeArt');if(home&&!$('.elfInstall',root)){const b=document.createElement('button');b.className='elfInstall';b.dataset.elfInstall='';b.textContent='홈 화면에 앱 설치';root.appendChild(b)}}
let lastTurn='',lastPhase='',lastRound=0,lastBulls=-1,raf=0;
function updateLocal(){raf=0;installChip();if(typeof s==='undefined'||!s){lastTurn='';lastPhase='';lastRound=0;lastBulls=-1;return}const turn=s.round+':'+s.turn,phase=s.phase;
if(s.round!==lastRound&&root.classList.contains('game')){lastRound=s.round;fx('deal');$$('.fan .card',root).slice(0,12).forEach((el,i)=>animate(el,[{opacity:0},{opacity:1}],180,i*22));$$('.pileStack',root).forEach((el,i)=>animate(el,[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],230,i*30))}
if(turn!==lastTurn&&phase==='play'){lastTurn=turn;pulse($('.turn',root));if(s.turn===0)fx('turn')}
if(phase!==lastPhase&&(phase==='roundEnd'||phase==='finished')){fx(phase==='finished'?'win':'round');animate($('.winnerpic',root),[{opacity:0,transform:'scale(.85)'},{opacity:1,transform:'scale(1)'}],360);if(phase==='finished')spark($('.winnerpic',root))}lastPhase=phase;
const bulls=s.players?.[0]?.bulls??0;if(lastBulls>=0&&bulls>lastBulls){fx('bull');pulse($('.mybull',root),550);spark($('.bullreward img')||$('.mybull',root))}lastBulls=bulls;
}
function queueLocal(){if(!raf)raf=requestAnimationFrame(updateLocal)}
function initGame(){if(ready||typeof Engine==='undefined'||typeof window.render!=='function')return;ready=true;
const baseSettings=window.settings;window.settings=function(){if(typeof openModal!=='function')return baseSettings?.();openModal('<h2>설정</h2><p>AI 진행 속도</p><div class="row">'+[1000,650,200].map((v,i)=>'<button class="btn '+(speed===v?'on':'')+'" onclick="speed='+v+';settings()">'+['느림','보통','빠름'][i]+'</button>').join('')+'</div>'+settingsRows()+'<button class="btn" data-elf-install>앱 설치 방법</button><button class="btn gold" onclick="closeModal()">확인</button>')};
wrap('selectCard',(o,a,ctx)=>{const before=typeof focus!=='undefined'?focus:null;const v=o.apply(ctx,a);if(focus!==before){fx(focus===null?'back':'select');requestAnimationFrame(()=>pulse($('.liftedCard')||$('.fan .focus',root),200))}return v});
wrap('target',(o,a,ctx)=>{const n=focus,from=capture($('.liftedCard')||$('.fan .focus',root));const was=staged().join(',');const v=o.apply(ctx,a);if(n!==null&&staged().join(',')!==was&&staged().includes(n)){fx('place');const el=$('[data-pile="'+a[0]+'"] .stagedTop',root);fly(from,el);pulse(el)}return v});
wrap('stagedTap',(o,a,ctx)=>{const from=capture($('[data-pile="'+a[0]+'"] .stagedTop',root)),old=staged().join(',');const v=o.apply(ctx,a);if(staged().join(',')!==old){fx('back');fly(from,$$('.fan .card',root).find(x=>x.getAttribute('aria-label')?.startsWith(a[1]+'번,')))}return v});
const play=Engine.play,take=Engine.take;
let pendingFlights=null,playingFlights=false;
 const baseRender=window.render;
 window.render=function(...args){
  if(playingFlights)return;
  const job=pendingFlights;pendingFlights=null;
  if(job&&job.state===s&&!reduce()&&!document.hidden&&root.classList.contains('game')){
   playingFlights=true;clearTimer();
   playFlights(job.actor,job.groups).catch(console.error).finally(()=>{playingFlights=false;if(s===job.state)baseRender.apply(window,args)});
   return;
  }
  return baseRender.apply(this,args)
 };
 Engine.play=function(state,groupsArg){
  const actor=state.turn,ordered=groupsArg.map(g=>{const top=state.piles.find(p=>p.id===g.id)?.cards.at(-1);return {id:g.id,cards:g.cards.slice().sort((a,b)=>Engine.distance(top,a)-Engine.distance(top,b))}}),numbers=ordered.flatMap(g=>g.cards),res=play.apply(this,arguments);
  state.lastAction={round:state.round,piles:Object.fromEntries(ordered.map(g=>[g.id,'played'])),summary:state.players[actor].name+' · '+(reduce()?numbers.length+'장 제출: '+numbers.join(', '):'카드 제출')};
  if(actor!==0&&!reduce()&&!document.hidden){pendingFlights={state,actor,groups:ordered}}else fx('submit');
  return res
 };
Engine.take=function(state,id){const snap=capture($('[data-pile="'+id+'"] .card:last-child',root)),actor=state.turn,before=state.players[actor].bulls,oldIds=new Set(state.piles.map(p=>p.id)),taken=state.piles.find(p=>p.id===id)?.cards.at(-1),res=take.apply(this,arguments),fresh=state.piles.filter(p=>!oldIds.has(p.id));state.lastAction={round:state.round,piles:Object.fromEntries(fresh.map(p=>[p.id,'new'])),summary:state.players[actor].name+' · '+taken+' 더미 획득'+(fresh.length?' → 새 더미 '+fresh.map(p=>p.cards.at(-1)).join(', '):'')};fx('take');if(actor!==0&&state.players[actor].bulls>before)fx('bull');requestAnimationFrame(()=>{fly(snap,actor===0?$('.handscroll',root):$$('.opp',root)[actor-1]);fresh.forEach(p=>animate($('[data-pile="'+p.id+'"]',root),[{opacity:0,transform:'translateY(-8px)'},{opacity:1,transform:'translateY(0)'}],260))});return res};
new MutationObserver(queueLocal).observe(root,{childList:true,subtree:true});queueLocal();
}
let onlineVersion=-1,onlineTurn=-1,onlineBulls=-1,onlinePhase='';
function initOnline(){if(onlineReady||typeof online==='undefined'||typeof window.renderOnline!=='function')return;onlineReady=true;
function refresh(){const hdr=$('header',root);if(hdr&&!$('.elfOnlineSettings',hdr)){const b=document.createElement('button');b.className='elfOnlineSettings';b.dataset.elfSettings='';b.textContent='설정';hdr.appendChild(b)}
if(!online?.game){onlineVersion=-1;onlineTurn=-1;onlineBulls=-1;onlinePhase='';return}
const g=online.game,p=g.players?.[online.me];if(online.version!==onlineVersion){if(onlineTurn!==-1&&g.turn!==onlineTurn){pulse($('.turn',root)||$('header',root));if(g.turn===online.me)fx('turn')}if(onlineBulls>=0&&p?.bulls>onlineBulls){fx('bull');spark($('.bottom',root))}if(onlinePhase!==g.phase&&(g.phase==='roundEnd'||g.phase==='finished'))fx(g.phase==='finished'?'win':'round');onlineVersion=online.version;onlineTurn=g.turn;onlineBulls=p?.bulls??0;onlinePhase=g.phase}}
wrap('otoggle',(o,a,ctx)=>{const v=o.apply(ctx,a);fx('select');pulse($('.selected',root),200);return v});wrap('otarget',(o,a,ctx)=>{const before=JSON.stringify(groups),v=o.apply(ctx,a);if(JSON.stringify(groups)!==before){fx('place');pulse($('.piles .card',root))}return v});wrap('send',async(o,a,ctx)=>{const version=online?.version;const v=await o.apply(ctx,a);if(online?.version!==version)fx(a[0]==='take'?'take':a[0]==='play'?'submit':a[0]==='start'?'deal':'select');return v});
new MutationObserver(()=>requestAnimationFrame(refresh)).observe(root,{childList:true,subtree:true});refresh();
}
window.ElfEnhance={initGame,initOnline,install,fx,playFlights,motionEnabled:()=>!reduce(),turnDelay:ms=>ms>=1000?1700:ms>=650?1200:900};
// V2 uses its own scope and does not register the legacy service worker.
if(location.pathname.includes('online'))initOnline();else initGame();
})();