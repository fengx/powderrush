// Every rider keeps a familiar base trick. Their extra move rewards a different
// line and uses the same emitted actions on keyboard, touch and playback.
const Hero=(()=>{
 const moves={
   3:['Sun flare','Pass 3 perfect gates to fire a burst',1.06,.96],
   4:['Kite dive','Land a perfect flip to pull coins for 3s',.88,1.09],
   5:['Lunar arc','Bank switch gates for +400 per chain',.95,1.04],
   6:['Forest dash','Skim a tree for a burst and +350',1.09,.91],
   7:['Rune guard','Win a sprint or duel to earn a shield',1.14,1.01]
 }
 function equip(base,id){
   if(!moves[id])return base
   const [,,,height]=moves[id]
   return {...base,hero:id,crest:null,mark:id===3?'bolt':'stripe',skis:base.scarf,
     bodyWidth:moves[id][2],bodyHeight:height,pack:base.helmet,
     lens:['#ffd633','#44d7fe','#ff94db','#cbff73','#6afcde'][id-3]}
 }
 function update(s,emit){
   const l=s.legend,id=l.skin
   if(!moves[id]||s.outcome)return
   for(const e of s.events){
     let triggered=false
     if(id===3&&e.type==='perfect'){
       l.sun=(l.sun||0)+1
       if(l.sun%3===0){s.flow.surge=s.tick+115;triggered=true}
     }
     if(id===4&&e.type==='land'&&e.grade==='perfect'&&e.bonus&&e.moves.some(m=>['flip','backflip','double','triple'].includes(m))){
       s.powers.magnet=Math.max(s.powers.magnet||0,s.time+3);triggered=true
     }
     if(id===5&&e.type==='switchCash'&&e.value){s.points+=400;triggered=true}
     if(id===6&&e.type==='brush'){s.points+=350;s.flow.surge=s.tick+95;triggered=true}
     if(id===7&&e.type==='raceWin'){s.powers.shield=s.time+600;triggered=true}
     if(triggered){
       l.moves=(l.moves||0)+1;l.moveTime=s.time
       emit('ability',{name:moves[id][0]})
     }
   }
 }
 function pose(s,p){
   const id=s.outfit?.hero
   if(!id||p.state==='pivot'||s.crash)return p
   const active=s.time-s.legend.moveTime<.68
   const wave=active?Math.sin((s.time-s.legend.moveTime)*4.6):0
   switch(id){
     case 3:p.twist+=wave*.35;p.arms+=wave*1.35;p.spread+=.05;break
     case 4:p.tuck+=s.air?1:4;p.arms+=s.air?.43:.1;p.spread+=wave*.52;break
     case 5:p.twist+=.16*s.lean;p.kick+=wave*15;p.arms+=wave;break
     case 6:p.spread+=.1;p.kick+=s.lean*8;p.tuck+=wave*8;break
     case 7:p.tuck+=3;p.arms+=.22+wave*.52;p.head-=wave*.3;break
   }
   return p
 }
 function helmet(kit){
   const id=kit.hero
   for(const side of [-1,1]){
     at(0,0);c.scale(side,1)
     if(id===3)path([4,-34,17,-55,21,-38,40,-44,32,-21],gold,ink,3)
     if(id===4)path([24,-19,51,-49,48,-29,58,-34,43,-7],kit.scarf,ink,3)
     if(id===5){oval(39,-9,11,19,kit.suit,ink,3);oval(39,-10,5,11,kit.scarf)}
     if(id===6)path([11,-31,32,-54,29,-36,48,-41,29,-19],kit.lens,ink,3)
     if(id===7)path([27,-22,42,-25,49,-48,53,-26,44,-8,31,-4],kit.suit,ink,4)
     end()
   }
   if(id===5)spark(0,-35,14,gold)
   if(id===7)path([0,-42,11,-28,0,-17,-11,-28,0,-42],kit.scarf,ink,3)
 }
 return {equip,pose,update,helmet,moves}
})()
if(typeof module!=='undefined')module.exports=Hero
