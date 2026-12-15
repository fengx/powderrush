// Alpine scenery and collectibles, drawn in local space with a common ground anchor.
function house(tone){
 path([-68,0,13,7,89,-6,26,-24],'#274d7855')
 path([-56,-94,32,-84,32,1,-56,-7],tone,ink,3)
 path([32,-84,73,-106,73,-12,32,1],'#642e46',ink,3)
 path([-56,-94,-12,-155,32,-84,-56,-41],'#f69d58')
 path([22,-138,22,-176,38,-177,38,-132],'#733749',ink,3)
 path([22,-176,30,-181,46,-180,38,-174],white)
 path([38,-174,46,-180,46,-144,38,-139],'#462237')
 path([-12,-155,24,-169,82,-109,33,-80],'#80add4',ink,3)
 path([-12,-155,24,-169,39,-153,33,-80],'#bfe8ff')
 path([24,-169,82,-109,40,-132],white)
 path([-68,-94,-13,-164,37,-86,32,-77,-13,-145,-61,-83],white,ink,3)
 for(const x of [-37,8]){
   const y=-68+x*.1
   path([x-10,y,x+10,y+2,x+10,y+26,x-10,y+24],'#ffb32e',ink,4)
   path([x-8,y+2,x+7,y+4,x-8,y+19],'#fff2a5')
   path([x,y+2,x,y+23],null,'#703245',3)
 }
 for(const x of [40,57])path([x,-67,x+10,-72,x+10,-49,x,-45],'#ffc657',ink,3)
 path([-57,-42,33,-33,74,-51],null,ink,7)
 path([-57,-45,33,-36,74,-54],null,white,4)
 path([-24,-31,-3,-29,-3,-2,-24,-4],ink)
 path([-30,-3,-3,-1,2,4,-34,2],white)
}
function spectator(hue=red,wave=0){
 rect(-10,-42,20,36,9,hue,ink,3)
 oval(0,-47,13,14,'#ffbd8c',ink,3)
 rect(-14,-62,28,14,6,hue,ink,2)
 path([-8,-33,-24,-39-wave, -27,-46-wave],null,ink,6)
 path([8,-33,24,-39+wave,27,-46+wave],null,ink,6)
}
function animal(k,t){
 const fur=k===2?ink:k===3?'#b06c3e':'#fffdf7'
 oval(0,-25,32,25,fur,ink,3)
 oval(8,-49,22,21,fur,ink,3)
 if(k===3)for(let sign of [-1,1]){
  path([8,-61,sign*24,-75,sign*28,-91],null,'#754125',6)
  path([sign*20,-74,sign*16,-91],null,'#754125',4)
 }
 if(k===1)for(let x of [-8,24])oval(x,-64,8,8,fur,ink,2)
 if(k===2){oval(0,-23,19,21,white);path([5,-49,33,-51,10,-42],'#ff9522')}
 for(let x of [-2,16])oval(x,-54,3,k===1&&t<.72?1:4,k===2?white:ink)
 oval(18,-39,5,4,k===3?red:ink)
}
function discovery(k,a,b,z){
 at(a,b,z)
 oval(0,0,43,8,'#2365a455')
 const t=Math.sin(clock*6)
 if(k===0||k===11){
  oval(0,-35,36,36,k===11?run.outfit?.suit||white:white,ink,3);oval(0,-84,25,25,white,ink,3)
  rect(-31,-74,62,14,5,k===11?(run.outfit?.scarf||gold):'#01b4c9',ink,3)
  for(const side of [-1,1]){
   oval(side*9,-90,3,4,ink)
   path([side*26,-44,side*57,-64+t*7],null,ink,5)
  }
  path([0,-83,28,-78,0,-75],'#fc8029')
  rect(-28,-115,56,19,8,k===11?(run.outfit?.helmet||red):gold,ink,3)
  oval(0,-119,8,8,white,ink,2)
  if(k===11){
    const kit=run.outfit||{}
    rect(-22,-97,44,13,5,kit.lens||'#ffac25',ink,2)
    if(kit.character)rider(0,0,.76,0,0,0,true,{kit})
  }
 }else if(k<=3){
   if(k===3)for(let sign of [-1,1]){at(65*sign,-38,.68);animal(k,t);end()}
   animal(k,t)
 }else if(k===4||k===5){
  if(k===4){
   at(0,-164+t*7)
   path([0,-8,86,-29,90,-44,102,-43,98,-6,12,10],red,ink,3)
   oval(0,0,49,28,gold,ink,4);oval(-24,-1,19,20,'#1b739e',ink,3)
   path([0,-28,0,-40],null,ink,6);path([-85*t,-40,85*t,-40],null,ink,5)
   end()
  }
  rect(-23,-42,46,41,4,red,ink,3);rect(-4,-44,8,43,1,gold);rect(-23,-32,46,6,1,gold)
 }else if(k===6||k===7){
  for(let i=-2;i<=2;i++)path([i*27-21,0,i*27,-115+Math.abs(i)*18,i*27+21,0],i%2?'#c6fcff':'#51b0ef','#356194',3)
  if(k===7){oval(0,-36,37,52,ink);spark(0,-43,28,gold)}
 }else if(k===8){
  spectator('#71cefa');rect(-20,-54,40,24,5,ink);oval(0,-42,10,10,'#319dee',white,3);spark(20,-59,13+t*8)
 }else if(k===9){
  oval(0,-10,58,24,'#28dfe1',white,5)
  for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)oval(i*22+Math.sin(clock*4+j)*7,-24-j*21,11+j*2,15,'#ffffffac')
 }else{
  oval(0,-46+t*8,44,44,'#ff3688',white,5);spark(0,-46+t*8,30,gold)
 }
 c.font='bold 18px Arial';c.textAlign='center';const top=k===4||k===5?-236:-152
 rect(-89,top-24,178,33,12,ink)
 c.fillStyle=white;c.fillText(Worlds.finds[k],0,top)
 path([-8,top+10,8,top+10,0,top+19],gold)
 end()
}
function sceneryProps(s,project){
 const k=s.course.world
 if(k==null)return
 for(let i=0;i<8;i++){
   const d=Math.ceil((s.d-90)/56)*56+(7-i)*56
   const slot=Math.abs(Math.round(d/56))
   if(d-s.d>284)continue
   for(let side of [-1,1]){
     const [a,b,z]=project(d,side*(1.35+.14*Math.sin(d)))
     at(a,b,z)
     if(k===6||k===10||k===11)house(k===10?'#354188':slot%2?'#cc5932':'#985269')
     if(k===6||k===10){at(-side*88,0);spectator(slot%2?gold:red,Math.sin(clock*6+slot)*9);end()}
     if(k===3||k===8)pine(0,0,250+(slot%7)*5,true)
     if(k===5||k===7||k===8){
       path([-64,5,-13,-252,29,-229,54,0],k===7?'#6042cc':'#519be4',ink,3)
       path([-64,0,-13,-252,0,-158],'#c4feff')
     }
     if(k===0||k===1||k===2||k===4||k===9){
       rect(-4,-118,8,119,1,ink)
       rect(-34,-121,68,57,9,[red,'#155ec5',gold,0,'#923be8'][k]||'#f94695',white,4)
       c.fillStyle=white;c.textAlign='center';c.font='bold 38px Arial';c.fillText(['↑','»','★','','↟'][k]||'★',0,-78)
     }
     end()
   }
 }
 if(k===7||k===10||k===3){
   const tint=k===7?'#502fa355':'#0814514a'
   rect(0,157,W,H-157,0,grad(157,300,'#08145100',tint))
   if(k===7&&s.sky>s.d){
     for(let j=0;j<5;j++){
       const r=(j+s.d/44%1)/5
       const span=(.16+r*r)*W
       path([M-span,840,M-span*.92,182-r*185,M,156-r*200,M+span*.92,182-r*185,M+span,840],null,'#59fafa99',r*17+2)
     }
   }
   if(k===7)for(let i=0;i<W;i+=68)path([i-10,0,i+18,80+Math.sin(i)*47,i+73,0],'#201c69')
 }
}
function eventObject(o,a,b,z){
  at(a,b,z)
  if(o.type==='rescue'){
    spectator(red,17);spark(0,-87,20,gold)
  }else if(o.type==='ball'){
    oval(0,0,49,12,'#24456799')
    at(0,-45,1,clock*5)
    oval(0,0,48,48,'#b1e5ff',ink,4);oval(-7,-7,38,38,white)
    for(const p of [-20,4,28])oval(p,p/2,6,9,'#cbe7ff')
    end()
  }else if(o.type==='train'){
    const w=U*.68
    rect(-w,-78,w*2,72,15,red,ink,5)
    for(let i=-3;i<=3;i++){rect(i*w/4-12,-65,24,29,6,'#a6edff',ink,3);oval(i*w/4,-7,10,10,ink)}
    rect(-w,-29,w*2,7,1,white)
  }else{
    const w=U*(o.type==='drop'?.43:.33)
    path([-w,10,-w*.79,-20,-w*.31,-6,0,-23,.34*w,1,w,-29,.83*w,15,.27*w,31,0,16,-w*.6,29],ink,'#8ceeff',4)
    path([-17,-26,0,-60,17,-26],gold,ink,3)
    c.fillStyle=ink;c.font='bold 20px Arial';c.textAlign='center';c.fillText('!',0,-31)
  }
  end()
}
function eventWeather(s){
  const k=s.course.show
  if(k===7){
    rect(0,220,W,405,0,grad(220,610,'#f0fbffb0','#eaf9ff00'))
    for(let i=0;i<(reduced?12:75);i++){
      const x=(i*213+clock*192)%W,y=(i*155+clock*182)%800
      path([x,y,x+15,y+6],null,'#ffffffcc',3)
    }
  }
  if(k===4&&s.started){
    at(M+Math.sin(s.time*3)*W*.24,775,1+s.pressure*.56)
    oval(0,0,85,78,white,ink,5)
    for(const i of [-1,1]){
      path([i*45,-58,i*81,-94,i*69,-30],gold,ink,4)
      oval(i*28,-28,13,9,ink)
      oval(i*95,-10+Math.sin(clock*8)*18,22,34,white,ink,4)
    }
    rect(-24,0,48,22,7,ink);end()
  }
  if((k===5||k===14||s.first.festival)&&s.d>170){
    for(let j=0;j<28;j++)rect((j*197)%W,(clock*90+j*415)%420,5,11,1,[gold,red,white][j%3])
  }
}

// Towers and cast shadows belong to the piste. The suspended span crosses
// above the rider and trees, below the interface and score effects.
function liftSpan(s,project){
 const q=s.course.mountain?.current
 const gift=s.course.world===5&&!q&&s.id==='world5'
 if(!gift&&!(q&&(q.k===7||q.zone>=3)))return
 const station=gift?722:q.start+872
 if(station-s.d>285||s.d-station>125)return
 const [x,y,z]=project(station,gift?-.5:0)
 const scale=Math.min(2.25,z*2.18)
 const fade=Math.min(1,(285-station+s.d)/65,(station-s.d+125)/65)
 const height=y-455*z
 const slope=-.14
 const nearX=gift?x:x+U*(reduced?.48:.65*Math.sin(s.time*.64))
 const cars=[nearX,nearX+(nearX<M?1:-1)*Math.max(170,1.35*U)]
 c.save();c.globalAlpha=fade
 for(const side of [-1,1]){
   const tx=x+side*U*1.25*z
   const top=height+(tx-M)*slope
   path([tx-11*z,y,tx-4*z,top,tx+4*z,top,tx+11*z,y],ink)
   rect(tx-23*z,top-5*z,46*z,11*z,3,ink)
   oval(tx,y,23*z,6*z,'#15416566')
 }
 for(const a of cars)oval(a+24*z,y,29*scale,8*scale,'#123b6755')
 c.restore()
 return {cars,height,slope,scale,fade}
}
function suspendedLift(span){
 if(!span)return
 const {cars,height,slope,scale,fade}=span
 c.save();c.globalAlpha=fade
 for(const off of [0,-6*scale])path([0,height-M*slope+off,W,height+M*slope+off],null,ink,Math.max(1.5,scale*2))
 for(const a of cars){
   const y=height+(a-M)*slope
   at(a,y,scale)
   rect(-10,-7,20,9,4,ink)
   cabin(0,0,1)
   end()
 }
 c.restore()
}

// Painted only when the background canvas changes. Distant silhouettes never
// intrude on the collision plane below the horizon.
function alpineSkyline(region,y){
 const color=Legend.regions[region][3]
 rect(0,40,W,y-40,0,grad(40,y,color+'00',color+'94'))
 for(const sign of [-1,1]){
   at(M,y);c.scale(sign,1)
   if([3,8,10].includes(region)){
     for(let i=0;i<19;i++){
       const x=M*(.19+i/22),h=15+rand()*59,w=M*.055
       rect(x,-h,w,h,0,region===8?'#beefff':'#182852')
       path([x,-h,x+w,-h,x+w*.6,-h-9],color)
       rect(x,-h,w*.3,h,0,'#fff3')
       for(let b=-h+6;b<-2;b+=9)rect(x+3,b,w*.5,2,0,region===3?'#fd7ced':'#fff597')
     }
   }else if([1,6,9].includes(region)){
     for(let i=0;i<11;i++){
       const x=M*(.15+i*.08),h=rand()*77+16,w=M*.1
       path([x,0,x+w*.24,-h*.77,x+w*.74,-h,x+w,0],'#95dced')
       path([x+w*.74,-h,x+w,-h*.75,x+w*1.45,0,x+w,0],color)
       path([x+w*.24,-h*.77,x+w*.74,-h,x+w,-h*.75],white)
     }
   }else if([2,5,7].includes(region)){
     const x=M*.66
     path([M*.12,0,x-13,-94,x+18,-92,M*1.14,0],color)
     path([M*.12,0,x-13,-94,x+7,-85,x-27,-65,x-17,-69,x-M*.14,0],'#ffffff66')
     if(region===7){
       path([x-14,-94,x+20,-93,x+29,-62,x+17,-69,x+48,-7,x,-75,x-10,-65], '#ffb441')
       for(let i=0;i<12;i++)spark(x+rand()*55-20,-100-rand()*44,3+rand()*4,gold)
     }
   }else{
     for(let i=0;i<32;i++){
       const x=M*(.11+i*.03),h=12+rand()*55
       path([x-13,0,x,-h,x+13,0],i%2?color:'#123e56')
       path([x,-h,x-5,-h*.5,x,-h*.56,x+8,0], '#b6ececa6')
     }
   }
   end()
 }
}
