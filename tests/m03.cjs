const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics'),F=require('../src/tricks')
test('All ramps in flight school, all grades, triple and combo',()=>{
 assert.deepEqual(S.create('tricks').course.objects.filter(o=>o.kind).map(o=>o.kind),Object.keys(F.ramps))
 const land=(n,chain=['flip'])=>F.land({...S.create(),ramp:'wood',turns:n,assist:false,prepared:true,trick:'flip',chainTricks:chain})
 assert.deepEqual([1,1.08,1.21,1.3,1.5].map(t=>land(t).grade),['perfect','clean','rough','unstable','crash'])
 assert.equal(land(3).bonus,1800);assert.equal(land(1,['grab','flip']).bonus,1500)
})
test('A minute of perfect gates leaves vulnerable windows',()=>{
 const s=S.create('carve')
 for(let i=1;i<120;i++)s.course.objects.push({type:'gate',x:0,d:i*60,w:.3})
 let safe=0,open=0
 for(let i=0;i<7200;i++){S.step(s);if(s.rush)safe++;else open++}
 assert(safe>1000&&open>1500&&s.first.bank)
})
test('Repeated flat tricks cannot farm points',()=>{
 const s=S.create('carve')
 for(let i=0;i<600;i++)S.step(s,0,i%120===0||i%120===15)
 assert(s.points<=50)
})
test('A manual tap with no full rotation is not a landed trick',()=>{
 const s=S.create('air');s.assist=false
 while(!s.first.land)S.step(s,0,s.air===1.01,s.air===1.01)
 const event=s.events.find(e=>e.type==='land')
 assert.equal(event.bonus,0);assert.equal(event.grade,'crash')
})
test('Actual flight school controls can land a triple and linked poses',()=>{
 for(const ticks of [[15],[15,67,117]]){
  const s=S.create('tricks'),rewards=[]
  while(!s.outcome){
    S.step(s,0,s.air>0&&ticks.includes(Math.round((s.flight-s.air)*120)),s.air>.14)
    for(const e of s.events)if(e.type==='land'&&e.grade==='perfect')rewards.push(e.name)
  }
  assert(rewards.includes(ticks.length===1?'Triple flip':'Front flip + Grab + Crossed skis'))
 }
})
test('Smooth steering preserves more speed than repeated hard reversals',()=>{
 const steady=S.create('carve'),sharp=S.create('carve')
 for(let i=0;i<960;i++){
   S.step(steady,Math.sin(i*Math.PI/120)*.6)
   S.step(sharp,Math.sign(Math.sin(i*Math.PI/24)))
 }
 assert(steady.d>sharp.d)
})
