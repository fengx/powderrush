function mountainTerrain(s,project){
 const m=s.course.mountain,q=m.current||m.sections[0]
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
         path([-55,0,-25,-112,21,-147,70,0],g.wall==='rock'?'#af615c':'#8b80f8',ink,4)
         path([-38,-70,-25,-112,21,-147,36,-95,6,-108],white)
       }else if(g.wall==='drift')oval(0,-10,59,22,white)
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
