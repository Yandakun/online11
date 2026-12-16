(function(){
 const root=document.getElementById('app');
 const back=()=>location.replace('/v2/?game=elf');
 const query=new URLSearchParams(location.search);
 const requested=query.get('view');
 const mode=location.pathname.endsWith('/elf-friends.html')?'friends':requested==='ai'?'ai':query.has('room')?'friends':['friends','rules','settings'].includes(requested)?requested:'ai';
 root.dataset.entryMode=mode;
 function fail(){root.innerHTML='<section class="paper section"><h2>엘프님트를 불러오지 못했습니다.</h2><button class="btn gold" onclick="location.reload()">다시 시도</button><a class="btn" href="/v2/?game=elf">메인으로</a></section>';}
 function load(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);});}
 async function init(){
  try{
   await load('/elf/game.js?v=2.0.17');
   if(typeof window.setup!=='function'||typeof window.fitViewport!=='function')throw Error('Game entry missing');
   const originalFit=window.fitViewport;
   removeEventListener('resize',originalFit);window.visualViewport?.removeEventListener('resize',originalFit);
   window.fitViewport=function(){const h=root.clientHeight;if(!h)return;document.documentElement.style.setProperty('--viewport-h',h+'px');root.dataset.viewport=String(h);root.classList.toggle('compact',h<=540);root.classList.toggle('tiny',h<=440);positionBullRef();updateBoardHint();};
   addEventListener('resize',window.fitViewport);window.visualViewport?.addEventListener('resize',window.fitViewport);
   window.home=function(){clearTimer();back();};
   await load('/v2/elf-enhance.js?v=2.0.17');
   window.ElfEnhance?.initGame();
   try{const saved=Number(localStorage.getItem('v2-elf-speed'));if([200,650,1000].includes(saved))speed=saved;}catch{}
   const openSettings=window.settings;
   window.settings=function(...args){try{localStorage.setItem('v2-elf-speed',String(speed));}catch{}return openSettings.apply(this,args);};
   if(mode==='friends'){
     await load('/v2/elf-online-client.js?v=2.0.17');
   }else if(mode==='rules'){window.rules('home');}
   else if(mode==='settings'){
     root.innerHTML='<header class="header"><button class="btn icon" aria-label="뒤로" onclick="home()">‹</button><div class="paper title">설정</div><div style="width:44px"></div></header><div style="flex:1;display:grid;place-items:center"><img src="/v2/assets/elf-logo.webp" alt="엘프님트" style="width:min(80%,300px)"></div>';
     document.getElementById('modal').addEventListener('close',back,{once:true});
     window.settings();
   }else window.setup();
   window.fitViewport();
  }catch(err){console.error('V2 Elf AI bootstrap',err);fail();}
  finally{document.documentElement.removeAttribute('data-v2-elf-boot');}
 }
 init();
})();