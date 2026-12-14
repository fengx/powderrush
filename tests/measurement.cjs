const assert=require('node:assert/strict'),fs=require('node:fs')
require('./browser.cjs')(async b=>{
 const report=[]
 for(const touch of [false,true])for(const old of touch?[false,true]:[true,false]){
   const p=await b.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:390,height:844}:{width:1280,height:800}})
   await p.addInitScript(()=>{
     const connect=AudioNode.prototype.connect
     AudioNode.prototype.connect=function(...args){
       if(args[0]===this.context.destination&&!window.probe){
         const meter=this.context.createAnalyser()
         meter.fftSize=4096;connect.call(this,meter)
         const v=new Float32Array(meter.fftSize)
         window.probe=()=>{meter.getFloatTimeDomainData(v);return Math.max(...v.map(Math.abs))}
       }
       return connect.apply(this,args)
     }
   })
   await p.goto('file://'+process.cwd()+(old?'/original/index.html':'/index.html?course=carve'))
   await p.click('#start')
   const r=await p.evaluate(async({old,touch})=>{
     if(!old)await AudioEngine.ready
     const frame=()=>new Promise(res=>requestAnimationFrame(res))
     const latency=[]
     if(old)objects=[]
     for(let j=0;j<20;j++){
       await frame()
       const right=j%2===0
       const before=old?x:run.x,t=performance.now()
       if(touch){
         cv.setPointerCapture=()=>{};cv.hasPointerCapture=()=>true
         cv.onpointerdown(new PointerEvent('pointerdown',{clientX:195,pointerId:7}))
         cv.onpointermove(new PointerEvent('pointermove',{clientX:right?280:110,pointerId:7}))
       }else dispatchEvent(new KeyboardEvent('keydown',{key:right?'d':'a'}))
       for(let i=0;i<6&&(old?x:run.x)===before;i++)await frame()
       if((old?x:run.x)===before)throw Error('no motion')
       latency.push(performance.now()-t)
       if(touch)cv.onpointerup(new PointerEvent('pointerup',{pointerId:7}))
       else dispatchEvent(new KeyboardEvent('keyup',{key:right?'d':'a'}))
       for(let k=0;k<16;k++)await frame()
     }
     // Capture a fixed coin sequence at the last gain node.
     if(!old)AudioEngine.adjust('music',0)
     let peak=0
     for(let j=1;j<=20;j++){
       if(old){delete window.probe;collect({type:'coin',center:x})}
       else AudioEngine.play({type:'coin',chain:j,x:0})
       for(let i=0;i<6;i++){await frame();peak=Math.max(peak,window.probe?.()||0)}
     }
     return {latency:latency.map(v=>+v.toFixed(2)).sort((a,b)=>a-b),peak}
   },{old,touch})
   assert(r.peak>0&&r.peak<=1)
   report.push({touch,old,...r});console.log({touch,old,p50:r.latency[9],p95:r.latency[18],peak:r.peak})
   await p.close()
 }
 fs.writeFileSync('planning/m11/device.json',JSON.stringify(report,null,2))
})
