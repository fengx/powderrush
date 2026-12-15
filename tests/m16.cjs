const test=require('node:test'),a=require('node:assert/strict')
const S=require('../src/physics'),L=require('../src/legend'),G=require('../src/gear'),pilot=require('./expedition.cjs')
function spawn(seed=30000,memory={}){
 const s=S.create('descent',seed)
 L.restore(s,memory)
 return s
}
function drive(s,target=16200,side=-.4,fast=true){
 while(s.d<target&&!s.outcome&&s.tick<36000){
  const i=Math.floor(s.d/1800)
  if(Math.floor(i/3)===s.legend.picks.length){
   const id=G.options(s,i)[0].id
   G.pick(s,id);s.legend.picks.push(id)
  }
  S.step(s,...pilot(s,typeof side==='function'?side(i):side),fast)
 }
 return s
}
test('Legacy runs stay unchanged, all Legend regions have three isolated acts',()=>{
 for(const seed of [37,11001,20045,21351,22000,29999,42000])a(!S.create('descent',seed).legend)
 for(let seed=30000;seed<42000;seed+=137){
   const s=spawn(seed),q=s.course.mountain.sections
   a.equal(q.length,9)
   a.equal(q.filter(z=>z.showdown).length,3)
   a.equal(q.filter(z=>z.race).length,3)
   a.equal(q[6].race.rival,L.regions[s.legend.region][2])
   a.equal(S.create('summit',seed).legend,undefined)
 }
})
test('Key unlocks a later playable vault. Race sacrifices the key',()=>{
 const left=drive(spawn(),4030,i=>i===2?-1:-.4)
 const right=drive(spawn(),4030,i=>i===2?-1:.52)
 a.equal(left.legend.vaults,1);a.equal(left.legend.keys,0)
 a.equal(left.course.mountain.path[2].rank,4)
 a.equal(right.legend.vaults,0);a.equal(right.course.mountain.sections[2].secret,undefined)
})
test('Two missed gates have a visible cost and a clean recovery fork earns back health',()=>{
 const s=spawn()
 while(s.d<1260&&!s.outcome)S.step(s)
 a(s.legend.penalties>0)
 s.hearts=1
 drive(s,3050)
 a(s.legend.rescues===1&&s.hearts>=2)
})
test('Memory snapshot affects rival targets and pays redemption on the matching slope only',()=>{
 const x=spawn(),k=x.course.mountain.sections[0].choices[0].k
 const memory={wins:Array(8).fill(3),fall:{d:790,i:0,k,trail:[[790,0,0]]}}
 const replay=drive(spawn(30000,memory),980)
 a.equal(replay.legend.redeemed,1)
 a.equal(replay.course.mountain.sections[0].race.prize,3600)
 a.equal(drive(spawn(30000,memory),980,.5).legend.redeemed,0)
})
test('Storm overtakes cruising skiers and freezes equipment menus outside the clock',()=>{
 const s=drive(spawn(30000,{storm:true}),16200,-.4,false)
 a.equal(s.outcome,'Storm caught you')
 a(s.first.lose&&!s.first.win);a.equal(s.course.mountain.vault.loot,0)
 const f=drive(spawn(30000,{storm:true}),5400,.55)
 const time=f.time
 G.options(f,3);a.equal(f.time,time);a(f.legend.lead>0)
})
test('Same pilot, seed, gear and input give identical full mountain results',()=>{
 function result(){
   const s=drive(spawn(35079),16200,i=>[.53,.48,-.5,-.35,.45,-1,.5,.35,.4][i])
   a(s.first.win);a.equal(s.legend.scenes.length,3);a.equal(s.legend.picks.length,3)
   return [s.tick,s.score,s.hearts,s.legend.scenes,s.duels,s.legend.picks]
 }
 a.deepEqual(result(),result())
})
