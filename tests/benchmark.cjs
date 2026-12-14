const fs=require('node:fs')
const baseline=process.argv.includes('original')
require('./browser.cjs')(async b=>{
 const results={}
 for(const mobile of [false,true]){
 const name=mobile?'touch':'desktop'
 const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1280,height:800},deviceScaleFactor:mobile?2:1,hasTouch:mobile,isMobile:mobile})
 await p.goto('file://'+process.cwd()+(baseline?'/original':'')+'/index.html')
 await p.evaluate(()=>{window.framesAt=[];function sample(t){framesAt.push(t);requestAnimationFrame(sample)}requestAnimationFrame(sample)})
 await p.click('#start')
 await p.waitForTimeout(1000)
 if(mobile)await p.touchscreen.tap(280,480)
 await p.screenshot({path:'planning/m01/'+(baseline?'original-':'new-')+name+'.png'})
 await p.waitForTimeout(3500)
 results[name]=await p.evaluate(old=>{
 const gaps=framesAt.slice(1).map((n,i)=>n-framesAt[i]).sort((a,b)=>a-b)
 const game=old?{score:score(),distance:Math.floor(d/5),hearts,x,best}:{score:run.score,distance:Math.floor(run.d/5),hearts:run.hearts,x:run.x,best}
 return {...game,frames:gaps.length,fps:+(1000*gaps.length/(framesAt.at(-1)-framesAt[0])).toFixed(1),p95:+gaps[Math.floor(.95*gaps.length)].toFixed(2)}
 },baseline)
 await p.close()
 }
 console.log(results)
 fs.writeFileSync('planning/m01/'+(baseline?'original':'new')+'.json',JSON.stringify(results,null,2))
})
