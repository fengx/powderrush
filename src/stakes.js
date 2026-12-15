// A separate, at-risk purse. Base points never disappear.
const Stakes=(()=>{
 function init(m){
   if(m.total>1)m.vault={loot:0,bank:0,lost:0,mult:1,chain:0,nearAt:-10,healAt:0,beats:0,choices:[]}
 }
 function recover(s,emit,why){
   const v=s.course.mountain.vault
   if(!v||s.hearts>=3||s.hearts<=0||s.time<v.healAt)return false
   s.hearts++;s.restored++;v.healAt=s.time+32
   emit('recoverHeart',{name:why+' +1 ♥'})
   return true
 }
 function skim(s,emit){
   const v=s.course.mountain.vault
   if(!v||s.shield||s.air||s.crash||s.speed<70||s.time-v.nearAt<.4)return
   v.chain=s.time-v.nearAt>4?1:Math.min(5,v.chain+1);v.nearAt=s.time
   const n=75*2**(v.chain-1)
   v.loot+=n;emit('skim',{name:'Close ×'+v.chain+' · +'+n,level:v.chain})
   if(v.chain===5)recover(s,emit,'Fearless')
 }
 function bankValue(s,amount){
   const g=s.legend?.gear
   return g?.includes('odds')?Math.floor(amount*(g.includes('risk')?1.5:1.25)):amount
 }
 function settle(s,emit,carry=false,lost=false){
   const v=s.course.mountain.vault
   if(carry&&v.loot>0&&v.mult<5){
     v.mult=Math.min(5,v.mult*2)
     emit('crown',{name:'Carry ×'+v.mult+' · No crashes!'})
     return
   }
   const value=v.mult*v.loot,g=s.legend?.gear
   const n=lost?value:bankValue(s,value)
   if(lost){
     const refund=g?.includes('insurance')?Math.floor(n*(g.includes('shield')?1:.5)):0
     v.lost+=n-refund
     if(refund){v.bank+=refund;s.points+=refund;emit('cash',{name:'Covered +'+refund})}
     if(n>refund)emit('dropped',{name:'Purse lost −'+(n-refund)})
   }
   else{v.bank+=n;s.points+=n;if(n)emit('cash',{name:'Banked +'+n})}
   v.mult=1;v.loot=0
 }
 function update(s,emit,g){
   const m=s.course.mountain,q=m.current,v=m.vault
   if(!v)return
   if(s.hearts===1&&s.time>=v.beats){emit('pulse');v.beats=s.time+1.08}
   const t=s.d-q.start
   if(t>110&&t<1000&&q.k!==12){
     const mark=Math.floor(t/165),edge=Math.min(s.x-g.lo,g.hi-s.x)
     if(edge>=0&&edge<.064&&q.skim!==mark){q.skim=mark;skim(s,emit)}
   }
   for(const e of s.events){
     if(e.type==='crash'||e.type==='land'&&e.grade==='crash'){
       s.perfects=m.carves=0;v.chain=0;v.nearAt=-10;v.flips=0;settle(s,emit,false,true)
     }
     if(e.type==='brush')skim(s,emit)
     if(e.type==='perfect'){
       v.loot+=100
       if(s.perfects%6===0)recover(s,emit,'Six perfect')
     }
     if(e.type==='coin'){
       v.loot+=e.value
       if(s.streak>0&&s.streak%40===0)recover(s,emit,'Coin streak')
     }
     if(e.type==='land'&&e.bonus){
       v.loot+=e.bonus
       v.flips=e.grade==='perfect'?(v.flips||0)+1:0
       if(v.flips===3){recover(s,emit,'Air ace');v.flips=0}
     }
     if(e.type==='signature')recover(s,emit,'Signature')
   }
   if(!s.legend?.park&&q!==m.sections.at(-1)&&t>=1030&&!q.paid){
     v.lodge=true
     if(t>=1360){
       v.lodge=false;q.paid=true
       if(s.legend&&!s.legend.wagered&&s.x>.64&&v.loot>0&&v.mult<5&&q.index%3===0&&!s.outcome){
         const value=v.mult*v.loot
         s.legend.wagered=true
         s.legend.bet={value,gates:0}
         v.choices.push({allIn:true,value})
         v.loot=0;v.mult=1
         emit('relic',{name:'All in · Right + 3 centers'})
         return
       }
       const carry=s.x>0&&v.loot>0&&v.mult<5
       v.choices.push({carry,value:v.mult*v.loot})
       if(!carry&&s.x<-.77&&v.loot>=300&&recover(s,emit,'Lodge'))v.loot-=300
       settle(s,emit,carry)
     }
   }
   if(s.outcome)settle(s,emit,false,!s.hearts)
 }
 return {init,update,settle,recover,skim,bankValue}
})()
if(typeof module!=='undefined')module.exports=Stakes
