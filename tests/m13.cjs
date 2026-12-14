const {test}=require('node:test'),assert=require('node:assert/strict')
const S=require('../src/physics'),P=require('../src/profile'),F=require('../src/tricks')
const aim=(s,x)=>(x-s.x)*10-s.v*.41-s.lean*.24
test('A Summit run can bank two crowns, lose and regain a heart then finish',()=>{
 const s=S.create('summit')
 while(!s.outcome){
   const next=s.course.objects.filter(o=>!o.hit&&o.type==='gate').sort((a,b)=>a.d-b.d)[0]
   const edge=s.course.objects.find(o=>!o.hit&&o.type==='edge')
   S.step(s,aim(s,edge&&edge.d-s.d<150?edge.x:next?.x||0))
   assert(s.hearts<=3)
 }
 assert.equal(s.crowns,2)
 assert.equal(s.restored,1)
 assert(s.first.crash<s.first.recoverHeart&&s.first.win&&s.hearts===3)
})
test('Crowns cannot be magnetized and require a return gate, with a precision premium',()=>{
 for(const [x,gate,award] of [[0,0,0],[.91,.86,0],[.91,.2,900],[.91,0,1400]]){
   const s=S.create('carve')
   s.powers.magnet=6
   s.course.objects.push({type:'edge',x:.91,d:125},{type:'gate',x:0,d:300,w:.33})
   let cash=0
   while(s.d<301){
     S.step(s,aim(s,s.d<125?x:gate))
     const payout=s.events.find(e=>e.type==='cash')
     if(payout)cash=Number(payout.name.split('+')[1])
   }
   assert.equal(cash,award)
   assert.equal(!!s.first.crown,x>0)
   assert.equal(!!s.first.dropped,gate>.5)
   assert(!s.carrying)
 }
})
test('Deliberately missing the first gate leaves a recoverable heart at gate twelve',()=>{
 for(let seed=1;seed<=40;seed++){
   const s=S.create('endless',seed)
   let opportunities=0,heals=0
   while(s.gates<12&&!s.outcome){
     const gate=s.course.objects.find(o=>o.type==='gate'&&!o.hit)
     const edge=s.course.objects.find(o=>o.type==='edge'&&o.d===gate.d)
     S.step(s,aim(s,!s.first.miss?1:edge?.heart?edge.x:gate.x))
     if(gate.hit&&edge?.heart)opportunities++
     if(s.first.recoverHeart)heals=s.restored
   }
   assert.equal(opportunities,1)
   assert.equal(heals,1)
   assert.equal(s.hearts,3)
 }
})
test('Signature requires the rider’s own setup, a linked trick and a perfect landing',()=>{
 for(const [id,dir] of [['nova',0],['pip',.7],['lux',-.7]]){
   for(const wrong of [false,true]){
     const s=S.create('tricks');s.rider=id
     while(!s.outcome){
       const t=Math.round((s.flight-s.air)*120)
       const steer=wrong?(dir?0:.8):dir
       S.step(s,t===11?steer:0,!!s.air&&(t===11||t===65))
       for(const e of s.events)if(e.signature){
         assert.equal(e.signature,F.crew[id].move)
         assert.equal(e.bonus,1950);assert.equal(e.grade,'perfect')
       }
     }
     assert.equal(!!s.specials,!wrong)
   }
 }
})
test('Riders and skins are independent. Earlier scoreboards migrate only once',()=>{
 const p=P.load()
 delete p.rules;p.records.summit=3012
 const q=P.load(JSON.stringify(P.load(JSON.stringify(p))))
 assert.deepEqual(q.records,{'v3.0/summit':3012})
 for(const rider of Object.keys(F.crew))for(const style of Object.keys(P.styles)){
   const kit=P.outfit({...q,rider,style})
   assert.equal(kit.suit,P.styles[style].kit.suit||F.crew[rider].kit.suit)
   assert.equal(kit.crest,F.crew[rider].kit.crest)
 }
})
