const ink='#102e50',white='#fff',gold='#ffce19',red='#ff4134',pi=Math.PI,H0=800
let W,H,M,U,seed,clock=0,stage=0,d=0,x=0,scale
let reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function grad(y,b,...colors){let g=c.createLinearGradient(0,y,0,b);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function draw(fill,stroke,w=1){if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}}
function path(coords,fill,stroke,w){c.beginPath();for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1]);if(fill)c.closePath();draw(fill,stroke,w)}
function oval(a,b,r,h,color,stroke,w){c.beginPath();c.ellipse(a,b,r,h,0,0,2*pi);draw(color,stroke,w)}
function rect(a,b,w,h,r,color,stroke,l){c.beginPath();c.roundRect(a,b,w,h,r);draw(color,stroke,l)}
function at(a,b,s=1,angle=0){c.save();c.translate(a,b);c.scale(s,s);c.rotate(angle)}
function end(){c.restore()}
function spark(a,b,s,color=white){at(a,b,s);path([0,-1,.16,-.17,.72,0,.16,.17,0,1,-.16,.17,-.72,0,-.16,-.17],color);end()}
function pine(a,b,h,dark=false){
  at(a,b,h/100)
  path([-28,0,4,-5,41,1,18,5,-9,5],'#31619e55')
  Facets.fir(dark)
  end()
}
function peak(a,b,w,h,tint){
at(a,b)
let L=[0,0,-w*.14,h*.22,-w*.19,h*.2,-w*.34,h*.45,-w*.39,h*.43,-w*.56,h*.62,-w*.62,h*.58,-w,h]
let R=[w,h,w*.67,h*.6,w*.58,h*.64,w*.36,h*.31,w*.31,h*.34,w*.19,h*.14,w*.14,h*.16,0,0]
path([...L,...R],grad(0,h,white,'#caedff','#83bdea'))
path([...R,w*.055,h*.23,-w*.02,h*.32,w*.08,h*.45,-w*.12,h*.64,w*.18,h*.57,w*.03,h*.79],tint)
path([0,0,w*.14,h*.16,w*.19,h*.14,w*.52,h*.63,w*.18,h*.25,w*.26,h*.46], '#c3e7ff')
for(let i=1;i<=5;i++){
let u=i*.115
path([-w*u,h*(u+.13),-w*(u+.03),h*(u+.24),-w*(u-.03),h*(u+.21),-w*(u+.32),h*(u+.51)],'#89bfea')
}
end()}
function cabin(a,b,s){
  at(a,b,s)
  path([0,0,-6,12,0,24],null,ink,4)
  path([-25,28,-16,20,15,19,26,26,26,47,17,57,-17,59,-25,49],red,ink,2)
  path([-25,28,-16,20,15,19,26,26,-14,28],'#ff9b61')
  path([16,26,26,26,26,47,17,57,14,46],'#ad2050')
  path([-25,28,16,26,14,45,-24,47],'#17537b')
  path([18,27,25,28,25,43,17,45],ink)
  path([-23,29,-3,28,-19,45,-24,45],'#53daf6')
  path([0,28,11,28,-6,45,-15,46],'#37acd6')
  path([-7,27,-4,27,-4,46,-7,47],ink)
  path([-23,48,15,46,3,54,-18,54],'#ff793a')
  path([-17,58,4,52,17,56], '#ba1643')
  end()
}
const bg=document.createElement('canvas')
function scenery(home){
const region=!home&&run?.legend?run.legend.region:-1
seed=79+Math.max(0,region)*19
let Y=home?390:220,theme=stage%3
let sky=[['#0063d9','#23bdfa','#d6faff'],['#6040c7','#ff8e89','#ffdf97'],['#101f60','#176598','#71f9df']][theme]
if(region>=0){
 const tint=Legend.regions[region][3]
 const top=['#064d96','#071a48','#29094a'][theme]
 const horizon=['#dbffff','#ffe4a2','#83ffe7'][theme]
 sky=[top,tint,horizon]
}
rect(0,0,W,Y+10,0,grad(0,Y,...sky))
let sun=M+W*.32,sy=Y*.39,r=Math.min(W*.085,Y*.128)
let glow=c.createRadialGradient(sun,sy,0,sun,sy,r*3.7);glow.addColorStop(0,'#fffccac9');glow.addColorStop(1,'#fffccb00')
oval(sun,sy,r*3.7,r*3.7,glow);oval(sun,sy,r,r,'#fffde0')
for(let i=0;i<36;i++){
let a=rand()*W,b=rand()*Y*.6
if(theme==2)spark(a,b,rand()*4)
else path([a,b,a+rand()*130,b-6,a+200,b-6,a+70,b+1],'#ffffff40')
}
for(let j=0;j<2;j++)for(let i=-5;i<=5;i++){
let w=Math.min(W*.38,510),a=M+w*(i*.73+.21*j),b=Y*(.46+rand()*.29)
peak(a,b,w,Y-b+50,j?'#5598da':'#8cc4ed')
}
for(let sign of [-1,1])peak(M+sign*W*.396,Y*.455,W*.33,Y*.6,'#4086cd')
for(let j=0;j<3;j++){
let color=['#5499cd','#357db2','#1d608f'][j]
for(let i=-10;i<W+12;i+=5){
let b=Y-35+j*16-55*((i-M)/M)**2+Math.sin(i*.022)*6
rect(i-5,b,11,Y+6-b,0,color);path([i-6,b+1,i,b-rand()*24,i+7,b+2],color)
}}

if(region>=0)alpineSkyline(region,Y)
rect(0,Y,W,H-Y,0,grad(Y,H,'#bde6ff','#f8fdff','#d4efff'))
for(let sign of [-1,1]){
at(M,Y);c.scale(sign,1)
path([0,0,M,-50,M,H,M*.74,H,M*.9,170,M*.44,68],'#a4cff5')
path([0,0,M,-50,M,-10,M*.46,20,M*.65,36],white)
end()}
if(theme)rect(0,Y,W,H-Y,0,theme==1?'#f6919b30':'#225bb858')
bg.width=cv.width;bg.height=cv.height;bg.getContext('2d').drawImage(cv,0,0)
}
// Keep the HUD at native resolution. Scale only the moving canvas when behind.
let detail=2
function resize(){
H=H0;W=innerWidth*H/innerHeight;M=W/2;U=Math.min(365,W*.465)
const cap=[1050000,1740000,3072000][detail]
scale=Math.min(innerHeight/H*Math.min(devicePixelRatio||1,[1.25,1.6,2][detail]),Math.sqrt(cap/(W*H)))
cv.width=Math.round(W*scale);cv.height=Math.round(H*scale)
c.setTransform(scale,0,0,scale,0,0);c.lineJoin=c.lineCap='round'
scenery(!run);redraw()
}

function logo(){
let z=Math.min(1,W/680,innerHeight<410?.75:innerHeight<510?.84:1)
at(M,innerHeight<410?225:W<610?174:145,z)
c.transform(1,-.045,-.21,1,0,0)
c.textAlign='center';c.font='1000 122px "Arial Black",Arial,sans-serif'
for(let [word,y,width] of [['POWDER',0,582],['RUSH',118,422]]){
at(0,y);c.scale(width/c.measureText(word).width,word=='RUSH'?1.28:1.06)
function print(col,w,b){c.strokeStyle=col;c.lineWidth=w;c.strokeText(word,0,b)}
print('#ffffff',30,8);print(ink,25,9);print(ink,25,0);print('#15619a',12,0);print(ink,8,0)
print(word=='RUSH'?'#f36a15':'#6cb9f0',2,5)
c.fillStyle=word=='RUSH'?grad(-90,0,'#ffff88','#ffdb25','#ffa10b'):grad(-90,0,white,white,'#bceaff')
c.fillText(word,0,0);end()
}
for(let sign of [-1,1]){
at(sign*231,46);c.scale(sign,1)
for(let i=0;i<3;i++)path([0,i*23,79-i*16,i*23,65-i*16,i*23+15,0,i*23+15],gold,ink,5)
end()}
spark(-268,-86,24);spark(208,17,16);end()
}
function rider(a,b,s,lean,lift,angle,front,pose={}){
oval(a,b,(53-lift*.085)*s,(10-lift*.02)*s,'#2877b947')
const backward=pose.flow?.switch&&pose.state!=='celebrate'&&pose.state!=='record'
if(pose.state==='pivot'||pose.switchYaw){
  const yaw=(backward?pi:0)+(pose.switchYaw||0)
  if(!reduced){
    somersault(a,b-lift-71*s,s,0,pose,yaw)
    return
  }
  front=Math.cos(yaw)<0
}else if(backward){
  front=!front
}
if(pose.pitch!=null){
  somersault(a,b-lift-71*s,s,pose.pitch,pose)
  return
}
at(a,b-lift-71*s*(pose.kit?.bodyHeight||1),s,angle)
if(pose.kit?.hero)c.scale(pose.kit.bodyWidth,pose.kit.bodyHeight)
let tuck=pose.tuck||0, flop=pose.flop||0
if(pose.spin)c.scale(.23+.77*Math.abs(Math.cos(pose.spin)),1)
const kit=pose.kit||{},animal=kit.character
if(kit.board)rect(-39,32,78,40,19,'#914add',ink,5)
let spread=lift>1?1:0
for(let side of [-1,1]){
const edge=pose.edge||0,inside=edge*side
const load=pose.flow&&!lift&&!flop?Math.min(1,Math.abs(edge)):0
const foot=side*(20+Math.abs(edge)*5)-edge*(6+5*load)
const heel=kit.board?0:-inside*(12+6*load)-(pose.kick||0)*side+(backward&&!lift?side*(pose.flow.pivotDir||1)*6:0)
const angleSki=pose.flow?.rail ? .91 : lean*.27+edge*(pose.state==="brake"?1.03:.12)+load*inside*.095
at(foot,41+heel,1,angleSki-side*(pose.spread??(spread?.48:flop*.6)))

if(!kit.board){
  rect(-8,-17,16,65,8,kit.skis||red,ink,4)
  if(backward){
    path([-6,26,0,21,6,26],null,'#7efffe',4)
    rect(-5,-12,10,14,3,gold)
  }else rect(-5,23,10,17,3,gold)
}
end()
let knee=foot+lean*14+edge*(11+load*6)+side*tuck*.34, hip=side*14+lean*14
path([hip,10+tuck,knee,29+tuck*.42+heel*.76-load*inside*4,foot,47+heel],null,ink,23)
path([hip,10+tuck,knee,29+tuck*.42+heel*.76-load*inside*4,foot,47+heel],null,'#1562a4',14)
at(foot,36+heel)
rect(-11,7,22,15,5,'#103458',ink,3)
rect(-8,10,16,4,2,'#62e9fd');end()
at(side*25+lean*23,-6+tuck+inside*9,1,-side*(pose.arms!=null?.74+pose.arms:spread?1.26:.74+flop)+lean*.45)
path([0,16,-side*18,68+lean*side*18+load*inside*8],null,ink,4)
path([-side*25,55,-side*5,62],null,ink,4)
rect(-11,-6,22,42,10,kit.suit||red,ink,5);rect(-10,14,20,6,0,'#ffb82f')
oval(0,32,12,12,'#1d4774',ink,4);end()
}
c.translate(lean*21,tuck);c.rotate(lean*.22+(pose.twist||0))
rect(-29,-19,58,50,15,kit.suit||'#e52b26',ink,5)
rect(-23,-19,46,40,12,kit.suit||'#ff572d');rect(-3,-9,6,36,2,ink)
if(kit.mark==='bolt')path([8,-15,-12,6,-2,6,-7,25,13,0,4,0],gold)
if(kit.mark==='stripe')path([-25,4,0,15,25,4],null,white,6)
if(!front){rect(-20,-9,40,35,10,kit.pack||'#008daa',ink,4);rect(-14,-4,28,12,4,'#3ed3dd');if(kit.mark==='bolt')path([8,-6,-11,10,-2,10,-6,22,12,6,4,6],gold,ink,2);else path([-8,15,0,8,8,15],null,white,3)}
let tail=Math.sin(clock*13)*8; c.save();if(pose.pace)c.scale(Math.min(1.43,.64+pose.pace/200),1);if(lean<-.15)c.scale(-1,1)
path([-10,-18,-57,-9,-89,-25+tail,-80,-12+tail,-96,-8+tail,-55,6,-10,-5],kit.scarf||gold,ink,4)
c.restore();rect(-36,-23,72,19,9,kit.scarf||gold,ink,4)
at(0,-50,1,-lean*.15+(pose.head||0))
helmet(kit,front)
end();end()}
function helmet(kit,front){
const animal=kit.character
if(animal==='robot'){
 rect(-43,-42,86,77,12,kit.helmet||'#7dc6db',ink,5)
 rect(-3,-58,6,16,2,ink);oval(0,-58,8,8,red,ink,3)
}else oval(0,-2,43,42,kit.helmet||(animal==='penguin'?ink:animal?white:grad(-40,30,'#ff7544',red,'#ad1032')),ink,5)
for(const sign of [-1,1]){
 if(animal==='yeti')path([sign*20,-33,sign*48,-58,sign*41,-16],gold,ink,3)
 if(animal==='astronaut')rect(sign*43-8,-18,16,38,6,'#6bd8ff',ink,3)
 if(animal==='penguin')oval(sign*16,2,17,23,white)
}
if(kit.crest==='fox'){
 for(const side of [-1,1])path([side*10,-34,side*39,-57,side*35,-14],kit.helmet,ink,4)
}else if(kit.crest==='comet'){
 for(const side of [-1,1])path([side*30,-5,side*58,-32,side*46,0,side*31,10],kit.scarf,ink,3)
}
if(kit.hero)Hero.helmet(kit)
path([-15,-40,-7,-43,0,-15,-9,-15],white)
oval(-24,-25,8,4,'#fff9c7')
rect(-45,-12,90,23,8,ink)
if(front){
rect(-42,-15,84,44,19,'#142a4a',ink,3)
rect(-37,-11,74,31,14,kit.lens||grad(-11,21,'#ff7135','#ffda29','#fff8a9'))
path([-31,10,-15,-9,-7,-9,-28,14],white)
path([-20,16,1,-9,5,-9,-15,16],'#ffffffaa')
path([-10,21,0,13,10,21],ink)
}else {rect(-20,-8,40,13,4,kit.lens||'#34608a');rect(-7,-7,14,11,3,ink)}
if(animal==='penguin')path([-10,14,10,14,0,29],gold,ink,3)
}
function flag(a,b,w,h,fast=false,bend=0,hitSide=0,pole,age=0){
for(let sign of [-1,1]){
at(a+w*sign,b,h/100);c.scale(sign,1)
oval(12,0,30,5,'#4074bb55')
if(hitSide===sign){
  if(pole==='snap'){rect(-3,-21,6,21,3,ink);end();continue}
  c.rotate(pole==='fall'?Math.min(1.5,age*6):bend*sign)
}
rect(-3,-100,6,100,3,ink)
rect(-3,-51,6,23,0,red)
let wave=5*Math.sin(clock*8+a);path([0,-98,53,-98+wave,43,-81+wave,53,-64+wave,0,-64],fast?gold:red,ink,3)
path([0,-97,53,-98+wave,31,-89,23,-68],'#ffffff26')
path([27,-65,43,-81+wave,53,-64+wave],'#72153863')
path([11,-92,24,-81,11,-70],null,fast?ink:white,6);end()}}
function coin(a,b,s){
  at(a,b,s)
  const spin=reduced?1:Math.cos(clock*4+b*.008)
  c.scale(.56+.44*Math.abs(spin),1)
  const ring=(radius,y)=>Array.from({length:12},(_,i)=>[radius*Math.sin(i*pi/6),y-radius*Math.cos(i*pi/6)]).flat()
  path(ring(17,2),'#cb570d','#813824',2)
  path(ring(17,-2),'#ffbd16','#fff4a6',1.4)
  path([-17,-2,-8,-17,8,-17,-10,10],'#fff59c')
  path(ring(12,-2),'#ff940d','#ffed72',1.6)
  const pts=[]
  for(let j=0;j<10;j++){const r=j%2?5:10;pts.push(Math.sin(j*pi/5)*r,-2-Math.cos(j*pi/5)*r)}
  path(pts,'#fff58a')
  path([0,-12,0,-2,9,-5,5,0,6,6,0,3,-6,6],'#ffca24')
  spark(-10,-12,5);end()
}
function snowfield(home,zoom=1){
c.drawImage(bg,0,0,W,H)
let Y=home?390:220
seed=342
for(let i=0;i<135;i++){
let t=(rand()+d/360)%1,a=(rand()-.5)*W
let b=Y+(H-Y)*t*t
if(i%3<=detail)path([M+a*t,b,M+a*(t+.025),b+t*12],null,i%2?white:'#8abde645',1+t*3)
}
for(let i=0;i<36;i++){
let t=(i+d/10%1)/36
seed=1907+((i-Math.floor(d/10)+360000)%36)*356831
for(let sign of [-1,1]){
let p=t*t,h=20+p*(130+rand()*230)
let a=M+sign*((home?W*.25:U*.56)*(1+1.56*p)+rand()*W*.34)-x*U*.26*p
forest(a,Y-5+p*(H-Y+200),h*zoom)
}}
if(home){
for(let sign of [-1,1]){
pine(M+sign*W*.455,657,Math.min(370,W*.44))
pine(M+sign*W*.374,716,Math.min(224,W*.4))
}
if(W>620){
  for(let k of [0,8])path([0,100+k,W*.34,311+k],null,ink,3)
  cabin(W*.078,148,1.7);cabin(W*.206,228,1.11)
}
flag(M,464,Math.min(229,W*.31),81)
let s=Math.min(innerHeight<410?1.19:1.32,W/305),b=innerHeight<410?584:555
for(let sign of [-1,1]){
let pts=[]
for(let i=0;i<=50;i++)pts.push(M+sign*24+Math.sin(i*.087)*i*3,b+i*5)
path(pts,null,'#9dcbed',6);path(pts.map((p,j)=>j%2?p:p+6),null,white,5)
}
for(let i=0;i<90;i++){
let a=(rand()-.5)*s*245;oval(M+a,b-rand()*Math.abs(a)*.52,rand()*8+1,rand()*5+1,white)
}
rider(M,b,s,-.78,20+4*Math.sin(clock*3),0,true,{kit:Passport.outfit(profile)})
logo()
}
for(let i=0;i<62;i++){
let a=rand()*W,b=(rand()*H+clock*(15+rand()*32)+d*.8)%H
if(i%3<=detail)oval(a,b,1+i%3,1+i%3,'#ffffffa0')
}}
const clamp=n=>Math.max(-1,Math.min(1,n))

// Pitch about the transverse axis. Positive z points down the slope.
// Draw farther joints first so skis pass over the helmet on the near half.
function somersault(a,b,size,angle,pose,yaw=null){
 const kit=pose.kit||{},sin=Math.sin(angle),cos=Math.cos(angle)
 const halfTurn=yaw!=null
 const facingBack=!!pose.flow?.switch
 const twist=halfTurn?Math.sin(Math.abs(pose.switchYaw||0)):0
 const yawAngle=halfTurn?yaw:facingBack?pi:0
 const fold=halfTurn?.36*twist:Math.sin(angle*.5)**2
 const tuck=Math.min(1,fold*1.65)
 const parts=[]
 // Shoulders and gaze lead the turn. The knees and ski tips follow a
 // fraction later, then square up before contact with the snow.
 function joint(x,y,z){
   if(kit.hero){x*=kit.bodyWidth;y*=kit.bodyHeight}
   if(yawAngle){
     const amount=halfTurn?yawAngle+pose.flow.pivotDir*twist*(y<0?.37:y>40?-.19:0):yawAngle
     const u=x*Math.cos(amount)+z*Math.sin(amount)
     z=z*Math.cos(amount)-x*Math.sin(amount)
     x=u
   }
   const up=y*cos+z*sin,deep=z*cos-y*sin
   const depth=.94*deep-.34*up,k=430/(430+depth)
   return [x*k,(up*.94+deep*.34)*k,depth,k]
 }
 function segment(u,v,w,fill,border=4){
   const k=(u[3]+v[3])*.5
   parts.push([(u[2]+v[2])*.5,()=>{
     const p=[u[0],u[1],v[0],v[1]]
     if(border)path(p,null,ink,(w+border*2)*k)
     path(p,null,fill,w*k)
   }])
 }
 const hip=joint(0,12,0),neck=joint(0,-19,11*tuck)
 segment(hip,neck,51,kit.suit||red)
 segment(joint(0,15,-23),joint(0,-4,-23),32,kit.pack||'#00a1b7')
 segment(joint(-23,-19,5),joint(23,-19,5),15,kit.scarf||gold)
 segment(joint(-17,-17,-3),joint(-69,-10,-28),12,kit.scarf||gold,2)
 for(const side of [-1,1]){
   const x=side*(20+7*tuck)
   const knee=joint(x,32-33*tuck,15+26*tuck)
   const foot=joint(x,51-22*tuck,-6+6*tuck)
   segment(joint(side*13,10,0),knee,18,'#197abd')
   segment(knee,foot,16,'#15548c')
   const handX=side*(51-14*tuck+13*twist)
   const handY=18-9*tuck-11*twist
   const handZ=9+26*tuck+side*29*twist
   const arm=joint(handX,handY,handZ)
   segment(joint(side*23,-10,0),arm,18,kit.suit||red)
   segment(arm,joint(side*60,61-27*tuck+14*twist,-55+side*23*twist),4,ink,0)
   segment(arm,joint(handX,handY+4,handZ+2),16,'#154877')
   const ski=(v)=>joint(x+side*v*.075,60-22*tuck-v*tuck*.18,v)
   if(!kit.board){
     // Split long skis at the binding for correct depth order.
     segment(ski(-68),ski(0),12,kit.skis||red,3)
     segment(ski(0),ski(82),12,kit.skis||red,3)
     segment(ski(53),ski(65),9,gold,0)
     if(halfTurn)segment(ski(-54),ski(-41),7,'#7efffe',0)
   }
   segment(foot,ski(5),18,ink,1)
 }
 if(kit.board)segment(joint(-47,59-22*tuck,0),joint(47,59-22*tuck,0),31,'#914add')
 const head=joint(0,-49+14*tuck,18*tuck)
 parts.push([head[2],()=>{
   at(head[0],head[1],head[3])
   const facing=cos*.94-sin*.34
   const look=halfTurn?yawAngle+pose.flow.pivotDir*.74*twist:yawAngle
   if(halfTurn){
     c.translate(Math.sin(look)*10,0)
     c.scale(.93+.07*Math.abs(Math.cos(look)),1)
   }
   c.scale(1,facing<0?-1:1)
   helmet(kit,facing*Math.cos(look)<0)
   end()
 }])
 at(a,b,size)
 parts.sort((u,v)=>v[0]-u[0])
 for(const [,drawPart] of parts)drawPart()
 end()
}
