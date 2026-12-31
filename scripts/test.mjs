import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {randomUUID} from 'node:crypto'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const dir=mkdtempSync(join(tmpdir(),'portfolio-test-'))
const port=45912,base='http://127.0.0.1:'+port
const child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:port,PORTFOLIO_DATA:dir}})
try{
 await once(child.stdout,'data')
 const get=path=>fetch(base+path).then(r=>r.json())
 let cookie=''
 const post=(a,b={},origin=base)=>fetch(base+'/api/'+a,{method:'POST',headers:{Origin:origin,Cookie:cookie,'Content-Type':'application/json'},body:JSON.stringify(b)})
 const password=randomUUID()
 assert.equal((await get('/api/session')).setup,true)
 const page=await get('/api/content')
 assert.equal((await post('content',page)).status,401)
 const setup=await post('setup',{password});assert.equal(setup.status,200)
 cookie=setup.headers.get('set-cookie').split(';')[0]
 assert.equal((await post('setup',{password})).status,409)
 assert.equal((await post('content',page,'https://example.org')).status,403)
 page.data.sections.reverse();page.data.settings.logo='Test'
 assert.equal((await post('content',page)).status,200)
 assert.equal((await post('content',page)).status,409)
 const saved=await get('/api/content');assert.deepEqual(saved.data,page.data)
 saved.data.settings.resume='javascript:void(0)'
 assert.equal((await post('content',saved)).status,400)
 assert.equal((await post('logout')).status,200)
 assert.equal((await post('content',page)).status,401)
 assert.equal((await post('login',{password:randomUUID()})).status,401)
 assert.equal((await post('login',{password})).status,200)
 console.log('PASS local login, session, access controls, edit, persistence, conflict and logout')
}finally{
 child.kill();await once(child,'exit');rmSync(dir,{recursive:true,force:true})
}
