import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
process.chdir(path.dirname(fileURLToPath(import.meta.url)))
const port=Number(process.env.PORT||4187)
const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',pdf:'application/pdf',woff2:'font/woff2',svg:'image/svg+xml',json:'application/json'}
const revision=()=>fs.readdirSync('public').map(f=>fs.statSync('public/'+f).mtimeMs).join('-')
http.createServer(async(req,res)=>{
 try {
 if(!['localhost:'+port,'127.0.0.1:'+port].includes(req.headers.host)){res.writeHead(403).end();return}
 const url=new URL(req.url,'http://'+req.headers.host)
 res.setHeader('Cache-Control','no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 res.setHeader('X-Frame-Options','DENY')
 if(url.pathname==='/revision')return res.end(revision())
 if(url.pathname.startsWith('/api/')){
   if(!fs.existsSync('api.mjs'))return res.writeHead(404).end()
   return await (await import('./api.mjs')).api(req,res,url)
 }
 const file=({'/':'index.html','/admin':'admin.html','/admin/':'admin.html'})[url.pathname]||url.pathname.slice(1)
 if(!/^[a-z0-9_-]+\.[a-z0-9]+$/i.test(file)||!fs.existsSync('public/'+file))return res.writeHead(404).end('Page not found')
 res.setHeader('Content-Type',mime[file.split('.').pop()]||'application/octet-stream')
 let content=fs.readFileSync('public/'+file)
 if(file==='index.html')content+='\n<script>let version="'+revision()+'";setInterval(async()=>{try{let r=await fetch("/revision");if(r.ok&&version!==await r.text())location.reload()}catch{}},1500)</script>'
 res.end(content)
 }catch(e){console.error(e.message);res.writeHead(500).end('Unable to process request')}
}).listen(port,'127.0.0.1',()=>console.log('Local http://127.0.0.1:'+port))
