self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith('/v2/')||e.request.mode!=='navigate')return;
 e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>님트</title><body style="background:#142d24;color:white;font:16px system-ui;padding:24px"><h1>인터넷 연결이 필요합니다</h1><p>연결을 확인한 뒤 다시 실행해 주세요.</p><button onclick="location.reload()">다시 시도</button></body></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}})));
});
