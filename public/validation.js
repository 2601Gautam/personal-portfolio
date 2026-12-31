export function valid(d){
 if(!d||!d.settings||!Array.isArray(d.sections)||!d.sections.some(s=>s&&!s.hidden))return false
 if(new TextEncoder().encode(JSON.stringify(d)).length>1800000)return false
 const ids=new Set()
 const strings=o=>o&&typeof o==='object'&&Object.entries(o).every(([k,v])=>{
  if(k==='items')return Array.isArray(v)
  if(['hidden','period'].includes(k))return typeof v==='boolean'
  if(typeof v!=='string')return false
  if(['paper','ink','accent','metal'].includes(k))return /^#[a-f0-9]{6}$/i.test(v)
  if(['resume','target','link','url','live','allUrl','image'].includes(k)&&v)return /^(https?:\/\/[^\s]+|mailto:[^\s]+|#[\w-]+|\/[\w.-]+)$/i.test(v)||(k==='image'&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(v))
  return v.length<=15000
 })
 if(!strings(d.settings)||!['ink','paper','accent'].every(k=>d.settings[k]))return false
 return d.sections.every(s=>{
  if(!strings(s)||!['hero','work','skills','about','contact','custom'].includes(s.type)||!s.id||ids.has(s.id)||!/^[-a-z0-9]+$/i.test(s.id))return false
  ids.add(s.id)
  if(s.type==='hero'&&!s.metal)return false
  return !['skills','contact','work','about'].includes(s.type)||(s.type==='about'&&s.items===undefined)||(Array.isArray(s.items)&&s.items.every(i=>strings(i)&&(s.type!=='work'||typeof i.tags==='string')))
 })
}
