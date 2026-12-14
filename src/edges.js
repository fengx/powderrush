// The travel model only applies to expedition runs. A held jump winds up on
// snow; the recorded release, rather than a wall-clock timer, launches the skier.
const Edges=(()=>{
 function controls(s,jump,held,brake,emit,dt){
   if(s.air||s.crash||s.stop>0){s.charge=0;s.braking=false;return jump}
   s.braking=brake
   if(jump&&held||s.charge&&held){
     s.charge=Math.min(.85,(s.charge||0)+dt)
     return false
   }
   if(s.charge){
     s.takeoffCharge=s.charge;s.charge=0
     return true
   }
   return jump
 }
 function takeoff(s,kind,emit){
   const charge=s.takeoffCharge||s.charge||0
   s.takeoffCharge=s.charge=0
   s.braking=false
   if(kind!=='jump')return
   s.flight=.64+Math.min(1,charge/.65)*.92
   if(charge>=.59&&charge<=.71){
     s.flight+=.19;emit('perfectLaunch',{name:'Perfect takeoff!'})
   }
   s.air=s.flight
 }
 function steer(s,power,emit,dt){
   const m=s.course.mountain
   if(s.braking){
     if(!m.braked)emit('brake',{name:'Skid'})
     s.speed=Math.max(40,s.speed-178*dt)
     m.stroke=0
   }else if(!s.air&&Math.abs(power)>.26&&Math.abs(s.lean-power)<.16){
     if(Math.sign(power)!==m.turn)m.stroke=0
     m.turn=Math.sign(power)
     m.stroke=(m.stroke||0)+dt
   }else if(!s.air&&m.stroke>.27&&m.stroke<.86&&Math.abs(power)<.22&&s.speed>78&&Math.abs(s.x)<.95){
     m.cleanArc=s.time;m.stroke=0
   }else if(Math.abs(power)<.15)m.stroke=0
   m.braked=s.braking
 }
 function gate(s,perfect,emit){
   const m=s.course.mountain
   if(perfect&&s.time-m.cleanArc<.38){
     m.cleanArc=-1
     m.carves=(m.carves||0)+1
     const award=75*Math.min(m.carves,4)
     s.points+=award;s.speed=Math.min(212,s.speed+14)
     emit('carve',{name:'Carve ×'+m.carves+' +'+award})
   }else m.carves=0
 }
 return {controls,takeoff,steer,gate}
})()
if(typeof module!=='undefined')module.exports=Edges
