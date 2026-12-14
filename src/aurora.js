// Fixed ticks keep replays independent of frame rate and device speed.
const Aurora=(()=>{
 const windup=360,duration=480,rest=600
 function stop(s){
   if(s.aurora)s.restTicks=rest
   s.aurora=s.windup=0
 }
 function update(s,held,emit){
   if(s.classic||s.stamina!=null||s.id==='tour')return
   if(s.crash||s.braking||s.stop>0){stop(s);return}
   if(s.restTicks){s.restTicks--;return}
   if(s.aurora){
     if(s.aurora===1){stop(s);return}
     s.aurora--
     const edge=Math.abs(s.x)>.36?Math.sign(s.x):0
     if(!s.air&&edge&&s.bankSide!==edge){
       if(s.bankSide&&s.extensions<2){
         s.extensions++;s.aurora+=120
         emit('arc',{name:'Wide turn · +1s'})
       }
       s.bankSide=edge
     }
     return
   }
   if(!held){s.windup=0;return}
   if(!s.tucking)return
   s.windup=Math.min(windup,(s.windup||0)+(s.ground==='powder'?2:1))
   if(s.windup===windup){
     s.windup=0;s.aurora=duration;s.bankSide=0;s.extensions=0
     s.bursts=(s.bursts||0)+1
     emit('aurora',{name:'Aurora Rush · ×2'})
   }
 }
 return {update,stop,windup,duration,rest}
})()
if(typeof module!=='undefined')module.exports=Aurora
