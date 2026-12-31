import {withDocs} from './docs.js'
import {startExample} from './examples.js'
import {esc} from './text.js'
const {abs,min,max}=Math
const tabs={Retrieval:['Connect','Index','Search','Answer','Try it'],Routing:['Holdings','Ask','Analyze','Respond','Try it'],Schema:['Model','Record','Validate','Update','Try it']}
const marks={Retrieval:'M20 3 37 12 20 21 3 12Z M3 20l17 9 17-9 M3 28l17 9 17-9M15 10l-4 2 4 2m10-4 4 2-4 2m-4-5-2 6',Routing:'M16 4a16 16 0 1 0 20 20H16Z M22 3v15h15A16 16 0 0 0 22 3Z M16 24l-8 8',Schema:'M5 9c0-8 30-8 30 0s-30 8-30 0v21c0 8 30 8 30 0V9M5 19c0 8 30 8 30 0M11 18h2m-2 10h2'}
function mark(art){return `<svg class="mark" width="33" height="33" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${Object.hasOwn(marks,art)?marks[art]:'M14 12l-9 8 9 8m12-16 9 8-9 8M22 6l-4 28'}"/></svg>`}
const mint='#7fe4c5',gold='#ffca78',blue='#96bbff',white='#eff2f8',gray='#a1adbf',red='#ff9389'
const text=(x,y,copy,color=white,size=17,anchor='middle')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" text-anchor="${anchor}">${esc(copy)}</text>`
const box=(x,y,w,h,fill='#141e2b',stroke='#3b4a60',r=9)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`
const trail=(path,c=gold)=>`<path d="${path}" fill="none" stroke="#3a495d" stroke-width="2"/><path class="trace" d="${path}" stroke="${c}" stroke-width="3" stroke-dasharray="10 114" stroke-linecap="round" fill="none"/><circle class="packet" r="3.5" style="offset-path:path('${path}');color:${c}" fill="currentColor"/>`
const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const group=(n,data)=>`<g class="arrive" style="--delay:${n*.14}s">${data}</g>`
const chip=(x,y,w,t,c=white)=>box(x,y,w,40,'#141e29',c+'80')+text(x+w/2,y+26,t,c)
const list=(a,fn)=>a.map(fn).join('')
const bar=(x,y,w,c)=>`<rect class="drawBar" x="${x}" y="${y}" width="${w}" height="6" rx="3" fill="${c}"/>`
const questions=['Where is my risk?','Any company news?','What do I own?']
const routes=['Risk assessment','Market news','Holdings']
const files=['Auth.java','Cart.java','Order.java']
const tables=['Portfolio','Security','Transaction']
const colors=[gold,blue,mint]
const values=[56,28,16]
function scene(kind,n,choice){
 const hot=(i,label,svg)=>`<g class="hot" role="button" tabindex="0" data-pick="${i}" aria-label="${esc(label)}" aria-pressed="${choice===i}">${svg}</g>`
 const select=(x,y,w,h,i,c=colors[i])=>box(x,y,w,h,choice===i?c+'1f':'#141c28',choice===i?c:'#38485a')
 let v=''
 if(kind==='Retrieval'){
  if(n===0){
   const color=colors[choice],y=84+choice*47
   v=box(15,13,207,209,'#111923','#3b4759',14)+dot(38,35,5,mint)+text(121,41,'store / main')
    +list(files,(name,i)=>{
     const u=63+i*47
     return hot(i,'Inspect '+name,select(24,u,189,41,i)+text(50,u+27,'<>',colors[i],18)+text(134,u+27,name,i===choice?colors[i]:white,18))
    })
    +trail(`M222 ${y}H245C270 ${y} 258 115 285 115H298`,color)
    +`<g class="fileStack">`+box(319,27,184,158,color+'14',color+'38',12)+box(308,38,184,158,'#172332',color+'88',12)
    +box(297,49,184,158,'#111b26',color,12)+dot(315,67,3.5,color)+dot(326,67,3.5,'#475568')+dot(337,67,3.5,'#475568')
    +text(389,101,files[choice],color,18)
    +list([110,67,100,45],(w,i)=>bar(315+(i%2)*17,119+i*15,w+(choice-1)*(i%2?19:-21),[blue,white,color,gray][i]))+'</g>'
  }else if(n===1){
   v=text(70,45,'SQS',gray)+text(256,22,'Workers',gray)+text(447,44,'Index',gray)
   for(let i=0;i<4;i++){
    const y=54+45*i
    v+=trail(`M124 117 H152 V${y} H190`)+trail(`M323 ${y} H360 V117 H391`,mint)
     +group(i,chip(190,y-20,133,'Worker '+(i+1),i===1?gold:blue)+`<circle class="light" style="animation-delay:-${i*.4}s" cx="202" cy="${y}" r="3" fill="${mint}"/>`)
   }
   v+=list([2,1,0],i=>box(19+i*7,78-i*6,92,81,'#182331','#637694'))+text(65,125,'Jobs',gold,18)
   for(let i=2;i>=0;i--)v+=`<path d="M392 ${83+i*24}v22a54 13 0 0 0 108 0v-22" stroke="${mint}" fill="#16373a"/><ellipse cx="446" cy="${83+i*24}" rx="54" ry="13" fill="#194646" stroke="${mint}"/>`
   v+=text(446,194,'pgvector',mint)
  }else if(n===2){
   v=chip(102,8,316,'Where is a token checked?')+trail('M260 48V61H134V78')+trail('M260 48V61H386V78',blue)+group(1,chip(29,78,210,'Keyword · token',gold))+group(2,chip(281,78,210,'Vector · auth',blue))+trail('M134 118V144H260V170')+trail('M386 118V144H260V170',blue)+group(4,chip(110,170,300,'Rank fusion  /  Auth.java',mint))
  }else if(n===3){
   v=group(0,chip(103,10,399,'Where is an expired token rejected?',blue))+group(2,box(18,75,461,141)+text(248,111,'The auth check rejects it before login.')+box(37,127,423,70,'#0c121a')+text(126,152,'Auth.java · L42',mint))+group(4,text(237,179,'if (token.expired()) return false;',gold))
  }else{
   const hits=choice?34:27
   v=text(260,53,hits/40*100+'%',gold,43)+text(260,81,hits+' / 40 questions',gray)+list(Array.from({length:40}),(_,i)=>group(i*.055,box(51+(i%10)*42,97+Math.floor(i/10)*19,37,14,i<hits?gold:'#334258','none',3)))+list(['Baseline','Hybrid search'],(s,i)=>hot(i,s,select(60+i*204,184,192,42,i,gold)+text(156+i*204,211,s)))
  }
 }else if(kind==='Routing'){
  if(n===0||n===2){
   let start=0
   if(n===2)choice=0
   v=dot(126,115,99,'#0d151e')+list(values,(value,i)=>{
    const turn=start*3.6-90;start+=value
    return `<g transform="rotate(${turn} 126 115)"><circle class="slice" ${n===0?`data-pick="${i}"`:''} cx="126" cy="115" r="75" fill="none" pathLength="100" stroke="${n===2&&i?'#526279':colors[i]}" opacity="${choice===i?1:.65}" stroke-width="${choice===i?28:19}" stroke-dasharray="${value-1} ${101-value}"/></g>`
   })+text(126,119,values[choice]+'%',colors[choice],34)+text(126,143,'Company '+'ABC'[choice],white,16)
   if(n===0)v+=list(values,(value,i)=>{
    const y=30+i*62,c=colors[i],title='Company '+'ABC'[i]
    return hot(i,title+' '+value+' percent',select(243,y,263,50,i)+dot(264,y+23,5,c)+text(282,y+29,title,white,17,'start')+text(489,y+29,value+'%',c,17,'end')+bar(282,y+37,value*2,c))
   })
   else v+=text(260,60,'Company A',gold,17,'start')+bar(260,75,220,gold)+text(260,118,'All others',gray,17,'start')+bar(260,131,173,gray)+group(3,chip(257,163,217,'56% vs 44%'))
  }else if(n===3){
   v=list(['Risk chat','Holdings chat'],(s,i)=>hot(i,s,select(21+i*193,18,178,42,i,mint)+text(110+i*193,45,s)))+box(20,77,480,137)+group(1,text(260,114,questions[choice?2:0]))+group(3,text(260,156,choice?'You hold shares in A, B and C.':'Company A alone accounts for 56%.',mint,19))+group(4,text(260,190,'Source  /  Portfolio holdings',gray))
  }else{
   v=list(questions,(s,i)=>hot(i,s,select(5,10+i*52,223,43,i,mint)+text(116,38+i*52,s)))+trail(`M228 ${31+choice*52}H253V192H283`,mint)+chip(282,172,200,'LangGraph',blue)+trail('M382 172V126',blue)+group(1,chip(265,86,236,routes[choice],mint))
  }
 }else{
  if(n===0){
   v=trail('M105 87V108Q105 119 116 119H200Q212 119 212 131V145',choice===1?gray:gold)+trail('M415 87V108Q415 119 404 119H320Q308 119 308 131V145',choice===0?gray:blue)
    +list(tables,(title,i)=>{
     const x=[13,322,113][i],y=i===2?145:9,w=i===2?294:185
     return hot(i,title+' table',select(x,y,w,78,i)+text(x+w/2,y+30,title,colors[i],19)+text(x+w/2,y+58,['PK   P01','PK   S07','FK   P01  +  S07'][i]))
    })
  }else if(n===3){
   v=hot(0,'Rename company',chip(102,14,316,'S07  /  '+(choice?'Acme Ltd':'Company A')+'  ↻',blue))+list(['Buy 10','Buy 25','Sell 5'],(s,i)=>group(i,trail(`M260 54V91H${88+i*172}V131`,blue)+box(17+i*172,131,142,82)+text(88+i*172,164,s)+text(88+i*172,191,'FK   S07',blue)))
  }else{
   const ok=n===1||(n===4&&!choice)
   v=chip(20,16,205,'Portfolio   P01',mint)+(n===4?list(['S07','S99'],(s,i)=>hot(i,'Security '+s,select(265+120*i,16,112,40,i,i?red:mint)+text(321+i*120,42,s))):chip(294,16,206,ok?'Security   S07':'Security   S99',ok?mint:red))
    +trail('M122 56V79H198V95',mint)+trail(`M${n===4?321+120*choice:398} 56V79H322V95`,ok?mint:red)+group(2,box(73,95,374,54)+text(260,128,`BUY   P01   ${ok?'S07':'S99'}   10 shares`))+group(4,chip(60,174,400,ok?'Valid references  /  Trade saved':'Unknown security  /  Trade blocked',ok?mint:red))
  }
 }
 return `<svg class="diagram" viewBox="0 0 520 232" role="group" aria-label="${tabs[kind][n]} example">${v}</svg>`
}
const captions={
 Retrieval:[['Auth.java checks session tokens before login.','Cart.java keeps track of items and quantities.','Order.java stores the order after checkout.'],null,null,null,['27 of 40 questions returned the right code in the first 12 results.','Hybrid search found the right code for 7 more questions.']],
 Routing:[['A accounts for 56% of the portfolio.','B makes up 28% of the portfolio.','C is the smallest holding at 16%.'],['The risk tool checks concentration by company.','News search looks for recent headlines.','The holdings tool groups positions by company.'],null,null,['Check how much of the portfolio is in one company.','Search for headlines about the held companies.','Read the holdings and group positions by company.']],
 Schema:[['P01 identifies the portfolio that owns the trade.','S07 identifies the security being traded.','A trade links P01 and S07 using both IDs.'],null,null,['Tap the name to update the company.','The name changed. All three references still point to S07.'],['S07 exists, so the trade can be saved.','S99 does not exist. The foreign key blocks the trade.']]
}
function demo(p){
 if(!Object.hasOwn(tabs,p.art))return `<div class="notes">${esc(p.details)}</div>`
 const arrow='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>'
 return `<div class="tour" role="group" aria-label="${esc(p.title)} walkthrough"><div class="tourHead"><span>${esc(p.example)}</span><div><button aria-label="Previous step">${arrow}</button><span></span><button aria-label="Next step">${arrow}</button></div></div>
 <div class="stage"><h4></h4><div class="drawing"></div><div class="caption" role="status"></div></div>
 <div class="steps">${tabs[p.art].map((x,i)=>`<button aria-pressed="${i===0}">${x}</button>`).join('')}</div></div>`
}
function tour(el,p){
 const stage=el.querySelector('.stage'),drawing=el.querySelector('.drawing'),steps=[...el.querySelectorAll('.steps button')]
 const [prev,next]=el.querySelectorAll('.tourHead button')
 const picks=p.art==='Schema'?[2,0,0,0,0]:[0,0,0,0,0]
 let pos=0,swipe=null,ignore=false
 function paint(n,action=false){
  stage.style.setProperty('--entry',n<pos?'-30px':'30px')
  pos=(n+steps.length)%steps.length
  steps.forEach((b,i)=>b.setAttribute('aria-pressed',String(pos===i)))
  el.querySelector('.tourHead div span').textContent=`0${pos+1} / 05`
  stage.querySelector('h4').textContent=p['step'+(pos+1)]||tabs[p.art][pos]
  drawing.innerHTML=scene(p.art,pos,picks[pos])
  drawing.classList.toggle('picked',action)
  stage.querySelector('.caption').innerHTML=withDocs((action&&captions[p.art][pos]?.[picks[pos]])||p['caption'+(pos+1)]||'')
 }
 prev.onclick=()=>paint(pos-1)
 next.onclick=()=>paint(pos+1)
 steps.forEach((b,i)=>b.onclick=()=>paint(i))
 function pick(hit,focus){
  const i=Number(hit.dataset.pick)
  picks[pos]=p.art==='Schema'&&pos===3?1-picks[pos]:i
  paint(pos,true)
  if(focus)drawing.querySelector(`.hot[data-pick="${i}"]`)?.focus({preventScroll:true})
 }
 stage.onclick=e=>{if(e.target.closest('a'))return;const hit=e.target.closest('[data-pick]');if(hit&&!ignore)pick(hit,false)}
 el.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();paint(pos+(e.key==='ArrowRight'?1:-1));steps[pos].focus({preventScroll:true})
  }else if((e.key==='Enter'||e.key===' ')&&e.target.matches('.hot')){e.preventDefault();pick(e.target,true)}
 }
 stage.onpointerdown=e=>{ignore=false;swipe=e.pointerType==='touch'?[e.clientX,e.clientY]:null}
 stage.onpointerup=e=>{
  if(!swipe)return
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1]
  if(abs(dx)>44&&abs(dx)>abs(dy)*1.5){ignore=true;paint(pos+(dx<0?1:-1))}
  swipe=null
 }
 paint(0)
}
export function proof(p){
 if(p.image)return ''
 if(p.art==='Retrieval'&&p.details.includes('67.5%')&&p.details.includes('85%')&&p.details.includes('40 test questions')){
  return '<div class="proof bench"><div>Top-12 retrieval <strong>67.5% &rarr; 85%</strong></div><div class="ticks" aria-hidden="true">'+Array.from({length:40},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div><small>7 more hits across 40 test questions</small></div>'
 }
 if(p.art==='Routing')return '<div class="proof routes"><span>Question</span><svg viewBox="0 0 120 72" preserveAspectRatio="none" aria-hidden="true">'+[12,36,60].map(y=>'<path '+(y===12?'data-active ':'')+'d="M0 36H24 C65 36 55 '+y+' 95 '+y+'H119" pathLength="1"/>').join('')+'</svg><div><span data-active>Risk assessment</span><span>Holdings</span><span>Market news</span></div></div>'
 if(p.art==='Schema')return '<div class="proof relations"><span>Portfolio <b>P01</b></span><i></i><span>Trade <b>Key check</b></span><i></i><span>Security <b>S07</b></span></div>'
 return ''
}
function initProjects(section,s,editing){
 const articles=[...section.querySelectorAll('article')],buttons=[...section.querySelectorAll('[data-project]')]
 const items=s.items.filter(p=>!p.hidden),markers=[...section.querySelectorAll('.jump')]
 const root=editing?document.querySelector('#preview'):window
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const dock=section.querySelector('.projectNav')
 const timers=[],dispose=[]
 const onscreen=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('visible',e.isIntersecting)))
 articles.forEach((a,i)=>{
  const live=a.querySelector('.tour'),sim=a.querySelector('.recovery')
  const interactive=a.querySelector('.example')
  if(interactive)dispose.push(startExample(interactive,items[i]))
  if(live){
   tour(live,items[i])
   const modes=[...a.querySelectorAll('.modes button')],panels=[interactive,live.parentElement]
   modes.forEach((btn,j)=>btn.onclick=()=>{
    if(!panels[j].hidden)return
    modes.forEach((b,n)=>{b.setAttribute('aria-pressed',String(j===n));panels[n].hidden=j!==n})
    if(!motion.matches)panels[j].animate([{opacity:0,transform:'translateY(10px) rotateX(-6deg)'},{opacity:1,transform:'none'}],{duration:390,easing:'ease-out'})
   })
  }
  onscreen.observe(a)
  if(sim){
   const b=sim.querySelector('button')
   b.onclick=()=>{
    const step=n=>{
     sim.dataset.step=n
     sim.querySelector('output').textContent=['Worker 1 holds the job lease.','Worker 1 stopped. Its lease expires.','SQS redelivers the job. Worker 2 acquires the lease.','Worker 2 finishes indexing. The stale write from Worker 1 is rejected.'][n]
     b.disabled=n===1||n===2;b.textContent=n===3?'Reset':'Simulate crash'
    }
    if(sim.dataset.step==='3')return step(0)
    step(1);timers.push(setTimeout(()=>step(2),1500),setTimeout(()=>step(3),3600))
   }
  }
 })
 const clamp=n=>min(1,max(0,n))
 const ease=n=>n*n*(3-2*n)
 let vh=0,head=0,frame=0,active=-1
 const sizes=[]
 function paint(){
  frame=0
  const offset=editing?root.getBoundingClientRect().top:0
  const starts=markers.map(m=>m.getBoundingClientRect().top-offset)
  const i=max(0,starts.findLastIndex(y=>y<=head+(vh-head)*.46))
  if(i!==active){
   active=i;section.dataset.current=i
   if(!editing&&!motion.matches&&articles[i]&&starts[i]<vh){
    const card=articles[i]
    card.querySelectorAll('.story .meta,.story h3,.story p,.tags,.story .actions').forEach((item,j)=>{
     item.getAnimations().filter(a=>a.id==='chapter').forEach(a=>a.cancel())
     item.animate([{transform:'translateY(15px)',opacity:.38},{transform:'translateY(0)',opacity:1}],{id:'chapter',fill:'backwards',delay:j*45,duration:470,easing:'cubic-bezier(.19,.78,.23,1)'})
    })
   }
   buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===i)))
  }
  if(!section.classList.contains('motionStack'))return
  articles.forEach((article,k)=>{
   const y=starts[k],next=starts[k+1]??Infinity
   const park=min(head,vh-sizes[k]-12)
   const leave=ease(clamp((park+sizes[k]+8-next)/min(vh-head,sizes[k]+8)))
   const enter=ease(clamp((y-head-(vh-head)*.47)/((vh-head)*.53)))
   const v=Math.round((enter-leave)*1000),sign=k%2?1:-1
   if(article.dataset.frame!==String(v)){
    article.dataset.frame=v
    article.style.setProperty('--peel',`perspective(1250px) translateY(${-28*leave+8*enter}px) rotateX(${enter*12-leave*11}deg) rotateZ(${sign*(enter*1.6-leave*1.2)}deg) scale(${1-.06*enter-.116*leave})`)
    article.style.setProperty('--shade',1-.25*enter-leave)
    article.style.setProperty('--rise',Math.round(enter*49-leave*38)+'px')
    article.style.setProperty('--unmask',Math.round(Math.max(0,enter-.42)*85)+'%')
    article.style.setProperty('--shift',`${sign*(enter*38+leave*17)}px`)
   }
   article.classList.toggle('behind',leave>.99)
   buttons[k]?.style.setProperty('--visit',clamp((vh-y)/(vh-head)))
  })
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 function size(){
  vh=editing?root.clientHeight:innerHeight
  head=(dock?dock.offsetHeight:0)+8+parseFloat(getComputedStyle(section).scrollMarginTop||'0')
  section.style.setProperty('--head',head+'px')
  section.classList.toggle('motionStack',!!dock&&!motion.matches&&vh>370&&head<vh*.38)
  articles.forEach((a,k)=>{
   sizes[k]=a.firstElementChild.offsetHeight
   a.style.setProperty('--park',min(head,vh-sizes[k]-12)+'px')
  })
  queue()
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>{
   size()
   markers[i].scrollIntoView({block:'start',behavior:motion.matches||editing?'instant':'smooth'})
  }
  b.onkeydown=e=>{
   const n=buttons.length,j={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key]
   if(!Number.isInteger(j))return
   e.preventDefault();buttons[j].focus({preventScroll:true});buttons[j].click()
  }
  articles[i].onfocusin=e=>{
   if(e.target.matches(':focus-visible')&&articles[i].classList.contains('behind'))markers[i].scrollIntoView({behavior:'instant'})
  }
 })
 const ro=new ResizeObserver(size)
 if(dock)ro.observe(dock)
 articles.forEach(a=>ro.observe(a.firstElementChild))
 motion.addEventListener('change',size)
 root.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',size)
 size()
 return ()=>{dispose.forEach(f=>f());ro.disconnect();onscreen.disconnect();cancelAnimationFrame(frame);timers.forEach(clearTimeout);motion.removeEventListener('change',size);root.removeEventListener('scroll',queue);window.removeEventListener('resize',size)}
}
export {initProjects,demo,mark,scene}
