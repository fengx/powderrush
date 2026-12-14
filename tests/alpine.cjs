// Accelerate the simulation, but exercise actual DOM, Canvas, input capture and replay.
const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 const errors=[]
 for(const [width,height] of [[360,740],[1280,800]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width===360})
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto((process.env.GAME_URL||'file://'+process.cwd()+'/index.html')+'?course=descent&site=0')
   const report=await p.evaluate(()=>{
     window.requestAnimationFrame=()=>0
     const out=[]
     for(let k=0;k<15;k++){
       query.set('site',String(k))
       start()
       Input.sample=s=>{
         const q=Mountain.section(s.course.mountain,s.d),g=Mountain.sample(q,s.d+14)
         return [clamp((g.x-s.x)*10-s.v*.41-s.lean*.24),s.course.objects.some(o=>o.type==='gap'&&!o.hit&&o.d-s.d<26&&!s.air),false,s.course.objects.some(o=>o.type==='arch'&&!o.hit&&o.d-s.d<48)]
       }
       function play(){
         while(!run.outcome&&run.tick<6000){advance();if(run.tick%36===0)redraw()}
         return [run.score,run.hearts,run.tick,run.outcome]
       }
       const a=play();start(lastRun);const b=play()
       if(!run.first.win||JSON.stringify(a)!==JSON.stringify(b))throw Error('replay '+k)
       out.push(a)
     }
     return out
   })
   assert.equal(report.length,15)
   console.log(width,report.length,'terrain replays')
   await p.close()
 }
 assert.deepEqual(errors,[])
})
