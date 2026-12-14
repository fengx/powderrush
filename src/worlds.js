const Worlds=(()=>{
 const names=['Training slope','Slalom rush','Coin highway','Pine forest','Trick park','Frozen river','Mountain village','Crystal caves','Avalanche alley','Rainbow summit','Night resort','Final descent']
 const finds=['Snowman','Snoozing bear','Penguin','Reindeer herd','Helicopter','Gondola gift','Icefall','Secret cave','Jump photo','Hot spring','Bounce ball','Snow twin']
 const calls=['Snow burst!','Bear awake!','Penguin dash!','Herd crossed!','Supply drop!','Parcel found!','Ice shattered!','Hidden trail!','Photo finish!','Steam launch!','Bounce!','Twins!']
 const hints=['Pass the flags','Link tight gates','Sweep coin lanes','Thread the pines','Link tricks','Drift across ice','Ski through town','Find the tunnel','Outrun the snow','Ride rainbow snow','Follow the lights','Combine every skill']
 const themes=[0,1,0,2,1,0,1,2,0,2,2,1]
 function create(id,api){
  if(!/^world\d+$/.test(id))return
  const k=Number(id.slice(5)),{tile,gate,ramp,add,tree,coins}=api
  if(!names[k])return
  const end=k===1?2850:1750
  if(k===1)for(let i=0;i<9;i++)gate(1740+120*i,i%2?.23:-.23,.32)
  for(let i=0;i<6;i++){
   const d=145+i*258,side=i%2?1:-1
   const lane=[0,.45,.68,.32,.28,.37,.3,.16,.3,.25,.4,.27][k]*side
   coins(d-87,0,lane,k===2?10:4,k===2?12:21)
   if([0,1,3,6,10,11].includes(k))gate(d+34,lane,k===1?.22:k===0?.57:.34)
   if(k===1)gate(d+158,-lane,.28)
   if(k===2){coins(d+54,lane,-lane,10,10);add('giant',d+150,-lane)}
   if(k===3||k===11){tree(d+68,k===11&&i===2?-.58:-side*.29);tree(d+167,side*.73)}
   if(k===4||k===11&&i%2===0)ramp(d,lane,i%2===1)
   if(k===5)tile('ice',d-135,d+111)
   if(k===6)add('fence',d+123,-side*.61)
   if(k===7){tile('cosmic',d-97,d+20);add('bonus',d+91,0);ramp(d-9,0)}
   if(k===8){tile('turbo',d,d+125,lane,.36);gate(d+82,lane)}
   if(k===9){tile('rainbow',d-94,d+79,lane,.43);ramp(d+102,0)}
   if(k===10)add('giant',d+83,lane)
   if(k===11)tile(i%2?'powder':'ice',d-112,d-12)
  }
  const lane=[-.42,.48,-.4,.44,.32,-.5,.42,-.58,0,.28,-.33,.42][k]
  coins(585,0,lane,6,20)
  add('discovery',722,lane,{find:k})
  if(k===7){
    for(let i=0;i<4;i++)add('bonus',756+i*38,lane)
    for(let j=0;j<3;j++){tree(794+j*80,lane-.3);tree(794+j*80,lane+.31)}
  }
  if([0,3,6,8,10,11].includes(k)){
    add('edge',309,.91)
    add('edge',1072,-.91,{heart:true})
  }
  if(k===8)ramp(658,0)
  return {end,alarm:k===8?950:Infinity}
 }
 function interact(s,o,gap,emit,launch){
   const k=o.find
   if(gap>.31||k===8&&!s.air)return
   o.gone=true;s.found.push(k)
   if(k===2)s.speed=Math.min(176,s.speed+32)
   if(k===3)s.points+=s.air?200:50
   if(k===1)s.wobble=.33
   if((k===4||k===5)&&s.hearts<3&&!['chill','endless','daily'].includes(s.id)){s.hearts++;s.restored++;emit('recoverHeart',{name:'Heart restored!'})}
   if(k===7)s.sky=s.d+245
   if(k===9||k===10)launch('big',{big:true})
   s.points+=150;emit('discovery',{find:k,name:calls[k]})
 }
 return {names,finds,hints,themes,create,interact}
})()
if(typeof module!=='undefined')module.exports=Worlds
