const {test}=require('node:test'),assert=require('node:assert/strict')
const S=require('../src/physics'),L=require('../src/legend'),C=require('../src/crew'),Park=require('../src/park')
const pilot=require('./expedition.cjs')
function run(seed=30000,memory={},park=false,plus=true){
 const s=S.create('descent',seed)
 s.legend.plus=plus
 L.restore(s,memory)
 if(park)Park.setup(s,'crew')
 else s.d=1800
 return s
}
function step(s,fast=true,side=.4){
 S.step(s,...pilot(s,side,-.4),fast)
}
function drive(s,fast=true,side=.4){
 const q=s.course.mountain.sections[1]
 while(!s.outcome&&s.d<q.start+1200&&s.tick<5000)step(s,fast,side)
 return q.crew
}
test('Two skiers compete on their own lines, draft, pass and crash across independent high passes',()=>{
 const field=new Set(),places=new Set()
 let slips=0,errors=0,changes=0,passes=0
 for(let seed=30000;seed<42000;seed+=397){
  const s=run(seed),race=drive(s)
  assert.equal(race.racers.length,2)
  for(const r of race.racers){
    field.add(r.id);slips+=r.slips;errors+=r.errors
    assert(Number.isFinite(r.d)&&Math.abs(r.x)<=1&&r.speed>0&&r.speed<=208)
  }
  changes+=race.leadChanges;passes+=race.passes
  places.add(race.result.place)
  assert.equal(s.legend.crewResults.length,1)
 }
 assert.equal(field.size,8)
 assert(slips&&errors&&changes&&passes)
 assert(places.has(1)&&places.has(2)&&places.has(3))
})
test('Stunt crew first place requires accelerating while hitting gates, timed results survive a rematch',()=>{
 const slow=run(30003,{},true),fast=run(30003,{},true)
 const a=drive(slow,false),b=drive(fast)
 assert.equal(a.result.place,3)
 assert(a.result.margin>0);assert.equal(a.result.prize,0)
 assert.equal(b.result.place,1)
 assert.equal(b.result.prize,3000)
 assert(b.result.drafted&&b.result.passes===2)
 assert(fast.first.win&&slow.first.lose)
 const crew=C.archive(fast)
 assert.equal(crew.length,8);assert.equal(crew.reduce((a,b)=>a+b),2)
 const r=run(30003,{crew},true),c=drive(r)
 assert.equal(c.prize,4000)
 assert(c.racers.every(bot=>bot.heat===1))
 assert.equal(c.result.place,1)
 assert.deepEqual(drive(run(30003,{crew},true)).result,c.result)
 assert.equal(C.archive(slow).reduce((a,b)=>a+b),0)
 assert.equal(C.archive(run(30003,{crew:Array(8).fill(20)}))[0],3)
})
test('No surprise body hits or bonus for skipped gates, and no second award after finishing',()=>{
 const s=run(30003,{},true)
 while(s.d<2940)step(s)
 s.gates=0
 const race=drive(s)
 assert.equal(race.result.place,0);assert.equal(race.result.prize,0)
 assert.equal(s.legend.crewResults.length,1)
 assert.match(C.summary(s),/Missed gates/)
 const a=run(30003,{},true),b=run(30003,{},true)
 const x=drive(a),y=drive(b)
 assert.deepEqual(x,y);assert.equal(a.score,b.score)
 assert.equal(a.hearts,3)
})
test('Legacy playback has no crews. No autosprint during duels or finales',()=>{
 const s=run(30003,{},false,false)
 assert.equal(drive(s),undefined);assert(!s.legend.crewResults)
 for(const i of [0,2,3,5,6,8]){
   const p=run()
   p.d=i*1800+350
   while(p.d<i*1800+580&&!p.outcome)step(p)
   assert(!p.course.mountain.current.crew)
 }
})
