const VERSION='2.0.6';
const app=document.querySelector('#app');
const games={elf:'엘프님트',six:'젝스님트'};
const actions=[['friends','친구와 대전'],['ai','AI와 대전'],['rules','규칙 보기'],['settings','설정']];
const asset=(g,k)=>'/v2/assets/'+g+'-'+k+(['friends','ai','rules','settings','back'].includes(k)?'.svg':'.webp');
const version=()=>'<div class="version">V2 개발판 · '+VERSION+'</div>';
let state={screen:'series',game:null};
const themes={series:'#142d24',elf:'#174d34',six:'#49217b'};
function syncTheme(){
 const theme=state.game||'series';
 document.documentElement.dataset.theme=theme;
 document.querySelector('meta[name="theme-color"]').content=themes[theme];
}
const elfFrame=()=>'<div class="elf-frame" aria-hidden="true">'+['floor','rail-top','rail-bottom','rail-left','rail-right','corner tl','corner tr','corner bl','corner br','stitch','cactus','barrel','crate'].map(k=>'<i class="'+k+'"></i>').join('')+'</div>';
function render(){
 syncTheme();
 app.dataset.screen=state.screen;
 if(state.game)app.dataset.game=state.game;else delete app.dataset.game;
 if(state.screen==='series'){
 app.innerHTML='<section class="screen series"><header class="series-heading"><h1>님트 시리즈</h1><p>플레이할 게임을 선택하세요</p></header><div class="series-choices">'+Object.entries(games).map(([g,label])=>'<button class="series-choice '+g+'" data-game="'+g+'" aria-label="'+label+' 게임 시작"><img class="choice-logo" src="'+asset(g,'logo')+'" alt="'+label+'"><span class="choice-hero"><img src="'+asset(g,'hero')+'" alt=""></span><span class="choice-start">게임 시작 <span aria-hidden="true">›</span></span></button>').join('')+'</div>'+version()+'</section>';
 }else if(state.screen==='home'){
 const g=state.game;app.innerHTML='<section class="screen home"><header class="top"><button class="back art-back" data-nav="series" aria-label="게임 선택"><img src="'+asset(g,'back')+'" alt=""></button></header><img class="logo" src="'+asset(g,'logo')+'" alt="'+games[g]+'"><div class="hero"><img src="'+asset(g,'hero')+'" alt=""></div><nav class="menu" aria-label="게임 메뉴">'+actions.map(([k,label])=>'<button data-nav="'+k+'" aria-label="'+label+'"><img src="'+asset(g,k)+'" alt=""></button>').join('')+'</nav>'+version()+'</section>';
 }else{
 const label=actions.find(([k])=>k===state.screen)?.[1]||'';
 app.innerHTML='<section class="screen"><header class="top"><button class="back" data-nav="home">‹ 뒤로</button></header><div class="placeholder"><div><h1>'+games[state.game]+' · '+label+'</h1><p>V2 화면 기반 구조 검증용입니다.<br>게임 기능은 다음 개발 단계에서 연결합니다.</p></div></div>'+version()+'</section>';
 }
 if(state.game==='elf')app.insertAdjacentHTML('afterbegin',elfFrame());
}
function navigate(screen,game=state.game){state={screen,game:screen==='series'?null:game};render();}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.game)navigate('home',b.dataset.game);else if(b.dataset.nav)navigate(b.dataset.nav);});
render();
// The development build deliberately has no service worker. Every page load uses the current version.
