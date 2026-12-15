const Effects=(()=>{
  const pool=Array.from({length:400},()=>({}))
  let used=0,ruts=[],message='',until=0,accent='',pop=0,reward,fall=0
  const words={draft:'Slipstream! +60',raceWin:'Race won! +250',raceLoss:'Rival wins',copyCue:'Copy the flip!',challenge:'Catch me!',reaction:'Wave! +160',copy:'In sync! +350',guide:'Secret trail +500',rescue:'Rescue! +200',jostle:'Easy there!',closePass:'Close pass +100',boost:'Powder rush!',ramp:'Jump again to flip',big:'Big air!',flip:'Front flip',spin:'Spin!',clear:'Cleared!',crash:'Oof!',brush:'Close call! +40',bonus:'Sky bonus +300',pass:'Overtake! +40',alarm:'Avalanche!',miss:'Missed gate',shortcut:'Shortcut!',gem:'Extra heart!',bump:'Bonk!',giant:'Giant coin +250',fence:'Timber!'}
  function reset(){used=fall=0;ruts=[];message='';until=pop=0;reward=null}
  function spray(a,y,color,n,force,kind='snow',bias=0){
    if((quietFlashes||reduced)&&['ring','confetti','star'].includes(kind))return
    const amount=Math.ceil(n*(reduced?.17:[.36,.65,1][detail]))
    for(let i=0;i<amount&&used<[140,260,400][detail];i++){
      const f=pool[used++]
      f.a=a;f.y=y;f.color=color;f.kind=kind;f.vx=(Math.random()-.5+bias)*force
      f.vy=-Math.random()*force*.79;f.life=.33+.38*Math.random()
      f.r=2+Math.random()*5;f.rot=Math.random()*6
    }
  }
  function tick(s){
    const dt=Ski.dt,px=M+s.x*U*.76
    if(s.tick%2===0){
      ruts.push({x:s.x,d:s.d,air:s.air})
      while(ruts.length&&ruts[0].d<s.d-110)ruts.shift()
      if(s.braking)spray(px,620,white,6,410,'snow',s.lean>0?-1:1)
      if(!s.air&&Math.abs(s.lean)>.14)
        spray(px-Math.sign(s.lean)*16,635,white,2,128,s.ground==='ice'?'crystal':'snow',-s.lean)
    }
    if(fall>s.time&&s.tick%3===0)spray(px+(Math.random()-.5)*88,518,white,3,73)
    for(const e of s.events){
      AudioEngine.play(e)
      const a=M+e.x*U*.76,k=e.type
      let text=e.name||words[k]
      if(k==='aurora'||k==='arc')for(const side of [-1,1])spray(px+side*32,599,side>0?'#30fff0':'#ff65d6',26,420,'star',side*.54)
      if(['surf','switchOn','coupling','roof','duck'].includes(k))spray(px,600,k==='surf'?'#63ecff':gold,18,270,'crystal')
      if(['switchCash','surfFinish','trainFinish'].includes(k)){
        spray(px,545,gold,38,360,'star');spray(px,600,white,1,0,'ring')
      }
      if(k==='carve')spray(px,605,'#10baff',46,410,'star')
      if(['crown','cash','recoverHeart','signature'].includes(k)){
        const tint=k==='recoverHeart'?'#ff3661':k==='signature'?s.outfit?.accent||white:gold
        spray(px,535,tint,k==='cash'?108:40,385,'star')
        spray(px,591,tint,1,0,'ring')
      }
      if(k==='discovery'){spray(px,560,white,62,410);spray(px,540,gold,14,296,'star')}
      if(k==='power')text=Powers.catalog[e.power][0]+'!'
      if(k==='blocked')text='Saved!'
      if(k==='collapse')text='Cracked!'
      if(k==='bank')text='Boost bank +35'
      if(k==='land')text=e.bonus?e.name+' · '+e.grade+' +'+e.bonus:e.grade==='clean'?'':e.grade
      if(k==='coin'){
        spray(px,591,gold,12,236,'star');spray(px,594,'#ff9123',6,190,'coin')
        pop=s.time+.17;reward=s.id==='attack'||s.id==='race'?null:{px,until:s.time+.42,value:e.value}
        if(e.chain%5===0)text=e.chain+' coin streak!'
        if(e.chain%20===0){
          text=s.id==='attack'||s.id==='race'?'Coin streak ×'+e.chain:'Jackpot · +'+e.value
          for(let j=0;j<4;j++)spray(px,506,[gold,'#ff4c62','#00bbc9',white][j],48,560,'confetti')
        }
      }
      if(['land','big','jump','ramp','pole'].includes(k)){
        spray(a,630,white,k==='land'?(e.quality==='heavy'?135:70):32,324)

        if(k==='pole'){
          text={bend:'Pole slap!',snap:'Snap!',fall:'Pole down!'}[e.pole]
          if(e.pole==='snap')spray(a,555,red,19,360,'chip')
        }
      }
      if(['smash','crash','brush','bump','fence'].includes(k)){
        spray(a,557,white,k==='brush'?18:74,378)
        if(k!=='fence')spray(a,585,'#0a6867',26,360,'needle')
        if(k==='smash'||k==='fence')spray(a,600,'#884426',28,385,'chip')
        if(k==='smash')text='Smash ×'+e.count+'  +'+75*e.count
        if(k==='crash'||k==='brush')fall=s.time+.48
      }
      if(['boost','perfect','turbo'].includes(k)){
        spray(px,605,gold,k==='boost'?96:30+Math.min(s.perfects*5,20),390,'star')
        if(k==='perfect')text='Perfect!'+(s.perfects>1?' ×'+s.perfects:'')
      }
      if(['land','smash','crash','boost'].includes(k))spray(px,620,k==='boost'?gold:white,1,0,'ring')
      if(until>s.time&&['cash','recoverHeart','dropped','signature','carve','perfectLaunch'].includes(accent)&&!['crash','alarm','recoverHeart','cash','rope'].includes(k))continue
      if(until>s.time&&(accent==='discovery'&&k!=='crash'||k==='clear'||accent==='alarm'&&k==='perfect'||accent==='pole'&&['gate','miss'].includes(k)))continue
      if((s.id==='race'||s.id==='frenzy'&&k==='land')&&text)text=text.replace(/ *\+\d+$/,'')
      if(text){message=text;accent=k;until=s.time+(['alarm','ramp','boost'].includes(k)?1.08:.72)}
    }
    for(let i=used-1;i>=0;i--){
      const f=pool[i];f.life-=dt
      if(f.life<=0){pool[i]=pool[--used];pool[used]=f;continue}
      if(f.kind==='ring'){f.r+=dt*260;continue}
      f.a+=dt*f.vx;f.y+=dt*f.vy;f.vy+=dt*740;f.rot+=dt*9
    }
  }
  function tracks(s,project,size){
    for(const side of [-1,1]){
      c.beginPath()
      for(const t of ruts){
        const [a,b,z]=project(t.d,t.x)
        const pos=a+side*20*size*z
        if(t.air)c.moveTo(pos,b);else c.lineTo(pos,b)
      }
      if(s.aurora){
        const color=side<0?'#ec289b':'#006ee9'
        draw(null,color,12);draw(null,side<0?'#ffc3f2':'#82fff0',5)
      }else draw(null,s.speed>139?'#f43bca':s.rush?gold:'#3981be70',4)
    }
  }
  function drawFx(s){
    for(let i=0;i<used;i++){
      const f=pool[i];c.globalAlpha=Math.min(.92,f.life*3)
      if(f.kind==='star'||f.kind==='crystal')spark(f.a,f.y,f.r*1.5,f.color)
      else if(f.kind==='ring')oval(f.a,f.y,f.r,f.r*.34,null,f.color,4)
      else if(f.kind==='snow'||f.kind==='coin')oval(f.a,f.y,f.r,f.kind==='coin'?f.r*.52:f.r,f.color)
      else{at(f.a,f.y,1,f.rot);rect(-2,-f.r,f.kind==='needle'?2:5,f.r*2,1,f.color);end()}
    }
    c.globalAlpha=1
    if(reward?.until>s.time){
      const ttl=reward.until-s.time
      c.globalAlpha=Math.min(1,ttl*6)
      at(reward.px-M+(reward.px>M?-65:65),0)
      label('+'+reward.value,492+ttl*89,.64,gold);end();c.globalAlpha=1
    }
    if(until>s.time){
      const bump=reduced?1:1+.06*Math.sin(Math.min(1,(until-s.time)*4)*pi)
      const receipt=innerHeight>innerWidth&&Loot.receipt(s)||s.legend&&(!$('#advice').hidden||!s.course.mountain.current?.locked)
      if(!receipt&&(!s.course.mountain?.vault?.lodge||!s.course.mountain.vault.loot||accent==='raceWin'||accent==='raceLoss'))label(message,Math.max(171,(s.course.mountain && (s.air||s.charge)?116:90)*H/innerHeight+28),bump,accent==='alarm'||accent==='crash'?'#ff8a5d':gold)
    }
  }
  return {tick,reset,tracks,drawFx,pop:()=>pop}
})()
