// Browser-only review recording. Capture the game bus, never the microphone.
const fs=require('node:fs')
const dir=fs.mkdtempSync('/private/tmp/powder-m01-')
const id=process.argv[2]||'summit'
console.log(dir)
require('./browser.cjs')(async b=>{
 const p=await b.newPage({viewport:{width:1152,height:720}})
 p.on('pageerror',console.error)
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  AudioNode.prototype.connect=function(...args){
   if(args[0]===this.context.destination){
    const out=this.context.createMediaStreamDestination()
    connect.call(this,out)
    let parts=[]
    window.recorder=new MediaRecorder(out.stream)
    window.recorder.ondataavailable=e=>parts.push(e.data)
    window.finished=new Promise(resolve=>{
     window.recorder.onstop=async()=>resolve(Array.from(new Uint8Array(await new Blob(parts).arrayBuffer())))
    })
    window.recorder.start()
   }
   return connect.apply(this,args)
  }
 })
 await p.goto('file://'+process.cwd()+'/index.html?course='+id)
 if(process.argv.includes('edges'))await p.evaluate(()=>{
  profile.rider='pip';profile.style='storm'
  Input.sample=s=>{
    const gate=s.course.objects.filter(o=>!o.hit&&o.type==='gate').sort((a,b)=>a.d-b.d)[0]
    const edge=s.course.objects.find(o=>!o.hit&&o.type==='edge')
    const goal=edge&&edge.d-s.d<150?edge.x:gate?.x||0
    const ticks=Math.round((s.flight-s.air)*120)
    if(s.air&&s.ramp){
      if(ticks===12)return [s.d>1500?.65:0,true,false]
      if(ticks===65)return [0,true,false]
      return [0,false,false]
    }
    return [clamp((goal-s.x)*10-s.v*.41-s.lean*.24),false,false]
  }
 })
 else if(id==='summit')await p.evaluate(()=>{
  Input.sample=s=>{
    const D=s.d-s.course.alarm,delta=s.d-934
    const goal=D>=-72?(D<175?-.39:D<397?.4:0):delta>=-100&&delta<280?.55:0
    return [clamp((goal-s.x)*7-s.v*.77-s.lean*.5),s.air>0&&!s.trick&&s.flight-s.air>.18]
  }
 })
 const sess=await p.context().newCDPSession(p)
 const frames=[]
 sess.on('Page.screencastFrame',({data,metadata,sessionId})=>{
   sess.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
   const file=dir+'/'+frames.length+'.jpg'
   fs.writeFileSync(file,Buffer.from(data,'base64'))
   frames.push({file,t:metadata.timestamp})
 })
 await sess.send('Page.startScreencast',{format:'jpeg',quality:85,everyNthFrame:2})
 await p.click('#start')
 await p.waitForFunction(()=>mode==='end',undefined,{timeout:55000})
 await p.waitForTimeout(1100)
 await sess.send('Page.stopScreencast')
 console.log(await p.evaluate(()=>[run.outcome,run.score,run.time,run.crowns,run.restored,run.specials]))
 const bytes=await p.evaluate(()=>{window.recorder.stop();return window.finished})
 fs.writeFileSync(dir+'/sound.webm',Buffer.from(bytes))
 fs.writeFileSync(dir+'/frames.txt',frames.map((f,i)=>'file '+f.file+'\nduration '+(frames[i+1]?frames[i+1].t-f.t:1)).join('\n')+'\nfile '+frames.at(-1).file+'\n')
 console.log(frames.length,'video frames',bytes.length,'audio bytes')
})
