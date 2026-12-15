// One source of truth for pickup receipts and the pause/results inventory.
const Loot=(()=>{
 const powers=typeof module==='undefined'?Powers:require('./powers')
 const benefits={
   magnet:'Pull in every coin',shield:'Block one hit',rocket:'Faster skis',glider:'38% more airtime',
   slow:'Slow the slope by 40%',double:'Double base coin value',ghost:'Pass through obstacles',
   spring:'32% more airtime',vortex:'Pull coins in, push trees away',rainbow:'Speed, magnet and protection',
   freeze:'Stop moving obstacles'
 }
 function record(s){
   const bag=s.bag??={items:{},points:0,bonus:0,lost:0}
   function add(name,value,detail,priority=1){
     const item=bag.items[name]??={count:0,value:0}
     item.count++;item.value+=value;bag.points+=value
     if(detail&&(!(s.receipt?.until>s.time)||s.receipt.priority<=priority))
       s.receipt={title:name+(value?' +'+value:''),detail,priority,until:s.time+(priority===3?1.75:1.45)}
   }
   for(const e of s.events){
     switch(e.type){
       case 'coin':
         add('Coins',s.id==='attack'||s.id==='race'?0:e.value)
         if(s.id!=='attack'&&s.id!=='race'){
           if(s.aurora)bag.bonus+=e.value/2
           if(e.powder)bag.powder=(bag.powder||0)+e.value/(s.aurora?4:2)
         }
         break
       case 'giant':add('Giant coin',250,'Added to score');break
       case 'bonus':add('Sky gem',300,'Collected in the air');break
       case 'crystal':if(e.name==='Crystal +100')add('Crystal',100,'Added to score');break
       case 'recoverHeart':case 'gem':add('Heart',0,s.hearts+' of 3 hearts',2);break
       case 'power':add(powers.catalog[e.power][0],0,benefits[e.power]+' · '+Math.ceil(s.powers[e.power]-s.time)+'s',2);break
       case 'cash':if(e.crown)add('Crown banked',e.crown,e.crown===1400?'Perfect center!':'Gate cleared',3);break
       case 'dropped':if(e.name.includes('Crown')){bag.lost++;add('Crown lost',0,e.name.includes('Missed')?'Missed the gate':'Hit an obstacle',3)}break
     }
   }
 }
 function receipt(s){
   if(s.carrying)return ['♛ Crown · Next gate +900','Center +1,400 · Miss or crash loses it']
   if(s.receipt?.until>s.time)return [s.receipt.title,s.receipt.detail]
 }
 function summary(s){
   const rows=Object.entries(s.bag?.items||{}).map(([name,item])=>{
     const power=Object.keys(benefits).find(k=>powers.catalog[k][0]===name)
     return '<li><b>'+name+' ×'+item.count+'</b>'+(item.value?' +'+item.value.toLocaleString():'')+(power?' · '+benefits[power]:'')+'</li>'
   })
   if(s.carrying)rows.unshift('<li>♛ Crown · '+(s.outcome?'Unbanked':'Next gate +900, center +1,400')+'</li>')
   if(s.bag?.powder)rows.push('<li>Powder bonus included in coins · +'+s.bag.powder+'</li>')
   if(s.bag?.bonus)rows.push('<li>'+(s.legend?'Adrenaline':'Aurora')+' bonus included in coins · +'+s.bag.bonus+'</li>')
   const rush=s.legend||s.stamina!=null||s.id==='tour'||s.classic?'':('<p>Hold accelerate for 3 seconds. Aurora Rush '+(s.id==='attack'?'smashes trees':'doubles coin points and smashes trees')+' for 4 seconds. Alternate wide turns for up to 2 extra seconds.'+(s.course.mountain?' Brake to cancel.':'')+'</p>')
   return '<details class="inventory"><summary>Pickups · '+(s.bag?.points||0).toLocaleString()+' points</summary><ul>'+rows.join('')+
     '</ul><p>♛ Bring a crown through the next gate for 900 points. Hit the gold center for 1,400. Miss the gate or take damage and you lose it.</p>'+rush+'</details>'
 }
 return {record,receipt,summary,benefits}
})()
if(typeof module!=='undefined')module.exports=Loot
