(function(){
const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function valid(s){return /^[A-Z0-9]{10}$/.test(s);}
function makeButton(label,action){const b=document.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:40px;padding:7px 10px;border:1px solid #a9956a;border-radius:8px;background:#fff4cf;color:#35233a;font:800 13px system-ui;cursor:pointer';b.addEventListener('click',action);return b;}
async function copyCode(code){if(navigator.clipboard?.writeText){try{await navigator.clipboard.writeText(code);return true}catch{}}const t=document.createElement('textarea');t.value=code;t.style.cssText='position:fixed;left:0;top:0;opacity:0';document.body.append(t);t.select();let ok=false;try{ok=document.execCommand('copy')}catch{}t.remove();return ok;}
window.NimmtInvite={mount(root,game,selector){
 const input=root.querySelector(selector);if(!input)return;
 const parent=input.parentElement.tagName==='LABEL'?input.parentElement.parentElement:input.parentElement;if(parent.querySelector('[data-invite-tools]'))return;
 const tools=document.createElement('div');tools.dataset.inviteTools='';tools.style.cssText='display:grid;gap:6px;margin:5px 0 0;font:600 12px/1.5 system-ui;color:inherit';
 const status=document.createElement('span');status.setAttribute('role','status');
 tools.append(makeButton('초대 코드 붙여넣기',async()=>{
  input.focus();
  try{const text=(await navigator.clipboard.readText()).trim().toUpperCase();if(!valid(text)){status.textContent='10자리 초대 코드를 복사해 주세요.';return;}input.value=text;input.dispatchEvent(new Event('input',{bubbles:true,composed:true}));status.textContent='초대 코드 입력 완료';}
  catch{status.textContent='입력란을 길게 눌러 붙여넣기를 선택하세요.';}
 }));
 const params=new URLSearchParams(location.search),code=(params.get(game==='elf'?'room':'sixroom')||'').trim().toUpperCase();
 if(valid(code)&&!isInstalled()){
  const p=document.createElement('p');p.style.cssText='margin:0;word-break:keep-all';p.textContent='설치한 NIMMT! 앱에서 플레이하려면 초대 코드를 복사한 뒤 홈 화면 앱을 열어 '+(game==='elf'?'엘프님트':'젝스님트')+' → 친구와 대전에서 붙여넣으세요.';
  tools.append(makeButton('초대 코드 복사',async()=>{status.textContent=await copyCode(code)?'복사 완료 · 홈 화면 앱에서 붙여넣으세요.':'코드를 길게 눌러 직접 복사해 주세요.';}),p);
  if(/KAKAOTALK/i.test(navigator.userAgent)){const hint=document.createElement('span');hint.textContent='카카오톡에서 외부 브라우저로 열려면 상단 주소 또는 메뉴에서 다른 브라우저로 열기를 선택하세요.';tools.append(hint);}
 }
 tools.append(status);parent.append(tools);
}};
})();
