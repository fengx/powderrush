const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics'),T=require('../src/rivals')
test('All ten skiers pass once and two races resolve',()=>{
 const s=S.create('traffic')
 assert.equal(new Set(s.course.racers.map(r=>r.kind)).size,10)
 while(!s.outcome)S.step(s)
 assert.equal(s.passes,10);assert.equal(s.duels.length,2);assert(s.first.draft)
})
test('Interaction rules include recovery and all eight bonuses',()=>{
 for(const [k,dx,state,key] of [[0,.23,{},'rescue'],[5,.19,{},'closePass'],[5,0,{},'jostle'],[5,0,{rush:1},'reaction'],[4,0,{air:1,trick:'flip'},'copy'],[8,0,{},'guide'],[3,0,{},'raceWin']]){
  const s=Object.assign(S.create('carve'),state)
  const r=T.skier(k,-1,dx,0);r.lead=1
  s.course.racers.push(r)
  const events=[];T.update(s,key=>events.push(key),1/120)
  assert(events.includes(key),key);assert.equal(s.hearts,3)
 }
})
test('A full chase can win both duels, rescue, match and find the hidden trail',()=>{
 const s=S.create('traffic')
 while(!s.outcome){
   const r=s.course.racers.filter(o=>!o.passed).sort((a,b)=>a.d-b.d)[0]
   const aim=!r?0:r.kind===0?-.18:r.kind===4?-.42:r.kind===8?.63:r.pos
   S.step(s,(aim-s.x)*10-s.v*.41-s.lean*.24,!!s.air&&s.flight===s.air)
 }
 assert.equal(s.course.racers[0].fallen,false)
 assert(s.duels.length===2&&s.duels.every(r=>r.win))
 for(const key of ['draft','rescue','guide','copy','reaction'])assert(s.first[key])
})
