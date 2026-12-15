const {test}=require('node:test')
const assert=require('node:assert/strict')
const S=require('../src/physics'),F=require('../src/flow'),M=require('../src/mountain')
const pilot=require('./expedition.cjs')
function run(){
 const s=S.create('descent',30000)
 return s
}
function tick(s,n,...args){for(let i=0;i<n;i++)S.step(s,...args)}
function up(s,n){tick(s,n,0,false,false,false,true)}
test('Inferno duration, brake cancel, normal snow and accelerated powder',()=>{
 const s=run()
 up(s,359);assert.equal(s.flow.charge[0],359)
 S.step(s);assert.equal(s.flow.charge[0],0)
 const a=run()
 up(a,360);assert.equal(a.flow.mode,'Inferno');assert.equal(a.aurora,480)
 S.step(a,0,false,false,true)
 assert.equal(a.flow.mode,'');assert.equal(a.flow.rest,240)
 const b=run()
 b.course.mountain.api.tile('powder',0,360)
 up(b,180);assert.equal(b.flow.mode,'Inferno')
 assert.equal(F.hud(b).ratio,1)
})
test('Skill rewards launch distinct modes, Supernova only once per run',()=>{
 const s=run(),modes=[]
 const emit=(k,e)=>{if(k==='aurora')modes.push(e.mode)}
 function cycle(count,evt){
   for(let j=0;j<count;j++){s.events=[evt];F.after(s,emit)}
   F.move(s,false,emit)
   for(let i=0;i<720;i++)F.before(s,emit,0,false,false)
 }
 cycle(4,{type:'perfect'})
 cycle(2,{type:'land',grade:'perfect',bonus:300,trick:'flip'})
 up(s,360);assert.equal(s.flow.mode,'Inferno')
 for(let i=0;i<480;i++)F.before(s,emit,0,false,false)
 assert.equal(s.aurora,960);assert.equal(s.flow.mastered,7);assert(s.immune)
 for(let i=0;i<1200;i++)F.before(s,emit,0,false,false)
 cycle(4,{type:'perfect'})
 assert.deepEqual(modes,['Phantom','Tempest','Supernova','Phantom'])
})
test('Two actual clean flips on refreshed jumps activate Tempest',()=>{
 const s=run()
 for(let j=0;j<2;j++){
   s.course.mountain.api.gate(s.d+.1,s.x,.4)
   S.step(s,0,true);tick(s,8);S.step(s,0,true)
   while(s.air)S.step(s)
 }
 S.step(s)
 assert.equal(s.flow.mode,'Tempest')
})
test('Control changes enable air braking, slingshot, edge switch and power slide',()=>{
 const a=run(),b=run()
 S.step(a,0,true);S.step(b,0,true)
 tick(a,60,0,false,false,true);tick(b,60)
 assert.equal(a.air,0);assert(b.air>0);assert(a.d<b.d)
 for(const [turn,skill] of [[0,'sling'],[-1,'carve']]){
   const s=run()
   tick(s,90);tick(s,40,.87);S.step(s,turn)
   assert(s.events.some(e=>e.skill===skill))
   S.step(s,.91,false,false,true)
   assert(s.flow.sliding)
 }
})
test('A precise rail landing clears the Last bridge gap. A halfpipe wall ride releases on jump',()=>{
 for(const k of [8,11]){
   const s=run(),q=s.course.mountain.sections[0]
   q.choices[0].k=k;s.d=q.start-.1;s.x=-.1
   S.step(s);S.step(s)
   s.d=q.start+540;s.x=M.sample(q,s.d).x+(k===8?0:.51);s.land=.24
   s.course.objects=s.course.objects.filter(o=>o.type==='gap')
   S.step(s,0,false,false,k===11)
   if(k===8){
     assert(s.flow.rail)
     while(s.d<q.start+624)S.step(s)
     assert.equal(s.hearts,3);assert(s.flow.rail)
   }else assert(s.flow.wall)
   S.step(s,0,true);assert(s.air&&!s.flow.rail&&!s.flow.wall)
 }
})
test('Automatic takeoff does not force landing in a gap on Champion Summit',()=>{
 const s=S.create('descent',41000)
 while(s.d<11800&&!s.outcome&&s.tick<22000){
   S.step(s,...pilot(s,.45),true)
   assert(!s.events.some(e=>e.name==='Missed the crossing'))
 }
 assert(s.d>=11800)
})
test('Phantom protects against one impact only, near misses give focus',()=>{
 const s=run(), events=[]
 const emit=type=>events.push(type),hurt=()=>s.hearts--
 s.flow.charge[1]=360;S.step(s)
 assert.equal(s.flow.mode,'Phantom')
 s.events=[{type:'skim'}];F.after(s,emit);S.step(s)
 assert(s.timeScale<1)
 M.impact(s,emit,hurt,'Rock')
 assert.equal(s.hearts,3);assert.deepEqual(events,['blocked']);assert(!s.flow.guard)
 s.shield=0;M.impact(s,emit,hurt,'Rock')
 assert.equal(s.hearts,2);assert.equal(events.at(-1),'crash')
})
test('The draft requires staying behind a rival for 48 ticks. Tail press grants extended takeoff',()=>{
 const s=run()
 S.step(s)
 const q=s.course.mountain.current
 q.race={start:s.time,lead:45,pos:s.x}
 const names=[],emit=(type,e)=>names.push(e.skill)
 for(let i=0;i<47;i++)F.before(s,emit,0,false,false)
 assert(!q.race.slip)
 F.before(s,emit,0,false,false);assert(q.race.slip)
 s.flight=1
 F.takeoff(s,'big',true,emit)
 assert.equal(s.flight,1.1)
 assert.deepEqual(names,['draft','tail'])
})
