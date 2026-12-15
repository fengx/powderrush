const assert=require('node:assert/strict')
require('./browser.cjs')(async browser=>{
 for(const [width,height] of [[320,568],[480,320],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(process.env.GAME_URL||'file://'+process.cwd()+'/index.html')
   await page.evaluate(()=>window.requestAnimationFrame=()=>0)
   for(const k of [0,1]){
     await page.evaluate(k=>{
       openDescent(0,30000+k)
       document.querySelector('#actions button').click()
       const m=run.course.mountain
       m.path=[{side:-1,rank:1},{side:-1,rank:1}]
       run.d=m.sections[2].start-4;run.x=-.42;run.speed=168
     },k)
     for(const d of k?[109,265,370,523,664,884,1010]:[140,375,725,1010]){
       const result=await page.evaluate(([k,d])=>{
         const s=run,q=s.course.mountain.sections[2]
         while(s.d<q.start+d&&!s.outcome&&s.tick<3700){
           const a=q.showpiece,r=a?.ride,cue=Spectacle.cue(s)
           const target=r?(k?Rides.lane(q,r.d+14):Rides.crest(q,r.d+14)):-.42
           Ski.step(s,Mountain.clamp((target-s.x)*10-s.v*.42-s.lean*.22,-1,1),cue?.tone==='jump'&&!s.air,false,cue?.action==='crouch',true)
           Effects.tick(s)
           if(!(s.tick%14))redraw()
         }
         redraw()
         return [s.tick,s.legend.scenes?.[0]?.won]
       },[k,d])
       if(d===1010)assert(result[1])
       if(process.env.CAPTURE)await page.screenshot({path:'/private/tmp/ride-'+width+'-'+k+'-'+d+'.png'})
     }
   }
   for(const key of ['surf','train']){
     await page.goto((process.env.GAME_URL||'file://'+process.cwd()+'/index.html')+'?stunt='+key)
     await page.evaluate(()=>window.requestAnimationFrame=()=>0)
     await page.locator('#actions button').first().click()
     const actions=await page.evaluate(key=>{
       const actions=[]
       Input.sample=s=>{
         const q=s.course.mountain.current,a=q.showpiece,r=a?.ride,cue=Spectacle.cue(s)
         const target=!r?0:key==='train'?Rides.lane(q,r.d+14):Rides.crest(q,r.d+14)
         return [Mountain.clamp((target-s.x)*10-s.v*.42-s.lean*.22,-1,1),cue?.tone==='jump'&&!s.air,false,cue?.action==='crouch',true]
       }
       while(!run.outcome&&run.tick<4000){
         advance()
         if(run.tick%6===0)redraw()
         const title=document.querySelector('#advice strong').innerText
         if(title&&title!==actions.at(-1))actions.push(title)
       }
       return [run.outcome,actions.join(' ').toLowerCase(),run.score,run.tick]
     },key)
     assert.equal(actions[0],'Stunt landed!')
     if(key==='train'){assert.match(actions[1],/jump/);assert.match(actions[1],/crouch/)}
     else assert.doesNotMatch(actions[1],/sprint/)
     const replay=await page.evaluate(()=>{
       start(lastRun)
       while(!run.outcome&&run.tick<4000)advance()
       return [run.score,run.tick]
     })
     assert.deepEqual(replay,actions.slice(2))
   }
   assert.deepEqual(errors,[]);await page.close()
   console.log(width,height,'surf and train cleared')
 }
})
