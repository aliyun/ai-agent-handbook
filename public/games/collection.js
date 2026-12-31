import {earned,seals,crestSrc} from './traces.js'
const descriptions=[null,['完成三分钟飞行并收集至少一枚印记，或在自由潜游中定位 WH-07 的首次中断。','Finish the three-minute run with a seal, or inspect the first WH-07 failure in the classic dive log.'],['滑完全程，并穿过至少一道旗门拾取金印。','Finish the full descent with at least one seal.'],['乘矿车穿过日轮，全程拾得至少一枚印记。','Ride through the sun wheel and collect a seal on a full run.'],['顺着水流穿过峡谷，全程拾得至少一枚印记。','Ride the current and collect a seal on a full run.'],['飞进鲸背之城，全程拾得至少一枚印记。','Fly into the city on the whale and collect a seal on a full run.']]
export function collection(id,en,worlds,enter,close){
 const L=(a,b)=>en?b:a,loc=p=>p[+en],root=document.createElement('div'),sh=root.attachShadow({mode:'open'})
 document.body.append(root)
 const ids=[1,2,3,4,5],collected=ids.filter(earned)
 const coins=ids.map(crestSrc)
 sh.innerHTML=`<style>
 :host{all:initial}*{box-sizing:border-box}dialog{background:#071727;border:1px solid #a8cce347;border-radius:25px;padding:0;width:min(920px,95vw);max-height:94dvh;color:white;font:15px/1.5 system-ui,sans-serif;box-shadow:0 24px 100px #000a}dialog::backdrop{background:#01101acc;backdrop-filter:blur(7px)}button{color:inherit;font:inherit;font-weight:600;background:#91b9d411;border:1px solid #e1edff33;border-radius:99px;cursor:pointer}button:hover{border-color:#ffe3a2}button:focus-visible{outline:2px solid #ffe3a2}header{display:flex;justify-content:space-between;align-items:center;padding:20px 28px 0}header button{font-size:21px;width:40px;height:40px}header b{letter-spacing:.08em;color:#ffe0a2}main{position:relative;isolation:isolate;padding:0 0 25px}main:before{content:"";position:absolute;inset:0;background:linear-gradient(180deg,#07172781,#071727e3 65%,#071727),var(--art) center/cover;z-index:-2;opacity:.7}
 section{display:flex;align-items:center;justify-content:center;gap:6%;padding:1% 6% 4%}.face{display:grid;position:relative;place-items:center;width:39%;aspect-ratio:1;border:1px solid #f6dfa446;border-radius:50%;background:radial-gradient(circle,#e6b87f75,transparent 70%)}.face:before{content:"";position:absolute;inset:3%;border:1px dashed #f6dfa461;border-radius:50%}.face img{width:88%;filter:drop-shadow(0 15px 15px #0008)}article{width:46%}small{display:block;font:600 13px/1.5 system-ui;color:#ffe2a3;letter-spacing:.09em}h2{font-size:clamp(28px,4vw,46px);letter-spacing:.04em;margin:7px 0}p{min-height:3em;color:#caddf1;text-wrap:balance;margin:0 0 18px}#go{padding:12px 26px;background:#ffdc96;color:#17202b}footer{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;padding:0 28px}footer button{display:flex;align-items:center;flex-direction:column;gap:4px;position:relative;padding:13px 4px;border-radius:15px;font-size:14px}footer button[aria-pressed=true]{background:#ffd38a19;border-color:#ffdd9b;color:#ffdd9b}footer img{width:clamp(42px,6vw,80px);margin-bottom:3px}footer span{font-size:11px;font-weight:500;color:#aebfcc}footer .lit{color:#ffdb90}aside{text-align:center;font-size:12px;color:#a4b8cb;margin-top:14px}
 @media(max-width:650px){header{padding:16px}section{flex-direction:column;text-align:center}article{width:100%;padding:10px 0}p{font-size:14px;margin-bottom:10px}footer{padding:0 10px;gap:5px}footer button{font-size:12px;padding:9px 1px}footer span{font-size:10px}.face{width:46%}h2{font-size:26px}small{font-size:12px}#go{padding:8px 20px}aside{margin-inline:12px}}
 </style><dialog aria-labelledby="current"><main><header><b>LOOPIE　/　${L('五境藏印册','Seal collection')}　${collected.length} / 5</b><button aria-label="${L('关闭','Close')}">×</button></header>
 <section><div class="face"><img alt="Loopie"></div><article><small></small><h2 id="current"></h2><p></p><button id="go"></button></article></section>
 <footer>${ids.map(n=>`<button><img src="${coins[n-1]}" alt="">${loc(worlds[n].short)}<span class="${collected.includes(n)?'lit':''}">${collected.includes(n)?L('已收藏','Earned'):L('未获得','Locked')}</span></button>`).join('')}</footer><aside>${L('印记进度保存在当前浏览器。分段体验和样例不计入收藏。','Saved on this browser. Chapter runs and samples do not earn seals.')}</aside></main></dialog>`
 const $=s=>sh.querySelector(s),buttons=[...sh.querySelectorAll('footer button')],dlg=$('dialog')
 function select(n){
  id=n;const w=worlds[n]
  $('main').style.setProperty('--art','url("media/'+(n===1?'city0':n===3?'volcano':n+'0')+'.webp")')
  $('small').textContent='0'+id+'   /   '+loc(w.name)+'   ·   '+loc(w.phase)
  $('h2').textContent=loc(seals[n]);$('p').textContent=loc(descriptions[n])
  $('.face img').src=coins[n-1]
  $('.face img').animate([{opacity:.4,transform:'scale(.93) rotate(-5deg)'},{opacity:1,transform:'none'}],{duration:290})
  $('#go').textContent=L('进入','Explore ')+loc(w.name)+'　›'
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j+1===id))
 }
 function dismiss(){dlg.close();root.remove();close()}
 buttons.forEach((b,j)=>b.onclick=()=>select(j+1))
 dlg.oncancel=e=>{e.preventDefault();dismiss()}
 $('header button').onclick=dismiss
 $('#go').onclick=()=>{dismiss();enter(id)}
 dlg.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();select((id+(e.key==='ArrowRight'?0:3))%5+1);buttons[id-1].focus()}}
 select(id);dlg.showModal()
}
