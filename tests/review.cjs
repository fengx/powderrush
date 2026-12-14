const assert=require('node:assert/strict')
const fs=require('node:fs')
const home='file://'+process.cwd()
async function review(browser){
 const errors=[]
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 p.on('pageerror',e=>errors.push(e.message))
 const pair=[]
 for(const old of [true,false]){
  await p.goto(home+(old?'/original/index.html':'/index.html?course=carve'))
  await p.evaluate(()=>window.requestAnimationFrame=()=>0)
  await p.waitForTimeout(100)
  await p.click('#start',{force:true})
  await p.evaluate(old=>{if(old)objects=[]},old)
  const result=[]
  for(const [key,n] of [['ArrowRight',20],[null,10],['ArrowLeft',35],[null,10],['ArrowRight',16],[null,29]]){
   if(key)await p.keyboard.down(key)
   result.push(await p.evaluate(([old,n])=>{
    for(let i=0;i<n;i++)if(old)update(1/60);else{advance();advance()}
    if(old)playfield();else redraw()
    return +(old?x:run.x).toFixed(4)
   },[old,n]))
   if(key)await p.keyboard.up(key)
  }
  pair.push(result)
 }
 console.log('Original vs new empty slope',pair)
 assert(pair[0][0]>.5&&pair[1][0]>.43&&pair[1][0]<.52)
 assert(Math.abs(pair[1].at(-1))<.05)
 await p.goto(home+'/index.html?course=impact')
 await p.click('#start')
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>mode),'pause')
 await p.click('#actions button:first-child')
 await p.click('#sound')
 assert.equal(await p.evaluate(()=>muted),true)
 await p.click('#sound')
 const ms=await p.evaluate(()=>{let t=performance.now();start();return performance.now()-t})
 console.log('Restart ms',ms)
 assert(ms<500)
 const result=await p.evaluate(()=>{
  while(!run.outcome)advance()
  const game=()=>[run.score,run.hearts,run.tick,JSON.stringify(recording)]
  const first=game()
  start(lastRun)
  while(!run.outcome)advance()
  return [first,game()]
 })
 assert.deepEqual(...result)
 await p.click('#actions button:last-child')
 await p.click('#routes')
 await p.click('#actions button:nth-child(2)')
 assert.equal(await p.evaluate(()=>run.id),'endless')
 await p.close()
 const q=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2})
 q.on('pageerror',e=>errors.push(e.message))
 await q.addInitScript(()=>localStorage.powderBest='50000')
 await q.goto(home+'/index.html?course=air')
 await q.tap('#start')
 await q.touchscreen.tap(320,430);await q.waitForTimeout(230)
 assert.equal(await q.evaluate(()=>run.x),0)
 await q.tap('#jump');await q.waitForTimeout(135);await q.tap('#jump')
 await q.waitForTimeout(790)
 assert(await q.evaluate(()=>run.first.flip>0&&run.first.land>0))
 await q.tap('#more')
 const tick=await q.evaluate(()=>run.tick)
 await q.waitForTimeout(260)
 assert.equal(tick,await q.evaluate(()=>run.tick))
 await q.tap('#actions button:first-child')
 const touch=await q.evaluate(()=>{
   let down=new PointerEvent('pointerdown',{pointerId:1,clientX:220})
   // Use a synthetic relative drag on engines without CDP touch move.
   cv.setPointerCapture=()=>{}
   cv.onpointerdown(down)
   cv.onpointermove(new PointerEvent('pointermove',{pointerId:1,clientX:153}))
   for(let i=0;i<60;i++)advance()
   const pos=run.x
   cv.onpointerup(down)
   while(!run.outcome)advance()
   return [pos,best]
 })
 assert(touch[0]<-.25)
 assert.equal(touch[1],50000)
 assert.deepEqual(errors,[])
 console.log(browser.browserType().name(),'passed',touch)
}
if(process.argv.includes('webkit')){
 const {webkit}=require(process.env.PLAYWRIGHT_PATH||process.env.HOME+'/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright')
 ;(async()=>{const b=await webkit.launch({executablePath:process.env.WEBKIT_PATH});try{await review(b)}finally{await b.close()}})()
}else require('./browser.cjs')(review)
