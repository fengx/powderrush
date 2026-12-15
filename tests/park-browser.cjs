const assert=require('node:assert/strict')
const driver=require('./expedition.cjs').toString()
const url=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
require('./browser.cjs')(async browser=>{
 for(const [width,height] of [[320,568],[390,844],[480,320],[844,390],[768,1024],[1440,900]]){
   const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:width<1000})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   for(const key of ['crew','train','surf','switch','roofs']){
     await p.goto(url+'?stunt='+key)
     await p.evaluate(()=>window.requestAnimationFrame=()=>0)
     await p.waitForTimeout(60)
     const go=p.getByRole('button',{name:'Start stunt'})
     await go[width<1000?'tap':'click']({timeout:5000})
     await p.keyboard.down('ArrowUp')
     if(key==='switch')await p.keyboard.press('x')
     await p.evaluate(([key,driver])=>{
       const pilot=Function('M','return '+driver)(Mountain)
       const controls=Input.sample
       Input.sample=s=>{
         const raw=controls(s)
         const q=s.course.mountain.current,d=s.d-q.start,a=q.showpiece
         if(['switch','crew'].includes(key)){
           const [dir,jump,held,brake]=pilot(s,.53,-.3)
           if(key==='switch'&&s.flow.switch&&d>850&&!s.air&&!s.trick)return [dir,true,false,true,true]
           return [dir,raw[1]||jump,raw[2]||held,raw[3]||brake,raw[4]]
         }
         const target=key==='surf'?Rides.crest(q,d+17):key==='train'?Rides.lane(q,d+22):a?.village?.streets.find(g=>!g.done)?.x||q.sign*.4
         const dir=Mountain.clamp(10*(target-s.x)-.45*s.v-.2*s.lean,-1,1)
         const cue=Spectacle.cue(s)
         return [dir,cue?.action==='jump',false,cue?.action==='crouch',raw[4]]
       }
     },[key,driver])
     for(const t of [300,500,740,1030,1260]){
       await p.evaluate(t=>{
         const q=run.course.mountain.current
         while(run.d<q.start+t-360&&mode==='play'&&run.tick<8000)advance()
         redraw()
       },t)
       if(process.env.CAPTURE)await p.screenshot({path:'/private/tmp/stunt-'+key+'-'+width+'-'+t+'.png'})
     }
     const [result,replay]=await p.evaluate(()=>{
       function finish(){
         while(!run.outcome&&mode==='play'&&run.tick<8000)advance()
         return [run.outcome,run.score,run.tick,run.legend.crewResults?.[0]?.place||run.legend.scenes?.[0]?.rideLabel||run.flow.switchPoints||0]
       }
       const result=finish()
       start(readRaceFile(JSON.stringify(lastRun)))
       return [result,finish()]
     })
     assert.equal(result[0],'Stunt landed!',JSON.stringify([key,result]))
     assert.deepEqual(replay,result)
     assert.deepEqual(errors,[])
     await p.keyboard.up('ArrowUp')
     console.log(width,key,'exact',result.slice(1))
   }
   await p.close()
 }
})
