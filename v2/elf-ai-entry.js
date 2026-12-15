(function(){
 const root=document.getElementById('app');
 const back=()=>location.replace('/v2/?game=elf');
 function fail(){root.innerHTML='<section class="paper section"><h2>엘프님트를 불러오지 못했습니다.</h2><button class="btn gold" onclick="location.reload()">다시 시도</button><a class="btn" href="/v2/?game=elf">메인으로</a></section>';}
 function load(src){return new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s);});}
 async function init(){
  try{
   await load('/elf/game.js');
   if(typeof window.setup!=='function'||typeof window.fitViewport!=='function')throw Error('Game entry missing');
   const originalFit=window.fitViewport;
   removeEventListener('resize',originalFit);window.visualViewport?.removeEventListener('resize',originalFit);
   window.fitViewport=function(){const h=root.clientHeight;if(!h)return;document.documentElement.style.setProperty('--viewport-h',h+'px');root.dataset.viewport=String(h);root.classList.toggle('compact',h<=540);root.classList.toggle('tiny',h<=440);positionBullRef();updateBoardHint();};
   addEventListener('resize',window.fitViewport);window.visualViewport?.addEventListener('resize',window.fitViewport);
   window.home=function(){clearTimer();back();};
   await load('/v2/elf-enhance.js?v=2.0.13');
   window.ElfEnhance?.initGame();
   window.setup();window.fitViewport();
  }catch(err){console.error('V2 Elf AI bootstrap',err);fail();}
 }
 init();
})();