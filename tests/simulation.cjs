const assert=require('node:assert/strict')
const test=require('node:test')
const Ski=require('../src/physics')
function simulate(id, steer=()=>0, press=()=>false){
  const s=Ski.create(id),events=[]
  while(!s.outcome&&s.time<50){
    Ski.step(s,steer(s),press(s))
    events.push(...s.events)
  }
  return {s,events}
}
function route(sign){
  return s=>{
    const jump=s.d-s.course.alarm, fork=s.d-934
    const goal=jump>=-72?(jump<175?-.39:jump<397?.4:0):fork>=-100&&fork<280?sign*.55:0
    return Math.max(-1,Math.min(1,(goal-s.x)*7-s.v*.77-s.lean*.5))
  }
}
for(const sign of [-1,1])test('Summit sprint '+(sign<0?'valley':'ridge'),()=>{
  const {s,events}=simulate('summit',route(sign))
  assert.equal(s.hearts,3)
  assert.equal(s.outcome,'Avalanche escaped!')
  assert(s.first.coin<2&&s.first.boost<10&&s.first.ramp<15)
  assert(s.first.ice&&s.first.powder&&s.first.turbo)
  if(sign>0)assert(s.first.hot&&s.first.cosmic&&s.first.bonus)
  assert.equal(events.filter(e=>e.type==='pass').length,2)
  assert.deepEqual(simulate('summit',route(sign)).events,events)
  console.log(s.branch,s.time,s.score,s.first)
})
test('Impact park shows pole, tree damage, near miss and turbo smash',()=>{
  const {s}=simulate('impact')
  assert(s.first.pole<s.first.crash&&s.first.crash<s.first.brush&&s.first.brush<s.first.smash)
  assert.equal(s.hearts,2)
})
test('Chase is escapable but standing still costs the run',()=>{
  assert.equal(simulate('chase').s.outcome,'Snowed in!')
  assert.equal(simulate('chase',route(1)).s.outcome,'Avalanche escaped!')
})
test('Airborne ramp cannot cancel a spin or flip',()=>{
  for(const dir of [-.4,0]){
    const {events}=simulate('air',s=>s.tick===142?dir:0,s=>s.tick===120||s.tick===142)
    const landing=events.find(e=>e.type==='land')
    assert.equal(landing.trick,dir?'spin':'flip')
    assert(landing.bonus>0)
    assert(!events.some(e=>e.type==='ramp'))
  }
})
test('Endless keeps generating, no unbounded object retention',()=>{
  for(let seed=1;seed<21;seed++){
    const s=Ski.create('endless',seed)
    // Isolate generator continuity, independent of player lives.
    s.hearts=9999
    for(let i=0;i<120*90;i++){
      Ski.step(s,0)
      assert(s.course.objects.length<80)
      if(i%120===0)assert(s.course.objects.some(o=>o.type==='gate'&&o.d>s.d))
    }
  }
})
test('Same inputs on old and new empty slopes, 60 Hz',()=>{
  let previousX=0,v=0
  const s=Ski.create('carve')
  for(let n=0;n<120;n++){
    const input=n<20?1:n<30?0:n<65?-1:n<75?0:n<91?1:0
    v+=(input-v)*(1-Math.exp(-18/60))
    previousX=Math.max(-1,Math.min(1,previousX+v*2.1/60))
    Ski.step(s,input);Ski.step(s,input)
    if([19,64,119].includes(n))console.log('frame',n+1,'baseline',previousX.toFixed(3),'M01',s.x.toFixed(3))
    assert(!s.outcome)
  }
  assert(Math.abs(s.x)<.04)
})
