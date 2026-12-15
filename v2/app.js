const VERSION='2.0.10';
const app=document.querySelector('#app');
const games={elf:'엘프님트',six:'젝스님트'};
const actions=[['friends','친구와 대전'],['ai','AI와 대전'],['rules','규칙 보기'],['settings','설정']];
const asset=(g,k)=>'/v2/assets/'+g+'-'+k+'.webp';
const version=()=>'<div class="version">V2 개발판 · '+VERSION+'</div>';
const themes={series:'#142d24',elf:'#116332',six:'#49217b'};
const icons={
 friends:'<circle cx="42" cy="16" r="9" fill="#ffce38"/><path d="M29 47V36Q42 20 55 36V47Z" fill="#ffce38"/><circle cx="18" cy="17" r="10" fill="#a56ad8"/><path d="M5 48V36Q18 19 31 36V48Z" fill="#a56ad8"/>',
 ai:'<path d="M30 12V5"/><circle cx="30" cy="5" r="4" fill="#ffd23d"/><rect x="3" y="24" width="8" height="16" rx="3" fill="#9faeb5"/><rect x="49" y="24" width="8" height="16" rx="3" fill="#9faeb5"/><rect x="9" y="13" width="42" height="36" rx="11" fill="#a9c7d6"/><rect x="16" y="20" width="28" height="21" rx="5" fill="#30213c"/><circle cx="24" cy="30" r="3" fill="#ffe24f" stroke="none"/><circle cx="36" cy="30" r="3" fill="#ffe24f" stroke="none"/>',
 rules:'<path d="M30 13Q17 5 4 10V43Q17 39 30 47Q43 39 56 43V10Q43 5 30 13Z" fill="#fff6d8"/><path d="M30 13V47M11 20Q19 17 24 22M11 29Q19 26 24 31M36 22Q43 17 49 20M36 31Q43 26 49 29" fill="none" stroke-width="2.5"/>',
 settings:'<path d="M24 4H36L38 12L44 15L52 13L58 23L52 29V35L58 41L52 51L44 48L38 51L36 58H24L22 51L16 48L8 51L2 41L8 35V29L2 23L8 13L16 15L22 12Z" fill="#a87ed2"/><circle cx="30" cy="31" r="10" fill="#f5dc9c"/>',
 back:'<path d="M26 10L8 30L26 50M9 30H54" fill="none" stroke-width="6"/>'
};
const icon=k=>'<svg class="nav-icon" aria-hidden="true" viewBox="0 0 60 60" fill="none" stroke="#35203d" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>';
function buttonShell(g,k){
 const elf=g==='elf'; const colors=elf?['#fff1bf','#dba34b']:({friends:['#fff18a','#ffbf00'],ai:['#fffdf5','#ffe5a0'],rules:['#f1dfff','#c58af4'],settings:['#da9dff','#a34ee8'],back:['#fffdf5','#ffe5a0']}[k]);
 const id='shell-'+g+'-'+k;
 if(elf)return '<svg class="button-shell" viewBox="0 0 550 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><path d="M36 12H514L544 42V88L514 116H36L6 88V42Z" fill="#59311e"/><path d="M36 4H514L544 34V80L514 108H36L6 80V34Z" fill="url(#'+id+')" stroke="#492619" stroke-width="6"/><path d="M42 14H508L533 38V76L508 96H42L17 76V38Z" fill="none" stroke="#b27938" stroke-width="3"/><path d="M43 20H505L523 38" fill="none" stroke="#fff5d1" stroke-width="4" stroke-linecap="round"/><path d="M58 30Q170 22 260 30T494 29M46 83Q170 90 290 81T504 82" fill="none" stroke="#b17b38" opacity=".3" stroke-width="2"/>'+[33,517].map(x=>'<circle cx="'+x+'" cy="56" r="8" fill="#b4a59a" stroke="#704a31" stroke-width="2"/><path d="M'+(x-4)+' 59l8 -6" stroke="#544a43" stroke-width="2"/>').join('')+'</svg>';
 return '<svg class="button-shell" viewBox="0 0 550 120" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+colors[0]+'"/><stop offset="1" stop-color="'+colors[1]+'"/></linearGradient></defs><path d="M49 22L542 10L515 94L28 113L7 73Z" fill="#21102f"/><path d="M49 14L542 3L515 87L28 106L7 66Z" fill="url(#'+id+')" stroke="#21102f" stroke-width="8" stroke-linejoin="round"/><path d="M51 24L529 13L507 78L32 95L18 65Z" fill="none" stroke="#fff" stroke-width="3" opacity=".9"/>'+Array.from({length:24},(_,i)=>'<circle cx="'+(457+i%6*9)+'" cy="'+(27+Math.floor(i/6)*12)+'" r="2.5" fill="#59268a" opacity=".12"/>').join('')+'</svg>';
}
const navButton=(g,k,label,target,extra='')=>'<button class="art-button '+extra+'" data-nav="'+target+'" aria-label="'+label+'">'+buttonShell(g,k)+'<span class="button-group">'+icon(k)+'<span>'+label+'</span></span></button>';
const background=()=>'<div class="game-background" aria-hidden="true"><i class="floor"></i><i class="frame"></i><i class="prop cactus"></i><i class="prop barrel"></i><i class="prop crate"></i></div>';
let state={screen:'series',game:null};
function render(){
 const g=state.game,theme=g||'series';document.documentElement.dataset.theme=theme;document.querySelector('meta[name="theme-color"]').content=themes[theme];app.dataset.screen=state.screen;if(g)app.dataset.game=g;else delete app.dataset.game;
 if(state.screen==='series'){
  app.innerHTML='<section class="screen series"><header class="series-heading"><h1>님트 시리즈</h1><p>플레이할 게임을 선택하세요</p></header><div class="series-choices">'+Object.entries(games).map(([key,label])=>'<button class="series-choice '+key+'" data-game="'+key+'" aria-label="'+label+' 게임 시작"><img class="choice-logo" src="'+asset(key,'logo')+'" alt="'+label+'"><img class="choice-hero" src="'+asset(key,'hero')+'" alt=""><span class="choice-start">게임 시작 <b aria-hidden="true">›</b></span></button>').join('')+'</div>'+version()+'</section>';
 }else if(state.screen==='home'){
  app.innerHTML=(g==='elf'?background():'')+'<section class="screen home"><header class="top">'+navButton(g,'back','게임 선택','series','back')+'</header><img class="logo" src="'+asset(g,'logo')+'" alt="'+games[g]+'"><div class="hero"><img src="'+asset(g,'hero')+'" alt=""></div><nav class="menu" aria-label="게임 메뉴">'+actions.map(([k,label])=>navButton(g,k,label,k,k==='settings'?'settings':'')).join('')+'</nav>'+version()+'</section>';
 }else{
  const label=actions.find(([k])=>k===state.screen)?.[1]||'';
  app.innerHTML=(g==='elf'?background():'')+'<section class="screen sub"><header class="top">'+navButton(g,'back','뒤로','home','back')+'</header><div class="placeholder"><div><h1>'+games[g]+' · '+label+'</h1><p>V2 화면 기반 구조 검증용입니다.<br>게임 기능은 다음 개발 단계에서 연결합니다.</p></div></div>'+version()+'</section>';
 }
}
function navigate(screen,game=state.game){state={screen,game:screen==='series'?null:game};render();}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.game)navigate('home',b.dataset.game);else if(b.dataset.nav)navigate(b.dataset.nav);});
render();
