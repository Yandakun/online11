(function(){
'use strict';
// UI adapter only: server is authoritative. No online action calls the local game engine.
const endpoint='https://wtaxyviypleoiwxmucli.supabase.co/functions/v1/online11-room';
const $=x=>document.querySelector(x);
const get=(k)=>{try{return localStorage.getItem(k)||''}catch{return ''}};
const put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let token=get('o11-token');
if(!/^[a-f0-9]{64}$/.test(token)){token=Array.from(crypto.getRandomValues(new Uint8Array(32)),x=>x.toString(16).padStart(2,'0')).join('');put('o11-token',token)}
const inviteParams=new URLSearchParams(location.search),fromInvite=inviteParams.has('room');
let roomCode=(inviteParams.get('room')||get('o11-room')).trim().toUpperCase(),nick=fromInvite?'':get('o11-name'),limit=4,aiLevel='normal',room=null,order=[],pollTimer=0,busy=false,epoch=0,error='',rewardPending=0;
const base={render:window.render,result:window.result,mine:window.mine,closeModal:window.closeModal,menu:window.menu,settings:window.settings};
const fx=x=>window.ElfEnhance?.fx(x);
levelsText.human='친구';
function safeInput(value){return htmlEsc(value)}
function labelOf(p){return p.ai?'AI · '+(levelsText[p.level]||'보통'):'친구'}
function style(){const tag=document.createElement('style');tag.textContent='.onlineForm{display:grid;gap:10px;padding:12px}.onlineForm label{font-size:13px;display:grid;gap:5px}.onlineForm input,.onlineForm select{width:100%;padding:9px;min-height:44px;box-shadow:none}.onlineForm input{text-transform:none}.onlineForm input.code{text-transform:uppercase;font-family:monospace;letter-spacing:1.5px}.roomHeader{padding:10px;display:grid;gap:6px;text-align:center}.roomHeader .roomCode{font:900 22px monospace;letter-spacing:1.4px;word-break:break-all}.lobbyGrid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;align-items:start}.lobbySeat{min-width:0;display:flex;flex-direction:column;gap:3px;padding:4px;position:relative;text-align:center;overflow:hidden}.lobbySeat img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:4px;border:1px solid #59402b;display:block}.lobbySeat .seatName{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:12px;font-weight:900}.lobbySeat small{font-size:10px;line-height:1.2}.lobbySeat .seatBadge{position:absolute;top:6px;left:6px;max-width:calc(100% - 12px);background:#592951;color:#ffe7a5;font-size:10px;padding:3px 5px;border-radius:4px;white-space:nowrap}.lobbySeat .removeAI{padding:2px;font-size:11px;min-height:25px;box-shadow:none}.lobbySeat.empty{min-height:100px;aspect-ratio:1/1.18;align-items:center;justify-content:center;background:#f5e3beaa;border:2px dashed #bc9355;border-radius:7px;color:#6e532e}.lobbySeat.empty span{font-size:29px}.lobbyControls{display:flex;align-items:center;gap:5px}.lobbyControls select{flex:1;min-height:42px;padding:5px;min-width:0}.lobbyStatus{font-size:12px;line-height:1.4;text-align:center;color:#ffeac0}.lobbyError{font-size:12px;color:#ffe8a0;white-space:normal;text-align:center}.lobbyLogo{width:min(72%,215px);max-height:82px;object-fit:contain;align-self:center}.game .opp .meta{overflow:hidden}.game .opp .meta b{white-space:nowrap;text-overflow:ellipsis;overflow:hidden}.onlineWait{font-size:12px;color:#ffe6a8;text-align:center}.onlineForm .btn{width:100%}.roomHeader .btn{min-height:40px}.onlineStatusLine{display:flex;justify-content:space-between;align-items:center;gap:5px}@media(max-height:540px){.lobbyLogo{max-height:52px}.lobbyGrid{gap:5px}.lobbySeat .seatName{font-size:11px}.lobbySeat img{aspect-ratio:1.2}.lobbySeat.empty{min-height:70px}.roomHeader{padding:6px}.roomHeader .roomCode{font-size:18px}.onlineForm{gap:7px}}';document.head.appendChild(tag)}
function stopPoll(){clearTimeout(pollTimer);pollTimer=0}
function schedulePoll(){stopPoll();if(room)pollTimer=setTimeout(poll,document.hidden?5000:1200)}
function setError(message){error=message||'';const el=$('#onlineError');if(el)el.textContent=error;else if(s&&screen==='game'){notice=error;base.render()} }
function readEntry(){const name=$('#nickname'),lim=$('#roomLimit'),code=$('#roomCode');if(name)nick=name.value.trim();if(lim)limit=+lim.value;if(code)roomCode=code.value.trim().toUpperCase()}
function entry(){stopPoll();epoch++;room=null;s=null;paused=false;reset();setScreen('online-entry');app.innerHTML=hdr('친구와 대전','home()')+'<div class="scroll"><img class="lobbyLogo" src="'+ART.logo+'" alt="엘프님트"><section class="paper onlineForm"><label>닉네임<input id="nickname" maxlength="12" placeholder="닉네임" value="'+safeInput(nick)+'" autocomplete="off"></label><label>최대 참가 인원<select id="roomLimit">'+[2,3,4,5,6,7].map(n=>'<option value="'+n+'" '+(n===limit?'selected':'')+'>'+n+'명</option>').join('')+'</select></label><button class="btn gold start" onclick="OnlineUI.enter(true)">방 만들기</button></section><section class="paper onlineForm"><label>초대 코드<input id="roomCode" class="code" maxlength="10" autocapitalize="characters" placeholder="10자리 방 코드" value="'+safeInput(roomCode)+'"></label><button class="btn gold" onclick="OnlineUI.enter(false)">참가 / 재접속</button></section><p class="lobbyError" id="onlineError" role="alert">'+safeInput(error)+'</p></div><div class="foot"><button class="btn" onclick="home()">메인으로</button></div>';window.NimmtInvite?.mount(app,'elf','#roomCode');}
function lobby(){if(!room)return;setScreen('online-lobby');s=null;paused=false;const r=room;
const seats=Array.from({length:r.limit},(_,i)=>{const q=r.players[i];if(!q)return '<div class="lobbySeat empty"><span>+</span><small>빈 자리</small></div>';return '<div class="paper lobbySeat"><img src="'+ART.avatars[i]+'" alt="">'+(i===0?'<span class="seatBadge">방장</span>':'')+'<b class="seatName">'+safeInput(q.name)+(i===r.me?' (나)':'')+'</b><small>'+labelOf(q)+'</small>'+(r.host&&q.ai?'<button class="btn removeAI" onclick="OnlineUI.send(\'removeAI\',{index:'+i+'})" '+(busy?'disabled':'')+'>삭제</button>':'')+'</div>'}).join('');
app.innerHTML=hdr('친구 대전 대기실','OnlineUI.leave()')+'<div class="scroll"><section class="paper roomHeader"><small>방 코드</small><b class="roomCode">'+safeInput(r.code)+'</b><button class="btn gold" onclick="OnlineUI.share()">초대 링크 공유</button><small>'+r.players.length+' / '+r.limit+'명 참가</small></section><div class="lobbyGrid">'+seats+'</div><p class="lobbyError" id="onlineError" role="alert">'+safeInput(error)+'</p></div><div class="foot">'+(r.host?'<div class="lobbyControls"><select aria-label="추가 AI 난이도" onchange="OnlineUI.setLevel(this.value)">'+Object.entries(levelsText).filter(([k])=>k!=='human').map(([k,v])=>'<option value="'+k+'" '+(k===aiLevel?'selected':'')+'>'+v+'</option>').join('')+'</select><button class="btn" '+(r.players.length>=r.limit||busy?'disabled':'')+' onclick="OnlineUI.addAI()">AI 추가</button></div><button class="btn gold start" '+(r.players.length<2||busy?'disabled':'')+' onclick="OnlineUI.send(\'start\')">게임 시작!</button>':'<div class="lobbyStatus">방장이 게임을 시작하기를 기다리는 중</div>')+'<button class="btn" onclick="OnlineUI.leave()">나가기</button></div>'}
function adapt(r){const g=r.game;if(!g)throw Error('게임 상태 없음');const n=g.players.length;if(!Number.isInteger(r.me)||r.me<0||r.me>=n)throw Error('참가자 정보 오류');const ids=Array.from({length:n},(_,i)=>(r.me+i)%n);const self=g.players[r.me];if(!Array.isArray(self.hand))throw Error('내 손패 정보 없음');return {order:ids,state:{round:g.round,turn:ids.indexOf(g.turn),phase:g.phase,reason:g.reason||'',history:g.history.map(row=>ids.map(i=>row[i])),last:g.last||'',lastPlay:g.lastPlay||null,deck:Array(Math.max(0,g.remaining)).fill(null),supply:Math.max(0,10-g.players.reduce((a,p)=>a+p.bulls,0)),pending:g.pending.map(i=>ids.indexOf(i)).filter(i=>i>=0),piles:g.piles.map(p=>({id:p.id,cards:[p.top]})),players:ids.map((i,j)=>{const p=g.players[i];return {name:p.name+(j===0?' (나)':''),total:p.total,bulls:p.bulls,hand:j===0?[...p.hand].sort((a,b)=>a-b):Array(Math.max(0,p.count)).fill(null)}})}}}
function renderCurrent(preserve=true){if(!room)return;if(!room.game){lobby();return}if(!s)return;notice=error||notice||'';base.render(preserve)}
function showReward(){if(!rewardPending||!s||modal.open||screen!=='game')return;const n=s.players[0].bulls;rewardPending=0;openModal('<div class="bullreward"><img src="'+ART.bull+'" alt="황소 카드"><h2>황소 카드 획득!</h2><b>총 '+n+'장 보유</b><p>'+(n===1?'한 더미에 여러 장의 카드를 낼 수 있습니다.':'최대 '+n+'개 더미에 여러 장의 카드를 낼 수 있습니다.')+'</p><button class="btn gold" onclick="closeModal()">확인</button></div>')}
function latestPileAction(previous,state){
 const last=state.last||'';
 const submit=last.match(/^(.*):\s*(\d+(?:,\s*\d+)*)\s+제출$/);
 if(submit){
  const numbers=new Set(submit[2].split(',').map(Number));
  const played=state.piles.filter(p=>numbers.has(p.cards.at(-1)));
  return {round:state.round,piles:Object.fromEntries(played.map(p=>[p.id,'played'])),summary:submit[1]+' · '+(window.ElfEnhance?.motionEnabled?.()===false?numbers.size+'장 제출: '+[...numbers].join(', '):'카드 제출')};
 }
 const take=last.match(/^(.*):\s*더미(?: \d+장)? 획득(?: · 황소 (?:획득|이전))?$/);
 if(!take||!previous||previous.round!==state.round)return null;
 const before=new Set(previous.piles.map(p=>p.id));
 const fresh=state.piles.filter(p=>!before.has(p.id)).sort((a,b)=>a.id-b.id).slice(-2);
 if(!fresh.length){
  const old=previous.lastAction;
  const same=(previous.last||'').replace(/ · 황소 (획득|이전)$/,'')===last.replace(/ · 황소 (획득|이전)$/,'');
  return same&&old?.round===state.round&&Object.values(old.piles).every(v=>v==='new')?old:null;
 }
 return {round:state.round,piles:Object.fromEntries(fresh.map(p=>[p.id,'new'])),summary:take[1]+' · 더미 획득 → 새 더미 '+fresh.map(p=>p.cards.at(-1)).join(', ')};
}
async function apply(r,{action='',initial=false}={}){const old=room,previous=s,oldBulls=previous?.players[0]?.bulls??0;const oldRound=previous?.round,session=epoch;room=r;roomCode=r.code;error='';
if(!r.game){rewardPending=0;lobby();return}
const a=adapt(r);const move=r.game.lastPlay,actor=move?a.order.indexOf(move.actor):-1;
if(!initial&&previous&&oldRound===r.game.round&&old?.game?.last!==r.game.last&&actor>0&&move?.groups?.length&&!modal.open&&screen==='game'){
 busy=true;try{await window.ElfEnhance?.playFlights?.(actor,move.groups)}catch(e){console.error(e)}finally{busy=false}
 if(epoch!==session)return;
}
order=a.order;count=order.length;seatArt=order.slice();levels=order.slice(1).map(i=>r.players[i].ai?r.players[i].level:'human');s=a.state;
const newRound=!previous||oldRound!==s.round||action==='rematch';
if(!newRound||initial)s.lastAction=latestPileAction(previous,s);
if(newRound){boardPos=0;handPos=0;rewardPending=0}
if(!initial&&!newRound&&s.players[0].bulls>oldBulls)rewardPending++;
// Retain the open rules/settings/reward while server updates, but clear stale card choices.
focus=null;groups=[];taking=false;notice='';hideBullRef();
if(!modal.open&&screen!=='rules'){paused=false;renderCurrent(!newRound);showReward()}
if(action==='play')fx('submit');else if(action==='take')fx('take');else if(action==='start'||action==='next'||action==='rematch')fx('deal');else if(!initial&&old?.game&&old.game.last!==r.game.last){const last=r.game.last||'';if(last.includes('더미 획득'))fx('take');else if(last.includes('제출'))fx('submit');}
}
async function request(action,data={}){const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,code:roomCode,token,version:room?.version,...data}),cache:'no-store'});const v=await res.json();if(!res.ok||v.error)throw Error(v.error||'서버 오류');return v}
async function enter(create){if(busy)return;readEntry();if(!nick){setError('닉네임을 입력해 주세요.');return}if(!create&&!/^[A-Z0-9]{10}$/.test(roomCode)){setError('10자리 방 코드를 확인해 주세요.');return}busy=true;const e=epoch;setError('연결 중…');try{const r=await request(create?'create':'join',{name:nick,limit});if(e!==epoch)return;put('o11-name',nick);put('o11-room',r.code);history.replaceState(null,'','/v2/elf-friends.html?room='+encodeURIComponent(r.code));busy=false;await apply(r,{initial:true})}catch(err){if(e===epoch)setError(err.message)}finally{if(e===epoch){busy=false;schedulePoll()}}}
async function poll(){if(!room)return;if(busy){schedulePoll();return}busy=true;const e=epoch;try{const r=await request('state');if(e!==epoch||!room)return;busy=false;if(r.version!==room.version)await apply(r);else if(error){error='';if(!modal.open&&screen!=='rules')renderCurrent()}}catch(err){if(e===epoch)setError('연결 지연 · 자동 재시도 중')}finally{if(e===epoch){busy=false;schedulePoll()}}}
async function send(action,data={}){if(!room||busy)return;busy=true;stopPoll();const e=epoch;try{const r=await request(action,data);if(e!==epoch)return;busy=false;await apply(r,{action})}catch(err){if(e===epoch){busy=false;setError(err.message);if(!modal.open&&screen!=='rules')renderCurrent()}}finally{if(e===epoch){busy=false;schedulePoll()}}}
async function share(){if(!room)return;const link=location.origin+'/v2/elf-friends.html?room='+encodeURIComponent(room.code);try{if(navigator.share)await navigator.share({title:'엘프님트',url:link});else{await navigator.clipboard.writeText(link);setError('초대 링크 복사 완료')}}catch(e){if(e.name!=='AbortError'){if(s)openModal('<h2>친구 초대</h2><p>방 코드 '+safeInput(room.code)+'</p><p style="overflow-wrap:anywhere">'+safeInput(link)+'</p><button class="btn gold" onclick="closeModal()">닫기</button>');else setError('초대 코드: '+room.code)}}}
function leave(){if(room&&!confirm('방에서 나갈까요? 초대 코드로 재접속할 수 있습니다.'))return;window.home()}
window.home=function(){stopPoll();epoch++;room=null;s=null;location.replace('/v2/?game=elf')};
window.schedule=function(){/* Only the server runs AI. Polling advances server turns. */};
window.mine=function(){return !!room?.game&&base.mine()&&!busy};
window.submitCards=function(){if(!window.mine()||!groups.length)return;send('play',{groups:groups.map(g=>({id:g.id,cards:[...g.cards]}))})};
window.actTake=function(id){if(!window.mine())return;send('take',{id})};
window.donor=function(i){if(!room?.game||busy||s.turn!==0||s.phase!=='donor'||!s.pending.includes(i))return;send('donor',{index:order[i]})};
window.nextRound=function(){if(room?.host)send('next')};
window.startGame=function(){if(room?.host)send(room.game?.phase==='finished'?'rematch':'start')};
window.result=function(){base.result();if(!room?.host){const btn=$('.foot .start');if(btn){btn.disabled=true;btn.textContent='방장 진행 대기'}}};
window.menu=function(){openModal('<h2>게임 메뉴</h2><button class="btn gold" onclick="closeModal()">게임 계속하기</button><button class="btn" onclick="score()">점수표 보기</button><button class="btn" onclick="OnlineUI.share()">친구 초대 링크</button><button class="btn" onclick="closeModal(false);rules(\'game\')">게임 규칙</button><button class="btn" onclick="settings()">설정</button><button class="btn red" onclick="OnlineUI.leave()">게임 나가기</button><p>메뉴를 열어도 온라인 대전은 계속 진행됩니다.</p>')};
window.closeModal=function(resume=true){base.closeModal(resume);if(resume&&!modal.open){if(s&&screen==='result')renderCurrent();showReward()}};
window.leaveGame=leave;
window.OnlineUI={enter,send,share,leave,addAI:()=>send('addAI',{level:aiLevel}),setLevel:v=>{if(['easy','normal','hard'].includes(v))aiLevel=v},adapt};
style();entry();
})();