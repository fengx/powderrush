const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 for(const disabled of [false,true]){
 const p=await b.newPage({viewport:{width:360,height:740},hasTouch:true,isMobile:true}),errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(disabled=>{
  if(disabled)Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})
  else localStorage.powderBest='8000'
 },disabled)
 await p.goto('file://'+process.cwd()+'/index.html?course=reward')
 await p.tap('#start')
 await p.evaluate(()=>{while(!run.outcome)advance()})
 await p.getByText('Gear & goals').tap()
 await p.locator('#actions button').first().tap()
 await p.getByText('Equip',{exact:true}).tap()
 if(!disabled)await p.reload()
 await p.evaluate(()=>{selected='tricks';start();while(!run.outcome)advance()})
 assert.equal(await p.evaluate(()=>run.outfit.helmet),'#2ce1e8')
 const prev=await p.evaluate(()=>JSON.stringify(profile))
 await p.getByText('Best trick',{exact:false}).tap()
 await p.tap('#jump')
 assert.equal(await p.evaluate(()=>mode),'end')
 await p.evaluate(()=>{highlight();while(mode==='play')advance()})
 assert.equal(await p.evaluate(()=>JSON.stringify(profile)),prev)
 await p.tap('#actions button:first-child')
 assert.equal(await p.evaluate(()=>mode),'play')
 assert.deepEqual(errors,[])
 await p.close()
 console.log('Passport checks passed',disabled?'session only':'persistent')
 }
})
