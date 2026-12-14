const assert=require('node:assert/strict')
const fs=require('node:fs')
require('./browser.cjs')(async b=>{
 const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(...a){
    if(a[0]===this.context.destination){
      const analyser=this.context.createAnalyser()
      analyser.fftSize=8192;connect.call(this,analyser)
      window.level=()=>{let raw=new Float32Array(8192);analyser.getFloatTimeDomainData(raw);return Math.max(...raw.map(Math.abs))}
      const stream=this.context.createMediaStreamDestination()
      connect.call(this,stream)
      const rec=new MediaRecorder(stream.stream)
      const data=[]
      rec.ondataavailable=e=>data.push(e.data)
      window.finishAudio=()=>new Promise(resolve=>{rec.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(data).arrayBuffer())));rec.stop()})
      rec.start()
    }
    return connect.apply(this,a)
  }
 })
 await p.goto('file://'+process.cwd()+'/index.html?course=reward')
 await p.evaluate(()=>AudioEngine.ready)
 await p.tap('#more');await p.getByText('Sound studio',{exact:true}).first().tap()
 for(const k of ['Glass bells','Brass bells']){
  await p.getByText(k).tap();await p.waitForTimeout(900)
 }
 await p.evaluate(()=>{for(const input of document.querySelectorAll('input')){input.value=input.id==='music'?0:78;input.oninput()}})
 await p.getByText('Back',{exact:true}).first().tap()
 await p.getByText('Play',{exact:true}).first().tap()
 await p.waitForFunction(()=>run.streak>=20)
 const values=await p.evaluate(()=>[AudioEngine.state,run.streak,level()])
 assert(values[0].playing&&values[0].layers===8&&values[2]>.01)
 console.log(values)
 await p.tap('#sound');await p.waitForTimeout(500)
 assert(await p.evaluate(()=>level()<.001))
 await p.tap('#sound')
 await p.tap('#more');await p.waitForTimeout(500)
 assert(await p.evaluate(()=>level()<.001))
 await p.tap('#actions button:first-child')
 const bytes=await p.evaluate(()=>finishAudio())
 fs.writeFileSync('/private/tmp/powder-mix.webm',Buffer.from(bytes))
 await p.reload()
 assert.deepEqual(await p.evaluate(()=>[AudioEngine.levels.music,AudioEngine.levels.effects,AudioEngine.voice]),[0,78,'brass'])
 assert.deepEqual(errors,[])
})
