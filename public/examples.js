import {withDocs} from './docs.js'
import {esc} from './text.js'
const paths={
 search:'M15.5 15.5 21 21M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 terminal:'M5 6l6 6-6 6m8 0h6',
 branch:'M6 4v13M18 7c0 8-12 3-12 10M9 19a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 4a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 tick:'M4 12l5 5L20 6',
 arrow:'M4 12h16m-6-6 6 6-6 6',
 line:'M3 4v16h18M6 14l4-5 4 3 6-7',
 db:'M3 6c0-5 18-5 18 0S3 11 3 6v12c0 5 18 5 18 0V6M3 12c0 5 18 5 18 0',
 plus:'M5 12h14M12 5v14',
 shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 11l3 3 5-5',
 trend:'M5 18 18 5M7 5h11v11',
 cross:'M6 6l12 12M6 18 18 6'
}
const ico=(name,size=16)=>`<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
const queries=[
 {label:'Auth',q:'Where are expired tokens rejected?',file:'Auth.java',line:42,code:[
  '<b>boolean</b> verify(Token token) {',
  '  <i>if</i> (token.expired()) {',
  '    <i>return</i> <b>false</b>;',
  '  }',
  '  <i>return</i> token.valid();',
  '}'
 ],answer:'The login check returns false before an expired token can be used.'},
 {label:'Cart',q:'How is the cart total calculated?',file:'Cart.java',line:18,code:[
  '<b>long</b> total(Item item) {',
  '  <b>long</b> sum = item.price()',
  '           * item.quantity();',
  '  <i>return</i> sum;',
  '}'
 ],answer:'Each item’s price is multiplied by its quantity.'},
 {label:'Checkout',q:'When is an order saved?',file:'Order.java',line:73,code:[
  '<b>void</b> checkout(Order order) {',
  '  <i>if</i> (order.isPaid()) {',
  '    store.save(order);',
  '  }',
  '}'
 ],answer:'The order is saved only once the payment check passes.'}
]
function renderQuery(i){
 const q=queries[i]
 return `<div class="sourceHeader"><span>${ico('terminal',15)}${q.file}</span><span>L${q.line}–${q.line+1}</span></div><div class="snippet">${q.code.map((v,k)=>`<div class="${k===1||k===2?'match':''}"><em>${q.line-1+k}</em><code>${v}</code></div>`).join('')}</div>`
}
function repo(){
 return `<div class="quick" role="group" aria-label="Example questions">${queries.map((q,i)=>`<button data-query="${i}" aria-pressed="${!i}" title="${q.q}">${q.label}</button>`).join('')}</div>
 <div class="queryBar">${ico('search')}<span>${queries[0].q}</span><button aria-label="Search repository" title="Search repository">${ico('arrow',16)}</button></div>
 <div class="editor">${renderQuery(0)}</div>
 <div class="replyLine" role="status">${ico('tick')}<span>${queries[0].answer}</span></div>`
}
const inr=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const series=[
 [112800,113550,112150,114100,116300,115300,119400,117300,117800,116500,118850,121700,120300,118900,119600,117800,116700,118750,122300,121100,120600,123800,124500,123200,123800,126900,126000,127700,126800,128460],
 [123650,120300,123000,119100,117400,118450,116050,117000,112150,115300,114500,118850,121700,120300,124950,121600,123800,122800,124750,121300,119100,114500,112500,115850,115100,117400,118700,116400,119700,118850,121700,118900,117800,122300,120600,124500,123800,126900,126000,128460],
 [95200,94800,98600,102500,99400,104300,103400,106800,105000,112200,114000,110700,112650,107900,108300,105400,110600,116300,113500,112350,116850,119000,121700,117300,119500,116400,122700,124600,119100,116200,117500,113800,111000,114800,121000,118000,122300,120600,123200,126900,128460]
]
const ranges=['1M','3M','1Y']
function valuesFor(i){
 const values=series[i],low=Math.min(...values),high=Math.max(...values)
 return values.map((v,j)=>[+(j*460/(values.length-1)).toFixed(2),+(116-(v-low)/(high-low)*100).toFixed(2)])
}
function trend(i,uid){
 const pts=valuesFor(i)
 const d=pts.map(([x,y],k)=>(k?'L':'M')+x+','+y).join(' ')
 return `<svg viewBox="-6 0 472 132" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${uid}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--tint)" stop-opacity=".22"/><stop offset="1" stop-color="var(--tint)" stop-opacity="0"/></linearGradient></defs>
 <path d="M0 19H460M0 54H460M0 89H460M0 124H460" stroke="#daeaff28" stroke-dasharray="3 5" fill="none"/>
 <path class="area" d="${d}V128H0Z" fill="url(#${uid})"/>
 <path class="curve" d="${d}" stroke="var(--tint)" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" fill="none" pathLength="1"/>
 <g class="scrub" transform="translate(460 16)"><path d="M0 -130V130" stroke="#d1d1ce" stroke-dasharray="3 4"/><circle r="9" fill="var(--tint)" fill-opacity=".25"/><circle r="4.5" fill="var(--tint)" stroke="#383535" stroke-width="1.5"/></g></svg>`
}
const insights=[
 ['Risk','Company A makes up 56% of this portfolio. The other two holdings total 44%.','Risk assessment'],
 ['Holdings','Company A  56%   ·   Company B  28%   ·   Company C  16%','Holdings analysis'],
 ['News','Company B has announced a product launch. This sample headline belongs to the news thread.','Market news']
]
function stocks(){
 return `<div class="finance"><div><small>Portfolio value</small><strong>${inr(128460)}</strong></div><div class="quick" role="group" aria-label="Chart range">${ranges.map((r,i)=>`<button aria-pressed="${!i}" data-range="${i}">${r}</button>`).join('')}</div></div>
 <div class="delta"></div>
 <div class="pricePlot" role="slider" tabindex="0" aria-label="Inspect portfolio value" aria-valuemin="0"></div>
 <div class="scale"></div>
 <div class="routeMenu"><span>Ask</span>${insights.map(([s],i)=>`<button data-ask="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div>
 <div class="replyLine" role="status">${ico('shield')}<span></span></div>`
}
const securities=['S07','S12','S99']
function record(id,stock,qty){
 return `<div class="logRow"><span>#${id}</span><span>${esc(stock)}</span><span>+${qty}</span><span>${ico('tick',13)} Saved</span></div>`
}
function ledger(){
 return `<div class="tradeForm">
 <label>Security<select aria-label="Security ID">${securities.map(s=>`<option>${s}</option>`).join('')}</select></label>
 <label>Shares<select aria-label="Number of shares"><option>10</option><option>25</option><option>50</option></select></label>
 <button class="commit">${ico('plus')}Add trade</button></div>
 <div class="schemaLine"><div>${ico('db',16)} P01</div><i></i><div class="checked">${ico('shield',16)}<span>Keys valid</span></div><i></i><div>${ico('db',16)}<span>S07</span></div></div>
 <div class="transactions">
 <div class="logRow logLabels"><span>Trade</span><span>Asset</span><span>Qty</span><span>Status</span></div>
 <div class="logRows">${record(103,'S07',10)+record(102,'S12',25)+record(101,'S07',5)}</div>
 </div><div class="replyLine" role="status">${ico('db')}<span>Add a trade or choose S99 to test a missing security.</span></div>`
}
const apps={
 Retrieval:['branch','store / main',repo],
 Routing:['line','Overview',stocks],
 Schema:['db','Transactions',ledger]
}
function example(p){
 const data=Object.hasOwn(apps,p.art)&&apps[p.art]
 if(!data)return `<div class="notes">${esc(p.details)}</div>`
 return `<div class="example" role="group" aria-label="${esc(p.title)} interactive demo">
 <div class="demoWindow">
 <div class="appBar"><span>${ico(data[0],17)}${esc(data[1])}</span><small>${esc(p.example||'Illustrative demo')}</small></div>
 <div class="surface">${data[2]()}</div>
 </div></div>`
}
let serial=0
function startExample(root,p){
 const frame=root.firstElementChild,find=s=>frame.querySelector(s)
 const all=s=>[...frame.querySelectorAll(s)]
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const box=find('.replyLine'),say=box.querySelector('span')
 const proof=root.closest('article')?.querySelector('.proof')
 const uid='trend-'+ ++serial
 let timers=[],raf=0,hasStarted=false
 function stop(){
  timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf)
  frame.classList.remove('busy')
 }
 function delay(fn,ms){
  if(motion.matches||ms===0)fn()
  else timers.push(setTimeout(fn,ms))
 }
 function burst(item,frames,ms=380){
  if(!motion.matches)item.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.78,.3,1)'})
 }
 function reply(text,tone=''){
  box.dataset.tone=tone
  say.innerHTML=withDocs(text)
  burst(box,[{opacity:.3,transform:'translateY(4px)'},{opacity:1,transform:'none'}])
 }
 function press(selector,i){
  all(selector).forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
 }
 function begin(){hasStarted=true;stop()}
 let intro
 if(p.art==='Retrieval'){
  const field=find('.queryBar span'),editor=find('.editor')
  let current=0
  function search(i,initial=false){
   begin()
   current=i
   const query=queries[i]
   press('[data-query]',i)
   frame.classList.add('busy')
   field.textContent=''
   let duration=initial?26:13
   if(motion.matches)field.textContent=query.q
   else for(let j=1;j<=query.q.length;j++)delay(()=>{field.textContent=query.q.slice(0,j)},j*duration)
   const total=duration*query.q.length
   reply('Searching the repository…','busy')
   delay(()=>{say.textContent='Ranking keyword and vector matches…'},total+90)
   delay(()=>{
    editor.innerHTML=renderQuery(i)
    frame.classList.remove('busy')
    if(!motion.matches)editor.querySelectorAll('.snippet>div').forEach((row,j)=>{
     row.animate([{opacity:0,transform:'translateX(-9px)',clipPath:'inset(0 95% 0 0)'},{opacity:1,transform:'none',clipPath:'inset(0 0 0 0)'}],{duration:370,delay:j*49,fill:'backwards',easing:'cubic-bezier(.18,.76,.2,1)'})
    })
    reply(query.answer)
   },total+520)
  }
  all('[data-query]').forEach((b,i)=>b.onclick=()=>search(i))
  find('.queryBar button').onclick=()=>search(current)
  intro=()=>search(current,true)
 }else if(p.art==='Routing'){
  let range=0,n=0,pts=[],active=0
  const plot=find('.pricePlot'),money=find('.finance strong'),delta=find('.delta')
  function show(j){
   n=Math.min(pts.length-1,Math.max(0,j))
   const value=series[range][n],diff=value-series[range][0],sign=diff<0?'−':'+',percent=Math.abs(diff/series[range][0]*100).toFixed(2)
   const days=Math.round([30,90,365][range]*(1-n/(pts.length-1)))
   const when=days?days+'d ago':'Latest'
   money.textContent=inr(value)
   delta.textContent=`${sign}${inr(Math.abs(diff))}  (${sign}${percent}%)  ·  ${when}`
   delta.classList.toggle('loss',diff<0)
   plot.querySelector('.scrub').setAttribute('transform',`translate(${pts[n].join(' ')})`)
   plot.setAttribute('aria-valuenow',n)
   plot.setAttribute('aria-valuetext',`${when}, ${inr(value)}`)
  }
  let rendered=[]
  function sample(points,t){
   const x=t*(points.length-1),a=Math.floor(x),b=Math.min(points.length-1,a+1)
   return points[a][1]+(points[b][1]-points[a][1])*(x-a)
  }
  function drawGraph(points){
   rendered=points
   const d=points.map(([x,y],j)=>(j?'L':'M')+x+','+y.toFixed(2)).join(' ')
   plot.querySelector('.curve').setAttribute('d',d)
   plot.querySelector('.area').setAttribute('d',d+'V128H0Z')
  }
  function setRange(i,animate=true){
   const from=rendered,change=i!==range&&from.length>0
   range=i
   press('[data-range]',i)
   pts=valuesFor(i)
   rendered=pts
   plot.innerHTML=trend(i,uid)
   plot.setAttribute('aria-valuemax',pts.length-1)
   const scale=i===0?['30d','20d','10d','Today']:i===1?['90d','60d','30d','Today']:['1y','8mo','4mo','Today']
   find('.scale').innerHTML=scale.map(s=>`<span>${s}</span>`).join('')
   show(pts.length-1)
   cancelAnimationFrame(raf)
   if(!animate||motion.matches)return
   const line=plot.querySelector('.curve'),fill=plot.querySelector('.area')
   const start=performance.now()
   if(change){
    const xGrid=[...new Set([...from,...pts].map(p=>p[0]))].sort((a,b)=>a-b)
    const pairs=xGrid.map(x=>[x,sample(from,x/460),sample(pts,x/460)])
    function morph(t){
     const k=1-(1-Math.min(1,Math.max(0,(t-start)/720)))**4
     drawGraph(k===1?pts:pairs.map(([x,y,z])=>[x,y+(z-y)*k]))
     plot.querySelector('.scrub').setAttribute('transform','translate(460 '+rendered.at(-1)[1]+')')
     if(k<1)raf=requestAnimationFrame(morph)
    }
    morph(start);return
   }
   function reveal(t){
    const k=1-(1-Math.min(1,Math.max(0,(t-start)/1200)))**2
    line.style.clipPath=fill.style.clipPath=k>=1?'none':`inset(-5% ${(1-k)*100}% -5% -5%)`
    show(Math.round(k*(pts.length-1)))
    plot.querySelector('.scrub').setAttribute('transform','translate('+460*k+' '+sample(pts,k)+')')
    if(k<1)raf=requestAnimationFrame(reveal)
   }
   reveal(start)
  }
  function scrub(e){
   if(e.pointerType==='touch'&&!e.buttons)return
   hasStarted=true
   cancelAnimationFrame(raf)
   const rect=plot.getBoundingClientRect()
   if(rendered!==pts)drawGraph(pts)
   plot.querySelector('.curve').style.clipPath='none'
   plot.querySelector('.area').style.clipPath='none'
   show(Math.round((e.clientX-rect.left)/rect.width*(pts.length-1)))
  }
  function ask(i){
   begin()
   if(proof)proof.querySelectorAll('svg path,div span').forEach((el,j)=>el.toggleAttribute('data-active',j%3===i))
   active=i
   press('[data-ask]',i)
   setRange(range,false)
   const [,answer,target]=insights[i]
   box.firstElementChild.outerHTML=ico(['shield','line','terminal'][i])
   reply('LangGraph → '+target+'…','busy')
   delay(()=>reply(answer),580)
  }
  plot.onpointermove=scrub
  plot.onpointerdown=scrub
  plot.onkeydown=e=>{
   const next={ArrowRight:n+1,ArrowLeft:n-1,Home:0,End:pts.length-1}[e.key]
   if(!Number.isInteger(next))return
   e.preventDefault()
   hasStarted=true
   cancelAnimationFrame(raf)
   if(rendered!==pts)drawGraph(pts)
   plot.querySelector('.curve').style.clipPath='none'
   plot.querySelector('.area').style.clipPath='none'
   show(next)
  }
  all('[data-range]').forEach((b,i)=>b.onclick=()=>{hasStarted=true;setRange(i)})
  all('[data-ask]').forEach((b,i)=>b.onclick=()=>ask(i))
  setRange(0,false);reply(insights[0][1])
  intro=()=>setRange(range)
 }else if(p.art==='Schema'){
  let id=103
  const [stock,qty]=all('select'),button=find('.commit'),schema=find('.schemaLine'),log=find('.logRows')
  function verdict(state,words){
   if(state==='ok')burst(schema.querySelector('.checked'),[{transform:'scale(.86)'},{transform:'scale(1.08)'},{transform:'none'}],510)
   if(proof){
    proof.dataset.state=state
    proof.querySelector('span:last-child b').textContent=stock.value
    proof.querySelector('span:nth-child(3) b').textContent=words
   }
   schema.dataset.state=state
   schema.querySelector('.checked').innerHTML=ico(state==='error'?'cross':state==='ok'?'tick':'shield')+`<span>${words}</span>`
  }
  function reset(){
   begin()
   schema.lastElementChild.querySelector('span').textContent=stock.value
   verdict('ready','Check keys')
   reply('Ready to add '+qty.value+' shares of '+stock.value+' to P01.')
  }
  function commit(){
   begin()
   const security=stock.value,count=Number(qty.value)
   button.disabled=stock.disabled=qty.disabled=true
   verdict('busy','Checking')
   reply('Checking the portfolio and security references…','busy')
   delay(()=>{
    button.disabled=stock.disabled=qty.disabled=false
    if(!securities.slice(0,2).includes(security)){
     verdict('error','Invalid ID')
     burst(schema,[{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(-2px)'},{transform:'none'}])
     reply('Trade blocked. S99 is missing from Securities. Try S07 or S12.','error')
     return
    }
    verdict('ok','Keys valid')
    log.insertAdjacentHTML('afterbegin',record(++id,security,count))
    log.lastElementChild.remove()
    burst(log,[{transform:'translateY(-32px)'},{transform:'none'}],450)
    if(!motion.matches)Array.from(log.firstElementChild.children).forEach((cell,j)=>{
     cell.animate([{opacity:0,transform:'translateY(-7px)'},{opacity:1,color:'var(--tint)'},{opacity:1,transform:'none'}],{duration:680,delay:j*85,fill:'backwards',easing:'ease-out'})
    })
    reply(`Trade #${id} saved. P01 bought ${count} shares of ${security}.`)
   },750)
  }
  stock.onchange=qty.onchange=reset
  button.onclick=commit
  intro=()=>{
   verdict('busy','Checking')
   delay(()=>{
    verdict('ok','Keys valid')
    ;[...log.children].forEach((row,i)=>delay(()=>burst(row,[{opacity:.2,transform:'translateX(-14px)'},{opacity:1,transform:'none'}],450),(2-i)*110))
   },720)
  }
 }
 const observer=new IntersectionObserver(entries=>{
  if(entries.some(e=>e.isIntersecting&&e.intersectionRatio>.38)){
   observer.disconnect()
   if(!hasStarted&&!motion.matches){hasStarted=true;intro?.()}
  }
 },{threshold:[.4,.62]})
 observer.observe(root)
 return ()=>{stop();observer.disconnect()}
}
export {example,startExample,renderQuery,trend,valuesFor,series,record}

