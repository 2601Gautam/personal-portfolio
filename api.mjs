import {execFileSync} from 'node:child_process'
import {askProvider} from './groq.mjs'
import fs from 'node:fs'
import {randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {promisify} from 'node:util'
import {valid} from './public/validation.js'
const dir=process.env.PORTFOLIO_DATA||'.local'
fs.mkdirSync(dir,{recursive:true})
function localProvider(){
 if(process.env.GROQ_API_KEY||process.platform!=='win32'||!fs.existsSync(dir+'/guide.dpapi'))return process.env
 // The encrypted value belongs to this Windows user. Never pass the key as a command argument.
 const encrypted=fs.readFileSync(dir+'/guide.dpapi','utf8').trim()
 const decrypt="$ErrorActionPreference='Stop';$s=ConvertTo-SecureString ([Console]::In.ReadToEnd().Trim());try{[Console]::Out.Write([PSCredential]::new('guide',$s).GetNetworkCredential().Password)}finally{$s.Dispose()}"
 for(const program of ['pwsh.exe','powershell.exe']){
  try{
   const key=execFileSync(program,['-NoLogo','-NoProfile','-NonInteractive','-Command',decrypt],{input:encrypted,encoding:'utf8',windowsHide:true,timeout:9000,stdio:['pipe','pipe','ignore']}).trim()
   if(key)return {GROQ_API_KEY:key}
  }catch{}
 }
 return {}
}
const provider=localProvider()
const account=dir+'/owner.json',page=dir+'/page.json',sessions=new Map()
const random=()=>randomBytes(32).toString('hex')
const hash=promisify(scrypt)
let attempts=[],settingUp=false
function current(){return fs.existsSync(page)?JSON.parse(fs.readFileSync(page)):{version:0,data:JSON.parse(fs.readFileSync('public/content.json'))}}
export async function api(req,res,url){
 const reply=(code,json)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(json))}
 const fail=(code,error)=>reply(code,{error})
 const cookie=req.headers.cookie?.match(/(?:^|; )gm_session=([a-f0-9]+)/)?.[1]
 const ok=sessions.get(cookie)>Date.now()
 const route=url.pathname.slice(5)
 if(req.method==='GET'&&route==='guide')return reply(200,{enabled:!!provider.GROQ_API_KEY})
 if(req.method==='GET'&&route==='session')return reply(200,{ok,setup:!fs.existsSync(account)})
 if(req.method==='GET'&&route==='content')return reply(200,current())
 if(req.method!=='POST'||req.headers.origin!==url.origin||req.headers['content-type']!=='application/json')return fail(403,'Invalid request')
 let body='',input
 req.setEncoding('utf8')
 for await(const part of req){body+=part;if(body.length>1900000)return fail(413,'Use smaller images')}
 try{input=JSON.parse(body)}catch{return fail(400,'Invalid data')}
 if(route==='guide'){
  const result=await askProvider(provider,input,current().data,req.socket.remoteAddress)
  return reply(result.status,result)
 }
 if(route==='login'||route==='setup'){
  attempts=attempts.filter(t=>t>Date.now()-60000)
  if(attempts.length>=8)return fail(429,'Please try again in a minute')
  attempts.push(Date.now())
  const pw=input?.password
  if(typeof pw!=='string'||pw.length<12||pw.length>200)return fail(400,'Use 12–200 characters')
  if(route==='setup'){
   if(settingUp||fs.existsSync(account))return fail(409,'Account already exists. Reload to sign in.')
   settingUp=true
   try{
    const salt=random(),digest=(await hash(pw,salt,64)).toString('hex')
    fs.writeFileSync(account,JSON.stringify({salt,digest}),{flag:'wx',mode:0o600})
   }finally{settingUp=false}
  }else{
   if(!fs.existsSync(account))return fail(401,'Create your password first')
   const {salt,digest}=JSON.parse(fs.readFileSync(account))
   if(!timingSafeEqual(await hash(pw,salt,64),Buffer.from(digest,'hex')))return fail(401,'Incorrect password')
  }
  attempts=[]
  const token=random()
  for(const [key,expiry] of sessions)if(expiry<Date.now())sessions.delete(key)
  sessions.set(token,Date.now()+28800000)
  res.setHeader('Set-Cookie','gm_session='+token+'; HttpOnly; SameSite=Strict; Path=/api; Max-Age=28800')
  return reply(200,{ok:true})
 }
 if(!ok)return fail(401,'Sign in again')
 if(route==='logout'){
  sessions.delete(cookie);res.setHeader('Set-Cookie','gm_session=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0')
  return reply(200,{ok:true})
 }
 if(route==='content'){
  if(!valid(input?.data))return fail(400,'Check sections, colors, links and image sizes.')
  if(input.version!==current().version)return fail(409,'Newer changes exist. Export your draft, then reload.')
  const result={version:input.version+1,data:input.data}
  fs.writeFileSync(page+'.tmp',JSON.stringify(result))
  fs.renameSync(page+'.tmp',page)
  return reply(200,{version:result.version})
 }
 return fail(404,'Unknown endpoint')
}

