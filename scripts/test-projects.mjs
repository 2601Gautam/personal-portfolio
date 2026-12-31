import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {demo,scene} from '../public/projects.js'
import {learn,withDocs} from '../public/docs.js'
import {knowledge} from '../public/guide.js'
import {valid} from '../public/validation.js'
import {askProvider} from '../groq.mjs'
import {example,trend,series,valuesFor,renderQuery,record} from '../public/examples.js'
import {upgrade,skills} from '../public/skills.js'
import {toolkit,plane,profile} from '../public/lower.js'
const data=JSON.parse(readFileSync('public/content.json'))
assert(valid(data))
const work=data.sections.find(s=>s.type==='work')
assert.equal(work.layout,'Stack')
const {projects,respond}=knowledge(data)
const get=type=>data.sections.find(s=>s.type===type)
assert.equal(projects.length,3)
for(const name of [...get('hero').skillList.split(','),...get('skills').items.flatMap(r=>r.text.split(',')),...projects.flatMap(p=>p.tags.split(','))]){
 const link=learn(name.trim())
 assert.match(link,/href="https:/,name)
 assert.match(link,/target="_blank" rel="noopener noreferrer"/)
}
assert.equal((withDocs('JavaScript, Java, C++, Node.js and AWS SQS.').match(/<a /g)||[]).length,5)

assert.equal(withDocs('JavaBeans <script>'),'JavaBeans &lt;script&gt;')

assert.match(skills(get('hero')),/Java/)
assert.match(toolkit(get('skills')),/PostgreSQL/)
assert.match(plane(get('contact')),/paper plane/)
assert.match(profile(get('about'),()=>''),/Knight/)
const older=structuredClone(data)
older.settings.edition='4'
older.sections.find(s=>s.type==='about').items=older.sections.find(s=>s.type==='skills').items
older.sections=older.sections.filter(s=>s.type!=='skills')
upgrade(older,get('hero'),data)
assert.ok(valid(older))
assert.equal(older.sections.filter(s=>s.type==='skills').length,1)
assert.match(respond('How does search work?').body,/Reciprocal Rank Fusion/)
assert.match(respond('what is his CPI?').body,/8.23/)
assert.match(respond('LeetCode achievements').body,/50\+/)
assert.match(respond('Why hire him?').body,/recovery/i)
assert.match(respond('tell me about his skills').body,/PostgreSQL/)
assert.match(respond('compare RepoMind and InsightStox').body,/InsightStox/)
assert.match(respond('how does InsightStox isolate memory?').body,/separate/)
assert.match(respond('why BCNF?').body,/25/)
assert.equal(respond('what is his favorite pizza?').unknown,true)
const question=respond('Interview question',projects[1])
assert(question.quiz)
assert.match(respond('Show answer',question.project,question).body,/chats/)
const follow=respond('What if a worker crashes?',projects[0])
assert.match(follow.body,/simulated/)
assert.notEqual(respond('Tell me more',follow.project,follow).body,follow.body)
assert.match(example(projects[2]),/S99/)
assert.match(record(104,'S12',25),/104/)
assert.match(renderQuery(1),/Cart.java/)
for(const i of series.keys()){
 const pts=valuesFor(i)
 assert.equal(pts.at(-1)[0],460)
 assert(pts.flat().every(Number.isFinite))
 assert.doesNotMatch(trend(i,'check'),/NaN|undefined/)
}
for(const p of projects){
 assert.doesNotMatch(example(p),/enlarge|Expand demo|Play|Stop/)
 assert.match(example({...p,title:'<script>'}),/&lt;script&gt;/)
 for(const q of p.guidePrompts.split('|'))assert(!respond(q,p).unknown,q)
}
for(const project of projects){
 const html=demo(project)
 assert.match(html,/Try it/)
 assert.doesNotMatch(html,/\b(?:Play|Pause|Stop)\b/)
 assert.match(demo({...project,title:'<script>'}),/&lt;script&gt;/)
 assert.equal(respond('Explain '+project.title).project.index,project.index)
 assert.equal(respond('Tech stack',project).body,project.title+' — '+project.tags)
 for(let step=0;step<5;step++){
  const svg=scene(project.art,step,0)
  assert.match(svg,/<svg/)
  assert.doesNotMatch(svg,/NaN|undefined/)
 }
}
assert.match(scene('Schema',4,1),/Trade blocked/)
assert.match(scene('Schema',4,0),/Trade saved/)
assert.match(scene('Retrieval',4,1),/85%/)
assert.match(scene('Routing',0,2),/16%/)
assert.match(respond('How does worker recovery work?').body,/leases/)
assert.match(respond('Are you available?').body,/2027/)
assert.match(respond('What is your LeetCode rating?').body,/1,867/)
assert.match(respond('hii').body,/Hello/)
work.items[1].hidden=true
assert.equal(knowledge(data).projects.length,2)
assert.doesNotMatch(knowledge(data).respond('Compare the projects').body,/InsightStox/)
const input={question:'How does RepoMind work?'}
assert.equal((await askProvider({},input,data,'test')).status,503)
let body
const res=await askProvider({GROQ_API_KEY:'test-secret'},input,data,'test',async (url,req)=>{
 body=req.body
 return Response.json({choices:[{message:{content:'Mock answer'}}]})
})
assert.equal(res.answer,'Mock answer')
assert.doesNotMatch(body,/test-secret|InsightStox|data:image/)
assert.match(body,/RepoMind/)
assert.equal(JSON.parse(body).model,'openai/gpt-oss-120b')
const missing=await askProvider({GROQ_API_KEY:'test-secret'},input,data,'test',async()=>Response.json({error:{code:'model_not_found'}},{status:404}))
assert.equal(missing.code,'model_unavailable')
console.log('PASS project scenes, interactions, guide context, hidden data and optional provider fallback')
