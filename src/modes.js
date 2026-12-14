const Modes=(()=>{
 const menu={
  endless:['Endless Rush','Pass gates to keep your hearts. Survive as long as possible.'],
  ghost:['Ghost Race','Beat your fastest Summit finish. Your first finish sets the pace.'],
  attack:['Trick Attack','45 seconds. Only landed tricks score. Jump again in the air to flip.'],
  race:['Rival Race','Outrun three local racers. Boost through gates. Each second costs 120 of 6,000 finish points.'],
  frenzy:['Coin Frenzy','30 seconds. Chase coins and magnets. Long streaks earn jackpots.'],
  escape:['Avalanche Escape','Follow yellow lanes to outrun the avalanche.'],
  daily:['Daily Mountain','Finish today’s seeded run with the most points. A new trail opens at midnight UTC.'],
  chill:['Chill Ride','No hearts or timer. Pause to end your ride and save your score.']
 }
 function dailySeed(date,version){
   let a=version
   for(const b of date)a=(a*131+b.charCodeAt(0))%2147483647
   return a||1
 }
 function setup(id,api){
   const {add,ramp,coins,tile,gate,racers}=api
   if(id==='attack'){
     for(let j=0;j<28;j++){
       const d=110+j*255
       const x=j%4===2?.35:j%4===3?-.35:0
       coins(d-92,0,x,4,21)
       add('ramp',d,x,{kind:['blue','big','wood','curve'][j%4],big:true})
     }
   }
   if(id==='frenzy'){
     for(let j=0;j<25;j++){
       const d=60+j*177,x=.63*Math.sin(j*1.84)
       coins(d, .63*Math.sin((j-1)*1.84),x,11,16)
       if(j%6===2)add('power',d+140,x,{power:j===8?'double':'magnet'})
     }
   }
   if(id==='race'){
     for(let j=0;j<15;j++){
       const d=162+j*179,x=.38*Math.sin(j*1.75)
       gate(d,x,.32);coins(d-84,0,x,4,22)
       if(j%4===1)tile('turbo',d,d+147,x,.35)
       if(j%4===3)ramp(d+48,x)
     }
     for(let j=0;j<3;j++)racers.push({d:[5,53,11][j],x:[-.72,.18,.74][j],speed:86+10*j,hue:130+77*j,ranked:true})
     return 2880
   }
   if(id==='daily')return 3400
 }
 const limit=id=>id==='attack'?45:id==='frenzy'?30:0
 function update(s,emit){
   if(s.id==='frenzy')for(const e of s.events)if(e.type==='coin')s.coinPoints=(s.coinPoints||0)+e.value
   if(s.id==='attack')for(const e of s.events)if(e.type==='land')s.stylePoints=(s.stylePoints||0)+e.bonus
   if(limit(s.id)&&s.time>=limit(s.id))s.outcome='Time’s up!'
   if(s.id==='race'){
     s.place=1+s.course.racers.filter(r=>r.d>s.d).length
     if(s.d>=s.course.end){s.failed=s.place!==1;s.outcome=['','First place!','Second place','Third place','Fourth place'][s.place]}
   }
 }
 function score(s){
   if(s.id==='attack')return s.stylePoints||0
   if(s.id==='frenzy')return s.coinPoints||0
   if(s.id==='race')return s.d>=s.course.end?Math.max(0,6000-s.tick):0
   return s.points+Math.floor(s.d/5)
 }
 return {menu,dailySeed,setup,limit,update,score}
})()
if(typeof module!=='undefined')module.exports=Modes
