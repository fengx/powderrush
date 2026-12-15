const fs=require('node:fs')
const version=process.argv[2]||'M02'
require('./browser.cjs')(async browser=>{
 const results={}
 for(const [name,width,height,dpr,cpu] of [['retina',1728,1117,2,1],['phone',390,844,3,4],['desktop',1280,800,1,1]]){
  const p=await browser.newPage({viewport:{width,height},deviceScaleFactor:dpr,isMobile:width<500,hasTouch:width<500})
  const session=await p.context().newCDPSession(p)
  await session.send('Emulation.setCPUThrottlingRate',{rate:cpu})
  p.on('pageerror',e=>console.error(e.message))
  await p.goto(process.env.GAME_URL||'file://'+process.cwd()+'/index.html')
  await p.evaluate(()=>{
    const draw=redraw
    window.costs=[];window.times=[]
    redraw=()=>{const t=performance.now();draw();if(mode==='play'){costs.push(performance.now()-t);times.push(t)}}
    Input.sample=s=>{
      const D=s.d-s.course.alarm,delta=s.d-934
      const goal=D>=-72?(D<175?-.39:D<397?.4:0):delta>=-100&&delta<280?.55:0
      return [clamp((goal-s.x)*7-s.v*.77-s.lean*.5),s.air>0&&!s.trick&&s.flight-s.air>.18]
    }
  })
  if(/^m1[456]/.test(version)){
    await p.evaluate(([driver,fast])=>{
      selected='descent'
      const pilot=Function('M','return '+driver)(Mountain)
      Input.sample=s=>{
        const q=s.course.mountain.current,a=q?.showpiece
        if(a?.ride&&a.kind===1&&!a.done){
          const target=Rides.lane(q,a.ride.d+18),cue=Spectacle.cue(s)
          return [clamp((target-s.x)*10-s.v*.42-s.lean*.22),cue?.action==='jump',false,cue?.action==='crouch',true]
        }
        return [...pilot(s),fast]
      }
    },[require('./expedition.cjs').toString(),/^m1[56]/.test(version)])
  }
  if(version.startsWith('m16')){
    await p.evaluate(()=>{openDescent(0,30001);document.querySelector('#actions button').click()})
  }else await p.click('#start')
  if(version.startsWith('m16plus'))await p.waitForFunction(()=>mode==='draft'&&run.tick>0||mode==='end',null,{timeout:90000})
  else if(/^m1[456]/.test(version))await p.waitForFunction(()=>run.time>=32||mode==='end',null,{timeout:60000})
  else await p.waitForFunction(()=>mode==='end',undefined,{timeout:90000})
  results[name]=await p.evaluate(()=>{
    const spans=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
    const pct=(values,k)=>+values[Math.floor(values.length*k)].toFixed(2)
    const wall=(times.at(-1)-times[0])/1000
    return {fps:+(spans.length/wall).toFixed(1),p95ms:pct(spans,.95),p99ms:pct(spans,.99),over33ms:spans.filter(x=>x>33.5).length,over50ms:spans.filter(x=>x>50).length,drawP95:pct(costs.sort((a,b)=>a-b),.95),size:[cv.width,cv.height],seconds:+wall.toFixed(2),outcome:run.outcome,bursts:run.bursts||0,ride:run.legend?.scenes?.[0]?.rideLabel,crew:run.legend?.crewResults?.[0]?.place}
  })
  console.log(version,name,results[name])
  fs.writeFileSync((/^m1[456]/.test(version)?'planning/'+(version.startsWith('m16plus')?'m16plus':version.slice(0,3))+'/':'planning/m02/')+version+'.json',JSON.stringify(results,null,2))
  await p.close()
 }
})
