// Verify actual served bytes, direct routes, audio and storage in a clean context.
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto')
const urls=['index.html','original/index.html','style.css',...fs.readdirSync('src').sort().map(n=>'src/'+n)]
const digest=buf=>crypto.createHash('sha256').update(buf).digest('hex')
const manifest=urls.map(name=>digest(fs.readFileSync(name))+'  '+name).join('\n')+'\n'
if(process.argv.includes('--manifest'))fs.writeFileSync('planning/m16plus/SHA256SUMS',manifest)
else assert.equal(manifest,fs.readFileSync('planning/m16plus/SHA256SUMS','utf8'))
const base=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
require('./browser.cjs')(async browser=>{
 const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.url(),r.status()])})
 if(base.startsWith('https:')){
   for(const name of urls){
     const r=await p.request.get(new URL(name==='index.html'?'/':name,base).href)
     assert(r.ok(),r.url())
     assert.equal(digest(await r.body()),digest(fs.readFileSync(name)),name)
   }
 }
 console.log(urls.length,'assets checked',base)
 await p.goto(base+'?course=reward')
 await p.tap('#start')
 await p.waitForFunction(()=>mode==='end',null,{timeout:24000})
 const result=await p.evaluate(()=>[run.score,run.coins,AudioEngine.state,profile.records.reward])
 console.log('touch run',result)
 assert(result[0]===result[3]&&result[1]>=20&&result[2].playing&&result[2].layers===8&&!result[2].error)
 await p.reload()
 assert.equal(await p.evaluate(()=>profile.records.reward),result[0])
 await p.tap('#start')
 await p.waitForFunction(()=>run.d>10)
 await p.tap('#more')
 await p.getByRole('button',{name:'Restart',exact:true}).tap()
 assert(await p.evaluate(()=>mode==='play'&&run.d<100))
 const count=await p.evaluate(()=>{
   for(const id of Object.keys(Courses.names)){
     selected=id;start()
     for(let i=0;i<22000&&!run.outcome;i++){
       if(i%80===0)redraw()
       advance()
       if(['carve','endless','chill'].includes(id)&&i>1000)break
     }
     if(!Number.isFinite(run.score)||(!run.outcome&&!['carve','endless','chill'].includes(id)))throw Error(id)
   }
   home()
   return Object.keys(Courses.names).length
 })
 assert.equal(count,48)
 assert.deepEqual(errors,[])
 console.log('Reload, restart and',count,'routes passed')
})
