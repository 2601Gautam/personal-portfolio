import assert from 'node:assert/strict'
import {randomUUID} from 'node:crypto'
import {handler} from '../cloud.mjs'
import route from '../api/[action].js'
assert.equal(typeof route,'function')
const env={ADMIN_PASSWORD:randomUUID(),GROQ_API_KEY:randomUUID(),UPSTASH_REDIS_REST_URL:'https://redis.invalid',UPSTASH_REDIS_REST_TOKEN:randomUUID()}
const db=new Map()
async function send(url,opts){
 const [cmd,...args]=url===env.UPSTASH_REDIS_REST_URL?JSON.parse(opts.body):[]
 if(!cmd){
  assert.equal(url,'https://api.groq.com/openai/v1/chat/completions')
  assert.equal(JSON.parse(opts.body).model,'openai/gpt-oss-120b')
  return Response.json({choices:[{message:{content:'Hello!'}}]})
 }
 let result
 if(cmd==='HMGET')result=db.get(args[0])||[null,null]
 if(cmd==='GET')result=db.get(args[0])||null
 if(cmd==='SET'){db.set(args[0],args[1]); result='OK'}
 if(cmd==='DEL')result=Number(db.delete(args[0]))
 if(cmd==='EVAL'){
  const [script,,key,version,next,data]=args
  if(script.includes('INCR')){result=(db.get(key)||0)+1;db.set(key,result)}
  else{
   result=Number((db.get(key)?.[0]||'0')===version)
   if(result)db.set(key,[next,data])
  }
 }
 return Response.json({result})
}
let cookie=''
async function call(path,expected,body,origin='https://demo.invalid'){
 const req={url:'/api/'+path,method:body?'POST':'GET',body,headers:{host:'demo.invalid',origin,cookie,'content-type':'application/json'}}
 let result
 const res={status(n){assert.equal(n,expected,path);return res},json(v){result=v},setHeader(k,v){
  if(k==='Set-Cookie'){assert.match(v,/Secure; HttpOnly; SameSite=Strict/);if(path==='login')cookie=v.split(';')[0]}
 }}
 await handler(env,send)(req,res)
 return result
}
const page=await call('content',200)
assert.equal(page.version,0)
await call('setup',404,{})
await call('content',401,page)
await call('login',401,{password:'wrong'})
await call('login',200,{password:env.ADMIN_PASSWORD})
assert.equal((await call('session',200)).ok,true)
await call('content',403,page,'https://other.invalid')
page.data.settings.logo='Cloud test'
await call('content',200,page)
await call('content',409,page)
assert.deepEqual((await call('content',200)).data,page.data)
assert.equal((await call('guide',200,{question:'Hi'})).answer,'Hello!')
await call('logout',200,{})
await call('content',401,page)
assert.equal((await call('session',200)).ok,false)
console.log('PASS Vercel handler with mock Redis and Groq, auth, persistence, version conflicts and logout')
