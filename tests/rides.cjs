const test=require('node:test')
const assert=require('node:assert/strict')
const S=require('../src/physics'),M=require('../src/mountain'),Show=require('../src/spectacle'),R=require('../src/rides')
function exercise(k,seed,i,side,tuck,style='active'){
 const s=S.create('descent',seed),m=s.course.mountain,q=m.sections[i]
 m.path=Array.from({length:i},()=>({side:-1,rank:1}))
 if(side===-1)q.secret={k:11,rank:4}
 s.d=q.start-2;s.x=side;s.speed=tuck?205:118
 const cues=new Set()
 while(!s.outcome&&s.d<q.start+1020&&s.tick<4800){
   const a=q.showpiece,r=a?.ride
   let jump=false,brake=false,target=side
   if(r){
     const t=Show.cue(s)
     if(t?.action)cues.add(t.action)
     target=k?R.lane(q,r.d+14):R.crest(q,r.d+14)
     if(style==='skip')target=M.sample(q,s.d+13).x
     else if(k){
       jump=t?.tone==='jump'&&!s.air
       brake=t?.action==='crouch'
     }
   }
   const steer=M.clamp((target-s.x)*10-s.v*.42-s.lean*.22,-1,1)
   S.step(s,steer,jump,false,brake,tuck)
 }
 assert.equal(q.showpiece.kind,k)
 assert.ok(q.showpiece.done)
 assert.equal(s.legend.scenes.length,1)
 assert.equal(s.hearts,3)
 return {r:q.showpiece.ride,won:q.showpiece.won,cues,scene:s.legend.scenes[0],score:s.score,tick:s.tick}
}
test('On both regular branches and the vault, crest and train can be mastered at normal and full speed in each act',()=>{
 for(const i of [2,5,8])for(const side of [-1,-.43,.43])for(const tuck of [false,true])for(const k of [0,1]){
   for(let n=0;n<4;n++){
     const seed=30000+8*n+((k-(i-2)+8)%8)
     const {r,won,cues,scene}=exercise(k,seed,i,side,tuck)
     const details=JSON.stringify({seed,side,tuck,i,r})
     assert(won,details)
     if(k){
       assert.equal(r.n,4,details)
       assert(cues.has('jump')&&cues.has('crouch'),details)
       assert(r.polished,details)
     }else assert(r.travel>=420,details)
     assert(scene.rideBonus>1000&&scene.rideLabel)
   }
 }
})
test('Train requires active input, skipped jumps earn no traversal medal',()=>{
 const {r,won}=exercise(1,30001,2,.45,true,'skip')
 assert(!won)
 assert.equal(r.n,0)
})
test('Apex and train interactions are deterministic',()=>{
 for(const k of [0,1])assert.deepEqual(exercise(k,30000+k,2,-.42,true),exercise(k,30000+k,2,-.42,true))
})
test('Surf school requires actual surf distance, even on a very fast run',()=>{
 const s=S.create('descent',30000)
 require('../src/park').setup(s,'surf')
 while(!s.outcome&&s.tick<4800){
   S.step(s,0,false,false,false,true)
   const c=Show.cue(s)
   assert.doesNotMatch(c?.detail||'',/sprint/i)
   assert.doesNotMatch(c?.title||'',/sprint|stage clear/i)
 }
 assert.equal(s.legend.scenes[0].won,false)
 assert.equal(s.outcome,'Try the line again')
})
