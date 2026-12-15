const {test}=require('node:test'),assert=require('node:assert/strict')
const S=require('../src/physics'),P=require('../src/park'),A=require('../src/aftermath'),M=require('../src/mountain'),H=require('../src/hero'),G=require('../src/gear'),L=require('../src/legend')
const pilot=require('./expedition.cjs')
test('Every event moves the next two runs, grants its terrain and awards a token exactly once',()=>{
 for(let kind=0;kind<8;kind++)for(const won of [true,false]){
   const s=S.create('descent',30000+kind),m=s.course.mountain
   const a={kind,won},q=m.sections[2]
   A.commit(s,a,q)
   for(const leg of m.sections.slice(3,5)){
     const pos=M.sample(leg,leg.start+120)
     assert.equal(leg.change.side,won?-1:1)
     assert.notEqual(pos.x,M.sample({...leg,change:null},leg.start+120).x)
     A.add(m,leg,M.sample)
     assert.equal(s.course.tiles.at(-1).kind,A.chart[kind][1])
     s.d=leg.change.d;s.x=leg.change.x
     const old=s.points
     for(let i=0;i<2;i++)A.update(s,leg,()=>{})
     assert.equal(s.points-old,won?1250:650)
   }
 }
})
test('Rooftop run requires jumps. All three arches and balcony are reachable',()=>{
 for(const play of [true,false]){
   const s=S.create('descent',30007)
   P.setup(s,'roofs')
   const q=s.course.mountain.current
   while(!s.outcome&&s.tick<7000){
     const t=q.showpiece?.village?.streets.find(g=>!g.done)
     const steer=M.clamp(((t?.x??q.sign*.4)-s.x)*10-s.v*.45-s.lean*.2,-1,1)
     S.step(s,steer,!!(play&&t&&!s.air&&t.d-s.d<s.speed*.31),false,false,true)
   }
   assert.equal(s.legend.scenes[0].won,play)
   assert.equal(q.showpiece.progress,play?3:0)
   if(play)assert.equal(q.showpiece.village.bonus,1000)
 }
})
test('Five named rider skills respond to their own inputs',()=>{
 const events=[[{type:'perfect'},{type:'perfect'},{type:'perfect'}],[{type:'land',grade:'perfect',bonus:250,moves:['flip']}],[{type:'switchCash',value:500}],[{type:'brush'}],[{type:'raceWin'}]]
 for(let i=0;i<5;i++){
   const s=S.create('descent',30000)
   s.legend.skin=i+3;s.events=events[i]
   H.update(s,()=>{})
   assert.equal(s.legend.moves,1)
   assert([s.flow.surge,s.powers.magnet,s.points===400,s.points===350,s.powers.shield][i])
 }
})
test('Practice has no stray encounters or gear drafts, no auto-wins from starting still',()=>{
 for(const [key,[seed]] of Object.entries(P.list)){
   const s=S.create('descent',seed)
   P.setup(s,key)
   while(!s.outcome&&s.tick<8000)S.step(s)
   assert(!s.course.mountain.current.encounter)
   assert.equal(s.legend.picks.length,0)
   assert(!s.first.win,key)
 }
})
test('Old Legend seeds still match the v4.0 simulation on both route strategies',()=>{
 for(const [seed,side,tick,score] of require('./legacy4.json')){
   const s=S.create('descent',seed)
   s.legend.plus=false;L.restore(s,{wins:Array(8).fill(0)})
   while(!s.outcome&&s.tick<40000){
     const i=Math.floor(s.d/5400)
     if(s.legend.picks.length===i){
       const id=G.options(s,i*3)[0].id
       G.pick(s,id);s.legend.picks.push(id)
     }
     S.step(s,...pilot(s,side,-.4),true)
   }
   assert.deepEqual([s.tick,s.score],[tick,score],String(seed))
 }
})
