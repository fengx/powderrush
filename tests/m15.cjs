const {test}=require('node:test'),assert=require('node:assert/strict')
const S=require('../src/physics'),A=require('../src/aurora'),L=require('../src/loot'),C=require('../src/course')
function open(){
 const s=S.create('descent',10012)
 s.course.mountain.sections[0].ready=true
 s.course.objects=[];s.course.tiles=[];s.course.end=5000
 return s
}
function tuck(s,n){for(let i=0;i<n;i++)S.step(s,0,false,false,false,true)}
test('Aurora needs continuous input, lasts four seconds and has a five-second rest',()=>{
 const s=open()
 tuck(s,359);assert.equal(s.windup,359)
 S.step(s);assert.equal(s.windup,0)
 tuck(s,360);assert.equal(s.aurora,480)
 tuck(s,479);assert.equal(s.aurora,1)
 tuck(s,1);assert.equal(s.restTicks,600)
 tuck(s,600);assert.equal(s.windup,0)
 tuck(s,360);assert.equal(s.bursts,2)
 S.step(s,0,false,false,true,true);assert(!s.aurora&&s.braking)
 const legacy=open();legacy.classic=true;tuck(legacy,361)
 assert(!legacy.aurora)
})
test('Wide transitions extend Aurora twice, one-sided holds do not',()=>{
 const s=open();tuck(s,360)
 for(const x of [-.45,-.9,.5,-.4,.45]){s.x=x;A.update(s,false,()=>{})}
 assert.equal(s.extensions,2);assert.equal(s.aurora,715)
})
test('Powder and Aurora give separate itemized bonuses. Mint lane is optional.',()=>{
 const s=open()
 const tile={start:0,stop:1600,x:0,w:1.1,kind:'powder'}
 s.course.tiles.push(tile)
 assert.equal(C.surface(tile,.48),'turbo')
 assert.equal(C.surface(tile,.48,true),'powder')
 assert.equal(C.surface(tile,0),'powder')
 tuck(s,180);assert.equal(s.aurora,480)
 s.course.objects.push({type:'coin',d:s.d+.1,x:.39})
 S.step(s);assert.equal(s.bag.points,40);assert.equal(s.bag.bonus,20);assert.equal(s.bag.powder,10)
 assert.match(L.summary(s),/Powder bonus/)
})
test('Crown pending, missed, centered or banked with actual gate receipt',()=>{
 for(const [x,payout] of [[.95,0],[.2,900],[0,1400]]){
  const s=open()
  s.course.objects.push({type:'edge',d:.1,x:0},{type:'gate',d:2,x,w:.32})
  S.step(s);assert.match(L.receipt(s).join(' '),/900.*1,400/)
  while(s.d<2)S.step(s)
  assert(!s.carrying);assert.equal(s.bag.points,payout)
  assert.match(L.receipt(s)[0],payout?new RegExp(String(payout)):/lost/)
 }
})
test('Air launches cannot run directly into a mandatory crouch',()=>{
 const E=require('../src/encounters'),M=require('../src/mountain')
 for(const seed of [5,12,13,18])for(const k of [7,9]){
   const m=S.create('descent',seed).course.mountain,q=m.sections[2]
   q.k=k;E.setup(m,q,M.sample)
   assert(![1,8,9,14].includes(q.encounter.k))
 }
})
