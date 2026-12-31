import {learn,withDocs} from './docs.js'
import {cursor} from './cursor.js'
import {toolkit,bindSkills,profile,plane,animateLower} from './lower.js'
import {tools,navigation,logo} from './navigation.js'
import {skills,rotate,upgrade} from './skills.js'
import {example} from './examples.js'
import {robot} from './robot.js'
import {demo,initProjects,proof} from './projects.js'
import {guide} from './guide.js'
const $=s=>document.querySelector(s)
import {esc} from './text.js'
export {esc}
const lines=v=>withDocs(v).replaceAll('\n','<br>')
const safe=v=>/^(https?:\/\/|mailto:|#[\w-]+$|\/[\w.-]+$)/i.test(v)?esc(v):'#'
const icon=p=>'<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+p+'"/></svg>'
const file=icon('M6 3h8l5 5v13H5V3h1M14 3v6h5M9 13h6M9 17h5')
const hand=icon('M8 12V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7q0 7-7 7-4 0-6-3l-4-6q-1-3 2-2l3 3')
const mail=icon('M2 5h20v14H2zM2 6l10 8L22 6')
const anchor=(title,url,cls='',ico='')=>url&&title?'<a class="'+cls+'" href="'+safe(url)+'" '+(url.startsWith('#')?'':'target="_blank" rel="noopener noreferrer"')+'>'+ico+esc(title)+'</a>':''
const img=o=>o.image?'<img src="'+(/^data:image\/(jpeg|webp|png);base64,[a-z0-9+/=]+$/i.test(o.image)?o.image:safe(o.image))+'" alt="'+esc(o.alt)+'">':''
const github=icon('M9 21v-3c-4 1-4-2-6-2m13 5v-4c0-1-.5-1.5-1-2 4-.5 6-2 6-6 0-1.5-.5-3-1.5-4 .4-1 .4-2.5-.1-3.4C17.5 1.6 16 2.5 15 3a15 15 0 0 0-6 0C8 2.5 6 1.6 4.6 1.6 4 3 4 4 4.5 5A6 6 0 0 0 3 9c0 4 2 5.5 6 6-.5.5-1 1-1 2')
function hero(s){
 return `<div class="bio"><div class="meta"><b>//</b>${esc(s.role)}</div><h1>${esc(s.title).replaceAll('\n','<br>')}${s.period?'<span>.</span>':''}</h1>${skills(s)}<p>${lines(s.text)}</p><div class="actions">${anchor(s.primary,s.target,'btn primaryLink')}${anchor(s.secondary,s.link,'btn',mail)}</div></div>
 <figure>${img(s)||`<div class="botScene"><div class="beam"></div><i></i><output hidden><span aria-hidden="true"></span></output><canvas role="button" tabindex="0" width="640" height="550" aria-label="Interactive 3D robot. Press Enter to say hi."></canvas></div><figcaption><button>${hand}${esc(s.burst||'Say hi')}</button></figcaption>`}</figure>`
}
function work(s){
 const items=s.items.filter(p=>!p.hidden)
 return `<div class="sectionHead"><h2>${esc(s.title)}</h2>${anchor(s.allLabel,s.allUrl,'inline',github)}</div>
 ${s.layout==='List'||items.length<2?'':`<div class="projectNav" role="group" aria-label="Choose a project">${items.map((p,i)=>`<button data-project="${i}" data-kind="${esc(p.art)}" aria-pressed="${!i}" aria-label="${esc(p.title)}"><small aria-hidden="true">${String(i+1).padStart(2,'0')}</small><span>${esc(p.title)}</span></button>`).join('')}</div>`}
 <div class="stack">${items.map((p,i)=>`<div class="jump"></div><article data-kind="${esc(p.art)}" aria-label="${esc(p.title)}"><div class="card">
 <div class="story"><div class="meta"><span class="count">${String(i+1).padStart(2,'0')}</span>${esc(p.category)}</div><h3>${esc(p.title)}</h3><p>${lines(p.text)}</p>${proof(p)}<div class="tags">${p.tags.split(',').filter(Boolean).map(v=>`<span>${learn(v.trim())}</span>`).join('')}</div><div class="actions">${anchor(s.code,p.url,'btn',github)}${anchor(s.demo,p.live,'btn primaryLink',icon('M5 19 19 5M6 5h13v13'))}</div></div>
 <div class="visual">${img(p)||(!['Retrieval','Routing','Schema'].includes(p.art)?example(p):`<div class="modes" role="group" aria-label="View ${esc(p.title)}">
<button aria-pressed="true">${icon('M5 3l15 10-7 1-4 7z')}Try demo</button>
<button aria-pressed="false">${icon('M9 3h6v5H9zM12 8v5M5 16v-3h14v3M2 16h6v5H2zM16 16h6v5h-6z')}How it works</button></div>
${example(p)}<div class="walk" hidden>${demo(p)}</div>`)}</div>
 <details><summary>${esc(s.more)}</summary><p>${lines(p.details)}</p>${p.art==='Retrieval'?`<div class="recovery"><div class="nodes">${[1,2,3,4].map(i=>`<i>${i}</i>`).join('')}</div><output>Worker 1 holds the job lease.</output><button class="btn">Simulate crash</button></div>`:''}</details></div></article>`).join('')}</div>`
}
function about(s){
 return `<div><h2>${esc(s.title)}</h2>${img(s)}<p>${lines(s.text)}</p><div class="inline">${file}${esc(s.education)}</div></div>${profile(s,safe)}`
}
function contact(s){
 return `<div><h2>${esc(s.title)}</h2><p>${lines(s.text)}</p><div class="actions">${anchor(s.email,'mailto:'+s.email,'email')}<button class="copy" data-copied="${esc(s.copied)}" aria-label="${esc(s.copy)}">${icon('M8 8h12v13H8zM15 5V3H4v13h1')}</button><small role="status"></small></div><div class="links">${s.items.filter(o=>!o.hidden).map(o=>anchor(o.title,o.url,'social',icon('M5 19 19 5M6 5h13v13'))).join('')}</div></div>${plane(s)}`
}
const custom=s=>`<h2>${esc(s.title)}</h2><div>${img(s)}<p>${lines(s.text)}</p>${anchor(s.primary,s.target,'inline')}</div>`
function motions(site){
 const media=matchMedia('(prefers-reduced-motion:reduce)')
 if(media.matches)return ()=>{}
 const obs=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return
  obs.unobserve(e.target)
  e.target.animate([{opacity:.12,transform:'translateY(24px)'},{opacity:1,transform:'none'}],{duration:650,easing:'cubic-bezier(.18,.82,.28,1)'})
 }))
 site.querySelectorAll('.sectionHead,.about>div,.fact,.contact>div,.custom').forEach(e=>obs.observe(e))
 const follow=e=>{
  if(e.pointerType!=='mouse')return
  const el=e.target.closest('.hero,.tour,.btn,.projectNav button')
  if(!el)return
  const r=el.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top
  el.style.setProperty('--px',x+'px');el.style.setProperty('--py',y+'px')
  if(el.matches('.tour')){el.style.setProperty('--rx',(-y/r.height*9+4.5)+'deg');el.style.setProperty('--ry',(x/r.width*10-5)+'deg')}
 }
 site.addEventListener('pointermove',follow,{passive:true})
 return ()=>{site.removeEventListener('pointermove',follow);obs.disconnect()}
}
let cleanup=[]
export function render(data,editing=false){
 const a=data.settings,sections=data.sections.filter(s=>!s.hidden),site=$('#site')
 cleanup.forEach(f=>f());cleanup=[]
 document.title=a.pageTitle
 const style=(editing?site:document.documentElement).style
 for(let k of ['paper','ink','accent'])style.setProperty('--'+k,a[k])
 style.setProperty('--font',a.font==='Serif'?'Georgia,serif':a.font==='Humanist'?'Trebuchet MS,sans-serif':'Arial,Helvetica,sans-serif')
 site.innerHTML='<header class="mast" data-edit="settings">'+logo(a.logo)+'<nav>'+sections.map(s=>anchor(s.nav,'#'+s.id)).join('')+'</nav><div class="topActions">'+tools(a.menu)+anchor(a.resumeLabel,a.resume,'btn resume',icon('M5 19 19 5M6 5h13v13'))+'</div></header><main>'+sections.map(s=>'<section class="'+esc(s.type)+' '+esc(s.position)+'" data-edit="'+esc(s.id)+'" id="'+esc(s.id)+'">'+({hero,work,skills:toolkit,about,contact,custom}[s.type])(s,a)+'</section>').join('')+'</main><footer data-edit="settings">'+esc(a.footer)+anchor(a.back,'#site')+'</footer>'
 cleanup.push(navigation(site,sections,editing),cursor(site,a,editing))
 site.querySelectorAll('main>.skills').forEach(el=>cleanup.push(bindSkills(el,site,sections)))
 cleanup.push(animateLower(site))
 site.querySelectorAll('.wordRoll').forEach(el=>cleanup.push(rotate(el,sections.find(s=>s.id===el.closest('section').id))))
 site.querySelectorAll('.botScene').forEach(el=>cleanup.push(robot(el.closest('figure'),sections.find(s=>s.id===el.closest('section').id))))
 site.querySelectorAll('.work').forEach(el=>cleanup.push(initProjects(el,sections.find(s=>s.id===el.id),editing)))
 if(!editing)cleanup.push(motions(site))
 cleanup.push(guide(site,data,editing))
 site.querySelectorAll('.copy').forEach(b=>b.onclick=async()=>{let t=b.previousElementSibling.textContent;try{await navigator.clipboard.writeText(t);b.nextElementSibling.textContent=b.dataset.copied}catch{b.nextElementSibling.textContent=t}setTimeout(()=>b.nextElementSibling.textContent='',2500)})
}
export async function readPage(){
 const r=await fetch('/api/content',{cache:'no-store'})
 if(r.ok){
  const page=await r.json(),d=page.data
  if(!['4','5','6','7'].includes(d.settings.edition)){
   const base=await (await fetch('/content.json')).json()
   const old=d.settings
   d.settings={...base.settings,...old,edition:'4'}
   if(old.logo==='GM')d.settings.logo=base.settings.logo
   if(old.paper==='#f9fafb')for(const k of ['paper','ink','accent'])d.settings[k]=base.settings[k]
   d.sections=d.sections.map(s=>{
    const ref=base.sections.find(b=>b.type===s.type)
    if(!ref)return s
    const v={...ref,...s}
    if(s.type==='hero'){delete v.form;delete v.finish;if(v.metal==='#244cff')v.metal=ref.metal}
    if(s.type==='work'){
     if(s.layout==='Grid')v.layout='Stack'
     v.items=v.items.map(p=>{const b=ref.items.find(k=>k.url===p.url);return {...b,...p,art:b?.art||'Notes'}})
    }
    return v
   })
  }
  if(d.settings.edition!=='7'){
   const base=await (await fetch('/content.json')).json()
   upgrade(d,base.sections.find(s=>s.type==='hero'),base)
  }
  d.settings.cursor??='Ink'
  return page
 }
 if(r.status!==404)throw Error('Unable to read the page')
 return {version:0,data:await (await fetch('/content.json')).json()}
}
if(!location.pathname.startsWith('/admin')){
 // Render the static Vercel snapshot independently of the live API.
 let current, fingerprint, busy=false, pending=false, timer, failures=0
 const stable=data=>JSON.stringify(data,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
   ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 function show(page){
  if(!page?.data?.settings||!Array.isArray(page.data.sections))throw Error('Invalid portfolio data')
  const signature=stable(page.data)
  if(signature!==fingerprint){
   render(page.data)
   if(!current&&location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView()
   fingerprint=signature
  }
  current=page
 }
 async function update(){
  if(busy){pending=true;return}
  busy=true
  clearTimeout(timer)
  try{
   const page=await readPage()
   if(page.offline)throw Error('Content service offline')
   show(page)
   failures=0
  }catch(err){
   console.warn('Live portfolio refresh unavailable',err)
   const delay=[3000,8000,16000,30000,60000][failures++]
   if(delay)timer=setTimeout(update,delay)
  }finally{
   busy=false
   if(pending){pending=false;void update()}
  }
 }
 async function snapshot(){
  try{
   const response=await fetch('/content.json')
   if(!response.ok)throw Error('Missing portfolio snapshot')
   const data=await response.json()
   if(!current)show({version:-1,data})
  }catch(err){
   console.warn('Snapshot unavailable',err)
   if(!current){
    const site=document.getElementById('site')
    if(site)site.textContent='Loading portfolio… Please refresh if this takes too long.'
   }
  }
 }
 void snapshot()
 void update()
 window.addEventListener('focus',update)
 if('BroadcastChannel' in window)new BroadcastChannel('portfolio').onmessage=update
}
