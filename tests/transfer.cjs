const a=require('node:assert/strict'),fs=require('node:fs')
const url=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
require('./browser.cjs')(async b=>{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(url+'?stunt=surf')
 await p.evaluate(()=>window.requestAnimationFrame=()=>0)
 await p.tap('#actions button')
 await p.keyboard.down('ArrowUp')
 await p.evaluate(()=>{while(!run.outcome&&run.tick<6000)advance()})
 await p.keyboard.up('ArrowUp')
 const pending=p.waitForEvent('download')
 await p.getByRole('button',{name:'Save replay file'}).click()
 const downloaded=await pending
 const file=fs.readFileSync(await downloaded.path())
 const recorded=await p.evaluate(()=>[run.score,run.outcome,run.tick])
 await p.close()
 const guest=await b.newPage()
 guest.on('pageerror',e=>errors.push(e.message))
 await guest.goto(url+'?legend=30001')
 await guest.evaluate(()=>window.requestAnimationFrame=()=>0)
 await guest.getByRole('button',{name:'Stunt park'}).click()
 async function open(name,buffer){
   const picker=guest.waitForEvent('filechooser')
   await guest.getByRole('button',{name}).click()
   await (await picker).setFiles({name:'ski.json',mimeType:'application/json',buffer})
 }
 await open('Open replay file',Buffer.from('{"legend":true}'))
 await guest.waitForFunction(()=>mode==='badReplay',null,{polling:30,timeout:3000})
 await open('Try another',file)
 await guest.waitForFunction(()=>mode==='play',null,{polling:30,timeout:3000})
 const actual=await guest.evaluate(()=>{
   while(!run.outcome&&run.tick<6000)advance()
   if(read('rushTape')||read('legend4'))throw Error('Replay changed the guest record')
   return [run.score,run.outcome,run.tick]
 })
 a.deepEqual(actual,recorded)
 a.deepEqual(errors,[])
 console.log('File export, invalid data, guest playback, profile isolation',actual)
 await guest.close()
})
