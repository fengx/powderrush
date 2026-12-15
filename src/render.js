const $=q=>document.querySelector(q), cv=$('canvas')
let c=cv.getContext('2d',{alpha:false})
let treeCache
function forest(a,b,h){
  if(a+h*.4<0||a-h*.4>W)return
  if(!treeCache){
    treeCache=document.createElement('canvas');treeCache.width=480;treeCache.height=660
    const main=c
    c=treeCache.getContext('2d');c.lineJoin='round'
    pine(240,620,600)
    c=main
  }
  c.drawImage(treeCache,a-h*.4,b-h*1.033,h*.8,h*1.1)
}
// Rasterize the two distant opponents once instead of applying a filter
// to every vector of each costume on every frame.
const rivals=new Map()
function rival(o,a,b,size){
  if(o.kind!=null){
    const k=o.kind,now=run.worldTime,delta=o.takeoff?(now-o.takeoff)%1.28:0
    const [tuck,arms,spread,twist,head]=poses[o.pose||'glide']
    const wave=o.wave&&now-o.wave<.76
    at(a,b,size*(k===9?1.27:1),o.fallen?1.35:Math.sin(now*2)*.08)
    if(k===6)for(let i=1;i<=2;i++)rider(-i*52,-i*45,.52,-.2,0,0,false)
    if(k===2)rect(-58,-1,116,19,9,'#753e99',ink,4)
    const y=delta?Math.sin(delta/1.28*pi)*96:0
    rider(0,0,1,(o.pos-o.x)*2,y,delta/1.28*pi*2,false,{tuck,arms:wave?1.72:arms,spread,twist,head})
    const paint=Team.colors[k]
    rect(-36,-138-y,72,27,13,paint,ink,4)
    if(k===9)for(let sign of [-1,1])path([sign*35,-126,sign*56,-154,sign*48,-112],white,ink,4)
    if(k===5||k===6)rect(-47,-126,95,8,4,ink)
    if(k===8)spark(0,-150,28,gold)
    if(k===1||k===7)path([-21,-136,0,-118,21,-136],null,white,6)
    if(k===3)path([0,-152,-19,-124,4,-126,-1,-108,21,-136,3,-134],gold)
    if(k===0)oval(0,-145,12,12,white,ink,4)
    const title=o.fallen?'Rescue':k===8?'Follow':Team.kinds[k]
    rect(-63,-191-y,126,36,15,ink);c.font='bold 24px Arial';c.fillStyle=white;c.textAlign='center';c.fillText(title,0,-165-y)
    end();return
  }
  if(!rivals.has(o.hue)){
    const main=c,sprite=document.createElement('canvas')
    sprite.width=416;sprite.height=340
    c=sprite.getContext('2d');c.lineJoin=c.lineCap='round'
    c.filter='hue-rotate('+o.hue+'deg)'
    rider(208,305,2,.18,0,0,false)
    c=main
    rivals.set(o.hue,sprite)
  }
  at(a,b,size,.15*Math.cos(clock*2+o.hue))
  c.drawImage(rivals.get(o.hue),-104,-152.5,208,170)
  end()
}
function label(text,y,size=1,color=white){
  at(M,y,size,-.035)
  c.textAlign='center';c.font='italic 1000 '+Math.min(35,W*.088)+'px "Arial Black", Arial'
  c.strokeStyle=ink;c.lineWidth=8;c.strokeText(text,0,0,W*.86);c.fillStyle=color;c.fillText(text,0,0,W*.86);end()
}
function terrain(s,p){
  for(const tile of s.course.tiles){
    const {kind,start,stop,x:a,w}=tile
    if(kind==='packed')continue
    const far=Math.min(s.d+282,stop),near=Math.max(s.d-78,start)
    if(near>=far)continue
    let color=Courses.snow[kind][3]
    const L=p(far,a-w),R=p(far,a+w),B=p(near,a+w),A=p(near,a-w)
    c.save()
    path([L[0],L[1],R[0],R[1],B[0],B[1],A[0],A[1]],grad(L[1],A[1],color+'9c',color),white,3)
    c.clip()
    for(let dist=start;dist<=stop;dist+=26){
      if(dist>far||dist<near-25)continue
      const [u,y,z]=p(dist,a)
      at(u,y,z)
      const symbol={spring:'↟',candy:'+',sticky:'●',volcano:'▲',rainbow:'★'}[kind]
      if(symbol){
        if(kind==='rainbow')rect(-U,-48,2*U,44,0,['#33d4ef','#ffd339','#cc79f5','#75e793'][Math.round((dist-start)/26)%4])
        c.fillStyle=white;c.textAlign='center';c.font='900 30px Arial'
        for(let i=-2;i<=2;i++)c.fillText(symbol,i*110,0)
      }else if(kind==='ice'){
        for(let i=-3;i<=3;i++)path([i*120,0,i*120+105,-46,i*120+60,-18],'#ffffff88')
      }else if(kind==='powder'){
        for(let i=-3;i<=3;i++){
          const x=i*67+Math.sin(dist+i)*11
          path([x-36,0,x-9,-15,x+11,-13,x+36,-1,x+11,4],'#b9e8ff')
          path([x-36,0,x-9,-15,x+11,-13,x+6,-7],'#fff')
          path([x+11,-13,x+36,-1,x+6,-7],'#daedff')
        }
      }else if(kind==='cosmic'){
        for(let i=-3;i<=3;i++)spark(i*43,Math.sin(i+dist)*17,9,white)
      }else if(kind==='turbo'){
        for(let r of [-10,10])path([-47,r,0,r-16,47,r],null,'#fffcdb',10)
      }else{
        for(let i=-2;i<=2;i++)path([i*70,0,i*70-17,-25,i*70+12,-37,i*70,-65],null,'#ffb737',6)
      }
      end()
    }
    c.restore()
    if(kind==='powder'&&!s.classic&&w>=1){
      const {x,w:half}=Courses.groomed
      const strip=[p(far,x-half),p(far,x+half),p(near,x+half),p(near,x-half)]
      path(strip.flatMap(point=>point.slice(0,2)),'#11ab9e',white,3)
      for(let d=start+18;d<stop;d+=32)if(d<far&&d>=near){
        const [u,y,z]=p(d,x)
        at(u,y,z)
        for(const j of [0,10])path([-U*.12,j,0,j-10,U*.12,j],null,white,5)
        end()
      }
    }
  }
}
function avalanche(s){
  const front=808-139*s.pressure
  const gust=reduced?0:clock
  for(let i=0;i<52;i++){
    const t=(gust*1.5+i*.317)%1
    const a=(i*141.3)%W
    oval(a+Math.sin(i+t*5)*23,front-162*t,2+(i%6),2+i%6,'#ffffffbc')
  }
  for(const side of [-1,1]){
    for(let j=0;j<7;j++){
      const r=W*.032+j*3
      const h=front-40-j*15*s.pressure
      oval(M+side*W*(.22+j*.05),h+Math.sin(gust*8+j)*10,r,45,'#afdcffdd')
    }
  }
  for(let layer=0;layer<3;layer++){
    const y=front+layer*43
    for(let i=0;i<W+100;i+=54){
      const wave=Math.sin(i*5+clock*(reduced?0:6))*16
      oval(i+wave,y+wave,72,54,layer===0?'#7dbae6':layer===1?'#caedff':white)
    }
    rect(0,y+35,W,230,0,layer===0?'#7dbae6':layer===1?'#caedff':white)
  }
}
function playfield(s){
  d=s.d;x=s.x;clock=s.time
  let zone=s.id==='endless'?Math.floor(d/1100)%3:Worlds.themes[s.course.world]||0
  if(s.course.mountain?.vault)zone=[2,1,0,0,2][s.course.mountain.current?.zone||0]
  if(stage!==zone){stage=zone;scenery(false)}
  const zoom=reduced?1:1-.205*clamp((s.speed-82)/91)
  const size=Math.min(.83,U/228)*zoom
  const player=M+x*U*.76
  function project(dist,pos){
    const diff=dist-d
    const t=Math.max(0,1-diff/(290/zoom))
    const q=diff<0?1-diff/167:t*t
    const z=.115+q*.885
    const pitch=s.course.mountain&&!reduced?(s.course.mountain.grade-1||0)*115:0
    return [M+(pos-x*.24)*U*z,220+412*q+pitch*(1-q),z]
  }
  at(!reduced&&s.crash?Math.sin(clock*88)*s.crash*12:0,0)
  snowfield(false,zoom)
  if(s.aurora){
    const t=reduced||quietFlashes?0:s.time
    c.save();c.globalAlpha=Math.min(1,s.aurora/60)
    rect(0,0,W,220,0,grad(0,220,'#1e1245dd','#32248d83','#213f6f00'))
    for(let j=0;j<3;j++){
      const pts=[]
      for(let i=0;i<=36;i++){
        const u=i/36
        pts.push(W*u,112+Math.sin(u*6+t*1.9+j*.48)*33+Math.cos(u*13+t)*20+j*10)
      }
      path([0,0,...pts,W,0],grad(0,165,'#42e0fc00',['#40ffd088','#21eafa88','#ff56c577'][j]))
      path(pts,null,['#64ffe6','#42c8f8','#ed6aff'][j],2)
    }
    c.restore()
  }
  const festival=s.course.mountain?.current?.encounter
  if(festival?.special&&festival.k===9&&Math.abs(d-festival.d)<340){
    c.save();c.globalAlpha=Math.min(.87,(340-Math.abs(d-festival.d))/118)
    rect(0,0,W,H*.54,0,grad(0,H*.54,'#080542','#4b175c','#47108100'))
    for(let i=0;i<3;i++){
      const p=reduced||quietFlashes?.7:(s.time*.65+i*.36)%1
      for(let j=0;j<14;j++){
        const a=j*pi/7
        spark(W*(i+1)/4+Math.cos(a)*p*99,160+Math.sin(a)*p*94+p*20,9-p*6,[gold,'#ff7d99','#7dfcff'][i])
      }
    }
    c.restore()
  }
  terrain(s,project)
  if(s.course.mountain){
    mountainTerrain(s,project)
    if(s.legend?.plus)Aftermath.draw(s,project)
    const m=s.course.mountain,q=m.current
    if(m.vault&&q?.zone>=2)for(let j=0;j<4;j++){
      const y=Math.floor(d/81)*81+81*j
      for(const side of [-1,1]){
        const [a,b,z]=project(y,side*1.32)
        if(q.zone===4||q.zone===3&&Math.floor(y/81)%2===0){at(a,b,z*.88);house('#b54635');end()}
        else pine(a,b,132*z)
      }
    }
  }
  else sceneryProps(s,project)
  if(s.legend)Spectacle.trail(s,project)
  const span=liftSpan(s,project)
  Effects.tracks(s,project,size)
  if(s.legend?.plus)Crew.draw(s,project,size)
  if(s.course.mountain)drawChallenger(s,s.course.mountain.current||s.course.mountain.sections[0],project)
  const edge=s.course.objects.find(o=>o.type==='edge'&&!o.hit&&o.d-d<=284)
  if(edge)edgePath(s,edge,project)
  const crownGate=s.carrying&&s.course.objects.find(o=>o.type==='gate'&&!o.hit&&o.d>s.d)
  const list=s.course.objects.filter(o=>!o.gone&&o.d-d<=285&&d-o.d<=120)
  for(const o of s.course.racers)list.push(o)
  list.sort((a,b)=>b.d-a.d)
  for(const o of list){
    if((s.branch&&o.lane&&o.lane!==s.branch)||o.gone||o.d-d>285||d-o.d>120)continue
    const [a,b,z]=project(o.d,o.pos??o.x),age=o.hit?clock-o.hit:0
    c.globalAlpha=Math.min(1,(285+d-o.d)/54)
    if(s.course.mountain)mountainPiece(o,a,b,z)
    if(o.e||o.type==='visitor')encounterArt(o,a,b,z)
    if(o.hazard)eventObject(o,a,b,z)
    if(o.type==='discovery')discovery(o.find,a,b,z)
    if(o.type==='gate'){
      if(o===crownGate){
        const w=U*.119*z
        path([a-w,b,a-w*.72,b-63*z,a+w*.72,b-63*z,a+w,b],'#ffc916bb',white,2*z)
        at(a,b-75*z,Math.max(.58,z))
        path([-22,-20,-10,-10,0,-29,10,-10,22,-20,15,3,-15,3],gold,ink,3)
        rect(-40,6,80,26,7,ink,gold,2)
        c.font='900 18px Arial';c.textAlign='center';c.fillStyle=gold;c.fillText('+1,400',0,25)
        end()
      }
      if(s.course.world===10)oval(a,b,U*o.w*z,17*z,'#ffe985ae')
      flag(a,b,U*o.w*z,110*z,s.course.show===7,o.bend?o.bend*Math.sin(age*15)*Math.exp(-age*4)*1.52:0,o.bend,o.pole,age)
      if(o.shortcut!=null)flag(project(o.d,o.shortcut)[0],b,U*.18*z,103*z,true)
    }
    if(o.type==='tree'){
      at(a,b,1,o.bump?o.bump*Math.sin(age*19)*.39*Math.exp(-age*5):0)
      pine(0,0,z*size*169,true);end()
    }
    if(o.type==='power'){
      at(a,b-42*z,z,Math.sin(clock*4)*.09);oval(0,0,32,32,ink,white,4)
      c.fillStyle=gold;c.font='900 32px Arial';c.textAlign='center';c.fillText(Powers.catalog[o.power][1],0,11)
      spark(21,-20,12);end()
    }
    if(o.type==='edge'&&!o.hit)edgePrize(a,b,z,o.heart&&s.hearts<3)
    if(o.type==='relic'&&!o.hit)Gear.draw(o,a,b,z)
    if(o.type==='giant')coin(a,b-z*47,2.45*z)
    if(o.type==='fence'){
      at(a,b,z);for(let t=-2;t<=2;t++)rect(t*U*.15,-62,11,62,2,'#b76435',ink,2)
      for(const y of [-50,-23])rect(-U*.35,y,U*.7,13,2,'#d6884b',ink,2)
      end()
    }
    if(o.type==='coin')coin(s.magnet||s.aurora&&Math.abs(o.x-s.x)<.47?a+(player-a)*Math.min(1,z**5):a,b-26*z,z*Math.min(1.15,U/160))
    if(o.type==='gem'||o.type==='bonus'){
      at(a,b-(o.type==='gem'?38:132)*z,z)
      Facets.jewel(o.type==='gem');spark(-6,-7,10);end()
    }
    if(o.type==='ramp'){
      at(a,b,z);c.scale(U*.29/78,o.big?1.33:1)
      path([-69,-65,69,-65,78,0,-78,0],grad(-65,0,o.kind?Freestyle.ramps[o.kind][2]:'#124fca','#16cfff'),ink,4)
      path([-68,-64,-10,-64,-35,-1,-77,-1],'#fff4')
      path([-10,-64,68,-64,76,-1],'#0a206c55')
      for(const side of [-1,1]){
        at(0,0);c.scale(side,1)
        path([69,-65,87,-16,78,0],ink)
        path([69,-65,77,0,64,0,58,-65],gold)
        path([69,-65,77,0,68,-27],'#f2771d')
        end()
      }
      for(let j of [-48,-23])path([-40,j+8,0,j-6,40,j+8],null,white,9)
      if(o.kind){c.textAlign='center';c.font='900 15px Arial';c.fillStyle=ink;c.fillText(Freestyle.ramps[o.kind][1],0,-76)}
      if(o.big)path([-69,-65,69,-65],null,gold,8)
      end()
    }
    if(o.type==='finish'){
      for(let sign of [-1,1])rect(a+sign*U*z,b-173*z,7*z,173*z,1,ink)
      for(let i=0;i<16;i++)for(let j=0;j<2;j++)rect(a+U*z*(i/8-1),b+(-173+j*18)*z,U*z/8+1,18*z,0,(i+j)%2?white:ink)
    }
    if(o.hue){
      c.globalAlpha*=Math.min(1,Math.max(0,(o.d-d+100)/80))
      rival(o,a,b,size*z*.85)
    }
    c.globalAlpha=1
  }
  if(s.course.mountain?.current?.rail)drawRail(s,project)
  if(s.legend)drawMemory(s,project,size)
  if(s.shadow&&!s.hideGhost){
    const g=s.shadow,delta=g.d-s.d
    if(delta>=-45&&delta<280){
      const [a,b,z]=project(g.d,g.x)
      c.globalAlpha=.42*Math.max(0,Math.min(1,(delta+45)/40,(280-delta)/65))
      rider(a,b,size*z,g.lean,g.air?100*z*Math.sin(pi*g.air/g.flight):0,0,false,{...poseFor(g),pitch:g.trick==='backflip'||g.trick==='flip'?(g.trick==='backflip'?-1:1)*g.rotation*2*pi:null,kit:{helmet:'#6af1ff',suit:'#14bad3'}})
      c.globalAlpha=1
    }
  }
  const prep=s.ramp?0:.058
  const jumpPhase=s.air?Math.max(0,(s.flight-s.air-prep)/(s.flight-prep)):0
  const rideHeight=s.legend?.plus?(s.course.mountain.current?.showpiece?.village?.lift??Rides.lift(s)):0
  const lift=4*jumpPhase*(1-jumpPhase)*(s.flight>1.3?161:103)
  if(s.ignition&&!reduced&&!quietFlashes){
    const radius=40+(1-s.ignition/.22)*240
    oval(player,592,radius,radius*.45,null,'#fff8a6',s.ignition*48)
  }
  if(s.aurora)auroraSky(s,player,lift+rideHeight)
  if(s.rush||s.speed>120){
    if(!reduced&&!quietFlashes)for(let j=0;j<22;j++){
      const t=(clock*1.45+j*.183)%1,offset=(j%2?1:-1)*(W*.4+j*10)
      path([M+offset*t,220+t*610,M+offset*(t+.12),290+t*610],null,'#ffffffbd',4*t)
    }
    if(!quietFlashes&&!reduced)oval(player,581-lift-rideHeight,77*size,86*size,'#ffe76155',gold,4)
  }
  if(s.started&&s.course.show!==4)avalanche(s)
  if(s.legend?.storm&&s.legend.lead<9){
    c.save()
    c.globalAlpha=Math.min(1,(9-s.legend.lead)*.4)
    avalanche({pressure:1-s.legend.lead/9})
    c.restore()
  }else if(s.legend)Spectacle.foreground(s)
  eventWeather(s)
  const flop=Math.sin(pi*s.crash/.66)

  const flip=s.trick==='flip'||s.trick==='backflip'?(s.trick==='flip'?1:-1)*s.rotation*2*pi:null
  const spin=s.trick==='spin'?s.rotation*2*pi:0
  if(s.powers.shield||s.super)oval(player,582-lift-rideHeight,67,78,'#51bfe430',s.super?gold:'#26e4ff',4)
  if(s.powers.glider&&s.air)path([player-93,545-lift,player,491-lift,player+93,545-lift,player,530-lift],gold,ink,4)
  if(s.powers.ghost)c.globalAlpha=.49
  if(s.signature&&!reduced){
    for(let j=0;j<9;j++){
      const t=j*.48+clock*6
      spark(player+size*92*Math.cos(t),551-lift+size*45*Math.sin(t),10-j*.65,s.outfit.accent)
    }
  }
  if(s.outfit?.trail)for(let j=0;j<9;j++)spark(player-s.lean*j*9+18*Math.sin(j*8+clock*4),630+j*15,14-j,s.outfit.trail)
  if(s.badges?.length&&!quietFlashes)for(let i=0;i<Math.min(5,s.badges.length);i++)spark(player-24+i*12,658+Math.abs(i-2)*4,6,gold)
  if(s.ride>s.d)eventObject({type:'ball'},player,674,.9)
  rider(player,s.ride>s.d?594:632-rideHeight,size,s.lean,lift,flop*1.23+(reduced?0:s.wobble*Math.sin(21*s.wobble)*Math.sign(s.wobble)),!!spin&&Math.cos(spin)<0,{...Hero.pose(s,poseFor(s)),kit:s.outfit,flop,spin,pitch:flip})
  if(s.legend?.plus)Rides.over(s,project)
  c.globalAlpha=1
  if(s.crash)for(let i=0;i<3;i++)spark(player+Math.sin(i*2.1+clock*8)*43,512+Math.cos(clock*8+i*2.1)*10,12,gold)
  suspendedLift(span)
  Effects.drawFx(s)
  if(s.course.mountain)drawLodge(s,s.course.mountain.current,project)
  if(s.course.mountain)drawJunction(s,s.course.mountain.current||s.course.mountain.sections[0],project)
  end()
}

// A projected trail leads out of the normal slalom corridor. Keep icons inside
// the viewport even at maximum steering deflection on a narrow phone.
function edgePath(s,o,project){
  const color=o.heart&&s.hearts<3?'#ef244f':'#ff9c00'
  for(let j=1;j<=7;j++){
    const dist=o.d-19*j
    if(dist<s.d-8)continue
    const [a,b,z]=project(dist,o.x*(1-.64*(j/7)**2))
    at(a,b,z)
    const pts=[-15,7,0,-4,15,7]
    path(pts,null,white,12);path(pts,null,color,7)
    end()
  }
}
function edgePrize(a,b,z,heart){
  const r=Math.max(.46,z)*Math.min(1,U/170)
  oval(a,b,43*z,10*z,heart?'#c11a5a55':'#b96b203d')
  at(Math.min(W-40*r,Math.max(40*r,a)),b-55*r,r)
  oval(0,0,38,38,ink,white,4)
  oval(0,0,32,32,heart?'#cb1450':'#663bad')
  if(heart){
    c.beginPath();c.moveTo(0,24)
    c.bezierCurveTo(-52,-8,-14,-37,0,-15)
    c.bezierCurveTo(14,-37,52,-8,0,24)
    draw('#ff4058',white,4)
    rect(-3,-12,6,20,2,white);rect(-10,-5,20,6,2,white)
  }else{
    path([-24,-14,-10,-5,0,-22,10,-5,24,-14,18,12,-18,12],gold,white,3)
    rect(-18,15,36,5,2,gold);path([0,-8,5,0,0,6,-5,0],'#ff4652')
  }
  spark(28,-26,reduced?8:10+4*Math.sin(clock*7))
  end()
}

function drawRail(s,project){
  const q=s.course.mountain.current
  for(let t=695;t>515;t-=12){
    const d=q.start+t
    if(d>s.d+286||d<s.d-75)continue
    const [x,y,z]=project(d,Mountain.sample(q,d).x)
    const [u,v,w]=project(d-12,Mountain.sample(q,d-12).x)
    if(t%36===11)rect(x-6*z,y-15*z,12*z,18*z,2*z,ink)
    for(const [size,tint] of [[26,ink],[19,'#ff9f17'],[9,'#fff788']])
      path([x,y-14*z,u,v-14*w],null,tint,size*z)
  }
  if(s.flow?.rail&&!reduced&&!quietFlashes)
    for(let j=0;j<5;j++)spark(M+s.x*U*.76+Math.sin(j*72+clock*6)*26,642+(clock*130+j*11)%55,6,gold)
}
function auroraSky(s,player,lift){
  const t=reduced||quietFlashes?0:s.time
  c.save()
  c.globalAlpha=Math.min(.9,s.aurora/46)
  for(const side of [-1,1]){
    const hue=Flow.colors[s.flow?.mode]||(side<0?'#af26ff':'#00dcca'),width=Math.min(W*.25,250)
    at(side<0?0:W,0);c.scale(-side,1)
    const wash=c.createLinearGradient(0,0,width,0)
    wash.addColorStop(0,hue+'99');wash.addColorStop(1,hue+'00')
    rect(0,0,width,H,0,wash)
    if(!reduced&&!quietFlashes)for(let i=0;i<8;i++){
      const p=(t*1.33+i*.127)%1,y=196+p*p*625
      path([width*(1-p),y,width*(.9-p),y+54*p,width*(.94-p),y+62*p],i%2?hue:white)
    }
    end()
  }
  if(!quietFlashes)for(let j=0;j<7;j++){
    const angle=j*.898+t*3
    spark(player+Math.cos(angle)*66,576-lift+Math.sin(angle)*54,8,j%2?'#28ffe5':'#ff4fbf')
  }
  c.restore()
}
