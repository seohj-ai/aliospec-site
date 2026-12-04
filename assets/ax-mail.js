(() => {
 const $=id=>document.getElementById(id);
 const root=$('online-mail'), row=$('send-row'), send=$('online-send'), consent=$('online-consent'), info=$('online-info');
 const endpoint='/api/lecture-inquiry';
 const keys=['sector','org','reply','course','audience','timing','format','place','goal'];
 let widget,token='',busy=false,alreadySent=false;
 const validEmail=()=>Boolean($('reply').value.trim())&&$('reply').validity.valid;
 const setReady=()=>{send.disabled=!(token&&consent.checked&&validEmail()&&!busy&&!alreadySent);};
 const setInfo=s=>{info.textContent=s;};
 const reset=()=>{token='';if(widget!==undefined)window.turnstile.reset(widget);setReady();};
 const loadTurnstile=()=>new Promise((resolve,reject)=>{
  const tag=document.createElement('script');tag.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';tag.async=true;
  tag.onload=()=>typeof window.turnstile?.render==='function'?resolve():reject(new Error('Verification unavailable'));tag.onerror=reject;document.head.append(tag);
 });
 async function init(){
  try{
   const res=await fetch(endpoint,{cache:'no-store',headers:{Accept:'application/json'},signal:AbortSignal.timeout(4500)});
   if(!res.ok || !res.headers.get('content-type')?.includes('application/json'))return;
   const cfg=await res.json();
   if(cfg.ready!==true||typeof cfg.sitekey!=='string'||!cfg.sitekey)return;
   root.hidden=false;
   $('online-start').addEventListener('click',async()=>{
    $('online-start').disabled=true;row.hidden=false;
    setInfo(validEmail()?'보안 확인을 완료한 뒤 전송하세요.':'회신받을 업무 이메일을 먼저 입력해 주세요.');
    try{
     if(!window.turnstile)await loadTurnstile();
     if(widget===undefined)widget=window.turnstile.render('#online-check',{sitekey:cfg.sitekey,action:'lecture_inquiry',callback:t=>{token=t;setReady();},'expired-callback':()=>{token='';setReady();},'error-callback':()=>{token='';setReady();setInfo('보안 확인을 완료하지 못했습니다. 페이지를 새로고침하거나 대표전화로 문의해 주세요.');}});
    } catch{setInfo('보안 확인을 열지 못했습니다. 잠시 후 다시 시도하거나 대표전화로 문의해 주세요.');$('online-start').disabled=false;}
   });
  }catch{/* Keep existing phone and TXT options when delivery is not ready. */}
 }
 $('request-form').addEventListener('input',()=>{if(!busy)alreadySent=false;setReady();});
 consent.addEventListener('change',setReady);
 send.addEventListener('click',async()=>{
  if(send.disabled||busy||!$('request-form').reportValidity()||!validEmail())return;
  busy=true;setReady();setInfo('요청서를 전송하고 있습니다.');
  const payload=Object.fromEntries(keys.map(k=>[k,$(k).value.trim()]));payload.token=token;
  try{
   const res=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json','Content-Type':'application/json'},body:JSON.stringify(payload),signal:AbortSignal.timeout(20000)});
   const result=await res.json();
   if(res.ok&&result.ok===true){alreadySent=true;setInfo('요청서를 전송했습니다. 입력하신 업무 이메일로 회신을 받으실 수 있습니다.');}
   else setInfo(result.code==='rate'?'요청이 많습니다. 잠시 후 다시 시도해 주세요.':'전송하지 못했습니다. 보안 확인 후 다시 시도하거나 대표전화로 문의해 주세요.');
  }catch{setInfo('전송 여부를 확인하지 못했습니다. 중복 전송을 피하려면 대표전화로 접수 여부를 확인해 주세요.');alreadySent=true;}
  finally{busy=false;reset();}
 });
 init();
})();
