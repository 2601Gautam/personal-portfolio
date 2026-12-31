import {learn,docsFor} from './docs.js'
import {esc} from './text.js'
import {skillList} from './skills.js'
const outbound='<svg width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65" viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13"/></svg>'
function toolkit(s){
 const rows=s.items.filter(r=>!r.hidden&&skillList(r.text).length)
 const first=skillList(rows[0]?.text)[0]
 return `<div class="stackTitle"><h2>${esc(s.title)}</h2>${s.text?`<p>${esc(s.text)}</p>`:''}
 ${first?`<div class="skillScope"><svg viewBox="-190 -109 380 218" aria-hidden="true" fill="none" stroke="currentColor">
 ${Array.from({length:15},(_,i)=>`<ellipse rx="154" ry="${62+i*.6}" transform="rotate(${(i-7)*3.2})" opacity="${i===7 ? .83:.19}" stroke-width="${i===7?1.4:.7}"/>`).join('')}
 <g class="satellite"><circle r="5" fill="currentColor" stroke="none"/><circle r="11" opacity=".35"/></g></svg>
 <span>${esc(first)}</span></div><div class="skillSource" aria-live="polite"></div>`:''}</div>
 <div class="skillGroups">${rows.map(r=>`<div class="skillGroup"><h3>${esc(r.title)}</h3><div>${skillList(r.text).map(skill=>docsFor(skill)?learn(skill):`<button type="button" aria-pressed="false">${esc(skill)}</button>`).join('')}</div></div>`).join('')}</div>`
}
function bindSkills(root,site,sections){
 const buttons=[...root.querySelectorAll('.skillGroup :is(button,a)')],orbit=root.querySelector('.skillScope')
 if(!orbit)return ()=>{}
 const label=orbit.querySelector('span'),details=root.querySelector('.skillSource')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const examples=sections.filter(s=>s.type==='work').flatMap(s=>{
  const markers=site.querySelector('#'+CSS.escape(s.id)).querySelectorAll('.jump')
  return s.items.filter(p=>!p.hidden).map((p,i)=>({p,marker:markers[i]}))
 })
 function select(b){
  const name=b.textContent
  const tags=examples.filter(({p})=>skillList(p.tags).some(tag=>tag.toLowerCase()===name.toLowerCase()||tag.toLowerCase().startsWith(name.toLowerCase()+' ')))
  buttons.forEach(item=>{
   item.classList.toggle('selected',item===b)
   if(item.tagName==='BUTTON')item.setAttribute('aria-pressed',String(item===b))
  })
  label.textContent=name
  label.style.setProperty('--letters',Math.max(name.length,6))
  if(!reduce.matches){
   label.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'})
   orbit.querySelector('svg').animate([{transform:'rotate(-13deg) scaleY(.82)'},{transform:'none'}],{duration:640,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  details.replaceChildren()
  if(!tags.length)details.textContent=b.closest('.skillGroup').querySelector('h3').textContent
  for(const {p,marker} of tags){
   const jump=document.createElement('button')
   jump.innerHTML=esc(p.title)+outbound
   jump.onclick=()=>marker.scrollIntoView({block:'start'})
   details.appendChild(jump)
  }
 }
 for(const b of buttons){
  b.onfocus=()=>select(b)
  b.onclick=()=>select(b)
  b.onpointerenter=e=>{if(e.pointerType==='mouse')select(b)}
 }
 select(buttons[0])
 return ()=>{}
}
const knight=`<svg class="knight" width="154" height="154" viewBox="0 0 160 160" aria-hidden="true" fill="none" stroke="currentColor">
 <circle cx="80" cy="80" r="73" stroke-opacity=".32"/>
 <circle class="ticks" cx="80" cy="80" r="65" stroke-width="5" stroke-dasharray="1 5.38" stroke-opacity=".53"/>
 <g stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
 <path fill="currentColor" fill-opacity=".1" d="M48 106c-1-23 15-29 24-42l-14 5-14-6 13-20 10-5 2-11 10 9c25 4 37 22 34 45l-6 25H48Z" transform="translate(1 6)"/>
 <path d="M67 47 58 58m-6 10 5-1m15 4 9-7c-2 15-24 19-23 39m29-51c12 10 15 23 10 39M49 113h59l5 9H44Z"/>
 <circle cx="67" cy="56" r="2" fill="currentColor" stroke="none"/>
 </g></svg>`
function profile(s,safe){
 return `<a class="contest" href="${safe(s.profile)}" target="_blank" rel="noopener">
 <div class="contestHead"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><path d="m16 2-11 11q-2 2 0 4l4 4q4 3 9-2M9 9q5-5 10 1"/><path d="M11 15h10"/></svg><span>${esc(s.profileLabel||'LeetCode')}</span>${outbound}</div>
 <div class="contestStats"><div class="crest">${knight}<strong>${esc(s.rank)}</strong><small>${esc(s.rankLabel)}</small></div>
 <div class="scores">${['rating','solved'].map(k=>`<div><strong>${esc(s[k])}</strong><small>${esc(s[k+'Label'])}</small></div>`).join('')}</div></div></a>`
}
function plane(s){
 if(s.flight==='Off')return ''
 return `<button type="button" class="airmail" aria-label="Fly the paper plane" title="Fly the paper plane">
 <svg viewBox="0 0 450 268" aria-hidden="true" fill="none" stroke-linejoin="round">
 <path class="flightPath" d="M16 194C110 279 267 132 168 113C76 96 87 264 233 190C292 161 313 104 352 73" stroke="currentColor" stroke-opacity=".7" stroke-dasharray="4 7" stroke-linecap="round" stroke-width="1.6"/>
 <path d="m11 189 10 10m-10 0 10-10" stroke="currentColor" stroke-width="1.7"/>
 <g class="planePos" transform="translate(352 73)"><g class="glider">
 <path d="M-64-10 65-52 24 53-9 20-30 38-31 6Z" fill="currentColor"/>
 <path d="M-31 6 65-52-9 20-30 38Z" fill="#221708" opacity=".45"/>
 <path d="M-16 12-30 38-9 20Z" fill="#221708" opacity=".7"/>
 <path d="M-16 12 65-52 24 53Z" fill="#fff" opacity=".24"/>
 <path d="M-64-10 65-52-31 6Z" fill="#fff" opacity=".48"/>
 </g></g></svg></button>`
}
function animateLower(site){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const frames=new Map(),controllers=new Map()
 function run(el,ms,step){
  cancelAnimationFrame(frames.get(el))
  if(reduce.matches){step(1);return}
  const start=performance.now()
  function draw(t){
   const k=Math.min(1,Math.max(0,t-start)/ms)
   step(k)
   if(k<1)frames.set(el,requestAnimationFrame(draw))
   else frames.delete(el)
  }
  draw(start)
 }
 for(const a of site.querySelectorAll('.contest')){
  const nums=[...a.querySelectorAll('.scores strong')].map(el=>[el,el.textContent])
  controllers.set(a,()=>run(a,1050,k=>{
   for(const [el,value] of nums)if(/^[0-9,]+\+?$/.test(value))el.textContent=k===1?value:Math.round(Number(value.replace(/\D/g,''))*(1-(1-k)**3)).toLocaleString('en-US')+(value.endsWith('+')?'+':'')
  }))
 }
 for(const b of site.querySelectorAll('.airmail')){
  const path=b.querySelector('path'),craft=b.querySelector('.planePos')
  const total=path.getTotalLength()
  const fly=()=>{
   b.classList.add('travelling')
   run(b,2450,k=>{
    const at=total*(1-(1-k)**1.45),p=path.getPointAtLength(at),q=path.getPointAtLength(Math.min(at+1,total))
    const tilt=(Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI+39)*Math.min(1,(1-k)*7)
    const scale=.22+.78*k
    craft.setAttribute('transform',`translate(${p.x} ${p.y}) rotate(${tilt}) scale(${scale})`)
    path.style.strokeDashoffset=String(-k*88)
    if(k===1)b.classList.remove('travelling')
   })
  }
  b.onclick=fly
  b.onpointermove=e=>{
   if(reduce.matches||e.pointerType!=='mouse')return
   const r=b.getBoundingClientRect()
   b.style.setProperty('--bank',`${(e.clientY-r.top-r.height/2)*.14}deg`)
  }
  b.onpointerleave=()=>b.style.removeProperty('--bank')
  controllers.set(b,fly)
 }
 for(const scope of site.querySelectorAll('.skillScope')){
  const dot=scope.querySelector('.satellite')
  dot.setAttribute('transform','translate(154 0)')
  controllers.set(scope,()=>{
   const move=()=>run(scope,7500,k=>{
    const angle=2*Math.PI*k
    dot.setAttribute('transform',`translate(${154*Math.cos(angle)} ${66.2*Math.sin(angle)})`)
    if(k===1&&!reduce.matches&&controllers.has(scope))queueMicrotask(()=>controllers.get(scope)?.())
   })
   move()
  })
 }
 const seen=new Set()
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting,intersectionRatio} of entries){
   const orbit=target.classList.contains('skillScope')
   if(!isIntersecting||intersectionRatio<.22){
    if(orbit){cancelAnimationFrame(frames.get(target));seen.delete(target)}
   }else if(!seen.has(target)){
    seen.add(target)
    controllers.get(target)?.()
    if(!orbit)observer.unobserve(target)
   }
  }
 },{threshold:[0,.22]})
 controllers.forEach((fn,target)=>observer.observe(target))
 return ()=>{observer.disconnect();controllers.clear();frames.forEach(n=>cancelAnimationFrame(n))}
}
export {toolkit,bindSkills,profile,plane,animateLower}

