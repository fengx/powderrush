const fs=require('node:fs')
const prefix=process.argv[2]||'world',n=Number(process.argv[3]||12)
const dir=fs.mkdtempSync('/private/tmp/powder-scenes-')
console.log(dir)
require('./browser.cjs')(async b=>{
 const p=await b.newPage({viewport:{width:960,height:600}})
 p.on('pageerror',console.error)
 await p.goto('file://'+process.cwd()+'/index.html')
 await p.evaluate(()=>{window.requestAnimationFrame=()=>0})
 await p.waitForTimeout(80)
 for(let i=0;i<n;i++){
  await p.evaluate(([id,dist])=>{selected=id;start();while(!run.outcome&&run.d<dist)advance();redraw()},[prefix+i,Number(process.argv[4]||643)])
  await p.screenshot({path:dir+'/'+String(i).padStart(2,'0')+'.jpg'})
 }
})
