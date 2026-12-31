const clean=v=>String(v||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9+]+/g,' ').trim()
function facts(value){
 return (value||'').split('\n').flatMap(line=>{
  const i=line.indexOf('|')
  if(i<1||!line.slice(i+1).trim())return []
  return [{words:line.slice(0,i).split(',').map(clean).filter(Boolean),text:line.slice(i+1).trim()}]
 })
}
function score(q,entry){
 return entry.words.reduce((n,k)=>(' '+q+' ').includes(' '+k+' ')?n+1+Math.min(3,k.length/12)+k.split(' ').length:n,0)
}
function match(q,entries){
 return entries.map(e=>[e,score(q,e)]).filter(pair=>pair[1]>0).sort((a,b)=>b[1]-a[1])[0]?.[0]
}
const main=['30-second intro','Best project','Surprise me']
function knowledge(data){
 const sections=data.sections.filter(s=>!s.hidden),get=t=>sections.find(s=>s.type===t)
 const a=data.settings,about=get('about'),skills=get('skills')||(about?.items?.length?about:null),contact=get('contact'),hero=get('hero')
 const name=hero?.title?.replace(/\s+/g,' ').trim()||a.logo||'Gautam'
 const projects=sections.filter(s=>s.type==='work').flatMap(s=>s.items.filter(p=>!p.hidden).map((p,i)=>({...p,section:s.id,index:i})))
 const notes=projects.flatMap(p=>facts(p.guideNotes).map(n=>({...n,p})))
 const professional=facts(skills?.guideNotes),education=facts(about?.guideNotes)
 const tech=skills?.items.filter(s=>!s.hidden)||[]
 const topicList=p=>(p?.guidePrompts||'').split('|').map(v=>v.trim()).filter(Boolean)
 const bio=()=>[hero?.text?.replace(/^I’m /,'He’s ').replace(/^I build /,'He builds '),about?.education].filter(Boolean).join('\n')
 const answer=(body,s,suggestions=main,extra={})=>({body,section:s?.id,suggestions,...extra})
 const story=(p,body,suggestions=[])=>answer(body,null,[...new Set([...suggestions,...topicList(p),'Tech stack','All projects'])].slice(0,3),{section:p.section,index:p.index,project:p})
 const profileUrl=(title,url)=>url?[{title,url}]:[]
 let surprise=0
 function respond(question,current=null,previous=null){
  const q=clean(question),has=r=>r.test(q)
  const custom=match(q,facts(a.answers))
  if(custom)return answer(custom.text)
  const specific=projects.filter(p=>clean(p.title)&&q.replaceAll(' ','').includes(clean(p.title).replaceAll(' ','')))
  const prior=projects.find(p=>p.section===current?.section&&p.index===current?.index)
  const first=projects.find(p=>p.art==='Retrieval')||projects[0]
  const more=has(/^(and |ok |yes )?(tell me |explain |give me |show me |go )?(a bit |even )?(more|deeper|details|more details|next|why|how|continue|elaborate|in detail|more about it|detail me|tell me more)$/)
  if(has(/^(hi+|h+i+|hello+|hey+|namaste|help|yo+|hi there|hello there|good morning|good evening)( gautam| bot| buddy| bro)?$/))return answer('Hello! Want to see how '+name+' handles a worker crash, or would you like a quick introduction?',null,['30-second intro','Worker recovery','Surprise me'])
  if(has(/^(thanks|thank you|cool|nice|great|awesome|perfect|ok|okay)( a lot| bro)?$/))return answer('You’re welcome! I can take you through a project or help you get in touch.',null,['All projects','Contact','Résumé'])
  if(has(/^(who are you|what are you|what can you do|are you a bot|your name)$/))return answer(`I’m ${name}’s portfolio guide. I can explain a design decision, find a project by technology, or give you a question to ask him in an interview.`)
  if(has(/\b(age|birthday|dob|salary|religion|dating|girlfriend|boyfriend|password|secret|api key|home address|personal number|parents|family|married|hobbies|phone|mobile number|whatsapp|private)\b/))return answer(`I don’t have that detail to share. I can point you to ${name}’s professional contact links.`,contact,['Contact','Education','Skills'])
  if(has(/surprise|fun fact|interesting fact|impress me|random fact|something interesting|didn t know|wow me/)&&notes.length){
   const options=notes.filter(n=>/\d/.test(n.text)),pool=options.length?options:notes
   const n=pool[surprise++%pool.length]
   return story(n.p,`${n.p.title} · A detail worth asking about\n\n${n.text}`,['Interview question','Tell me more'])
  }
  if(first&&has(/\b(interview question|quiz|quiz me|test me|challenge me|ask him|ask me|interview him)\b/)){
   const p=specific[0]||prior||first
   const problem={Retrieval:'A worker loses its database lease, then wakes up just as another worker finishes. How do you keep the old result from winning?',Routing:'Two chats ask “what about this one?” at the same time. How do you keep their context separate?',Schema:'A user enters a trade for an unknown security. Where should that validation happen?'}[p.art]
   return {...story(p,`${p.title} · Interview question\n\n${problem||'Which design decision would you revisit, and how would you test it?'}`,['Show answer','Tech stack']),quiz:true}
  }
  if(prior&&previous?.quiz&&has(/answer|hint|solution|how|explain|yes|tell me/)){
   const n=match(({Retrieval:'worker crash',Routing:'thread memory',Schema:'foreign keys'})[prior.art]||'',notes.filter(n=>n.p===prior))
   return story(prior,n?.text||prior.details,['Tell me more','Tech stack'])
  }
  if(!specific.length&&has(/\b(resume|cv|curriculum vitae|download)\b/)&&!has(/summary|summarize/))return answer(`Here’s ${name}’s résumé. For a quick read, I’d start with the project results and education.`,null,['30-second intro','Education','Achievements'],{links:profileUrl(a.resumeLabel||'Résumé',a.resume)})
  if(!specific.length&&contact&&has(/availability|available|when can|start date|joining|join date|internship|interns|remote|full time|looking for|open to work|open for work|job search/))return answer(contact.text,contact,['Contact','Why hire him?','Résumé'])
  if(!specific.length&&contact&&has(/contact|reach (out|him|gautam)|get in touch|connect with|e mail|email|linkedin|linked in|social links|github profile|^github$|hire him now/)&&!has(/notification|ses|lease/)){
   const links=contact.items.filter(x=>!x.hidden&&x.url&&(!has(/github|linkedin|linked in/)||q.replaceAll(' ','').includes(clean(x.title).replaceAll(' ',''))))
   return answer(`You can reach ${name} at ${contact.email}.`+(has(/github|linkedin|linked in/)?'\n'+links.map(x=>x.url).join('\n'):''),contact,['Availability','Résumé'],{links:[...profileUrl('Email','mailto:'+contact.email),...links.filter(x=>!clean(x.title).includes('leetcode'))]})
  }
  if(about&&!specific.length&&has(/\bleet\s?code|competitive|knight|contest|achievement|solved|rating|rank\b|top percent|percentile|\bdsa\b|problem solving/)&&!has(/retrieval|repo|rrf|search/)){
   return answer([`${about.rank} on LeetCode, with a peak rating of ${about.rating}.`,about.contestDetail,`${about.solved} DSA problems solved across LeetCode and other platforms.`].filter(Boolean).join('\n\n'),about,['Education','Best project','Interview question'],{links:profileUrl('LeetCode profile',about.profile),kind:'achievement'})
  }
  if(!specific.length&&has(/\b(where is|location|based in|lives|city|country|where does|from which|based|hometown|where s)\b/)&&!has(/college|study|studying|work|project|code/)&&a.location)return answer(`${name} is based in ${a.location}.`,hero,['Education','Availability'])
  if(!specific.length&&about&&(has(/education|college|school|cpi|cgpa|gpa|marks|academic|graduat|daiict|da iict|university|degree|branch|class (10|12|x)|10th|12th|b tech|btech|studying|when did he study/)||match(q,education))){
   return answer(match(q,education)?.text||education[0]?.text||about.education,about,['Skills','Achievements','Availability'],{kind:'education'})
  }
  if(!specific.length&&has(/who is (he|gautam)|who s (he|gautam)|about (him|gautam|yourself)|introduce|30 second|quick intro|elevator pitch|background|profile summary|summari|summary|bio\b|what does (he|gautam) do|what is (he|gautam) doing|full name|^gautam( modi)?$|tell me everything|^about$|^intro$|his name|tell me about you/)){
   return answer([`${hero?.fullName||name} · ${hero?.role||'Portfolio'}`,bio(),first&&`Start with ${first.title}. ${first.text}`,contact?.text].filter(Boolean).join('\n\n'),about||hero,['Best project','Skills','Achievements'],{kind:'intro'})
  }
  if(!specific.length&&has(/hire|strongest|stand out|why (him|gautam)|recruiter|strength|fit for|pitch|special about|unique|experience|worked (at|for)|employ|career|work history/)){
   const evidence=notes.find(n=>n.p===first&&n.words.includes('worker'))
   return answer([`I’d start with how ${name} tests his work.`,evidence?`${first.title} · ${evidence.text}`:first?.details||bio(),has(/experience|history|worked|employ/)?'The public résumé describes project experience. It doesn’t list a separate employment history.':contact?.text].filter(Boolean).join('\n\n'),about,['Best project','Interview question','Contact'])
  }
  if(projects.length&&(specific.length>1||has(/compare|difference between|versus| vs /))){
   const list=specific.length>1?specific:projects
   return answer(list.map(p=>`${p.title}\n${p.text}`).join('\n\n'),list[0].section?get('work'):null,list.slice(0,3).map(p=>p.title))
  }
  if(!specific.length&&projects.length&&has(/all projects|which projects|other projects|show projects|projects|portfolio overview|what has (he|gautam) built|what did (he|gautam) build|his work|what has he made/)){
   const filtered=projects.filter(p=>p.tags.split(',').some(tag=>tag.trim().length>1&&(' '+q+' ').includes(' '+clean(tag)+' ')))
   const list=filtered.length?filtered:projects
   return answer(list.map((p,i)=>`0${i+1}   ${p.title}\n${p.text}`).join('\n\n'),get('work'),list.slice(0,3).map(p=>p.title))
  }
  if(!specific.length&&skills&&(has(/skills|toolkit|languages|technologies|what does he know|what can (he|gautam) do|good at|proficient|^stack$/)||!prior&&has(/tech stack|tools|frameworks|backend stack/)||more&&previous?.kind==='skills')){
   const subject=match(q,professional)
   return answer(subject?.text||tech.map(i=>`${i.title}\n${i.text}`).join('\n\n'),skills,['AI skills','Cloud','Testing tools'],{kind:'skills'})
  }
  if(!specific.length&&skills&&!prior&&match(q,professional)&&!has(/project|how did|how does|using|used|build|repo|which|where/)){
   return answer(match(q,professional).text,skills,['All projects','Skills','Résumé'],{kind:'skills'})
  }
  const direct=match(q,notes)
  const p=specific[0]||(prior&&match(q,notes.filter(n=>n.p===prior))?prior:direct?.p)||prior||(has(/flagship|best project|top project|recommend|favorite project|favourite project|most complex|hardest|showcase|start with|^project$|deep dive/)?first:null)
  if(p){
   const scoped=notes.filter(n=>n.p===p),detail=match(q,scoped)
   const explain=has(/simple|non technical|like i m|eli5|beginner|easy words|kid|child/)
   if(has(/tech stack|^stack$|technologies|what tools|built with|what language|frameworks/))return story(p,p.title+' — '+p.tags,['How does it work?','Tell me more'])
   if(has(/github|source code|repository link|live demo|project link|open it|show demo|try it/)){
    return {...story(p,'Take a look at '+p.title+'. '+p.text),links:[...profileUrl('Source code',p.url),...profileUrl('Live demo',p.live)]}
   }
   if(explain){
    return story(p,({Retrieval:'You open a big codebase and have no idea where to start. Ask a question in plain English. RepoMind finds the relevant code and points to the lines behind its answer.',Routing:'Ask about a portfolio and InsightStox decides where to look. It can check the holdings, estimate risk or look up news. Each conversation keeps its own history.',Schema:'Picture a ledger where every trade must belong to a real portfolio and a real security. Invest Hub makes the database check both links before saving a row.'})[p.art]||p.text,['How does it work?','Tech stack'])
   }
   if(detail&&has(/test that|test it|tested/)&&previous?.note!=null)return story(p,scoped[previous.note]?.text||detail.text)
   if(has(/benchmark|metrics|numbers|results|impact|performance gains|improve|test that|tested|test it/)&&scoped.length){
    const results=scoped.filter(n=>/%/.test(n.text))
    if(results.length)return story(p,results.map(n=>n.text).join('\n\n'),['Explain simply','Tech stack','Interview question'])
   }
   if(detail||more||has(/how (does|did|it|do)|architecture|walkthrough|process|challenge|explain it|technical|what about it|deep dive|tell me in detail/)){
    const i=detail?scoped.indexOf(detail):more?((previous?.note??-1)+1)%Math.max(1,scoped.length):0
    const n=scoped[i]
    const follow=topicList(p).filter(t=>!n||!score(clean(t),n))
    return {...story(p,n?.text||p.details||p.text,[...follow.slice(0,2),'Tell me more']),note:i}
   }
   if(specific.length||has(/flagship|best project|top project|recommend|favorite project|favourite project|most complex|hardest|showcase|start with|^project$|^explain$|about this|this project/)){
    return story(p,p.title+'\n'+p.text+'\n\n'+p.details.replace(/^I /,name+' ').replaceAll(' We ',' The team ').replaceAll(' our ',' their '))
   }
  }
  if(more&&previous?.kind==='education')return answer(education.slice(1).map(n=>n.text).join('\n')||about?.education,about,['Skills','Achievements'])
  if(more&&first)return story(first,first.details)
  return answer(`I don’t have a verified answer for that. I can explain ${name}’s work, walk through a benchmark or help you reach him.`,null,['All projects','30-second intro','Contact'],{unknown:true})
 }
 return {projects,respond,sections}
}
export {clean,knowledge}

