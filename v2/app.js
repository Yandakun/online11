const VERSION='2.0.20';
const app=document.querySelector('#app');
const games={elf:'엘프님트',six:'젝스님트'};
const actions=[['friends','친구와 대전'],['ai','AI와 대전'],['rules','규칙 보기'],['settings','설정']];
const asset=(g,k)=>'/v2/assets/'+g+'-'+k+'.webp';
const version=(extra='')=>'<div class="version '+extra+'">V2 개발판 · '+VERSION+'</div>';
const themes={series:'#142d24',elf:'#126333',six:'#49217b'};
const icons={
 friends:'<circle cx="42" cy="16" r="9" fill="#ffce38"/><path d="M29 47V36Q42 20 55 36V47Z" fill="#ffce38"/><circle cx="18" cy="17" r="10" fill="#a56ad8"/><path d="M5 48V36Q18 19 31 36V48Z" fill="#a56ad8"/>',
 ai:'<path d="M30 12V5"/><circle cx="30" cy="5" r="4" fill="#ffd23d"/><rect x="3" y="24" width="8" height="16" rx="3" fill="#9faeb5"/><rect x="49" y="24" width="8" height="16" rx="3" fill="#9faeb5"/><rect x="9" y="13" width="42" height="36" rx="11" fill="#a9c7d6"/><rect x="16" y="20" width="28" height="21" rx="5" fill="#30213c"/><circle cx="24" cy="30" r="3" fill="#ffe24f" stroke="none"/><circle cx="36" cy="30" r="3" fill="#ffe24f" stroke="none"/>',
 rules:'<path d="M30 13Q17 5 4 10V43Q17 39 30 47Q43 39 56 43V10Q43 5 30 13Z" fill="#fff6d8"/><path d="M30 13V47M11 20Q19 17 24 22M11 29Q19 26 24 31M36 22Q43 17 49 20M36 31Q43 26 49 29" fill="none" stroke-width="2.5"/>',
 settings:'<path d="M24 4H36L38 12L44 15L52 13L58 23L52 29V35L58 41L52 51L44 48L38 51L36 58H24L22 51L16 48L8 51L2 41L8 35V29L2 23L8 13L16 15L22 12Z" fill="#a87ed2"/><circle cx="30" cy="31" r="10" fill="#f5dc9c"/>',
 back:'<path d="M26 10L8 30L26 50M9 30H54" fill="none" stroke-width="6"/>'
};
const icon=k=>'<svg class="nav-icon" aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="#35203d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
const navButton=(g,k,label,target,extra='')=>`<button class="art-button ${extra}" data-nav="${target}" data-style="${k}" aria-label="${label}"><svg class="button-shell" aria-hidden="true"></svg><span class="button-group">${icon(k)}<span>${label}</span></span></button>`;
const background=()=>`<div class="game-background" aria-hidden="true"><div class="floor"></div><svg class="frame"></svg>${['cactus','barrel','crate'].map(k=>`<img class="prop ${k}" src="${asset('elf',k)}" alt="">`).join('')}</div>`;
const initialParams=new URLSearchParams(location.search);
if(initialParams.has('room'))location.replace('/v2/elf-friends.html?room='+encodeURIComponent(initialParams.get('room')));
else if(initialParams.has('sixroom'))location.replace('/v2/six.html?view=friends&sixroom='+encodeURIComponent(initialParams.get('sixroom')));
const initialGame=initialParams.get('game');
let state=Object.hasOwn(games,initialGame)?{screen:'home',game:initialGame}:{screen:'series',game:null};
function drawButton(b,g){const s=b.querySelector('.button-shell'),w=b.clientWidth,h=b.clientHeight;if(!w||!h)return;const k=b.dataset.style,elf=g==='elf',id='shell-'+g+'-'+k;const colors=elf?['#fff1bf','#dba34b']:({friends:['#fff18a','#ffbf00'],ai:['#fffdf5','#ffe5a0'],rules:['#f1dfff','#c58af4'],settings:['#da9dff','#a34ee8'],back:['#fffdf5','#ffe5a0']}[k]);s.setAttribute('viewBox',`0 0 ${w} ${h}`);const end=Math.min(17,h*.31), y=h/2;const poly=(inset,dy=0)=>{const x=inset,t=inset+dy,r=w-inset,bot=h-inset-5+dy;if(elf)return `M${x+end} ${t}H${r-end}L${r} ${t+end}V${bot-end}L${r-end} ${bot}H${x+end}L${x} ${bot-end}V${t+end}Z`;return `M${x+end} ${t+3}L${r} ${t}L${r-end*.66} ${bot-3}L${x+end*.6} ${bot}L${x} ${y+3+dy}Z`};const stroke=elf?'#492619':'#21102f';let art=`<defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${colors[0]}"/><stop offset="1" stop-color="${colors[1]}"/></linearGradient></defs><path d="${poly(3,4)}" fill="${stroke}"/><path d="${poly(3)}" fill="url(#${id})" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/><path d="${poly(6)}" fill="none" stroke="${elf?'#a96e35':'#fff7db'}" stroke-width="1.4"/>`;if(elf){for(const x of (k==='back'?[]:[end+3,w-end-3]))art+=`<circle cx="${x}" cy="${y-2}" r="3.4" fill="#c4b3a0" stroke="#704a31" stroke-width="1"/><path d="M${x-1.6} ${y-1}l3.2 -2" stroke="#544a43" stroke-width=".8"/>`;art+=`<path d="M${end+7} 9Q${w*.45} 7 ${w-end-7} 9" stroke="#fff7d5" fill="none" stroke-width="1.4"/>`;}else if(w>200){for(let i=0;i<12;i++)art+=`<circle cx="${w-39+i%4*5}" cy="${13+Math.floor(i/4)*5}" r="1.3" fill="#59268a" opacity=".16"/>`;}s.innerHTML=art;}
function drawFrame(){const s=app.querySelector('.frame');if(!s)return;const w=app.clientWidth,h=app.clientHeight;s.setAttribute('viewBox',`0 0 ${w} ${h}`);const rect=(o,stroke,sw,extra='')=>`<rect x="${o}" y="${o}" width="${w-2*o}" height="${h-2*o}" rx="${Math.max(9,28-o)}" fill="none" stroke="${stroke}" stroke-width="${sw}" ${extra}/>`;let rivets='';for(const y of [36,h*.28,h*.52,h*.75,h-35])for(const x of [8,w-8])rivets+=`<circle cx="${x}" cy="${y}" r="3.2" fill="#4c321e"/><circle cx="${x}" cy="${y-.4}" r="2.4" fill="url(#metal)"/><path d="M${x-1.4} ${y+.6}l2.8 -1.8" stroke="#665044" stroke-width=".7"/>`;for(const x of [w*.25,w*.5,w*.75])for(const y of [8,h-8])rivets+=`<circle cx="${x}" cy="${y}" r="3.1" fill="#55301a"/><circle cx="${x}" cy="${y}" r="2.2" fill="url(#metal)"/>`;
const floor=Math.max(36,Math.min(65,h*.07));s.innerHTML=`<defs><linearGradient id="wood" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#f3b65d"/><stop offset=".27" stop-color="#b85e20"/><stop offset=".50" stop-color="#e49a41"/><stop offset=".76" stop-color="#a34b17"/><stop offset="1" stop-color="#e6a449"/></linearGradient><linearGradient id="metal"><stop stop-color="#fff8e8"/><stop offset="1" stop-color="#817668"/></linearGradient><pattern id="woodgrain" width="${w}" height="${h}" patternUnits="userSpaceOnUse"><image href="${asset('elf','floor')}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice"/></pattern></defs>`+rect(8,'#442813',19)+rect(8,'url(#wood)',16)+rect(8,'url(#woodgrain)',14,'opacity=".33"')+rect(3,'#f9bc6c',1.4)+rect(12,'#8a4218',1.5)+rect(15,'#f9ba62',1.7)+rect(17,'#633e20',1)+`<rect x="22" y="23" width="${w-44}" height="${Math.max(0,h-23-floor-19)}" rx="16" fill="none" stroke="#e6bb53" stroke-width="1.3" stroke-dasharray="5 4"/>`+rivets;}
function layout(){drawFrame();const space=app.querySelector('.composition-space');if(space){const c=space.querySelector('.composition'),a=space.getBoundingClientRect(),land=innerWidth>innerHeight,w=Math.min(a.width,land?850:430);const artW=land?(w-24)/2:w;const bh=Math.max(44,Math.min(54,Math.floor(artW*.14)));const menuH=bh*3+44+15+8;const fixed=state.game==='elf'?16:6;const available=land?a.height-fixed-(state.game==='elf'?14:0):a.height-menuH-fixed-5;const ratio=state.game==='elf'?.75:.667;const iw=Math.max(1,Math.min(artW,available/(.43+ratio)));c.style.setProperty('--logo-h',`${iw*.43}px`);c.style.setProperty('--hero-h',`${iw*ratio}px`);c.style.setProperty('--button-h',`${bh}px`);}app.querySelectorAll('.art-button').forEach(b=>drawButton(b,state.game));}
function render(){const g=state.game,theme=g||'series';document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=themes[theme];app.dataset.screen=state.screen;if(g)app.dataset.game=g;else delete app.dataset.game;
if(state.screen==='series'){app.innerHTML=`<section class="screen series"><header class="s-heading"><h1>님트 시리즈</h1><p>플레이할 게임을 선택하세요</p></header><div class="s-choices">${Object.entries(games).map(([key,label])=>`<button class="s-choice ${key}" data-game="${key}" aria-label="${label} 게임 시작"><span class="s-identity"><img class="s-logo" src="${asset(key,'logo')}" alt="${label}"><span class="s-start">게임 시작 <b aria-hidden="true">›</b></span></span><img class="s-hero" src="${asset(key,'hero')}" alt=""></button>`).join('')}</div><footer class="series-footer"><button class="install-app" type="button" data-install-app><img src="/v2/assets/cow-icon-192.png" alt=""><span>앱 설치하기</span><span class="install-arrow" aria-hidden="true">↓</span></button>${version('s-foot')}</footer></section>`;}
else if(state.screen==='home'){app.innerHTML=(g==='elf'?background():'')+`<section class="screen home"><header class="top">${navButton(g,'back','게임 선택','series','back')}</header><div class="composition-space"><div class="composition"><div class="identity-art"><img class="home-logo" src="${asset(g,'logo')}" alt="${games[g]}"><img class="home-hero" src="${asset(g,'hero')}" alt=""><i class="shelf" aria-hidden="true"></i></div><nav class="menu" aria-label="게임 메뉴">${actions.map(([k,label])=>navButton(g,k,label,k,k==='settings'?'settings':'')).join('')}</nav></div></div>${version()}</section>`;}
else{const label=actions.find(([k])=>k===state.screen)?.[1]||'';app.innerHTML=(g==='elf'?background():'')+`<section class="screen sub"><header class="top">${navButton(g,'back','뒤로','home','back')}</header><div class="placeholder"><div><h1>${games[g]} · ${label}</h1><p>V2 화면 기반 구조 검증용입니다.<br>게임 기능은 다음 개발 단계에서 연결합니다.</p></div></div>${version()}</section>`;}layout();refreshInstall();}
let pendingInstall=null,installCompleted=false;
const standaloneApp=()=>installCompleted||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function refreshInstall(){const b=app.querySelector('[data-install-app]');if(b){b.querySelector('span').textContent=standaloneApp()?'앱 설치됨':'앱 설치하기';b.querySelector('.install-arrow').textContent=standaloneApp()?'✓':'↓';}}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pendingInstall=e;refreshInstall();});
window.addEventListener('appinstalled',()=>{pendingInstall=null;installCompleted=true;refreshInstall();});
function showInstallGuide(installed=standaloneApp()){
 const old=document.querySelector('#install-guide');if(old)old.remove();
 const ua=navigator.userAgent,ios=/iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),samsung=/SamsungBrowser/i.test(ua),android=/Android/i.test(ua);
 const message=installed?'이미 앱으로 실행 중입니다. 홈 화면 아이콘으로 바로 접속할 수 있습니다.':ios?'Safari 공유 메뉴(↑) → 홈 화면에 추가 → 웹 앱으로 열기(표시되는 경우) → 추가. Safari 외의 브라우저에서는 Safari로 다시 열어 주세요.':samsung?'삼성 인터넷 메뉴(☰) → 페이지 추가 → 홈 화면 또는 앱 설치를 선택하세요.':android?'브라우저 메뉴(⋮) → 앱 설치 또는 홈 화면에 추가를 선택하세요.':'브라우저 주소창의 설치 아이콘 또는 브라우저 메뉴에서 앱 설치를 선택하세요. 설치 메뉴가 없으면 설치를 지원하는 브라우저에서 다시 열어 주세요.';
 const d=document.createElement('dialog');d.id='install-guide';d.className='install-dialog';d.setAttribute('aria-labelledby','install-title');
 d.innerHTML='<img src="/v2/assets/cow-icon-192.png" alt="" width="76" height="76"><h2 id="install-title">NIMMT!</h2><p></p><button type="button">확인</button>';
 d.querySelector('p').textContent=message;d.querySelector('button').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();
}
async function installApp(){
 if(standaloneApp()){showInstallGuide(true);return;}
 if(!pendingInstall){showInstallGuide(false);return;}
 const event=pendingInstall;pendingInstall=null;
 try{await event.prompt();const result=await event.userChoice;if(result?.outcome==='accepted'){installCompleted=true;refreshInstall();}}catch(e){showInstallGuide(false);}
}
if('serviceWorker' in navigator&&window.isSecureContext)navigator.serviceWorker.register('/v2/sw.js',{scope:'/v2/'}).catch(()=>{});
function navigate(screen,game=state.game){
 if((game==='elf'||game==='six')&&actions.some(([k])=>k===screen)){
 const path=game==='elf'?(screen==='friends'?'/v2/elf-friends.html':'/v2/elf-ai.html'):'/v2/six.html';location.assign(path+'?view='+encodeURIComponent(screen));return;
 }
 state={screen,game:screen==='series'?null:game};
 if(screen==='home'||screen==='series'){const u=new URL(location.href);if(state.game)u.searchParams.set('game',state.game);else u.searchParams.delete('game');history.replaceState(null,'',u);}
 render();
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.hasAttribute('data-install-app')){installApp();return;}if(b.dataset.game)navigate('home',b.dataset.game);else if(b.dataset.nav)navigate(b.dataset.nav);});let raf;function resize(){cancelAnimationFrame(raf);raf=requestAnimationFrame(layout)}addEventListener('resize',resize);if(window.visualViewport)visualViewport.addEventListener('resize',resize);render();

/* Opt-in device measurements: no telemetry, no changes to normal layout. */
const viewportParams=new URLSearchParams(location.search);
if(viewportParams.get('fit')==='dvh')document.documentElement.dataset.fit='dvh';
if(viewportParams.get('viewport')==='1'){
 const probe=document.createElement('div');
 probe.style.cssText='position:fixed;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
 document.body.append(probe);
 const panel=document.createElement('pre');
 panel.style.cssText='position:fixed;z-index:99999;pointer-events:none;left:8px;top:calc(env(safe-area-inset-top) + 56px);margin:0;padding:8px;background:#000e;color:#fff;font:11px/1.4 monospace;border:1px solid #fff;white-space:pre-wrap;max-width:calc(100vw - 16px)';
 document.body.append(panel);
 const n=x=>Math.round(x*10)/10;
 const report=()=>{const a=app.getBoundingClientRect(),v=window.visualViewport,p=getComputedStyle(probe);panel.textContent=[
 'V'+VERSION+' | '+(document.documentElement.dataset.fit||'fixed inset'),
 'screen '+screen.width+' × '+screen.height+' / DPR '+devicePixelRatio,
 'inner '+innerWidth+' × '+innerHeight,
 'visual '+(v?n(v.width)+' × '+n(v.height)+' y='+n(v.offsetTop):'n/a'),
 'app '+n(a.width)+' × '+n(a.height)+' y='+n(a.top)+' bottom='+n(a.bottom),
 'safe T/B '+p.paddingTop+' / '+p.paddingBottom,
 'standalone '+(matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
 ].join('\n');};
 addEventListener('resize',report);if(window.visualViewport)visualViewport.addEventListener('resize',report);new ResizeObserver(report).observe(app);report();
}
layout();
