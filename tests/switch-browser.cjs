const a=require('node:assert/strict')
const driver=require('./expedition.cjs')
require('./browser.cjs')(async b=>{
 for(const [width,height] of [[320,568],[480,320],[390,844],[1440,900]]){
  const errors=[],mobile=width<1000
  const p=await b.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto((process.env.GAME_URL||'file://'+process.cwd()+'/index.html')+'?legend=30000')
  await p.evaluate(()=>window.requestAnimationFrame=()=>0)
  await p.waitForTimeout(80)
  await p.locator('#actions button').first().click({timeout:5000})
  await p.locator('#actions button').first().click({timeout:5000})
  const advance=async n=>p.evaluate(n=>{for(let i=0;i<n;i++)advance();redraw()},n)
  const cdp=mobile?await p.context().newCDPSession(p):null
  await advance(6)
  const chord=async()=>{
    if(!mobile)return p.keyboard.press('x')
    const [brake,jump]=await p.evaluate(()=>['#brake','#jump'].map((k,j)=>{
      const r=document.querySelector(k).getBoundingClientRect()
      return {x:r.x+r.width/2,y:r.y+r.height/2,id:j+1}
    }))
    const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
    await touch('touchStart',[brake])
    await advance(2)
    a.equal(await p.locator('#jump').textContent(),'180°')
    await touch('touchStart',[brake,jump])
    if(width!==390)await advance(1)
    await touch('touchEnd',[])
  }
  await chord();await advance(2)
  a.equal(await p.evaluate(()=>run.trick),'pivot')
  await advance(34)
  if(process.env.CAPTURE)await p.screenshot({path:'/private/tmp/pivot-'+width+'.png'})
  await advance(50)
  if(process.env.CAPTURE)await p.screenshot({path:'/private/tmp/switch-'+width+'.png'})
  a(await p.evaluate(()=>run.flow.switch))
  const turn=await p.evaluate(driver=>{
    const pilot=Function('M','return '+driver)(Mountain),old=Input.sample
    Input.sample=s=>[...pilot(s),true]
    while(run.d<1260&&!run.outcome){advance();if(run.tick%18===0)redraw()}
    Input.sample=old
    redraw()
    return [run.hearts,run.flow.switchChain,run.flow.switch,run.score,run.flow.switchPoints]
  },driver.toString())
  console.log('gates',width,turn)
  a(turn[2]&&turn[1]===3)
  if(process.env.CAPTURE)await p.screenshot({path:'/private/tmp/switch-gates-'+width+'.png'})
  await chord();await advance(108)
  const score=await p.evaluate(driver=>{
    if(run.flow.switch)throw Error('still switch')
    const pilot=Function('M','return '+driver)(Mountain)
    Input.sample=s=>[...pilot(s),true]
    while(!run.outcome&&run.tick<24000){
      if(mode==='draft'){document.querySelector('#actions button').click();continue}
      advance()
      if(run.tick%60===0)redraw()
    }
    return [run.tick,run.flow.switchPoints,run.flow.switchBest,run.score,run.outcome]
  },driver.toString())
  console.log('finish',width,score)
  await p.reload();await p.waitForTimeout(80)
  const replay=await p.evaluate(()=>{
    start(lastRun)
    while(!run.outcome&&run.tick<24000)advance()
    return [run.tick,run.flow.switchPoints,run.flow.switchBest,run.score,run.outcome]
  })
  a.deepEqual(replay,score)
  a.deepEqual(errors,[])
  await p.close()
 }
})
