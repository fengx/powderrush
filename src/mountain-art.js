function mountainTerrain(s,project){
 const m=s.course.mountain,q=m.current||m.sections[0]
 if(q.choices&&!q.locked)return
 const step=22
 const tone={cliff:'#244673',pine:'#126879',rock:'#773e51',house:'#684258',ice:'#2599c5',drift:'#abcbea',water:'#1164ae',cave:'#433184'}
 for(let d=Math.ceil((s.d+285)/step)*step;d>s.d-100;d-=step){
   const g=Mountain.sample(q,d),n=Mountain.sample(q,d-step)
   if(!g.fade&&!n.fade)continue
   for(const side of [-1,1]){
     const far=side===1?g.hi:g.lo,near=side===1?n.hi:n.lo
     const [a,b,z]=project(d,far),[u,v]=project(d-step,near),edge=side===1?W:0
     path([edge,b,a,b,u,v,edge,v],tone[g.wall])
     const reach=side*(60+Math.abs(d%127))*z
     path([a,b,a+reach,b,u+reach*.56,v,u,v],'#fff2')
     path([a+reach,b,a+reach*2,b,u+reach,v],'#00193728')
     path([a,b,a+side*z*34,b,u+side*z*35,v,u,v],Math.floor(d/step)%2?'#78b3dd':'#5589ba')
     path([a,b,u,v],null,white,Math.max(1,7*z))
     if(d%66===0){
       at(a+side*z*64,b,z)
       if(g.wall==='pine')pine(0,0,195,true)
       else if(g.wall==='house')house('#c45342')
       else if(g.wall==='rock'||g.wall==='cave'){
         Facets.crag(g.wall==='rock'?'granite':'amethyst')
       }else if(g.wall==='drift'){
         path([-62,0,-37,-23,-3,-37,34,-33,60,-4,30,8,-13,11],'#c7e2fa')
         path([-62,0,-37,-23,-3,-37,34,-33,8,-15],white)
         path([8,-15,34,-33,60,-4],'#8eb6de')
       }
       else{
         rect(-60*side-3,-82,6,82,2,ink)
         rect(-60*side-10,-85,20,50,3,ink,white,2)
         for(const y of [-78,-61])path([-60*side-9,y+9,-60*side+9,y],null,gold,8)
       }
       end()
     }
   }
   if(q.k===8||q.k===10){
     const [a,b,z]=project(d,g.lo),[u]=project(d,g.hi)
     if(q.broken!=null&&g.t<=q.broken){
       const [v,w]=project(d-step,n.lo),[l]=project(d-step,n.hi)
       path([a,b,u,b,l,w,v,w],'#143253')
     }
     path([a,b,u,b],null,q.k===8?'#ad744e':'#5e9dd1',z*(q.k===8?9:4))
   }
 }
 if(q.k===9&&s.d>q.start&&s.d<q.start+1050)rect(0,0,W,315,0,grad(0,315,'#171349f0','#32249400'))
}
function mountainPiece(o,a,b,z){
 if(run.legend?.bet&&o.type==='gate'&&!o.hit){
   const w=U*.119*z
   path([a-w,b,a-w,b-62*z,a+w,b-62*z,a+w,b],'#ffc600b0','#ac5c0a',2*z)
   spark(a,b-38*z,20*z)
 }
 if(o.type==='ring'&&run.course.mountain.current?.race?.start)oval(a,b-47*z,38*z,51*z,null,'#8327ea',9*z)
 if(o.type==='finishBridge'){
   rect(a-U*z,b-28*z,2*U*z,30*z,4,'#97503f',ink,4*z)
   for(let i=-6;i<=6;i++)rect(a+i*U*z/7,b-21*z,U*z/14,17*z,1,white)
 }
 if(o.type==='arch'){
   at(a,b,z)
   for(const side of [-1,1])rect(side*.52*U-6,-162,12,162,2,ink)
   rect(-.56*U,-175,U*1.12,49,8,'#a42140',white,5)
   c.fillStyle=white;c.font='900 26px Arial';c.textAlign='center';c.fillText('↓ CROUCH ↓',0,-141,U*.98)
   for(const side of [-1,1])path([side*.52*U-15,-102,side*.52*U,-86,side*.52*U+15,-102],null,'#bf1546',9)
   end()
 }
 if(o.type==='mound')oval(a,b-6*z,U*.24*z,14*z,white,'#80b4dd',3*z)
 if(o.type==='gap'){
   const w=U*o.w*z
   const teeth=[]
   for(let j=0;j<=10;j++)teeth.push(a-w+2*w*j/10,b-(j%2?12:31)*z)
   path([...teeth,a+w,b+11*z,a-w,b+11*z],ink,'#61eaff',3*z)
   for(let j=-2;j<=2;j++)path([a+w*j*.33,b+11*z,a+w*(j*.33+.08),b+24*z,a+w*(j*.33-.03),b+39*z],null,ink,3*z)
   if(run.air)return
   at(a,b-56*z,Math.max(.42,z))
   rect(-31,-26,62,35,8,ink,gold,3)
   c.textAlign='center';c.font='900 19px Arial';c.fillStyle=white;c.fillText('JUMP',0,-2)
   end()
 }
}

function drawJunction(s,q,project){
 const delta=q.start-s.d
 if(!q.choices||delta>400||delta< -160)return
 const [mid,base,z]=project(q.start,0)
 if(delta>0&&delta<284){
   const [a,b,r]=project(Math.min(q.start+90,s.d+280),0)
   path([mid,base,a-58*r,b,a+58*r,b],'#325071',white,3)
   for(let side of [-1,1]){
     const [ax,ay]=project(q.start,side*.47)
     at(ax,ay,z)
     path([-side*24,-16,side*6,-16,side*6,-30,side*35,-7,side*6,16,side*6,2,-side*24,2],Junctions.inkColors[side<0&&q.secret&&s.x<-.87?4:q.choices[side>0?1:0].rank],white,4)
     end()
   }
 }
 if(q.locked)return
 const radius=Math.min(U*.7,W*.215)
 for(let i=0;i<2;i++){
   const side=i?1:-1
   const opt=!i&&q.secret&&s.x<-.87?q.secret:q.choices[i]
   const active=(s.x>0?1:-1)===side
   const x=M+side*(radius+6)
   const y=H* Math.min(.43,Math.max(.205,114/innerHeight))
   const zoom=Math.min(innerHeight<460?2.05:1.42,radius/80)
   at(x,y,zoom)
   rect(-79,-38,158,82,14,Junctions.inkColors[opt.rank],active?gold:white,active?6:3)
   c.textAlign='center';c.fillStyle=white;c.font='900 17px Arial'
   c.fillText((i?'':'‹ ')+Mountain.sites[opt.k][0]+(i?' ›':''),0,-13,145)
   c.font='bold 16px Arial'
   c.fillText(s.legend?.bet?(i?'×5 · 3 centers':'Lose purse'):s.legend?(opt.rank===4?'Vault +4,000':Legend.directions(q)[i]):['● Green','■ Blue','◆ Black','◆◆ Black','★ Secret'][opt.rank]+(opt.k===12?' · Powder ×'+2*(1+opt.rank):' · Coins ×'+(1+opt.rank)),0,10,146)
   if(q.race?.side===side)spark(67,-31,13,gold)
   rect(-65,22,130,7,3,'#ffffff44')
   rect(-65,22,130*Math.max(.01,Math.min(1,delta/360)),7,3,active?gold:white)
   end()
 }
 if(q.secret&&s.x>=-.87)spark(M-2*radius+10,H*Math.min(.43,Math.max(.205,114/innerHeight))-29,16,gold)
}

function drawLodge(s,q,project){
 const v=s.course.mountain.vault
 if(!v)return
 if(v.save){
   const hand=M+s.x*U*.76
   path([M,H*.52,hand,537],null,ink,10)
   path([M,H*.52,hand,537],null,gold,5)
   oval(hand,554,15,18,null,ink,9);oval(hand,554,15,18,null,gold,5)
   label('Jump to grab rope!',H*.45,1,gold)
   rect(M-90,H*.49,180*v.save/96,9,4,gold)
   return
 }
 if(!v.lodge||!v.loot)return
 const d=q.start+1360
 const z=Math.min(W/408,innerHeight<450?2:1.24)
 if(s.legend&&!s.legend.wagered&&q.index%3===0&&v.mult<5){
   const heal=s.hearts<3&&s.time>=v.healAt&&v.loot>=300
   const value=Stakes.bankValue(s,(v.loot-(heal&&s.x<-.77?300:0))*v.mult)
   const pick=s.x<=0?0:s.x<=.64?1:2
   const rows=[
     ['Bank +'+value,heal?'‹‹ Heal −'+300*v.mult:'Keep points','#066555'],
     ['Carry ×'+Math.min(5,v.mult*2),'Crash loses all','#81234e'],
     ['Once · ×5 ››','Right + 3 centers','#4c308e']
   ]
   rows.forEach(([title,detail,color],i)=>{
     at(M+(i-1)*132*z,H*Math.min(.43,Math.max(.225,120/innerHeight)),z)
     rect(-62,-33,124,75,14,color,i===pick?gold:white,i===pick?6:3)
     c.fillStyle=white;c.font='900 19px Arial';c.textAlign='center'
     c.fillText(title,0,-4,115)
     c.font='bold 16px Arial';c.fillText(detail,0,18,115)
     rect(-52,26,104*Math.min(1,(d-s.d)/330),5,2,gold)
     end()
   })
   return
 }
 for(const side of [-1,1]){
   const bank=side<0||!v.loot||v.mult===5,active=side===(s.x>0?1:-1)
   const [x,y,r]=project(d,side*.82)
   if(d-s.d<260){
     if(side<0){at(x,y,r*.78);house('#ad4827');end()}
     else spark(x,y-42*r,34*r,gold)
   }
   at(M+side*99*z,H*Math.min(.43,Math.max(.225,120/innerHeight)),z)
   rect(-93,-33,186,75,16,bank?'#066555':'#81234e',active?gold:white,active?6:3)
   c.fillStyle=white;c.font='900 21px Arial';c.textAlign='center'
   const heal=side<0&&s.hearts<3&&s.time>=v.healAt&&v.loot>=300
   c.fillText(bank?'Bank +'+Stakes.bankValue(s,(v.loot-(heal&&s.x<-.77?300:0))*v.mult):'Carry ×'+Math.min(5,v.mult*2),0,-4,165)
   c.font='bold 17px Arial'
   c.fillText(heal?'‹ Far left ♥ −'+300*v.mult:bank?'Keep points':'Crash loses all',0,19,165)
   rect(-78,26,156*Math.min(1,(d-s.d)/330),5,2,gold)
   end()
 }
}

function drawChallenger(s,q,project){
 const r=q?.race
 if(!r||r.done&&!r.finished)return
 const fade=r.finished?Math.min(1,(s.time-r.finished)/1.25):0
 if(fade>=1)return
 const drift=reduced?0:fade*fade
 const name=Challengers.names[r.rival],color=Challengers.colors[r.rival]
 if(!r.start){
   const [x,y,z]=project(r.at,r.x)
   if(r.at-s.d>283)return
   at(x,y,Math.max(z,Math.min(1.3,410/innerHeight)))
   rect(-51,-89,102,92,21,color,white,6)
   spark(0,-53,24,gold)
   c.font='900 20px Arial';c.fillStyle=white;c.textAlign='center';c.fillText(name,0,-14)
   end()
 }else{
   const demo=r.kind===5&&s.d-q.start>692&&s.d-q.start<944
   const [x,y,z]=project(s.d+(demo?89:r.lead)+drift*95,demo?r.demoSide:r.pos+drift*.34*r.side)
   const age=s.d-q.start-755
   const air=r.kind===5&&age>0&&age<130?age/130:0
   at(x,y,z*.8)
   if(r.bash&&age< -85)for(let i=-3;i<=3;i++)oval(i*12,-14-i*i*6,9,10,white)
   c.globalAlpha=.78*(1-fade*fade*(3-2*fade))
   rider(0,0,1,.28*Math.sin(s.time*4),86*Math.sin(pi*air),0,false,{kit:{suit:color,helmet:color},pitch:air*2*pi})
   rect(-45,-165,90,32,12,ink,color,4)
   c.font='900 20px Arial';c.fillStyle=white;c.textAlign='center';c.fillText(r.finished?(r.win?'You win':name+' wins'):name,0,-142,82)
   end()
 }
}
