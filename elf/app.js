(function(){
const isOnline=location.pathname==='/elf/online.html'||location.pathname==='/elf/online';
const query=new URLSearchParams(location.search);
if(!isOnline&&query.has('room')){location.replace('/elf/online.html'+location.search+location.hash);return}
const style=document.createElement('style');style.textContent='.previewtag{display:none!important}';document.head.appendChild(style);
function failed(){const app=document.getElementById('app');if(app)app.innerHTML='<section style="margin:20vh auto 0;padding:20px;width:85%;background:#f8e5b6;color:#302014;border-radius:8px;text-align:center"><h2>엘프님트</h2><p>게임을 불러오지 못했습니다.</p><button onclick="location.reload()">다시 시도</button><p><a href="/elf/">메인으로</a></p></section>'}
function load(src,done){const script=document.createElement('script');script.src=src;script.async=false;script.onload=done;script.onerror=failed;document.head.appendChild(script)}
load('/elf/game.js',()=>{if(isOnline){load('/elf/online-client.js',()=>{window.ElfEnhance?.initGame()})}else{window.friends=function(){location.href='/elf/online.html'};window.ElfEnhance?.initGame()}})
})();