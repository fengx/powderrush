const a=require('node:assert/strict'),pilot=require('./expedition.cjs')
const url=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
require('./browser.cjs')(async browser=>{
 for(const [width,height] of [[320,568],[390,844],[480,320],[844,390],[768,1024],[1440,900]]){
  const errors=[],mobile=width<1000
  const p=await browser.newPage({viewport:{width,height},hasTouch:mobile,isMobile:mobile})
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  await p.evaluate(driver=>{
   window.requestAnimationFrame=()=>0
   const ski=Function('M','return '+driver)(Mountain)
   Input.sample=s=>[...ski(s,-.35,-.4),true]
  },pilot.toString())
  async function tap(id){await p.locator(id).first()[mobile?'tap':'click']({timeout:4000})}
  async function fit(screen){
    const issues=await p.evaluate(()=>{
      const b=document.querySelector('#panel'),rect=e=>e.getBoundingClientRect()
      const messages=[]
      for(const e of document.querySelectorAll('nav button,#menu button,#panel button,#hud button,#status,#advice')){
        const r=rect(e)
        if(!r.width||!r.height||!e.checkVisibility())continue
        if(r.x<-.1||r.right>innerWidth+.1||r.height<43&&e.matches('button'))messages.push([e.id||e.textContent,r.toJSON()])
        if(!b.contains(e)&&(r.y<0||r.bottom>innerHeight+1))messages.push([e.id,r.y,r.bottom])
      }
      if(!b.hidden&&b.scrollWidth>b.clientWidth+1)messages.push(['panel overflow',b.scrollWidth,b.clientWidth])
      return messages
    })
    a.deepEqual(issues,[],width+' '+screen+' '+JSON.stringify(issues))
    if(process.env.CAPTURE&&[320,480,1440].includes(width))await p.screenshot({path:'/private/tmp/l-'+width+'-'+screen+'.png'})
  }
  await fit('home');await tap('#legendRun');await fit('lodge')
  await tap('.peakNav button:last-child');await tap('.peakNav button:first-child')
  await tap('#actions button:nth-child(4)');await fit('suits')
  await tap('#wardrobe button:last-child')
  await tap('#actions button:nth-child(3)');await fit('rules')
  await tap('#actions button');await fit('draft')
  for(let stage=0;stage<3;stage++){
    a.equal(await p.evaluate(()=>mode),'draft')
    await tap('#actions button')
    if(stage===0){
      await p.evaluate(()=>{for(let i=0;i<90;i++)advance();redraw()})
      await fit('ski')
      await tap('#routePin');await fit('pause')
      await tap('#actions button')
    }
    await p.evaluate(()=>{
      let end=run.tick+19000
      while(mode==='play'&&run.tick<end){
        advance()
        if(run.tick%60===0)redraw()
      }
    })
    if(!stage)await fit('pair')
  }
  await fit('finish')
  await tap('#actions button:has-text("Replay finale")')
  await p.evaluate(()=>{while(clipEnd&&run.tick<40000){advance();if(run.tick%30===0)redraw()}})
  a.equal(await p.evaluate(()=>mode),'end')
  const result=await p.evaluate(()=>[run.score,run.tick,run.legend.picks,run.legend.scenes,run.legend.skin,run.outcome])
  a.equal(result[2].length,3);a.equal(result[3].length,3);a.equal(result[4],7)
  await p.reload()
  const replay=await p.evaluate(()=>{
    start(lastRun)
    while(!run.outcome&&run.tick<40000)advance()
    return [run.score,run.tick,run.legend.picks,run.legend.scenes,run.legend.skin,run.outcome]
  })
  a.deepEqual(replay,result)
  await p.goto(url+'?legend=35009')
  a.equal(await p.evaluate(()=>mode),'legend')
  await p.evaluate(()=>window.requestAnimationFrame=()=>0)
  await tap('#actions button:nth-child(5)')
  await tap('#actions button')
  await p.keyboard.down('ArrowUp')
  await p.evaluate(()=>{while(run.d<470)advance();redraw()})
  await p.keyboard.up('ArrowUp')
  a.match(await p.innerText('#combo'),/^Storm /)
  a.match(await p.innerText('#buffs'),/^Gates /)
  await fit('storm')
  await p.setViewportSize({width:height,height:width})
  await p.waitForTimeout(75)
  await p.evaluate(()=>redraw())
  await fit('rotate')
  await p.evaluate(()=>{while(!run.outcome&&run.tick<18000)advance()})
  const lost=await p.evaluate(()=>[run.outcome,run.tick,run.score])
  a.equal(lost[0],'Storm caught you')
  a.deepEqual(await p.evaluate(()=>{start(lastRun);while(!run.outcome&&run.tick<18000)advance();return [run.outcome,run.tick,run.score]}),lost)
  a.deepEqual(errors,[])
  console.log(width,height,result[0],result[1],result[5],'exact')
  await p.close()
 }
})
