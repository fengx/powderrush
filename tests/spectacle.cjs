const assert=require('node:assert/strict')
const test=require('node:test')
const S=require('../src/physics'),M=require('../src/mountain'),Show=require('../src/spectacle')

// Freeze v4.0 replay rules. Plus train and surf use tests/rides.cjs.
function classic(seed){const s=S.create('descent',seed);s.legend.plus=false;return s}
function stage(index,seed,side,play=true){
 const s=classic(seed)
 const m=s.course.mountain,q=m.sections[index]
 for(let j=0;j<index;j++)m.path.push({side:-1,rank:1,tick:j})
 const forecast=Show.preview(s,index)
 s.d=q.start-2;s.x=side*.24;s.speed=129
 // Start at the fork to exercise normal collision, gate, jump and trick handling.
 while(s.d<q.start+1010&&!s.outcome&&s.tick<4500){
   const a=q.showpiece,g=M.sample(q,s.d+13)
   let target=q.locked?g.x:side*.24,jump=false,up=false
   if(play&&a){
     const k=a.kind,next=a.markers.find(t=>!t.done)
     if(next){
       const approach=M.clamp(1-(next.d-s.d)/140)
       target=g.x+(next.x-g.x)*approach
       if((k===1||k===2)&&!s.air&&next.d-s.d<s.speed*.28)jump=true
     }
     if(k===6)jump=s.air?!s.trick&&s.air>.38:s.flatReady
     if(k===0){
       up=true
       if(q.k===12)target=.54
     }
   }
   const steer=M.clamp((target-s.x)*10-s.v*.42-s.lean*.22,-1,1)
   S.step(s,steer,jump,false,!play,up)
 }
 assert.ok(q.showpiece)
 assert.equal(Show.preview(s,index),forecast)
 assert.equal(s.legend.scenes.length,1)
 assert.equal(s.legend.scenes[0].name,forecast)
 assert.equal(Show.preview(m,index),forecast)
 return s
}
test('All showpieces can be earned with normal inputs on both branches in all three acts',()=>{
 for(const i of [2,5,8])for(const side of [-1,1])for(let seed=30000;seed<30032;seed++){
   const s=stage(i,seed,side)
   const result=s.legend.scenes[0]
   assert.ok(result.won,JSON.stringify([i,seed,side,s.course.mountain.current.k,s.course.mountain.current.showpiece]))
   assert.equal(result.bonus,i===8?10000:3500)
   assert.equal(s.legend.medal,i===8?true:undefined)
 }
})
test('Missing an objective does not cost a heart or settle a second time',()=>{
 for(let seed=30000;seed<30008;seed++){
   const s=classic(seed),m=s.course.mountain,q=m.sections[8]
   s.d=q.start;s.time=12;m.current=q;q.locked=true;q.k=12
   const emit=()=>{}
   Show.update(s,emit)
   assert.ok(Show.cue(s)?.title)
   s.time+=22;s.d+=1001;s.x=-.88
   Show.update(s,emit)
   Show.update(s,emit)
   assert.equal(s.legend.medal,false)
   assert.equal(s.hearts,3)
   assert.equal(s.legend.scenes.length,1)
   assert.equal(s.points,0)
 }
})
test('Forecast tracks earlier forks, never repeats within a run and locks before entry',()=>{
 const variants=new Set()
 for(let mask=0;mask<512;mask++){
   const s=S.create('descent',30017),m=s.course.mountain
   const acts=new Set()
   for(let i=0;i<9;i++){
     const before=Show.preview(s,i)
     m.path.push({side:mask>>i&1?1:-1,tick:i})
     assert.equal(Show.preview(s,i),before)
     if(before)acts.add(before)
   }
   assert.equal(acts.size,3)
   variants.add([...acts].join())
 }
 assert.ok(variants.size>=8)
})
