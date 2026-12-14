const assert=require('node:assert/strict')
const driver=require('./expedition.cjs').toString()
require('./browser.cjs')(async b=>{
 const errors=[]
 for(const [width,height] of [[320,568],[1280,800]]){
  const p=await b.newPage({viewport:{width,height},hasTouch:true,isMobile:width<500})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(process.env.GAME_URL||'file://'+process.cwd()+'/index.html')
  await p.tap('#expedition')
  await p.tap('#actions button:first-child')
  const report=await p.evaluate(source=>{
    window.requestAnimationFrame=()=>0
    const pilot=Function('M','return '+source)(Mountain)
    const results=[]
    for(const [key,count] of [['fork',30],['hazard',18],['rare',15],['duel',6],['journey',3]]){
     for(let i=0;i<count;i++){
       for(const k of ['fork','rare','hazard','site','duel','journey'])query.delete(k)
       query.set(key,key==='journey'?Journey.options[i]:String(i))
       const random=Math.random
       Math.random=()=>.001
       start()
       Math.random=random
       Input.sample=s=>{
         const input=pilot(s)
         if(key==='duel'){
           if(s.d<410)input[0]=clamp((s.course.mountain.current?.race?.x||s.course.mountain.sections[0].race.x)*10-s.x*10-s.v*.41-s.lean*.24)
           if(s.ramp&&s.air&&!s.trick){input[0]=0;input[1]=true}
         }
         return input
       }
       function play(){
         while(!run.outcome&&run.tick<90000){advance();if(run.tick%63===0)redraw()}
         if(!run.first.win||key==='duel'&&!run.duels[0]?.win)throw Error('failed '+key+i)
         return JSON.stringify([run.score,run.tick,run.hearts,run.duels,run.course.mountain.path])
       }
       const a=play()
       start(lastRun)
       if(play()!==a)throw Error(key+' replay '+i)
       results.push(run.tick)
     }
    }
    return results.length
  },driver)
  assert.equal(report,72);console.log(width,report,'exact replays')
  await p.close()
 }
 assert.deepEqual(errors,[])
})
