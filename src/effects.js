const Effects=(()=>{
  let flakes=[],ruts=[],message='',until=0,accent='',pop=0
  const words={perfect:'Perfect!',boost:'Powder rush!',ramp:'Jump again to flip',big:'Big air!',flip:'Front flip',spin:'Spin!',clear:'Cleared!',pole:'Pole slap!',crash:'Oof!',brush:'Close call! +40',smash:'Smash! +75',bonus:'Sky bonus +300',pass:'Overtake! +40',alarm:'Avalanche!',miss:'Missed gate',shortcut:'Shortcut!',gem:'Extra heart!'}
  function reset(){flakes=[];ruts=[];message='';until=pop=0}
  function spray(s,a,y,color,n,force,bias=0,kind='snow'){
    for(let i=0;i<(reduced?n*.25:n);i++)flakes.push({a,y,color,kind,
      vx:(Math.random()-.5+bias)*force,vy:-Math.random()*force*.76,
      life:.28+.39*Math.random(),r:2+Math.random()*6})
  }
  function tick(s){
    const dt=Ski.dt,px=M+s.x*U*.76
    if(s.tick%2===0){
      ruts.push({x:s.x,d:s.d,air:s.air})
      while(ruts.length&&ruts[0].d<s.d-110)ruts.shift()
      if(!s.air&&Math.abs(s.lean)>.14)
        spray(s,px-Math.sign(s.lean)*16,635,white,2,128,-s.lean)
    }
    for(const e of s.events){
      AudioEngine.play(e)
      const a=M+e.x*U*.76
      if(e.type==='coin'){
        spray(s,px,591,gold,11,226,0,'star');pop=s.time+.17
      }
      if(['land','big','jump','ramp','pole'].includes(e.type))spray(s,a,630,white,e.type==='land'?54:24,310)
      if(['smash','crash','brush'].includes(e.type)){
        spray(s,a,557,white,45,370)
        spray(s,a,585,'#0a6867',20,360,0,'chip')
        if(e.type==='smash')spray(s,a,600,'#884426',28,385,0,'chip')
      }
      if(['boost','perfect','turbo'].includes(e.type))spray(s,px,605,gold,26,390,0,'star')
      if(until>s.time&&(e.type==='clear'||accent==='alarm'&&e.type==='perfect'))continue
      const text=e.type==='land'&&e.bonus?'Stuck it! +'+e.bonus:words[e.type]
      if(text){message=text;accent=e.type;until=s.time+(['alarm','ramp','boost'].includes(e.type)?1.08:.72)}
    }
    for(const f of flakes){f.a+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*705;f.life-=dt}
    flakes=flakes.filter(f=>f.life>0)
  }
  function tracks(s,project,size){
    for(const side of [-1,1]){
      c.beginPath()
      for(const t of ruts){
        const [a,b,z]=project(t.d,t.x)
        const pos=a+side*20*size*z
        if(t.air)c.moveTo(pos,b)
        else c.lineTo(pos,b)
      }
      draw(null,s.rush?gold:'#3981be70',4)
    }
  }
  function drawFx(s){
    for(const f of flakes){
      c.globalAlpha=Math.min(1,f.life*3)
      if(f.kind==='star')spark(f.a,f.y,f.r*1.6,f.color)
      else if(f.kind==='chip'){at(f.a,f.y,1,f.life*10);rect(-3,-f.r,6,f.r*2,1,f.color);end()}
      else oval(f.a,f.y,f.r,f.r,f.color)
    }
    c.globalAlpha=1
    if(until>s.time){
      const bump=reduced?1:1+.06*Math.sin(Math.min(1,(until-s.time)*4)*pi)
      label(message,Math.max(171,86*H/innerHeight+28),bump,accent==='alarm'||accent==='crash'?'#ff8a5d':gold)
    }
  }
  return {tick,reset,tracks,drawFx,pop:()=>pop}
})()
