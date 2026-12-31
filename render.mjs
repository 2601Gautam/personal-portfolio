import http from 'node:http'
import {randomBytes,createHash,timingSafeEqual} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {valid} from './public/validation.js'
import {askProvider} from './groq.mjs'
import {pathToFileURL} from 'node:url'
const hash=s=>createHash('sha256').update(s).digest()
const initial=JSON.parse(readFileSync(new URL('./public/content.json',import.meta.url)))
const attrs='; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='
export async function backend(db,env=process.env){
 const {ADMIN_PASSWORD:pw,PROXY_SECRET:secret}=env
 if(!pw||pw.length<12||pw.length>200||!secret||secret.length<32)throw Error('Check ADMIN_PASSWORD and PROXY_SECRET')
 const query=async(sql,args)=>(await db.query(sql,args)).rows
 await query('CREATE TABLE IF NOT EXISTS portfolio_page(id int PRIMARY KEY, version int NOT NULL, data jsonb NOT NULL)')
 await query('INSERT INTO portfolio_page VALUES (1,0,$1) ON CONFLICT DO NOTHING',[initial])
 await query('CREATE TABLE IF NOT EXISTS portfolio_sessions(id text PRIMARY KEY, expires timestamptz NOT NULL)')
 const page=async()=>(await query('SELECT version,data FROM portfolio_page WHERE id=1'))[0]
 const attempts=new Map()
 return http.createServer(async(req,res)=>{
  const reply=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(obj))}
  const fail=(status,error)=>reply(status,{error})
  try{
   if(req.url==='/health')return reply(200,{ok:true})
   if(!timingSafeEqual(hash(req.headers['x-proxy-key']||''),hash(secret)))return fail(403,'Forbidden')
   const path=req.url,client=req.headers['x-visitor']||'unknown'
   const token=req.headers.cookie?.match(/^__Host-portfolio=([a-f0-9]{64})$/)?.[1]
   const key=id=>hash(pw+id).toString('hex')
   const signed=async()=>!!token&&(await query('SELECT id FROM portfolio_sessions WHERE id=$1 AND expires>now()',[key(token)])).length>0
   if(req.method==='GET'){
    if(path==='/api/session')return reply(200,{ok:await signed(),setup:false,configured:true})
    if(path==='/api/content')return reply(200,await page())
    if(path==='/api/guide')return reply(200,{enabled:!!env.GROQ_API_KEY})
    return fail(404,'Unknown endpoint')
   }
   if(req.method!=='POST')return fail(405,'Invalid request')
   const parts=[]
   let size=0,body
   for await(const chunk of req){
    size+=chunk.length
    if(size>(path==='/api/content'?1900000:8192))return fail(413,'Too large')
    parts.push(chunk)
   }
   try{body=JSON.parse(Buffer.concat(parts).toString())}catch{return fail(400,'Invalid JSON')}
   if(path==='/api/guide'){
    const result=await askProvider(env,body,(await page()).data,client)
    return reply(result.status,result)
   }
   if(path==='/api/login'){
    const now=Date.now()
    for(const [k,v] of attempts)if(v.until<=now)attempts.delete(k)
    const item=attempts.get(client)||{until:now+60000,count:0}
    if(++item.count>8||attempts.size>=2000)return fail(429,'Try again in a minute')
    attempts.set(client,item)
    if(typeof body?.password!=='string'||!timingSafeEqual(hash(body.password),hash(pw)))return fail(401,'Incorrect password')
    const id=randomBytes(32).toString('hex')
    await query('DELETE FROM portfolio_sessions WHERE expires<=now()')
    await query("INSERT INTO portfolio_sessions VALUES ($1,now()+interval '8 hours')",[key(id)])
    res.setHeader('Set-Cookie','__Host-portfolio='+id+attrs+'28800')
    return reply(200,{ok:true})
   }
   if(!await signed())return fail(401,'Sign in again')
   if(path==='/api/logout'){
    await query('DELETE FROM portfolio_sessions WHERE id=$1',[key(token)])
    res.setHeader('Set-Cookie','__Host-portfolio='+attrs+'0')
    return reply(200,{ok:true})
   }
   if(path!=='/api/content')return fail(404,'Unknown endpoint')
   if(!Number.isSafeInteger(body?.version)||!valid(body.data))return fail(400,'Check the draft')
   const rows=await query('UPDATE portfolio_page SET version=version+1,data=$1 WHERE id=1 AND version=$2 RETURNING version',[body.data,body.version])
   return rows.length?reply(200,rows[0]):fail(409,'Export your draft and reload')
  }catch{return fail(503,'Backend unavailable')}
 })
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 if(!process.env.DATABASE_URL)throw Error('Set DATABASE_URL')
 const {default:pg}=await import('pg')
 const db=new pg.Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:10000})
 db.on('error',()=>console.error('Database connection interrupted'))
 const app=await backend(db)
 app.listen(Number(process.env.PORT||10000),'0.0.0.0')
}
