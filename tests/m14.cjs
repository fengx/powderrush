const {test}=require('node:test'),assert=require('node:assert/strict')
const M=require('../src/mountain'),S=require('../src/physics')
const steer=(s,x)=>Math.max(-1,Math.min(1,(x-s.x)*10-s.v*.41-s.lean*.24))
function drive(s){
 const m=s.course.mountain,q=M.section(m,s.d),g=M.sample(q,s.d+14)
 const gap=s.course.objects.find(o=>!o.hit&&o.type==='gap')
 S.step(s,steer(s,g.x),gap&&gap.d-s.d<26&&!s.air,false,s.course.objects.some(o=>o.type==='arch'&&!o.hit&&o.d-s.d<48))
}
test('A · 15 formations allow an ordinary clean path and have physical boundaries',()=>{
 for(let i=0;i<15;i++){
  const s=S.create('descent',10000+i)
  while(!s.outcome&&s.tick<5000)drive(s)
  assert(s.first.win&&s.hearts===3,JSON.stringify([i,s.first]))
  const wall=S.create('descent',10000+i)
  while(!wall.outcome&&wall.d<1110)S.step(wall,1)
  assert(wall.first.crash||i===5||i===12||i===11,i)
 }
})
const J=require('../src/junctions')
test('B · all 30 forks commit and both lines and hidden entries are skiable',()=>{
 assert.equal(new Set(J.pairs.map(p=>p.join())).size,30)
 for(let i=0;i<30;i++)for(const x of i%5===4?[-1,-.34,.34]:[-.34,.34]){
   const s=S.create('descent',11000+i),q=s.course.mountain.sections[0]
   while(!q.locked)S.step(s,steer(s,x))
   assert.equal(q.k,J.choose(q,x).k)
   const k=q.k
   while(!s.outcome&&s.tick<5000)drive(s)
   assert.equal(q.k,k)
   assert(s.first.win&&s.hearts===3,JSON.stringify([i,x,k,s.first]))
 }
})
test('C · release window, carving and mandatory speed checks',()=>{
 for(const [hold,time] of [[0,.64],[78,1.75],[94,1.56]]){
  const s=S.create('descent',10007)
  for(let i=0;i<hold;i++)S.step(s,0,!i,true)
  assert.equal(s.air,0)
  S.step(s,0,!hold)
  assert(Math.abs(s.flight-time)<1e-6)
  assert.equal(!!s.first.perfectLaunch,hold===78)
 }
 for(const k of [7,9]){
  const s=S.create('descent',10000+k)
  while(s.d<1010)S.step(s,steer(s,M.sample(s.course.mountain.sections[0],s.d+14).x))
  assert.equal(s.hearts,2)
 }
 const s=S.create('descent',10004),e=require('../src/edges')
 s.speed=181;s.lean=.45
 for(let i=0;i<42;i++)e.steer(s,.45,()=>{},S.dt)
 e.steer(s,0,()=>{},S.dt);e.gate(s,true,()=>{})
 assert.equal(s.points,75);assert.equal(s.speed,195)
})
