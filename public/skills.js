import {docsFor} from './docs.js'
import {esc} from './text.js'
function skillList(value){
 return [...new Set((value||'').split(',').map(s=>s.trim()).filter(Boolean))]
}
function skills(s){
 const list=skillList(s.skillList)
 if(!list.length)return ''
 return `<div class="skillLine"><span>${esc(s.skillLead)}</span><a class="wordRoll" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">${esc(list[0])}</span></a></div>`
}
function rotate(node,s){
 const list=skillList(s.skillList)
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let i=0,t=0,anim=0,visible=false,manual=false
 const screen=node.firstElementChild
 function point(word){
  const url=docsFor(word)
  if(url)node.href=url
  else node.removeAttribute('href')
  node.title=url?'Learn '+word+' (new tab)':word
  node.setAttribute('aria-label',node.title)
 }
 point(list[0])
 if(list.length===1)return ()=>{}
 function schedule(){
  clearTimeout(t)
  if(visible&&!manual&&!document.hidden&&!reduce.matches&&s.skillMotion!=='Static')t=setTimeout(next,2900)
 }
 function next(){
  cancelAnimationFrame(anim)
  const old=list[i],word=list[i=(i+1)%list.length]
  point(word)
  if(reduce.matches||s.skillMotion==='Static')screen.textContent=word
  else if(s.skillMotion==='Type'){
   const letters=Array.from(word),start=performance.now()
   const type=stamp=>{
    const end=Math.floor(Math.max(0,stamp-start)/Math.min(65,800/letters.length))+1
    screen.textContent=letters.slice(0,end).join('')
    if(end<letters.length)anim=requestAnimationFrame(type)
   }
   type(start)
  }else{
   const previous=document.createElement('span')
   previous.textContent=old
   previous.className='rollExit'
   const incoming=document.createElement('span')
   incoming.className='rollEntry'
   for(const [j,letter] of Array.from(word).entries()){
    const glyph=document.createElement('i')
    glyph.style.animationDelay=Math.min(j*27,300)+'ms'
    glyph.textContent=letter
    incoming.appendChild(glyph)
   }
   screen.replaceChildren(previous,incoming)
   previous.onanimationend=()=>previous.remove()
  }
  schedule()
 }
 function pause(){manual=true;clearTimeout(t)}
 function resume(){manual=node.matches(':hover,:focus');schedule()}
 node.onpointerenter=node.onfocus=pause
 node.onpointerleave=node.onblur=resume
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;manual=node.matches(':hover,:focus');schedule()})
 observer.observe(node)
 document.addEventListener('visibilitychange',schedule)
 reduce.addEventListener('change',schedule)
 return ()=>{clearTimeout(t);cancelAnimationFrame(anim);observer.disconnect();reduce.removeEventListener('change',schedule);document.removeEventListener('visibilitychange',schedule)}
}
function upgrade(data,defaults,template){
 if(data.settings.edition==='7')return data
 prepare(data,defaults)
 if(!template)return data
 for(const s of data.sections){
  const ref=template.sections.find(r=>r.type===s.type&&r.id===s.id)
  if(!ref)continue
  for(const k of ['fullName','contestDetail','guideNotes'])if(ref[k]!==undefined)s[k]??=ref[k]
  if(s.type==='work')for(const p of s.items){
   const model=ref.items.find(m=>m.url===p.url&&m.title===p.title)
   if(model){p.guideNotes??=model.guideNotes;p.guidePrompts??=model.guidePrompts}
  }
 }
 data.settings.edition='7'
 return data
}
function prepare(data,defaults){
 const a=data.settings
 if(a.edition==='6')return data
 if(a.edition==='5')return separateSkills(data)
 a.edition='5'
 for(const key of ['pageTitle','footer'])if(a[key])a[key]=a[key].replace('Gautam Modi','Gautam')
 for(const s of data.sections.filter(o=>o.type==='hero')){
  if(s.title?.trim().replace(/\s+/g,' ')==='Gautam Modi')s.title='Gautam'
  if(s.id==='home'&&!s.nav)s.nav='Home'
  for(const k of ['skillList','skillMotion','skillLead'])s[k]??=defaults[k]
 }
 return separateSkills(data)
}
function separateSkills(data){
 if(data.settings.edition==='6')return data
 const about=data.sections.find(s=>s.type==='about')
 if(about&&!data.sections.some(s=>s.type==='skills')&&about.items?.length){
  let id='skills'
  while(data.sections.some(s=>s.id===id))id+='-list'
  const skills={type:'skills',id,nav:'Skills',title:about.skills==='Toolkit'?'Skills':about.skills||'Skills',text:'Select a skill to explore the work behind it.',items:about.items}
  if(about.hidden)skills.hidden=true
  data.sections.splice(data.sections.indexOf(about),0,skills)
  delete about.skills
  delete about.items
 }
 for(const s of data.sections){
  if(s.type==='about')s.profileLabel??='LeetCode'
  if(s.type==='contact')s.flight??='On'
 }
 data.settings.edition='6'
 return data
}
export {skills,rotate,skillList,upgrade}

