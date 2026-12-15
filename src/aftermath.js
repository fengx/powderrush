// The finish of a showpiece changes the next two slopes for the rest of
// this descent. Projection, bot steering, coin paths and gates all sample
// the changed centerline. Tapes only need the original inputs.
const Aftermath=(()=>{
 const chart=[
   ['Avalanche debris','powder',12,'Snowdrift'],
   ['Express cutting','turbo',8,'Express rail'],
   ['Frozen spillway','ice',2,'Ice river'],
   ['Lava channel','hot',6,'Lava flow'],
   ['Rescue camp','candy',7,'Aid station'],
   ['Dam break','ice',14,'Floodwater'],
   ['Meteor crater','cosmic',11,'Moon dust'],
   ['Night market','rainbow',3,'Fireworks']
 ]
 function commit(s,a,q){
   if(!s.legend?.plus||s.legend.park||a.final)return
   const m=s.course.mountain,[name,kind,site,strip]=chart[a.kind]
   const side=a.won?-1:1
   for(let i=1;i<=2;i++){
     const leg=m.sections[q.index+i]
     if(!leg||leg.locked)continue
     // The second fork can be rerouted without changing the rival's trick course.
     if(i===2){
       const index=side>0?1:0
       if(leg.choices[1-index].k!==site)leg.choices[index].k=site
     }
     leg.change={name,kind,strip,side,won:a.won,power:i===1?1:.6}
   }
   a.consequence=name+' · '+(side<0?'left':'right')
 }
 function add(m,q,sample){
   const z=q.change
   if(!z)return
   // Keep the changed surface away from all launches, gaps and arches.
   const d=q.start+110
   const p=sample(q,d)
   const x=Math.min(p.hi-.19,Math.max(p.lo+.19,p.x+z.side*.18))
   z.x=x
   m.api.tile(z.kind,q.start+33,q.start+196,x,.18)
   // Generated first so this remains visible over packed, ice and powder.
   z.d=d
 }
 function update(s,q,emit){
   const z=q.change
   if(!z?.d||z.crossed||s.d<z.d)return
   z.crossed=true
   if(!s.air&&!s.crash&&Math.abs(s.x-z.x)<.18){
     z.claimed=z.won?1250:650
     s.points+=z.claimed
     if(z.kind==='candy'&&s.hearts<3){s.hearts++;s.restored++;emit('recoverHeart',{name:'Rescue camp +1 ♥'})}
     emit('relic',{name:z.strip+' +'+z.claimed})
   }
 }
 function draw(s,p){
   const q=s.course.mountain.current,z=q?.change
   if(!z?.d)return
   const d=s.d-q.start
   if(d>510)return
   c.save()
   c.globalAlpha=Math.max(0,Math.min(1,(510-d)/122))
   const color=Courses.snow[z.kind][3]
   for(let i=0;i<14;i++){
     const n=q.start+i*47
     if(n<s.d-55||n>s.d+260)continue
     const g=Mountain.sample(q,n)
     const [x,y,k]=p(n,z.side<0?g.lo:g.hi)
     at(x,y,k);c.scale(z.side,1)
     if(z.kind==='powder'){
       for(let j=0;j<3;j++)oval(45*j,-j*12,44,32,white,'#9adbff',3)
     }else if(z.kind==='ice'||z.kind==='cosmic'){
       const h=52+(i*41)%69
       path([0,0,24,-h,53,-67,76,0],color,ink,3)
       path([0,0,24,-h,31,-23],white)
     }else{
       rect(5,-98,8,96,3,ink)
       path([11,-97,78,-89,56,-67,78,-47,11,-55],color,ink,3)
       spark(36,-74,16,white)
     }
     end()
   }
   if(!z.crossed){
     const [x,y,k]=p(z.d,z.x)
     at(x,y,k)
     oval(0,-30,23,28,gold,ink,4)
     spark(0,-30,21,white)
     end()
   }
   c.restore()
 }
 return {commit,add,update,draw,chart}
})()
if(typeof module!=='undefined')module.exports=Aftermath
