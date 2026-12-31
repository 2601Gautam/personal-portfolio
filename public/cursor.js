const designs={
 Ink:'M2.6 2.5Q2.6 1.1 3.65 2.1L18.5 16.1Q19.5 17.2 18 17.25L11.3 17.45 6.5 22.5Q5.4 23.6 5.15 22.1Z',
 Pearl:'M2 2V20L6.9 15.4 10.5 23.5 14 22 10.5 14H18Z',
 Edge:'M3 2.4 21 14.7 12.5 15.4 7.2 22.6Z',
 Pixel:'M2 2h2v2h2v2h2v2h2v2h2v2h2v2h2v2h-6v2h2v4H9v-2H7v-3H6v1H4v2H2Z',
 System:'M3 2v18l5-5 4 8 3-1-4-8h7Z'
}
function glyph(k){
 const dark=k==='Ink'||k==='System'
 const path=designs[k]
 return `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="26" viewBox="0 0 24 26" aria-hidden="true"><path d="${path}" fill="#000" opacity=".36" stroke="#000" stroke-linejoin="round" stroke-width="2.35" transform="translate(.35 .8)"/><path d="${path}" stroke-linejoin="${k==='Pixel'?'miter':'round'}" fill="${dark?'#151619':'#fff'}" stroke="${dark?'#fff':'#101114'}" stroke-width="${dark?1.8:1.55}"/>${k==='Edge'?'<path fill="#a6abb7" d="M5 5 12.1 14.6 7.6 20.5Z"/>':''}</svg>`
}
function cursor(site,settings,editing){
 const target=editing?site:document.body
 const query=new URLSearchParams(location.search)
 const picker=!editing&&query.get('cursor')==='pick'
 let saved,panel
 if(!editing)try{saved=localStorage.getItem('portfolioPointer')}catch{}
 function apply(k){
  const style=Object.hasOwn(designs,k)?k:'Ink'
  target.classList.toggle('customCursor',style!=='System')
  if(style==='System')target.style.removeProperty('--arrow')
  else target.style.setProperty('--arrow',`url("data:image/svg+xml,${encodeURIComponent(glyph(style))}") 3 2, auto`)
  panel?.querySelectorAll('[data-design]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.design===style)))
 }
 function done(){
  apply(saved||settings.cursor)
  panel?.remove()
  const url=new URL(location.href)
  url.searchParams.delete('cursor')
  history.replaceState(null,'',url)
 }
 if(picker){
  panel=document.createElement('div')
  panel.className='cursorChooser'
  panel.setAttribute('role','group');panel.setAttribute('aria-label','Preview pointers on this browser')
  panel.innerHTML='<div><b>Try a cursor</b><span>Saved on this browser</span><button data-close>Done</button></div><div>'+Object.keys(designs).map(k=>`<button data-design="${k}">${glyph(k)}${k}</button>`).join('')+'</div>'
  document.body.appendChild(panel)
  for(const b of panel.querySelectorAll('[data-design]')){
   b.onpointerenter=()=>apply(b.dataset.design)
   b.onfocus=()=>apply(b.dataset.design)
   b.onclick=()=>{saved=b.dataset.design;try{localStorage.setItem('portfolioPointer',saved)}catch{}apply(saved)}
  }
  panel.onpointerleave=()=>apply(saved||settings.cursor)
  panel.querySelector('[data-close]').onclick=done
 }
 apply(saved||settings.cursor)
 return ()=>{panel?.remove();target.classList.remove('customCursor');target.style.removeProperty('--arrow')}
}
export {cursor}

