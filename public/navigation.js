import {esc} from './text.js'
const symbol=(key)=>`<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"><path d="${{
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
 menu:'M3 8h18M9 16h12',go:'M20 5v10H5m5-5-5 5 5 5',
 hero:'M3 11 12 3l9 8v10h-6v-7H9v7H3Z',
 work:'M3 4h7v7H3ZM14 4h7v7h-7ZM3 15h7v6H3ZM14 15h7v6h-7Z',
 skills:'M3 7l9-5 9 5-9 5-9-5ZM3 12l9 5 9-5M3 17l9 5 9-5',about:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2c0-7 16-7 16 0v2',
 contact:'M3 5h18v14H3ZM3 6l9 7 9-7',
 custom:'M4 7h16M4 12h10M4 17h13',project:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',
 external:'M6 18 18 6M7 6h11v11'
 }[key]}"/></svg>`
function tools(label){
 return `<button type="button" class="themeToggle" aria-label="Light mode" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/></g><path class="moon" d="M20.7 14.5A9.1 9.1 0 0 1 9.5 3.3a9.1 9.1 0 1 0 11.2 11.2Z"/></svg></button><button type="button" class="quickJump" aria-label="${esc(label||'Menu')}" aria-haspopup="dialog" title="Search sections and projects (Ctrl + K)"><span>${symbol('search')}<kbd>Ctrl K</kbd></span><span>${symbol('menu')}</span></button>`
}
function logo(name){
 return `<a class="logo" href="#site" aria-label="${esc(name)}"><svg class="brandBot" viewBox="0 0 40 40" width="38" height="38" fill="none" aria-hidden="true"><g transform="rotate(-8 20 22)"><path d="M20 12V7" stroke="currentColor" stroke-width="2.2"/><circle cx="20" cy="5" r="2.8" fill="currentColor"/><rect x="1" y="18" width="38" height="10" rx="4" fill="currentColor"/><rect class="headCover" x="4" y="10" width="32" height="25" rx="12"/><rect class="visor" x="7.3" y="13.5" width="25.4" height="18" rx="8.8"/><path class="brandEyes" d="M15.5 20v5m9-5v5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></g></svg>${esc(name)}</a>`
}
function shortcuts(links,children,entries,go){
 const list=entries.filter(e=>e.type==='project')
 const work=links.find(link=>children.some(s=>s.classList.contains('work')&&link.hash==='#'+s.id))
 if(!list.length||!work)return ()=>{}
 const group=document.createElement('div')
 group.className='jumpGroup'
 group.innerHTML=`<button class="showIndex" aria-expanded="false" aria-label="Choose a project" aria-controls="projectIndex"><svg aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"><path d="m4 6 4 4 4-4"/></svg></button><div id="projectIndex" hidden>${list.map((e,i)=>`<button><small>${String(i+1).padStart(2,'0')}</small><span>${esc(e.title)}</span>${symbol('external')}</button>`).join('')}</div>`
 work.after(group)
 const button=group.firstChild,panel=group.lastChild
 function set(show){
  button.setAttribute('aria-expanded',show)
  panel.hidden=!show
 }
 button.onclick=()=>set(panel.hidden)
 work.onkeydown=e=>{
  if(e.key==='ArrowDown'){e.preventDefault();set(true);panel.firstChild.focus()}
 }
 group.onkeydown=e=>{
  if(e.key==='Escape'){set(false);button.focus();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault();set(true)
  const i=[...panel.children].indexOf(document.activeElement)
  const j=i<0?(e.key==='ArrowDown'?0:list.length-1):(i+(e.key==='ArrowDown'?1:-1)+list.length)%list.length
  panel.children[j].focus()
 }
 ;[...panel.children].forEach((b,i)=>b.onclick=()=>{set(false);go(list[i])})
 const dismiss=e=>{if(!panel.hidden&&!group.contains(e.target))set(false)}
 const close=()=>set(false)
 document.addEventListener('pointerdown',dismiss)
 document.addEventListener('focusin',dismiss)
 window.addEventListener('resize',close)
 return ()=>{document.removeEventListener('pointerdown',dismiss);document.removeEventListener('focusin',dismiss);window.removeEventListener('resize',close)}
}
function navigation(site,sections,editing){
 const root=editing?site.closest('#preview'):window
 const header=site.querySelector('.mast'),nav=header.querySelector('nav'),open=header.querySelector('.quickJump')
 if(/Mac|iPhone|iPad/.test(navigator.platform))open.querySelector('kbd').textContent='⌘ K'
 const toggle=header.querySelector('.themeToggle')
 const host=editing?site:document.documentElement
 function appearance(light){
  host.dataset.theme=light?'light':'dark'
  toggle.setAttribute('aria-pressed',String(light))
  toggle.title=light?'Switch to dark mode':'Switch to light mode'
 }
 appearance(host.dataset.theme==='light')
 toggle.onclick=()=>{
  appearance(host.dataset.theme!=='light')
  if(!editing)try{localStorage.setItem('portfolioAppearance',host.dataset.theme)}catch{}
 }
 const links=[...nav.querySelectorAll('a')]
 const children=[...site.querySelectorAll('main>section')]
 const entries=[]
 const add=(title,type,target,keywords='',kind='Section')=>entries.push({title,type,target,keywords,kind})
 children.forEach((section,i)=>{
  const s=sections[i]
  if(s.nav)add(s.nav,s.type,section,[s.title,s.role,s.skillList,s.skills,...(s.type==='skills'?s.items.filter(o=>!o.hidden).map(o=>o.text):[])].join(' '))
  if(s.type==='work'){
   const targets=section.querySelectorAll('.jump')
   s.items.filter(p=>!p.hidden).forEach((p,j)=>add(p.title,'project',targets[j],p.tags+' '+p.category,'Project'))
  }
 })
 const resume=header.querySelector('.resume')
 if(resume)add(resume.textContent,'external',resume,'resume cv','PDF')
 const disposeIndex=shortcuts(links,children,entries,go)
 const track=document.createElement('i')
 track.setAttribute('aria-hidden','true');nav.prepend(track)
 let current=null,frame=0
 function mark(el){
  if(!el||!el.offsetWidth){track.style.opacity=0;return}
  track.style.opacity=1
  track.style.width=el.offsetWidth+'px'
  track.style.transform='translateX('+el.offsetLeft+'px)'
 }
 for(const l of links){
  l.onpointerenter=()=>mark(l)
  l.onfocus=()=>mark(l)
  l.onblur=()=>mark(current)
 }
 nav.onpointerleave=()=>mark(current)
 function paint(){
  frame=0
  const view=editing?root:document.documentElement
  const top=editing?root.getBoundingClientRect().top:0
  const height=view.clientHeight
  const end=view.scrollHeight-height
  const pos=editing?root.scrollTop:window.scrollY
  header.classList.toggle('raised',pos>14)
  header.style.setProperty('--read',String(end>0?Math.min(1,Math.max(0,pos/end)):0))
  const displayed=children.filter(s=>links.some(a=>a.hash==='#'+s.id))
  let section=displayed.findLast(s=>s.getBoundingClientRect().top-top<=Math.max(86,height*.30))||displayed[0]
  if(end>1&&pos>=end-2)section=displayed.at(-1)
  const selected=links.find(l=>l.hash==='#'+section?.id)
  if(selected!==current){
   current=selected
   for(const l of links)if(l===selected)l.setAttribute('aria-current','location');else l.removeAttribute('aria-current')
   mark(current)
  }
 }
 const queue=()=>{if(!frame)frame=requestAnimationFrame(paint)}
 function measure(){
  header.classList.remove('condensed')
  const available=header.clientWidth-2*Math.max(header.firstElementChild.offsetWidth,header.lastElementChild.offsetWidth)-32
  header.classList.toggle('condensed',!links.length||nav.scrollWidth>available)
  mark(current);queue()
 }
 const ro=new ResizeObserver(measure)
 ro.observe(header);ro.observe(site)
 root.addEventListener('scroll',queue,{passive:true})
 window.addEventListener('resize',measure)
 paint();measure()
 // A single menu for pointer, keyboard and compact layouts.
 const dialog=document.createElement('dialog')
 dialog.className='switcher'
 dialog.setAttribute('aria-label','Quick navigation')
 dialog.innerHTML=`<div class="jumpField">${symbol('search')}<input type="search" role="combobox" aria-label="Search sections and projects" aria-expanded="true" aria-autocomplete="list" aria-controls="jumpList" autocomplete="off" placeholder="Search sections or projects" autofocus><button aria-label="Close menu">Esc</button></div><div id="jumpList" role="listbox" aria-label="Destinations"></div><div class="jumpHint"><span>↑ ↓ &nbsp; Navigate</span><span>↵ &nbsp; Open</span><span>Esc &nbsp; Close</span></div>`
 site.appendChild(dialog)
 const field=dialog.querySelector('input'),results=dialog.querySelector('#jumpList')
 let rows=[],index=0
 function highlight(j,scroll=false){
  if(!rows.length){field.removeAttribute('aria-activedescendant');return}
  index=(j+rows.length)%rows.length
  for(const [k,el] of [...results.children].entries())el.setAttribute('aria-selected',String(index===k))
  const selected=results.children[index]
  field.setAttribute('aria-activedescendant',selected.id)
  if(scroll)selected.scrollIntoView({block:'nearest',behavior:'instant'})
 }
 function choose(j){
  if(!rows[j])return
  dialog.close()
  go(rows[j])
 }
 function go(entry){
  if(entry.target===resume){resume.click();return}
  const focus=entry.type==='project'?entry.target.nextElementSibling:entry.target
  focus.setAttribute('tabindex','-1')
  focus.focus({preventScroll:true})
  focus.addEventListener('blur',()=>focus.removeAttribute('tabindex'),{once:true})
  entry.target.scrollIntoView({block:'start',behavior:editing?'instant':'auto'})
 }
 function list(){
  const words=field.value.toLowerCase().trim().split(/\s+/)
  rows=entries.filter(e=>words.every(q=>[e.title,e.keywords,e.kind].join(' ').toLowerCase().includes(q)))
  if(field.value.trim())rows.sort((a,b)=>Number(b.type==='project')-Number(a.type==='project'))
  results.innerHTML=rows.map((e,i)=>`<div role="option" id="jump-${i}">${symbol(e.type)}<span>${esc(e.title)}</span><small>${esc(e.kind)}</small>${symbol('go')}</div>`).join('')||'<p>No results. Try a project name or skill.</p>'
  ;[...results.children].forEach((row,j)=>{
   row.onpointermove=()=>{if(j!==index)highlight(j)}
   row.onclick=()=>choose(j)
  })
  results.scrollTop=0;highlight(0)
 }
 function launch(){
  if(dialog.open){dialog.close();return}
  if(document.querySelector('dialog[open]'))return
  field.value='';list()
  dialog.showModal();field.focus({preventScroll:true})
 }
 field.oninput=list
 dialog.querySelector('button').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
 field.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();highlight(index+(e.key==='ArrowDown'?1:-1),true)}
  else if(e.key==='Enter'){e.preventDefault();choose(index)}
  else if(e.key==='Escape'){e.preventDefault();dialog.close()}
 }
 open.onclick=launch
 const shortcut=e=>{
  if(!e.repeat&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey){
   if(!dialog.open&&e.target.closest?.('input,textarea,select,[contenteditable=true]'))return
   if(!dialog.open&&document.querySelector('dialog[open]'))return
   e.preventDefault();launch()
  }
 }
 document.addEventListener('keydown',shortcut)
 return ()=>{disposeIndex();if(dialog.open)dialog.close();dialog.remove();ro.disconnect();cancelAnimationFrame(frame);root.removeEventListener('scroll',queue);window.removeEventListener('resize',measure);document.removeEventListener('keydown',shortcut)}
}
export {tools,navigation,logo}
