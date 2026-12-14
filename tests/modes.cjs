const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 const url=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
 const data=[]
 for(const width of [1280,390]){
   const errors=[],p=await b.newPage({viewport:{width,height:800},hasTouch:true,isMobile:width<500,timezoneId:width<500?'Asia/Tokyo':'America/Los_Angeles'})
   p.on('pageerror',e=>errors.push(e.message))
   await p.clock.setFixedTime(new Date('2026-12-14T23:59:59Z'))
   await p.goto(url)
   await p.click('#routes')
   await p.getByText('Game modes').first().click()
   await p.getByText('Ghost Race').click()
   await p.locator('#actions button').first().click()
   await p.evaluate(()=>{while(!run.outcome)advance()})
   await p.reload()
   await p.evaluate(()=>{selected='ghost';start();pause()})
   await p.getByText('Ghost · Visible').click()
   await p.getByText('Resume').click()
   assert.deepEqual(await p.evaluate(()=>{
     while(!run.outcome){if(run.tick%80===0)redraw();advance()}
     return [run.hideGhost,run.shadow.tick===run.opponent.ticks,run.shadow.score===run.opponent.score,run.score===run.shadow.score]
   }),[true,true,true,true])
   const ids=await p.evaluate(()=>Object.keys(Modes.menu))
   assert.equal(ids.length,8)
   for(const id of ids){
     const result=await p.evaluate(id=>{
       selected=id;start()
       if(id==='endless')Input.sample=()=>[1,false,false]
       else Input.sample=()=>[0,false,false]
       while(!run.outcome&&run.tick<16000){
         if(run.tick%100===0)redraw()
         advance()
         if(id==='chill'&&run.tick===1300){pause();$('#actions button:nth-child(2)').click()}
       }
       const first=[run.tick,run.score,run.date,run.seed]
       start(lastRun)
       while(!run.outcome&&run.tick<16000)advance()
       return [first,[run.tick,run.score,run.date,run.seed],mode]
     },id)
     assert.equal(result[2],'end',id)
     assert.deepEqual(result[0],result[1],id)
     if(id==='daily')data.push(result[0])
   }
   await p.clock.setFixedTime(new Date('2026-12-15T00:00:01Z'))
   assert.notEqual(await p.evaluate(()=>{selected='daily';start();return run.seed}),data.at(-1)[3])
   assert.deepEqual(errors,[])
   console.log(width,'all modes replayed, midnight rollover passed')
   await p.close()
 }
 assert.deepEqual(data[0],data[1])
 console.log('Daily agreement',data)
})
