// Counterbalanced technical trials. No participant preference data.
const fs=require('node:fs'),assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 const trials=[]
 for(const touch of [false,true])for(let repeat=0;repeat<4;repeat++){
   for(const old of repeat%2?[false,true]:[true,false]){
     const p=await b.newPage({hasTouch:touch,isMobile:touch,viewport:touch?{width:390,height:844}:{width:1280,height:800}})
     await p.addInitScript(()=>{window.requestAnimationFrame=()=>0;let seed=37;Math.random=()=>((seed=seed*16807%2147483647)/2147483647)})
     await p.goto('file://'+process.cwd()+(old?'/original':'')+'/index.html')
     await p.evaluate(()=>document.querySelector('#start').click())
     const r=await p.evaluate(async({old,touch})=>{
       const stats={}
       if(!old)await AudioEngine.ready
       // Force one of each interaction on an isolated line, then play a full unmodified run.
       if(old){
         objects=[];collect({type:'coin',center:0});stats.coins=stars
         leap();stats.flight=flight
         for(let i=0;i<60;i++)update(1/60)
         collect({type:'tree',center:x})
         stats.damage=3-hearts
       }else{
         selected='reward';start()
         while(!run.coins)advance()
         stats.coins=run.coins
         Ski.step(run,0,true);stats.flight=run.flight
         selected='impact';start()
         while(!run.first.crash&&!run.outcome)advance()
         stats.damage=3-run.hearts
         selected='carve';start()
       }
       if(touch){
         cv.setPointerCapture=()=>{};cv.hasPointerCapture=()=>true
         cv.onpointerdown(new PointerEvent('pointerdown',{pointerId:2,clientX:195}))
         cv.onpointermove?.(new PointerEvent('pointermove',{pointerId:2,clientX:250}))
       }else dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
       for(let j=0;j<12;j++)if(old)update(1/60);else{advance();advance()}
       stats.x=old?x:run.x
       if(touch)cv.onpointerup?.(new PointerEvent('pointerup',{pointerId:2}))
       else dispatchEvent(new KeyboardEvent('keyup',{key:'ArrowRight'}))
       if(!old)selected='summit'
       const t=performance.now()
       start();if(old)playfield()
       stats.restartMs=performance.now()-t
       let frames=0
       while(mode==='play'&&frames<5400){
         if(old)update(1/60)
         else{advance();if(mode==='play')advance()}
         frames++
       }
       return {...stats,seconds:frames/60,outcome:old?mode:run.outcome,points:old?score():run.score,
         first:old?null:run.first}
     },{old,touch})
     assert(r.damage>0&&r.coins>0&&r.flight>0&&r.x>0,JSON.stringify(r))
     trials.push({touch,repeat,old,...r});await p.close()
   }
 }
 fs.writeFileSync('planning/m11/'+(process.argv[2]||'pairs')+'.json',JSON.stringify(trials,null,2))
 console.log('Counterbalanced checks',trials.length)
})
