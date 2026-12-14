const assert=require('node:assert/strict')
require('./browser.cjs')(async b=>{
 const url=process.env.GAME_URL||'file://'+process.cwd()+'/index.html'
 for(const [name,id,style,dir] of [['Nova','nova','classic',0],['Pip','pip','storm',.65],['Lux','lux','mango',-.7]]){
  const p=await b.newPage({hasTouch:true,isMobile:true,viewport:{width:360,height:740}})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.goto(url)
  await p.tap('#crew')
  await p.getByRole('button',{name,exact:true}).tap()
  await p.locator('#styles button').nth(['classic','storm','mango'].indexOf(style)).tap()
  await p.getByText('Ski as '+name).tap()
  await p.reload()
  assert.deepEqual(await p.evaluate(()=>[profile.rider,profile.style]),[id,style])
  const [first,replay]=await p.evaluate(dir=>{
    selected='tricks';start()
    Input.sample=s=>{
      const t=Math.round((s.flight-s.air)*120)
      return [t===11?dir:0,!!s.air&&(t===11||t===65),false]
    }
    function play(){
      while(!run.outcome){
        advance()
        if(run.tick%6===0)redraw()
      }
      return [run.score,run.specials,run.rider,run.outfit.suit]
    }
    const first=play()
    profile.rider='lux';profile.style='classic'
    start(lastRun)
    return [first,play()]
  },dir)
  assert(first[1]>0);assert.deepEqual(first,replay)
  assert.deepEqual(errors,[])
  console.log('Replay match',first)
  await p.close()
 }
})
