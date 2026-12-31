import {withDocs} from './docs.js'
const bot=`<svg viewBox="0 0 52 52" fill="none" aria-hidden="true"><path d="M20 13l-4-6" stroke="currentColor" stroke-width="2.5"/><circle cx="15" cy="6" r="3" fill="currentColor"/><rect x="4" y="22" width="44" height="12" rx="4" fill="currentColor"/><rect x="8" y="12" width="36" height="32" rx="14" fill="#f1f3fa"/><path d="M9 33q3 7 17 7t17-7q-2 11-17 11T9 33" fill="#b7c1cb"/><rect x="12" y="17" width="28" height="20" rx="9" fill="#10141a"/><g class="pupils" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M20 23v4M32 23v4"/></g><path d="M23 31q3 3 6 0" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`
import {clean,knowledge} from './knowledge.js'
function guide(root,data,editing){
 const a=data.settings
 if(a.guide==='Off'||(editing&&!document.querySelector('#studio.full')))return ()=>{}
 const {projects,respond,sections}=knowledge(data)
 const el=(tag,c,t='')=>{const n=document.createElement(tag);n.className=c;n.textContent=t;return n}
 const shell=el('div','guide')
 shell.style.setProperty('--accent',a.accent)
 shell.innerHTML=`<button class="launch" aria-expanded="false" aria-controls="guidePanel">${bot}</button><section role="dialog" id="guidePanel" aria-labelledby="guideTitle" hidden>
 <div class="guideHead">${bot}<div><b id="guideTitle"></b><small></small></div><button aria-label="Clear conversation">↻</button><button aria-label="Close guide">×</button></div>
 <div role="log" class="log" aria-live="polite"></div><div class="chips"></div>
 <form><input aria-label="Ask about this portfolio" required maxlength="350" placeholder="Ask a question…" autocomplete="off"><button aria-label="Send question">↑</button></form>
 <button class="dismiss">Hide for this visit</button></section>`
 const find=q=>shell.querySelector(q),launch=find('.launch'),panel=find('section'),log=find('.log'),chips=find('.chips'),input=find('form input')
 const [clear,close]=shell.querySelectorAll('.guideHead button')
 const title=a.guideTitle||'Portfolio guide'
 find('b').textContent=title;launch.setAttribute('aria-label','Open '+title);launch.title=title
 document.body.appendChild(shell)
 const restore=el('button','restore',title)
 root.querySelector('footer').insertBefore(restore,root.querySelector('footer a'))
 try{launch.hidden=!editing&&sessionStorage.hidePortfolioGuide==='yes'}catch{}
 const scroller=editing?document.querySelector('#preview'):window
 let last=null,previous=null,revision=0,selected=null,where='',frame=0,conversation=null,typer,finishTyping
 function reset(){revision++;conversation=null;clearTimeout(typer);finishTyping=null;last=null;previous=null;where='';log.replaceChildren(el('div','reply',a.welcome));clear.disabled=true;if(!panel.hidden)update()}
 function hide(){finishTyping?.();panel.hidden=true;launch.setAttribute('aria-expanded','false')}
 function update(){
  frame=0
  if(panel.hidden)return
  const boundary=editing?scroller.getBoundingClientRect().top+scroller.clientHeight*.45:innerHeight*.45
  const bottom=editing?scroller.scrollHeight-scroller.scrollTop<=scroller.clientHeight+8:document.documentElement.scrollHeight-scrollY<=innerHeight+8
  const s=bottom?sections.at(-1):sections.filter(s=>document.getElementById(s.id)?.getBoundingClientRect().top<=boundary).at(-1)||sections[0]
  if(!s)return
  const id=document.getElementById(s.id),index=Number(id.dataset.current||0)
  if(where===s.id+':'+index)return
  where=s.id+':'+index;selected=projects.find(p=>p.section===s.id&&p.index===index);last=null;previous=null
  find('.guideHead small').textContent=selected?.title||s.nav||s.title
  const defaults={hero:['30-second intro','Best project','Surprise me'],skills:['Backend skills','AI skills','Testing tools'],contact:['Availability','Why hire him?','Résumé'],about:['Achievements','Education','Interview question']}
  suggestions(selected?['Explain '+selected.title,'Tech stack','All projects']:defaults[s.type]||['All projects','Skills','Availability'])
 }
 function queue(){if(!panel.hidden&&!frame)frame=requestAnimationFrame(update)}
 function show(){
  launch.hidden=false;panel.hidden=false;launch.setAttribute('aria-expanded','true')
  try{sessionStorage.removeItem('hidePortfolioGuide')}catch{}
  update();log.scrollTop=log.scrollHeight
  ;(matchMedia('(pointer:fine)').matches?input:close).focus({preventScroll:true})
 }
 function suggestions(next){
  chips.replaceChildren()
  for(const text of next){
   const b=el('button','',text)
   b.onclick=()=>ask(text)
   chips.appendChild(b)
  }
 }
 function actions(answer,result){
  const row=el('div','answerLinks')
  if(result.section){
   const target=sections.find(s=>s.id===result.section)
   const jump=el('button','go',(result.project?'See '+result.project.title:'Go to '+(target?.nav||target?.title||'section'))+' →')
   jump.onclick=()=>{
    hide();const dest=document.getElementById(result.section)
    const target=dest.querySelectorAll('.jump')[result.index]||dest
    target.scrollIntoView({block:'start'})
   }
   row.appendChild(jump)
  }
  for(const l of result.links||[]){
   if(!/^(https?:\/\/|mailto:|\/[\w.-]+$)/i.test(l.url))continue
   const link=el('a','go',l.title+' ↗')
   link.href=l.url;link.target='_blank';link.rel='noopener noreferrer'
   row.appendChild(link)
  }
  if(row.childElementCount)answer.appendChild(row)
 }
 async function ask(q){
  q=q.trim()
  if(!q)return
  finishTyping?.()
  update()
  const request=++revision
  const context=last||selected
  const result=respond(q,/^skills$/i.test(q)?null:context,previous)
  previous=result
  last=result.project||null
  const me=el('div','ask',q),answer=el('div','reply')
  const text=el('span','answerText')
  answer.appendChild(text)
  log.append(me,answer);clear.disabled=false
  while(log.children.length>41){log.children[1].remove();log.children[1].remove()}
  const greeting=/^(h+i+|hey|hello+|namaste)$/.test(clean(q))
  text.textContent='Thinking…'
  log.scrollTop=log.scrollHeight
  let body
  try{
   const r=await fetch('/api/guide',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question:q,topic:result.project?.title||context?.title||'',previous:conversation}),signal:AbortSignal.timeout(35000)})
   const payload=await r.json()
   if(r.ok&&payload.answer)body=payload.answer
   else if(r.status===429)text.textContent='The guide is busy. Please try again in a minute.'
  }catch{}
  if(!answer.isConnected)return
  if(!body){
   if(text.textContent==='Thinking…')text.textContent='I couldn’t connect. Please try again.'
   const retry=el('button','go','Try again')
   retry.onclick=()=>{retry.remove();ask(q)}
   answer.appendChild(retry);log.scrollTop=log.scrollHeight
   return
  }
  if(request===revision)conversation={question:q.slice(0,180),answer:body.slice(0,380)}
  if(request===revision)suggestions(result.suggestions||[])
  const follow=()=>{if(answer===log.lastElementChild)log.scrollTop=log.scrollHeight}
  const finish=()=>{
   clearTimeout(typer);finishTyping=null
   text.innerHTML=withDocs(body)
   answer.removeAttribute('aria-busy')
   answer.classList.remove('writing')
   actions(answer,result);follow()
  }
  if(request!==revision){
   text.innerHTML=withDocs(body);actions(answer,result);return
  }
  if(matchMedia('(prefers-reduced-motion:reduce)').matches||panel.hidden){finish();return}
  answer.setAttribute('aria-busy','true')
  answer.classList.add('writing')
  let n=0
  finishTyping=finish
  const step=Math.max(1,Math.ceil(body.length/42))
  function type(){
   n+=greeting&&n<6?1:step
   text.textContent=body.slice(0,n)
   follow()
   if(n<body.length)typer=setTimeout(type,greeting&&n<6?54:16)
   else finish()
  }
  type()
 }
 launch.onclick=()=>panel.hidden?show():hide()
 close.onclick=()=>{hide();launch.focus()}
 restore.onclick=show;clear.onclick=reset
 find('form').onsubmit=e=>{e.preventDefault();ask(input.value);input.value=''}
 find('.dismiss').onclick=()=>{hide();launch.hidden=true;try{sessionStorage.hidePortfolioGuide='yes'}catch{}}
 const outside=e=>{if(!shell.contains(e.target)&&e.target!==restore)hide()}
 const escape=e=>{if(e.key==='Escape'&&!panel.hidden)close.click()}
 const eyes=e=>{
  if(launch.hidden||!panel.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const r=launch.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y,55)
  find('.pupils').style.transform='translate('+x/d*3+'px,'+y/d*2+'px)'
 }
 const events=[[scroller,'scroll',queue],[document,'pointerdown',outside],[window,'resize',queue],[document,'keydown',escape],[window,'pointermove',eyes],[root,'click',queue]]
 events.forEach(([obj,k,f])=>obj.addEventListener(k,f))
 reset()
 return ()=>{clearTimeout(typer);cancelAnimationFrame(frame);events.forEach(([obj,k,f])=>obj.removeEventListener(k,f));shell.remove();restore.remove()}
}
export {knowledge,guide}
