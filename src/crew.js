// Rolling starts on the three high passes. Race distances are in course units.
// Decisions use the existing fixed clock and never read the renderer or wall time.
const Crew=(()=>{
 const {names,colors}=typeof module==='undefined'?Challengers:require('./challengers')
 // Cruise speed, corner commitment, patience in the slipstream, final sprint
 const styles=[
   [165,.80,31,18], // Rex attacks on straights
   [151,.94,46,30], // Mimi follows the gates
   [159,.85,36,18], // Bruno takes a hit better
   [150,.90,22,27], // Echo likes to draft
   [158,.99,38,22], // Frost clips every apex
   [168,.76,28,27], // Blaze risks a wild landing
   [156,.91,40,16], // Yuki floats through powder
   [155,.95,34,37]  // Phantom saves the big push
 ]
 const clamp=(n,a,b)=>Math.max(a,Math.min(n,b))
 const ordinal=['','1st','2nd','3rd']
 function archive(s){
   const history=s.legend.memory?.crew
   const heat=names.map((_,i)=>Number.isInteger(history?.[i])?clamp(history[i],0,3):0)
   for(const r of s.legend.crewResults||[]){
     for(const id of r.beaten)heat[id]=Math.min(3,heat[id]+1)
     for(const id of r.ahead)heat[id]=Math.max(0,heat[id]-1)
   }
   return heat
 }
 function start(s,q){
   const heat=archive(s),act=(q.index-1)/3
   const first=s.course.mountain.sections[q.index-1].race?.rival??s.seed%8
   const second=(first+1+((s.seed+act*5)%7))%8
   const racers=[first,second].map((id,i)=>{
     const x=(i?.62:.22)*q.side
     return {id,lane:i?1:-1,heat:heat[id],x,d:q.start+(i?34:10),speed:132+i*6,v:0,lean:0,
       air:0,boost:0,fall:0,brake:false,errors:0,gates:0,draft:0,slips:0,
       stance:((s.seed*31+q.index*23+id*13)%101)/100}
   })
   const objects=s.course.objects.filter(o=>o.d>=q.start&&o.d<=q.start+844&&['gate','gap','arch','tree','ramp','mound','encounter'].includes(o.type)).sort((a,b)=>a.d-b.d)
   return {racers,objects,act,start:s.time,end:q.start+844,prev:s.d,draft:0,place:3,
     passes:0,leader:second,leadChanges:0,prize:3000+500*(heat[first]+heat[second])}
 }
 function stumble(r){
   if(r.fall>0)return
   r.fall=r.id===2?.28:.57
   r.speed*=r.id===2?.72:.45
   r.errors++;r.boost=r.draft=r.air=0
 }
 function jump(r,seconds){
   if(!r.air&&!r.fall)r.flight=r.air=seconds
 }
 function wake(r,other){
   const gap=other.d-r.d
   return gap>3&&gap<94&&Math.abs(r.x-other.x)<.20&&!r.air&&!other.air
 }
 // A skier reads the bend, then chooses whether to follow a wake, take
 // the outside lane or line up the next feature. Both bots use pre-step poses.
 function drive(s,r,other,q,race,sample,dt){
   if(r.crossed)return
   const [pace,precision,patience,sprint]=styles[r.id]
   const g=sample(q,r.d),look=sample(q,r.d+r.speed*.14)
   const gate=race.objects.find(o=>o.type==='gate'&&o.d>r.d)
   const ramp=race.objects.find(o=>o.type!=='gate'&&o.d>r.d&&o.d-r.d<100)
   let aim=look.x*precision+g.x*(1-precision)+r.lane*.117
   const ahead=other.d>r.d&&other.d-r.d<96
   const chase=ahead&&(!wake(r,s)||other.d<s.d)?other:s
   if(!r.fall&&!r.boost&&r.slips<1&&wake(r,chase)){
     if(++r.draft>=patience){r.boost=.91;r.draft=0;r.slips++}
   }else r.draft=0
   if(ahead&&Math.abs(other.x-g.x)<.27){
     aim=r.boost||other.d-r.d<18?other.x+(other.x>g.x?-.25:.25):other.x
   }
   if(gate){
     const focus=clamp((139+r.id*2-(gate.d-r.d))/81,0,1)
     aim+=(gate.x+r.lane*.106-aim)*focus
   }
   // Separate the racers as their tips draw level. The player can still
   // carve straight through them, with no surprise contact penalty.
   if(Math.abs(other.d-r.d)<15&&Math.abs(other.x-r.x)<.22){
     const side=other.x>r.x?-1:1
     aim=other.x+side*.23
   }
   r.brake=false
   // Reckless skiers sometimes hold a sprint through a hazard instead of
   // braking. Their line still determines whether they actually crash.
   const gamble=r.stance>precision-.17&&r.speed>151
   if(ramp&&!gamble){
     const eta=(ramp.d-r.d)/r.speed
     if(ramp.type==='arch')r.brake=eta<.42
     if(ramp.type==='gap'&&eta<.35)jump(r,.67)
     if(ramp.type==='tree'&&eta<.35)aim=ramp.x+.27
     if(ramp.type==='encounter'){
       const k=ramp.e.k
       if([0,1,2,4,11,13].includes(k)&&eta<.32)jump(r,.62)
       if([5,6,7,9,10,15,16,17].includes(k))aim=ramp.e.base+([9,17].includes(k)?.32:-.32)
       if(k===12&&eta<.33)r.brake=true
     }
   }
   const target=clamp(aim,look.lo+.045,look.hi-.045)
   const turn=clamp((target-r.x)*8.8-r.v*.52,-1,1)
   r.lean+=(turn-r.lean)*dt*17
   r.v+=((r.fall?0:turn*1.68)-r.v)*dt*(r.air?7:q.k===2?10:18)
   r.x=clamp(r.x+r.v*dt,-1,1)
   if(!r.air&&(r.x<g.lo||r.x>g.hi)){
     stumble(r);r.x=clamp(r.x,g.lo+.035,g.hi-.035);r.v=0
   }
   const terrain=q.k===12?(r.id===6?1.06:.87):q.k===2?1.11:1
   const force=(pace+(s.legend.park?-31:race.act*4)+r.heat*3+(r.boost?34:0)+(race.end-r.d<165?sprint:0))*g.grade*terrain
   const speed=r.fall?59:r.brake?63:clamp(force-14*Math.abs(r.lean),72,208)
   r.speed+=(speed-r.speed)*dt*(r.brake?10:3.4)
   const old=r.d
   r.d+=r.speed*dt
   r.fall=Math.max(0,r.fall-dt);r.air=Math.max(0,r.air-dt);r.boost=Math.max(0,r.boost-dt)
   for(const o of race.objects){
     if(o.d<=old||o.d>r.d)continue
     const gap=Math.abs(o.x-r.x)
     switch(o.type){
       case 'gate':
         if(gap<o.w+.03){r.gates++;if(gap<.12)r.boost=Math.max(.44,r.boost)}
         else r.speed*=.79
         break
       case 'gap':if(!r.air&&gap<o.w)stumble(r);break
       case 'arch':if(r.air||r.speed*.9>o.limit)stumble(r);break
       case 'tree':if(!r.air&&gap<.14&&r.id!==2)stumble(r);break
       case 'ramp':if(gap<.29)jump(r,1.08);break
       case 'mound':if(gap<.24)jump(r,.59);break
       case 'encounter':{
         const {base,k}=o.e
         // Predict at the crossing, not from the player's camera position.
         const offset=r.x-base
         if(!r.air&&([0,1,2,4,11].includes(k)&&Math.abs(offset)<.24||
           [5,6,15].includes(k)&&Math.abs(offset)<.21||
           [7,10,16].includes(k)&&offset>-.08||
           [9,17].includes(k)&&offset<.12))stumble(r)
         break
       }
     }
   }
   if(r.d>=race.end)r.crossed=s.tick-(r.d-race.end)/(r.d-old)
 }
 function settle(s,q,race,emit){
   const l=s.legend
   const player=s.tick-(s.d-race.end)/Math.max(.001,s.d-race.prev)
   const ahead=[],beaten=[]
   for(const r of race.racers)(r.crossed&&r.crossed<player?ahead:beaten).push(r.id)
   const qualified=s.gates-q.gates>=2
   const place=qualified?1+ahead.length:0
   const prize=place===1?race.prize:place===2?750:0
   const winner=race.racers.reduce((a,b)=>(a.crossed||Infinity)<(b.crossed||Infinity)?a:b)
   const result={place,prize,beaten:qualified?beaten:[],ahead,passes:race.passes,leader:winner.id,
     margin:place===1?0:Math.max(0,(player-(winner.crossed||player))/120),drafted:!!race.slip}
   ;(l.crewResults??=[]).push(result)
   race.finished=s.time;race.result=result
   s.points+=prize
   emit(place===1?'raceWin':'raceLoss',{name:place?'Sprint · '+ordinal[place]+(prize?' +'+prize:''):'Sprint · Need 2 gates'})
 }
 function update(s,emit,sample){
   const q=s.course.mountain.current
   if(!q?.locked||q.index%3!==1||s.d<q.start||s.outcome)return
   const race=q.crew??=start(s,q)
   if(race.finished)return
   const [a,b]=race.racers
   const pose={x:a.x,d:a.d,air:a.air}
   const dt=s.timeScale/120
   drive(s,a,b,q,race,sample,dt)
   drive(s,b,pose,q,race,sample,dt)
   const leader=a.crossed||b.crossed?((a.crossed||Infinity)<(b.crossed||Infinity)?a:b):a.d>b.d?a:b
   if(race.leader!==leader.id){race.leader=leader.id;race.leadChanges++}
   if(s.time-race.start>.38&&!race.slip&&!s.crash&&!s.braking&&race.racers.some(r=>!r.fall&&!r.crossed&&wake(s,r))){
     if(++race.draft===36){
       race.slip=true;s.flow.surge=s.tick+136;s.points+=250
       emit('skill',{skill:'draft',name:'Slipstream +250'})
     }
   }else race.draft=0
   for(const r of race.racers){
     if(r.passed||r.crossed||s.d<r.d+5)continue
     r.passed=true;race.passes++
     emit('pass',{x:r.x,name:'Passed '+names[r.id]})
   }
   race.place=1+(a.d>s.d)+(b.d>s.d)
   if(s.d>=race.end)settle(s,q,race,emit)
   race.prev=s.d
 }
 function status(s){
   const race=s.course.mountain.current?.crew
   if(!race)return ''
   if(race.finished){
     if(s.time-race.finished>1.6)return ''
     const r=race.result
     return !r.place?'Sprint · Need 2 gates':r.place===1?'1st · +'+r.prize:names[r.leader]+' won · '+ordinal[r.place]+(r.prize?' +750':'')
   }
   if(!race.slip&&race.draft)return 'Draft '+Math.floor(race.draft*100/36)+'% · Stay close'
   if(race.slip&&s.flow.surge>s.tick)return 'Slipstream · Pass now!'
   const first=race.racers.find(r=>r.id===race.leader)
   return ordinal[race.place]+'/3 · '+(race.place===1?Math.ceil((s.d-first.d)/4)+' m ahead · Gate 3':names[first.id]+' +'+Math.ceil(Math.max(0,first.d-s.d)/4)+' m')
 }
 function summary(s){
   const results=s.legend?.crewResults
   if(!results?.length)return ''
   return '<details><summary>High pass sprints · '+results.filter(r=>r.place===1).length+' / '+results.length+' won</summary>'+
     results.map((r,i)=>'<p>Heat '+(i+1)+' · '+(!r.place?'Missed gates':r.place===1?'You won':'You '+ordinal[r.place]+' · '+names[r.leader]+' by '+r.margin.toFixed(2)+'s')+
       (r.drafted?' · Draft +250':'')+(r.prize?' · +'+r.prize:'')+'</p>').join('')+'</details>'
 }
 function draw(s,project,size){
   const q=s.course.mountain.current,race=q?.crew
   if(!race)return
   const fade=race.finished?clamp((s.time-race.finished)/1.25,0,1):0
   if(fade===1)return
   const opacity=(1-fade*fade*(3-2*fade))*clamp((s.time-race.start)*4,0,1)
   if(!opacity)return
   const ordered=race.racers[0].d>race.racers[1].d?race.racers:[race.racers[1],race.racers[0]]
   let last=null
   for(const r of ordered){
     const coast=r.crossed?(s.tick-r.crossed)/120:0
     const d=r.d+coast*115
     const delta=d-s.d
     if(delta>270||delta< -125)continue
     const [x,y,z]=project(delta<0?s.d+delta*.54:d,r.x)
     const scale=size*z*.81
     const alpha=opacity*clamp((delta+125)/120,0,1)*clamp((270-delta)/85,0,1)*clamp(1-coast/1.25,0,1)
     const close=Math.abs(s.x-r.x)<.18&&Math.abs(delta)<51
     c.save()
     c.globalAlpha=alpha*(close?.43:.9)
     const color=colors[r.id],air=r.air?Math.sin(pi*r.air/r.flight):0
     if(!r.air&&!r.fall&&delta>8&&!race.slip&&!race.finished){
       for(let j=1;j<=3;j++){
         const [u,v,k]=project(d-j*13,r.x)
         path([u-19*k,v+8*k,u,v-2*k,u+19*k,v+8*k],null,race.draft&&wake(s,r)?gold:'#11aabb',5*k)
       }
     }
     const fall=r.fall?Math.sin(pi*r.fall/(r.id===2?.28:.57)):0
     const kit={suit:color,helmet:color,skis:r.heat?gold:ink,scarf:r.boost?gold:white,pack:ink}
     rider(x,y,scale,r.lean*.68,air*88*scale,fall*1.16,false,{kit,tuck:r.brake?23:r.boost?15:6,edge:r.lean,flop:fall,
       pitch:r.id===5&&r.air&&r.flight>1?2*pi*(1-r.air/r.flight):null})
     if(race.objects.some(o=>o.type==='gate'&&Math.abs(o.d-d)<60)||delta>165||close||r.fall||race.finished||s.d-q.start>755) {c.restore();continue}
     const level=clamp(520/innerHeight,.72,1.42)*Math.min(1,z+.39)
     const w=54*level,h=28*level
     const top=y-158*scale-air*88*scale-h
     const side=x>M?1:-1
     const label=clamp(x+side*(w+37*scale),w+5,W-w-5)
     if(Math.abs(label-x)<w+25*scale||top>575){c.restore();continue}
     if(!(last&&Math.abs(label-last.x)<2*w&&Math.abs(top-last.top)<h+2)){
       rect(label-w,top,w*2,h,9*level,ink,color,3*level)
       c.font='900 '+(19*level)+'px Arial';c.fillStyle=white;c.textAlign='center'
       c.fillText((r.heat?'★ ':'')+names[r.id],label,top+h*.74,w*1.8)
       last={x:label,top}
     }
     c.restore()
   }
 }
 return {update,status,summary,archive,draw}
})()
if(typeof module!=='undefined')module.exports=Crew
