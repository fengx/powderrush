const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 const p=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 p.on('pageerror',console.error)
 await p.goto('file://'+process.cwd()+'/index.html')
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0})
 await p.waitForTimeout(75)
 for(const id of process.argv.slice(2)){
   const report=await p.evaluate(id=>{
     selected=id;start();let frames=0
     while(!run.outcome&&run.tick<12500){
       if(run.tick%16===0){redraw();frames++}
       advance()
     }
     return [id,run.outcome,frames,run.score]
   },id)
   assert(report[2]>1);console.log(report)
 }
})
