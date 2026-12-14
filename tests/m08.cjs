const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics')
function driver(s,k){
 let next=s.course.objects.filter(o=>!o.hit&&(o.hazard||o.type==='gate'||o.type==='discovery')).sort((a,b)=>a.d-b.d)[0]
 let aim=0,jump=false
 if([0,4,12].includes(k)){
  const lane=s.course.tiles.find(t=>t.stop>s.d+38)
  aim=lane?.x||0
 }else if(k===5){
   const g=s.course.objects.find(o=>!o.hit&&o.type==='discovery');aim=g?.x||0
 }else if(k===13)aim=s.d>500&&s.d<640?.42:0
 else if(next?.type==='gate')aim=next.x
 else if(k===9&&next)aim=-next.x
 else if(k===3&&next)jump=next.d-s.d<35&&next.d-s.d>30
 return [(aim-s.x)*10-s.v*.41-s.lean*.24,jump]
}
for(let k=0;k<15;k++)test('Event '+k+' can be won with steering and jump',()=>{
 const s=S.create('event'+k)
 while(!s.outcome)S.step(s,...driver(s,k))
 assert(s.first.prize&&!s.failed&&s.hearts&&s.d>=s.course.end,JSON.stringify([k,s.outcome,s.gates,s.first]))
})
test('Tour integrates encounters and finishes on schedule',()=>{
 const s=S.create('tour')
 while(!s.outcome)S.step(s)
 for(const event of ['pass','warning','alarm','escaped','festival','challenge'])assert(s.first[event],event)
 assert(Math.abs(s.time-90)<.02)
})
test('Reward checks the jump and the actual bell time',()=>{
 const edge=S.create('event11'),bell=S.create('event14')
 while(!edge.outcome)S.step(edge,1)
 assert(edge.failed&&!edge.first.prize)
 while(!bell.outcome)S.step(bell,...(bell.d<500?[(.85-bell.x)*10-bell.v*.41-bell.lean*.24]:driver(bell,14)))
 assert(bell.bell<13&&bell.time>13&&bell.first.prize)
})
test('Draft wins Tour and all events have their designated world',()=>{
 const s=S.create('tour')
 while(!s.outcome)S.step(s,s.d>8000?(.42-s.x)*10-s.v*.41-s.lean*.24:0)
 assert(s.first.raceWin)
 require('../src/events').catalog.forEach((e,i)=>assert.equal(S.create('event'+i).course.world,e[2]))
})
