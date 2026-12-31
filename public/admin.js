import {upgrade} from './skills.js'
import {render,readPage,esc} from './portfolio.js'
const $=s=>document.querySelector(s)
const panel=$('#controls'),status=$('#status'),form=$('form')
const session=await fetch('/api/session').then(r=>r.json())
async function post(action,payload={}){
 const r=await fetch('/api/'+action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
 const result=await r.json()
 if(!r.ok)throw Error(result.error||'Could not save')
 return result
}
let doc,base,version,focus='',sub=null,undo=[],redo=[],timer,source,template,group,busy=false
const title=x=>x.title?.replaceAll('\n',' ')||x.type||'Untitled'
const selected=()=>doc.sections.find(s=>s.id===focus)
const active=()=>focus==='settings'?doc.settings:sub===null?selected():selected().items[sub]
const snapshot=()=>JSON.stringify(doc)
function refresh(){
 const changed=base!==snapshot()
 $('#publish').disabled=busy||!changed
 $('#undo').disabled=!undo.length||busy;$('#redo').disabled=!redo.length||busy
 status.textContent=changed?'Unpublished changes':'Up to date'
}
function remember(key){
 if(!key||key!==group){undo.push(snapshot());if(undo.length>35)undo.shift()}
 group=key;redo=[]
}
function preview(){clearTimeout(timer);render(doc,true);refresh()}
function rebuild(){group=null;controls();preview()}
function show(id='',i=null){
 focus=id;sub=i;group=null;controls();$('aside').scrollTop=0
 if(id){const el=document.getElementById(id);if(i!==null&&selected()?.type==='work'&&!selected().items[i].hidden)el.querySelectorAll('.jump')[selected().items.slice(0,i).filter(p=>!p.hidden).length]?.scrollIntoView({block:'start'});else if(el&&id!=='settings')el.scrollIntoView({block:'start'});else $('#preview').scrollTop=0}
}
const choices={cursor:['Ink','Pearl','Edge','Pixel','System'],flight:['On','Off'],skillMotion:['Roll','Type','Static'],guide:['On','Off'],font:['Sans','Serif','Humanist'],position:['Right','Left'],layout:['Stack','List'],art:['Retrieval','Routing','Schema','Notes']}
const names={cursor:'Desktop cursor',guideNotes:'Guide facts (keywords | answer, one per line)',guidePrompts:'Guide suggestions, separated by |',fullName:'Full name for the guide',contestDetail:'Contest history for the guide',flight:'Paper plane animation',profileLabel:'Profile label',skillMotion:'Skills animation',skillList:'Skills, separated by commas',skillLead:'Text before skills',pageTitle:'Browser title',logo:'Header name',burst:'Wave button',greeting:'Robot greeting',guide:'Floating guide',guideTitle:'Guide name',answers:'Custom answers (keywords | answer, one per line)',resumeLabel:'Résumé button',resume:'Résumé link',paper:'Background',ink:'Text color',accent:'Accent color',nav:'Navigation label (blank hides link)',role:'Role',text:'Description',primary:'Primary button',target:'Primary link',secondary:'Second button',link:'Second link',metal:'3D color',form:'3D shape',finish:'Surface',hint:'Interaction hint',period:'Accent dot after name',image:'Image URL',alt:'Image description',position:'Artwork position',more:'Details label',code:'Source link label',demo:'Demo label',allLabel:'All projects label',allUrl:'All projects URL',tags:'Tools, separated by commas',details:'Project details',live:'Demo URL',url:'Link URL',art:'Interactive example',back:'Back to top label',menu:'Menu label',copy:'Copy button label',copied:'Copy confirmation'}
function field(k,v){
 const name=esc(k==='text'&&selected()?.type==='skills'&&sub!==null?'Skills, separated by commas':names[k]||k[0].toUpperCase()+k.slice(1)),attr=' data-key="'+k+'"'
 if(typeof v==='boolean')return '<label><input type="checkbox"'+attr+(v?' checked':'')+'>'+name+'</label>'
 let input
 if(choices[k])input='<select'+attr+'>'+choices[k].map(x=>'<option'+(x===v?' selected':'')+'>'+x+'</option>').join('')+'</select>'
 else if(['text','details','title','answers','welcome','guideNotes'].includes(k))input='<textarea rows="'+(k==='title'?2:5)+'"'+attr+'>'+esc(v)+'</textarea>'
 else input='<input type="'+(['metal','paper','accent','ink'].includes(k)?'color':'text')+'"'+attr+' value="'+esc(k==='image'&&v.startsWith('data:')?'':v)+'">'
 return '<label>'+name+input+'</label>'+(k==='image'?'<label class="upload">Upload image<input hidden id="upload" type="file" accept="image/png,image/jpeg,image/webp"></label>'+(v?' <button data-do="clear">Clear image</button>':''):'')
}
function row(x,i){
 const label=esc(title(x))
 return '<div class="row '+(x.hidden?'dim':'')+'" data-row="'+i+'" draggable="true"><span class="handle" aria-hidden="true">⠿</span><button class="open" data-do="edit">'+label+'</button><button data-do="up" aria-label="Move up">↑</button><button data-do="down" aria-label="Move down">↓</button><button data-do="hide">'+(x.hidden?'Show':'Hide')+'</button></div>'
}
const list=()=>focus?selected().items:doc.sections
function controls(){
 if(!focus){
 panel.innerHTML='<h2>Page layout</h2><p>Drag rows to reorder. Select a section here or on the page to edit it.</p><button data-do="settings">Header, theme & guide</button><h3>Sections</h3>'+doc.sections.map(row).join('')+'<div class="pair"><select id="kind" aria-label="Section type"><option value="custom">Text & image</option><option value="work">Projects</option><option value="skills">Skills</option><option value="about">About & LeetCode</option><option value="contact">Contact</option><option value="hero">Introduction</option></select><button data-do="addSection">Add section</button></div><h3>Backups</h3><div class="buttons"><button data-do="export">Export draft</button><label class="upload">Import JSON<input type="file" hidden id="import" accept=".json"></label></div><button data-do="reset">Restore original layout</button>'
 }else{
 const o=active(),items=o.items
 panel.innerHTML='<button data-do="back">'+(sub===null?'All sections':'Back to section')+'</button><h2>'+esc(focus==='settings'?'Site settings':title(o))+'</h2>'+(focus!=='settings'&&sub===null?'<div class="small">Section link #'+esc(focus)+'</div>':'')+(items?'<h3>Items</h3>'+items.map(row).join('')+'<button data-do="addItem">Add item</button>':'')+Object.keys(o).filter(k=>!['hidden','items','id','type','edition','location','hint'].includes(k)).map(k=>field(k,o[k])).join('')+(focus!=='settings'?'<div class="rowActions"><button data-do="duplicate">Duplicate</button><button class="danger" data-do="remove">Remove</button></div>':'')
 }
}
function move(i,j){
 const a=list()
 if(i===j||j<0||j>=a.length)return
 remember();a.splice(j,0,a.splice(i,1)[0]);rebuild()
}
panel.ondragstart=e=>{const r=e.target.closest('.row');if(!r)return;source=Number(r.dataset.row);e.dataTransfer.setData('text/plain',String(source));e.dataTransfer.effectAllowed='move'}
panel.ondragover=e=>{const r=e.target.closest('.row');if(!r||source==null)return;e.preventDefault();panel.querySelector('.over')?.classList.remove('over');r.classList.add('over')}
panel.ondragend=()=>{source=null;panel.querySelector('.over')?.classList.remove('over')}
panel.ondrop=e=>{e.preventDefault();const r=e.target.closest('.row');if(r&&source!=null)move(source,Number(r.dataset.row));panel.ondragend()}
panel.onpointerdown=e=>{
 if(e.pointerType==='mouse'||!e.target.closest('.handle'))return
 const i=Number(e.target.closest('.row').dataset.row);panel.setPointerCapture(e.pointerId)
 panel.onpointermove=ev=>{panel.querySelector('.over')?.classList.remove('over');document.elementFromPoint(ev.clientX,ev.clientY)?.closest('.row')?.classList.add('over')}
 panel.onpointerup=()=>{const r=panel.querySelector('.over');if(r)move(i,Number(r.dataset.row));panel.onpointermove=null;panel.onpointerup=null;panel.ondragend()}
}
panel.oninput=e=>{
 const k=e.target.dataset.key;if(!k)return
 remember(k);active()[k]=e.target.type==='checkbox'?e.target.checked:e.target.value
 clearTimeout(timer);timer=setTimeout(preview,240);refresh()
}
panel.onchange=async e=>{
 group=null
 const f=e.target.files?.[0];if(!f)return
 try{
 if(e.target.id==='upload'){
 const o=active(),bitmap=await createImageBitmap(f),scale=Math.min(1,1200/bitmap.width,1200/bitmap.height)
 let c=document.createElement('canvas');c.width=bitmap.width*scale;c.height=bitmap.height*scale;c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close()
 remember();o.image=c.toDataURL('image/webp',.82);rebuild()
 }else if(e.target.id==='import'){
 const d=JSON.parse(await f.text())
 const {valid}=await import('./validation.js')
 if(!valid(d))throw Error('Invalid portfolio file.')
 remember();doc=upgrade(d,template.sections.find(s=>s.type==='hero'),template);focus='';sub=null;rebuild()
 }
 }catch(err){status.textContent=err.message}
}
const uid=()=>'section-'+crypto.randomUUID().slice(0,8)
panel.onclick=e=>{
 const action=e.target.closest('[data-do]')?.dataset.do;if(!action)return
 const i=Number(e.target.closest('.row')?.dataset.row)
 if(action==='back')return show(sub===null?'':focus)
 if(action==='settings')return show('settings')
 if(action==='edit')return focus?show(focus,i):show(doc.sections[i].id)
 if(action==='up'||action==='down')return move(i,i+(action==='up'?-1:1))
 if(action==='export'){
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([snapshot()],{type:'application/json'}));a.download='portfolio.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
 }
 remember()
 if(action==='reset'){doc=structuredClone(template);focus='';sub=null}
 if(action==='hide'){const o=list()[i];o.hidden=!o.hidden}
 if(action==='clear')active().image=''
 if(action==='addSection'){
 let type=$('#kind').value
 const o=structuredClone(template.sections.find(x=>x.type===type)||{type:'custom',nav:'',title:'New section',text:'',image:'',alt:'',primary:'',target:''})
 o.id=uid();o.nav='';doc.sections.push(o);focus=o.id
 }
 if(action==='addItem'){
 const o=structuredClone(template.sections.find(x=>x.type===selected().type).items?.[0]||{title:'',text:''})
 Object.keys(o).forEach(k=>{o[k]=k==='art'?'Notes':''});o.title='New item';sub=selected().items.push(o)-1
 }
 if(action==='duplicate'||action==='remove'){
 const a=sub===null?doc.sections:list(),idx=a.indexOf(active())
 if(action==='duplicate'){
 const x=structuredClone(active());x.title+=' copy'
 if(sub===null){x.id=uid();x.nav='';focus=x.id}else sub++
 a.splice(idx+1,0,x)
 }else{a.splice(idx,1);if(sub===null)focus='';sub=null}
 }
 rebuild();if(action!=='hide')$('aside').scrollTop=0
}
function history(from,to){if(!from.length)return;to.push(snapshot());doc=JSON.parse(from.pop());focus='';sub=null;rebuild()}
$('#undo').onclick=()=>history(undo,redo);$('#redo').onclick=()=>history(redo,undo)
$('#site').addEventListener('click',e=>{
 if(e.target.closest('button,canvas,summary,.tour,.example,.switcher')||$('#studio').classList.contains('full')||e.target.closest('canvas'))return
 const id=e.target.closest('[data-edit]')?.dataset.edit
 if(id){e.preventDefault();e.stopPropagation();show(id)}
},true)
$('#view').onclick=()=>{const full=$('#studio').classList.toggle('full');$('#view').textContent=full?'Edit':'Preview';preview()}
$('#publish').onclick=async()=>{
 const data=structuredClone(doc)
 busy=true;refresh();status.textContent='Saving…'
 try{
 const saved=await post('content',{data,version});version=saved.version;base=JSON.stringify(data)
 if('BroadcastChannel' in window){const c=new BroadcastChannel('portfolio');c.postMessage('update');c.close()}
 busy=false;refresh();if(snapshot()===base)status.textContent='Published'
 }catch(err){busy=false;refresh();status.textContent=err.message}
}
$('#logout').onclick=async()=>{
 if(base!==snapshot()&&!confirm('Discard unpublished changes and sign out?'))return
 if(session.hosted){base=snapshot();location.assign('/signout-with-chatgpt?return_to=/');return}
 await post('logout');base=snapshot();location.reload()
}
async function start(){
 const page=await readPage();doc=page.data;version=page.version;base=snapshot()
 template=await fetch('/content.json').then(r=>r.json())
 $('#login').hidden=true;$('#studio').hidden=false;rebuild()
 addEventListener('beforeunload',e=>{if(base!==snapshot()){e.preventDefault();e.returnValue=true}})
}
if(session.configured===false)document.querySelector('form p').textContent='Configure the admin password and Redis in Vercel, then redeploy.';else if(session.ok)await start()
else if(session.hosted){
 $('form p').textContent='Sign in with the account that owns this portfolio.'
 $('#credentials').outerHTML='<a href="/signin-with-chatgpt?return_to=/admin" target="_top">Sign in with ChatGPT</a>'
}else{
 $('#credentials').hidden=false
 $('form p').textContent=session.setup?'Create a password for this local portfolio. Use at least 12 characters.':'Sign in to edit your portfolio.'
 $('form input').autocomplete=session.setup?'new-password':'current-password'
 $('form button').textContent=session.setup?'Create password':'Sign in'
 form.onsubmit=async e=>{
 e.preventDefault();$('form button').disabled=true
 try{await post(session.setup?'setup':'login',{password:form.elements.password.value});form.reset();await start()}
 catch(err){$('output').textContent=err.message}
 finally{$('form button').disabled=false}
 }
}
