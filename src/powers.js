const Powers=(()=>{
 const catalog={
   magnet:['Magnet','∩'],shield:['Shield','◇'],rocket:['Rocket skis','»'],glider:['Glider','翼'],
   slow:['Slow time','◷'],double:['Double coins','×2'],ghost:['Ghost','◌'],spring:['Super spring','↟'],
   vortex:['Tornado','◎'],rainbow:['Rainbow rush','★'],freeze:['Freeze blast','❄'],mystery:['Mystery','?']
 }
 const keys=Object.keys(catalog)
 function grant(s,name){
   let k=name
   if(name==='mystery'){
     const available=keys.slice(0,-1).filter(key=>!s.powers[key])
     k=available[(s.tick+s.seed)%available.length]||'shield'
   }
   if(s.cooldowns[k]>s.time)return ''
   s.powers[k]=s.time+(k==='rainbow'?3:5)
   s.cooldowns[k]=s.time+1
   return k
 }
 function update(s,dt){
   for(const k in s.powers)if(s.powers[k]<=s.time)delete s.powers[k]
   const p=s.powers
   s.super=!!p.rainbow||s.ground==='rainbow'
   s.magnet=!!(p.magnet||p.vortex||s.super||s.rush)
   s.immune=!!(p.ghost||s.super)
   s.timeScale=p.slow?.6:1
   if(p.vortex)for(const o of s.course.objects){
     if(!o.hit&&o.d>s.d&&o.d<s.d+175&&['tree','fence','coin'].includes(o.type)){
       o.x+=(o.type==='coin'?s.x-o.x:Math.sign(o.x-s.x)||1)*dt*1.7
     }
   }
 }
 function block(s,emit){
   if(s.immune)return true
   if(s.powers.shield){delete s.powers.shield;emit('blocked');return true}
   return false
 }
 function demo({add,coins,tile,ramp,gate,tree}){
   const names=['packed','ice','powder','turbo','cosmic','hot','spring','candy','sticky','volcano','rainbow','packed']
   keys.forEach((key,i)=>{
     let d=84+i*221
     add('power',d,0,{power:key});tile(names[i],d+14,d+197)
     if(i===0)coins(d+20,-.78,.8,12,13)
     if(i===1||i===6||i===8)tree(d+100,0)
     if(i===2||i===4)ramp(d+65,0,true)
     if(i===7)ramp(d+130,0,true)
     if(i===5)gate(d+97,0,.19)
     if(i===6)add('bonus',d+78,0)
     if(i===7)tile('cosmic',d+200,d+214)
     if(i===10)add('ramp',d+137,.42,{kind:'moving'})
     coins(d+24,0,.14,6,26)
   })
   return 2830
 }
 return {catalog,keys,grant,update,block,demo}
})()
if(typeof module!=='undefined')module.exports=Powers
