const S=require('../src/physics'),Modes=require('../src/modes'),{test}=require('node:test'),assert=require('node:assert/strict')
function play(id,auto=false,seed=37){
 const s=S.create(id,seed)
 while(!s.outcome&&s.tick<10800){
   let target=0
   if(id==='endless'||id==='chill')target=1
   if(auto){
     const g=s.course.objects.filter(o=>o.type==='gate'&&!o.hit).sort((a,b)=>a.d-b.d)[0]
     target=g?.x||0
     if(id==='escape'){const d=s.d-s.course.alarm;target=d< -72?0:d<175?-.39:d<397?.4:0}
     if(id==='frenzy')target=s.course.objects.find(o=>o.type==='coin'&&o.d>s.d+30)?.x||0
   }
   S.step(s,(target-s.x)*10-s.v*.41-s.lean*.24,auto&&id==='attack'&&s.air>0&&!s.trick&&s.flight-s.air>.1)
 }
 return s
}
test('Survival ends on misses, Chill survives the same inputs',()=>{
 assert.equal(play('endless').outcome,'Wipeout!')
 const s=play('chill')
 assert(!s.outcome&&s.hearts===3)
})
test('Races reward good lines and avalanche escape requires steering',()=>{
 assert.equal(play('race',true).place,1)
 assert(play('race').place>1)
 assert(play('escape',true).first.win)
 assert(play('escape').first.lose)
})
test('Timed score formats reward mode-specific inputs',()=>{
 for(const id of ['attack','frenzy']){
   const s=play(id,true)
   assert.equal(s.time,Modes.limit(id))
   assert(s.score>play(id).score)
   assert.equal(s.score,id==='attack'?s.stylePoints:s.points)
 }
})
test('Daily seed rotates with date and generator version',()=>{
 const seed=Modes.dailySeed('2026-12-14',1)
 assert.notEqual(seed,Modes.dailySeed('2026-12-15',1))
 assert.notEqual(seed,Modes.dailySeed('2026-12-14',2))
 const s=play('daily',true,seed)
 assert(s.first.win)
 assert.equal(s.score,play('daily',true,seed).score)
})
test('Frenzy counts only the coin values even after a successful flip',()=>{
 const s=S.create('frenzy')
 let total=0
 while(!s.outcome){
   S.step(s,0,s.tick===1||s.tick===12)
   for(const e of s.events)if(e.type==='coin')total+=e.value
 }
 assert(s.points>total)
 assert.equal(s.score,total)
})
