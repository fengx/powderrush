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
const V=require('../src/stakes')
test('D · a lodge protects the purse, a crash costs only unbanked points',()=>{
 for(const x of [-.5,.5]){
  const s=S.create('descent',37),m=s.course.mountain,v=m.vault
  while(s.d<1460)drive(s)
  assert(v.lodge&&v.loot)
  const n=v.loot,p=s.points,lost=v.lost
  while(s.d<1722)S.step(s,steer(s,x))
  assert.equal(v.bank,x<0?n:0)
  assert.equal(v.mult,x<0?1:2)
  V.settle(s,()=>{},false,true)
  assert.equal(v.lost-lost,x<0?0:n*2)
  assert.equal(s.points,x<0?p+n:p)
 }
})
test('D · close call ladder, cooldown and one rescue attempt',()=>{
 const s=S.create('descent'),v=s.course.mountain.vault
 s.speed=90;s.hearts=1
 for(let i=0;i<5;i++){s.time++;V.skim(s,()=>{});V.skim(s,()=>{})}
 assert.equal(v.loot,2325);assert.equal(s.hearts,2)
 assert.equal(V.recover(s,()=>{},'again'),false)
 for(const jump of [true,false]){
  const r=S.create('descent'),m=r.course.mountain
  r.d=1900;r.hearts=1
  M.impact(r,()=>{},()=>assert.fail(),'Edge',true)
  for(let i=0;i<96;i++)S.step(r,0,jump&&i===95)
  assert.equal(r.hearts,+jump);assert.equal(!!r.outcome,!jump)
  assert(m.vault.used)
 }
})
const pilot=require('./expedition.cjs')
test('E · 33 announced encounters all have clean exits',()=>{
 for(const [base,n] of [[12000,18],[13000,15]])for(let i=0;i<n;i++){
  const s=S.create('descent',base+i)
  while(!s.outcome&&s.tick<5000)S.step(s,...pilot(s))
  const e=s.course.mountain.current.encounter
  assert(e.done&&s.first.win&&s.hearts===3&&s.first.notice,JSON.stringify([base+i,s.first]))
 }
})
test('E · trick boost is consumed on the actual landing',()=>{
 for(const [seed,bonus] of [[13001,900],[13009,600]]){
  const s=S.create('descent',seed)
  while(s.d<970){
   const input=pilot(s)
   if(s.air&&s.prism&&!s.trick){input[0]=0;input[1]=true}
   S.step(s,...input)
   const e=s.events.find(e=>e.type==='land')
   if(e){assert.equal(e.bonus,bonus);assert.equal(s.prism,0)}
  }
  assert(s.first.flip&&s.first.land)
 }
})
test('F · all six rival bets can be accepted, won or skipped',()=>{
 for(let i=0;i<6;i++)for(const enter of [true,false]){
  const s=S.create('descent',14000+i),q=s.course.mountain.sections[0]
  while(!s.outcome&&s.tick<5000){
   const input=pilot(s)
   if(s.d<410)input[0]=steer(s,enter?q.race.x:0)
   if(s.ramp&&s.air&&!s.trick){input[0]=0;input[1]=true}
   S.step(s,...input)
  }
  assert.equal(s.duels.length,+enter)
  if(enter)assert(q.race.win,JSON.stringify([i,q.race,s.first]))
 }
})
test('F · three riders earn distinct expedition abilities',()=>{
 const C=require('../src/challengers')
 for(const id of Object.keys(C.skills)){
  const s=S.create('descent'),m=s.course.mountain
  s.rider=id;m.current=m.sections[0]
  for(let j=0;j<C.skills[id][1];j++){
   s.events=[{type:{nova:'land',pip:'skim',lux:'perfect'}[id],grade:'perfect',bonus:300}]
   C.update(s,()=>{},M.sample)
  }
  assert(m.ready)
  s.braking=true
  if(id==='nova')s.air=s.flight=1
  C.activate(s,1,()=>{})
  assert(!m.ready)
  assert(id==='nova'?s.air>1.4:id==='pip'?s.v>4:s.powers.slow>2)
 }
})
test('G · connected journeys reach the village with adaptive pacing',()=>{
 for(const [seed,n,lo,hi] of [[20000,6,70,120],[21000,15,180,300],[22000,30,360,600]]){
   const s=S.create('descent',seed),m=s.course.mountain
   while(!s.outcome&&s.tick<90000)S.step(s,...pilot(s))
   assert(m.arrived&&s.first.win&&s.time>lo&&s.time<hi)
   assert.equal(m.path.length,n);assert.equal(m.current.zoneName,'Village')
   assert.equal(m.sections[0].zoneName,'Summit');assert.equal(m.band,4)
   assert.equal(m.vault.choices.length,n-1)
   assert(m.sections.some(q=>q.rest&&!q.encounter))
 }
})

const advice=require('../src/guidance').read
test('Tuck accelerates on snow, yields to braking and leaves fixed Tour timing intact',()=>{
 const s=S.create('descent',10007),coast=S.create('descent',10007)
 for(let i=0;i<120;i++){
   S.step(s,0,false,false,false,true);S.step(coast)
 }
 assert(s.speed>coast.speed*1.22&&s.tucking)
 S.step(s,0,false,false,true,true)
 assert(s.braking&&!s.tucking)
 const tour=S.create('tour')
 S.step(tour,0,false,false,false,true)
 assert(!tour.tucking)
 for(const mode of ['race','escape','chase']){
   const r=S.create(mode)
   while(!r.outcome&&r.time<50)S.step(r,0,false,false,false,true)
   assert(r.first.lose,mode)
 }
})
test('Instructions distinguish low roofs, ordinary jumps and long jumps',()=>{
 for(const seed of [10007,10009,12000,12002,12011,13002,13010,13012,13014]){
   const s=S.create('descent',seed)
   const cues=new Set()
   while(s.d<1020&&!s.outcome){
     const msg=advice(s)
     if(msg)cues.add(msg.title)
     const [dir]=pilot(s)
     const hold=/^Hold (Jump|Space)!$/.test(msg?.title)
     S.step(s,dir,!!(hold&&!s.charge||msg?.title==='Jump now!'),hold,msg?.tone==='brake'||msg?.title==='Stay crouched',true)
   }
   const target=seed<12000?'↓ Crouch now!':seed===13014?'Release now!':'Jump now!'
   assert(cues.has(target)&&s.hearts===3,JSON.stringify([seed,...cues,s.first]))
 }
})
test('Short chasm taps never show green and active rival deadlines outrank passing traffic',()=>{
 const s=S.create('descent',13014)
 while(s.d<670)S.step(s)
 S.step(s,0,true)
 assert.equal(advice(s).tone,'warn')
 const t=S.create('traffic')
 t.course.racers=[{kind:6,d:50},{kind:7,d:95,deadline:3}]
 assert.equal(advice(t).title,'Rival · +250')
 const p=S.create('summit');p.d=300
 assert.equal(advice(p).title,'Pass skier · +40')
})
