import {readFileSync} from 'node:fs'
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {valid} from './public/validation.js'
import {askProvider} from './groq.mjs'

const initial=JSON.parse(readFileSync('public/content.json','utf8'))
const digest=value=>createHash('sha256').update(value).digest()
const limitScript="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n"
const publishScript="local v=redis.call('HGET',KEYS[1],'v') or '0'; if v~=ARGV[1] then return 0 end; redis.call('HSET',KEYS[1],'v',ARGV[2],'data',ARGV[3]); return 1"
const cookie='__Host-portfolio'
const attrs='; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='

export function handler(env=process.env,send=fetch){
 const password=env.ADMIN_PASSWORD
 const ready=password?.length>=12&&password.length<=200
 const configured=env.UPSTASH_REDIS_REST_URL?.startsWith('https://')&&env.UPSTASH_REDIS_REST_TOKEN
 const prefix='portfolio:v1:'
 async function redis(...args){
  if(!configured)throw Error('Storage unavailable')
  const r=await send(env.UPSTASH_REDIS_REST_URL,{method:'POST',headers:{Authorization:'Bearer '+env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},body:JSON.stringify(args),signal:AbortSignal.timeout(7000)})
  if(!r.ok)throw Error('Storage unavailable')
  const json=await r.json()
  if(json.error||!Object.hasOwn(json,'result'))throw Error('Invalid storage response')
  return json.result
 }
 async function current(){
  const [v,data]=await redis('HMGET',prefix+'page','v','data')
  return {version:Number(v||0),data:data?JSON.parse(data):initial}
 }
 return async function serve(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const reply=(status,obj)=>res.status(status).json(obj)
  const fail=(status,error)=>reply(status,{error})
  try{
   const path=req.url.split('?')[0].split('/').pop()
   const get=req.method==='GET'
   if(get&&path==='guide')return reply(200,{enabled:!!env.GROQ_API_KEY})
   if(get&&path==='content'){
    try{return reply(200,await current())}
    catch{return reply(200,{version:-1,data:initial,offline:true})}
   }
   const token=req.headers.cookie?.match(/(?:^|;\s*)__Host-portfolio=([a-f0-9]{64})(?:;|$)/)?.[1]
   const key=token&&prefix+'session:'+digest(token).toString('hex')
   const signedIn=async()=>Boolean(ready&&key&&await redis('GET',key)===digest(password+token).toString('hex'))
   if(get&&path==='session')return reply(200,{ok:await signedIn(),setup:false,configured:Boolean(ready&&configured)})
   if(req.method!=='POST'||req.headers.origin!=='https://'+req.headers.host||req.headers['content-type']?.split(';')[0]!=='application/json')return fail(403,'Invalid request')
   if(!['login','logout','content','guide'].includes(path))return fail(404,'Unknown endpoint')
   if(!configured)return fail(503,'Configure Redis in Vercel first.')
   const body=req.body
   const ip=req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown'
   const client=digest(ip).toString('hex')
   const limited=async(name,max)=>await redis('EVAL',limitScript,1,prefix+name+':'+client)>max
   if(path==='guide'){
    if(!env.GROQ_API_KEY)return fail(503,'Guide not configured')
    if(await limited('questions',12))return fail(429,'Please wait')
    const answer=await askProvider(env,body,(await current()).data,client,send)
    return reply(answer.status,answer)
   }
   if(!ready)return fail(503,'Set ADMIN_PASSWORD to 12-200 characters in Vercel.')
   if(path==='login'){
    if(await limited('attempts',8))return fail(429,'Please try again in a minute')
    const pw=body?.password
    if(typeof pw!=='string'||pw.length>200||!timingSafeEqual(digest(pw),digest(password)))return fail(401,'Incorrect password')
    const id=randomBytes(32).toString('hex')
    await redis('SET',prefix+'session:'+digest(id).toString('hex'),digest(password+id).toString('hex'),'EX',28800)
    res.setHeader('Set-Cookie',cookie+'='+id+attrs+'28800')
    return reply(200,{ok:true})
   }
   if(!await signedIn())return fail(401,'Sign in again')
   if(path==='logout'){
    await redis('DEL',key)
    res.setHeader('Set-Cookie',cookie+'='+attrs+'0')
    return reply(200,{ok:true})
   }
   const v=body?.version
   if(!Number.isSafeInteger(v)||v<0||!valid(body?.data))return fail(400,'Reload and check portfolio content.')
   const saved=await redis('EVAL',publishScript,1,prefix+'page',String(v),String(v+1),JSON.stringify(body.data))
   if(!saved)return fail(409,'Newer changes exist. Export your draft and reload.')
   return reply(200,{version:v+1})
  }catch{return fail(503,'Service unavailable. Check the server configuration.')}
 }
}
