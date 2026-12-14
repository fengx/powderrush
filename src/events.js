// distance-based cues keep rehearsals and replays aligned even after pausing
const Festivals=(()=>{
 const catalog=[
  ['White wall','Follow yellow to escape',8],['Thin ice','Dodge the cracks',5],
  ['Market chase','Weave past fences',6],['Snowball storm','Watch the rolling shadows',3],
  ['Yeti pursuit','Keep the yeti behind',3],['Winter carnival','Collect both presents',6],
  ['Moonlight','Link the glowing gates',10],['Whiteout','Follow amber beacons',8],
  ['Last train','Jump the train or take the gap',6],['Ridge collapse','Avoid the dark ledges',11],
  ['Gold rush','Leap through the coin storm',2],['Skyline','Make the summit jump',9],
  ['Split escape','Pick either yellow lane',8],['Lake rescue','Reach the skier on the ice',5],
  ['Final bell','Pass 3 gates before 13s',6]
 ]
 function build(k,api){
   const {gate,tile,ramp,add,coins,tree}=api
   const hazard=(type,d,x,extra={})=>add(type,d,x,{hazard:true,...extra})
   for(let i=0;i<5;i++){
     const d=265+i*201,side=i%2?-1:1
     if([0,4,12].includes(k)){
       const lane=.33*side
       tile('turbo',d-50,d+66,lane,.32)
       if(k===12)tile('turbo',d-50,d+66,-lane,.32)
       coins(d-40,lane,lane,4,23)
       if(k===12)tree(d,0)
     }
     if(k===1||k===13){tile('ice',d-110,d+90);hazard('crack',d,.41*side);coins(d-103,0,-side*.32)}
     if(k===2){add('fence',d,-.35*side);gate(d+53,.35*side,.3)}
     if(k===3){hazard('ball',d,0,{side});coins(d-105,.32*side)}
     if([5,6,7,14].includes(k)){gate(d,.35*side,.28);coins(d-112,0,.35*side)}
     if(k===8&&i!==2)coins(d-65,.57*side,0)
     if(k===9){hazard('drop',d,-.38*side);tile('volcano',d-74,d+60,-.56*side,.46);coins(d-110,0,.4*side)}
     if(k===10){ramp(d-85,0,true);coins(d-60,-.76,.76,17,9);add('bonus',d+13,0)}
   }
   if(k===8){ramp(538);hazard('train',610,0);add('giant',676,0)}
   if(k===10)add('power',75,0,{power:'magnet'})
   if(k===5){add('discovery',420,-.32,{find:5});add('discovery',866,.36,{find:4})}
   if(k===11){
     tile('turbo',105,345);tile('cosmic',345,700);ramp(397,0,true)
     for(let j=0;j<4;j++)add('bonus',486+j*45,0)
     hazard('drop',550,0);coins(765,0);gate(992)
   }
   if(k===13)hazard('rescue',630,.42)
   return {end:1280,alarm:[0,4,12].includes(k)?185:Infinity,world:catalog[k][2]}
 }
 function update(s,emit){
   const k=s.course.show
   if(k==null&&s.id!=='tour')return
   if(s.id==='tour'){
     const part=Math.floor(s.d/500)
     s.course.world=[0,1,9,4,3,3,1,5,5,7,8,8,8,9,4,6,6,11][Math.min(17,part)]
     if(part===9)s.sky=5000
     if(part===10&&!s.first.warning)emit('warning',{name:'Avalanche ahead!'})
     if(part>=13&&s.started){s.started=false;s.pressure=0;emit('escaped',{name:'Escape! +500'});s.points+=500}
     if(part===16&&!s.first.festival){emit('festival',{name:'Village festival!'});s.points+=150}
     return
   }
   if(s.d>=38&&!s.first.warning)emit('warning',{name:catalog[k][0]})
   if(k===14&&s.gates===3)s.bell??=s.time
   if((s.started?s.d>=s.course.end:s.d>1130)&&!s.first.prize&&!s.failed){
     const met=k===14?s.bell<13:k===5?s.found.length===2:k===13?s.first.saved:
       [2,6,7].includes(k)?s.gates>=3:k===10?s.coins>=20:k===11?s.summitJump:k===8?s.first.evade:!s.first.hazard
     if(met){emit('prize',{name:'Challenge +500'});s.points+=500}
     else {emit('miss',{name:'Try again!'});s.failed=true}
   }
 }
 function move(s,o){
   const t=s.worldTime
   if(o.type==='ball')o.x=Math.sin(t*2.3+o.d)*.68*o.side
   if(o.type==='train')o.x=Math.sin(t*3.5)*.38
 }
 function contact(s,o,gap,emit,hurt){
   if(o.type==='rescue'){
     if(gap<.27){s.points+=220;emit('saved',{name:'Rescue +220'});o.gone=true}
     return
   }
   const size={drop:.43,ball:.22,train:.68,crack:.33}[o.type]
   const airborne=s.air>.07&&s.flight-s.air>.065
   if(s.course.show===11)s.summitJump=airborne
   if(gap>=size||airborne||s.immune){
     s.points+=80;emit('evade',{name:'Clear! +80'})
   }else{
     hurt();s.speed*=.69;s.wobble=.4
     emit('hazard',{name:o.type==='train'?'Missed the gap':o.type==='ball'?'Snowball!':'Lost footing!'})
   }
 }
 return {catalog,build,update,move,contact}
})()
if(typeof module!=='undefined')module.exports=Festivals
