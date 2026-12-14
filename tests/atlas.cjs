const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 for(const [width,height] of [[320,568],[844,390]]){
   const errors=[],p=await b.newPage({viewport:{width,height},isMobile:true,hasTouch:true})
   p.on('pageerror',e=>errors.push(e.message))
   await p.goto(process.env.GAME_URL||'file://'+process.cwd()+'/index.html')
   await p.evaluate(()=>window.requestAnimationFrame=()=>0)
   await p.waitForTimeout(60)
   for(let i=0;i<3;i++){
     await p.tap('#expedition')
     await p.locator('#journeys button').nth(i).tap()
     const names=await p.locator('.leg .route b').allTextContents()
     await p.tap('#actions button:first-child')
     const expected=await p.evaluate(()=>run.course.mountain.sections.flatMap(q=>q.choices.map(o=>Mountain.sites[o.k][0])))
     assert.equal(expected.length,[12,30,60][i])
     assert.deepEqual(names.map(n=>n.replace('★ ','')),expected)
     await p.evaluate(()=>{for(let j=0;j<12;j++)advance();redraw()})
     await p.tap('#routePin')
     assert.equal(await p.locator('.leg.here').count(),1)
     await p.keyboard.press('m')
     assert(await p.evaluate(()=>mode==='play'))
     await p.evaluate(()=>home())
   }
   await p.evaluate(()=>{mountains()})
   assert.equal(await p.locator('[data-peak]').count(),12)
   await p.tap('[data-peak="11"]')
   assert.equal(await p.evaluate(()=>run.id),'world11')
   await p.evaluate(()=>{selected='descent';query.set('site','12');start()})
   await p.keyboard.down('ArrowUp')
   const score=await p.evaluate(()=>{
     while(!run.outcome&&run.tick<6000)advance()
     if(!run.bursts||!run.bag.powder)throw Error('missing rush or powder bonus')
     return [run.tick,run.score,run.bursts,run.bag.points]
   })
   await p.keyboard.up('ArrowUp')
   await p.reload()
   const replay=await p.evaluate(()=>{
     start(lastRun)
     while(!run.outcome&&run.tick<6000)advance()
     return [run.tick,run.score,run.bursts,run.bag.points]
   })
   assert.deepEqual(score,replay)
   assert.deepEqual(errors,[])
   console.log(width,'maps, dial, keyboard, powder and saved Aurora replay passed',score)
   await p.close()
 }
})
