const Encounters=(()=>{
 const hazards=[
  ['Falling pine','Jump',.36],['Snowball','Dodge',.24],['Cracking lake','Jump',.44],
  ['Avalanche','Left or fast',.52],['Rockfall','Dodge',.26],['Deer','Give way',.21],
  ['Polar bear','Stay wide',.28],['Snowplow','Pass left',.38],['Snowmobile','Draft',.23],
  ['Train','Pass right',.62],['Ski school','Pass left',.42],['Loose board','Jump',.31],
  ['Gust','Brake',.4],['Bridge','Keep speed',.48],['Ice pillars','Thread center',.18],
  ['Icicles','Dodge',.24],['Falling cargo','Pass left',.29],['Snow cannon','Pass right',.42]
 ]
 const rare=[
  ['Gold rush','Catch coins'],['Prism tunnel','Trick ×3'],['Waterfall','Jump'],['Penguins','Follow'],
  ['Heli drop','Catch crate'],['Snowball ride','Ride center'],['Meteors','Weave'],['Lost mine','Take left'],
  ['Hot spring','Hit center'],['Night festival','Flip ×2'],['Broken lift','Jump'],['Legend','Follow'],
  ['Ice dragon','Jump'],['Snow army','Smash'],['Chasm','Charge jump']
 ]
 const clamp=x=>Math.max(0,Math.min(1,x))
 function setup(m,q,sample){
   if(q.rest||m.duel!=null||m.site!=null||m.layout!=null)return
   const i=m.sections.indexOf(q),n=m.seed+13*i
   const special=m.rare!=null||m.hazard==null&&i%4===2
   let k=special?m.rare??n%15:m.hazard??n%18
   // A forced launch or charged crossing leaves no stopping distance for a low arch.
   if(!m.classic&&special&&[7,9].includes(q.k)&&[1,8,9,14].includes(k))k=7
   const d=q.start+368,base=sample(q,d).x
   const e=q.encounter={k,special,d,base,...(special?{}:{w:hazards[k][2]})}
   if(!special&&[1,4,5,6,15].includes(k))e.w=Math.min(.24,e.w)
   const {add}=m.api
   if(special){
     if(k===0)for(let j=0;j<13;j++)add('coin',d-110+j*18,sample(q,d-110+j*18).x+.24*Math.sin(j*.65))
     if([3,6,11,13].includes(k))for(let j=0;j<4;j++){
       const y=d-90+j*59
       add('visitor',y,sample(q,y).x+.21*Math.sin(j*2),{k,j})
     }
     if(k===14)e.d-=24
   }
   add('encounter',e.d,base,{e})
 }
 function move(s,o,emit){
   const e=o.e,{k,d,base,special}=e,r=d-s.d
   if(r>340||o.hit)return
   const f=clamp(1-r/250),wave=Math.sin(r/43)
   if(!e.seen){e.seen=s.time;emit('notice',{name:(special?rare:hazards)[k][0],special})}
   e.f=f
   if(special){

     if(k===7)o.x=base-.25
     return
   }
   const sweep=(1-f)*1.2
   o.x=base+[-sweep,wave*.45,0,.23,.2*wave,sweep,-sweep*.7,.32,.28*wave,-.43-sweep,.32+sweep,-sweep,0,0,0,0,.26,-.32][k]
   if(k===12&&r<115&&!s.air&&!s.braking)s.v+=.053
   if(k===8&&r<130&&Math.abs(o.x-s.x)<.25)e.draft=(e.draft||0)+1
 }
 function hint(s){
   const e=s.course.mountain.current?.encounter
   if(!e||!e.seen||e.done)return ''
   const [name,act]=(e.special?rare:hazards)[e.k],r=e.d-s.d
   if(e.special&&e.k===14)return s.air?'Hold the line':s.charge>=.59&&r<s.speed*.39?'Release!':r<s.speed*1.37?'Hold Jump!':'Chasm · charge jump'
   if(!e.special&&e.k===13&&s.speed<86)return s.air?'Clear!':r<32?'Jump!':'Bridge · jump'
   if(act==='Jump'&&r<s.speed*.34)return s.air?'Clear!':'Jump!'
   return name+' · '+act
 }
 function contact(s,o,gap,emit,impact,launch,skim,heal){
   const air=s.air>.05&&s.flight-s.air>.05
   function prize(n,name){s.points+=n;emit('clear',{name:name+' +'+n})}
   if(o.type==='visitor'){
     if(o.k===6){if(gap<.15&&!air)impact('Meteor!');else prize(150,'Dodge')}
     else if(gap<.22){o.gone=true;prize(o.k===13?250:130,o.k===13?'Smash':'Follow');if(o.k===13)emit('smash',{count:o.j+1})}
     return
   }
   const e=o.e,{special,k,w}=e
   e.done=true
   if(special){
     if([2,10,12,14].includes(k)){
       if(!air||k===14&&(s.flight<1.46||s.air<.75))impact(rare[k][0],true)
       else prize(k===14?2400:700,'Leap')
     }else if(gap<.26){
       if(k===4){if(!heal('Rescue'))prize(700,'Supply')}
       if(k===5){s.rush=2;s.ride=s.d+120;prize(450,'Surf')}
       if(k===7)prize(1600,'Treasure')
       if(k===8||k===1||k===9){
         if(!s.air)launch('big',{big:true})
         if(k===1||k===9)s.prism=k===1?3:2
       }
     }
     return
   }
   const x=s.x-e.base
   const hit=k===3?x>-.22&&s.speed<96:k===13?s.speed<80&&!air:k===14?Math.abs(Math.abs(x)-.27)<.15:
     k===12?!s.braking&&!air&&Math.abs(x)>.25:gap<w&&(!air||[5,6,7,9,10,15,16].includes(k))
   if(k===8){if(e.draft>30) {s.rush=1.4;prize(350,'Draft')}}
   else if(hit)impact(hazards[k][0],k===2||k===13)
   else {if(gap>=w&&gap<w+.1)skim();prize(125,'Clear')}
 }
 return {hazards,rare,setup,move,hint,contact}
})()
if(typeof module!=='undefined')module.exports=Encounters
