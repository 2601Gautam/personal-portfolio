export default async function proxy(req,res){
 res.setHeader('Cache-Control','private, no-store')
 const path=req.url.split('?')[0]
 if(!/^\/api\/(session|login|logout|content|guide)$/.test(path))return res.status(404).json({error:'Unknown endpoint'})
 const endpoint=process.env.RENDER_URL?.replace(/\/+$/,'')
 const secret=process.env.PROXY_SECRET
 if(!endpoint?.startsWith('https://')||!secret||secret.length<32)return res.status(503).json({error:'Configure the backend first'})
 const post=req.method==='POST'
 if(post&&(req.headers.origin!=='https://'+req.headers.host||req.headers['content-type']?.split(';')[0]!=='application/json'))return res.status(403).json({error:'Invalid request'})
 if(!post&&req.method!=='GET')return res.status(405).end()
 try{
  const cookie=req.headers.cookie?.match(/(?:^|;\s*)__Host-portfolio=[a-f0-9]{64}(?:;|$)/)?.[0].replace(/^;\s*|;$/g,'')||''
  const r=await fetch(endpoint+path,{method:req.method,redirect:'error',signal:AbortSignal.timeout(80000),
   headers:{'Content-Type':'application/json','X-Proxy-Key':secret,'X-Visitor':req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'unknown',cookie},
   body:post?JSON.stringify(req.body):undefined})
  const data=await r.json()
  if(r.headers.has('set-cookie'))res.setHeader('Set-Cookie',r.headers.get('set-cookie'))
  return res.status(r.status).json(data)
 }catch{return res.status(503).json({error:'Backend is starting. Retry shortly.'})}
}
