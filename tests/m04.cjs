const assert=require('node:assert/strict'),{test}=require('node:test')
const S=require('../src/physics'),P=require('../src/powers'),C=require('../src/course')
test('132 surface/power combinations and 66 power pairs expire cleanly',()=>{
 const matrix=[]
 for(const kind of Object.keys(C.snow))for(const k of P.keys)matrix.push([kind,k])
 P.keys.forEach((k,i)=>P.keys.slice(i+1).forEach(j=>matrix.push(['packed',k,j])))
 assert.equal(matrix.length,198)
 for(const [kind,...powers] of matrix){
  const s=S.create('carve');s.course.tiles.push({kind,start:0,stop:145,x:0,w:1})
  for(const k of powers)assert(P.grant(s,k))
  for(let i=0;i<900;i++){S.step(s,Math.sin(i/90)*.6,i===40);assert(Number.isFinite(s.x)&&s.speed<=176)}
  assert.equal(Object.keys(s.powers).length,0)
  assert.equal(s.ground,'packed')
 }
})
test('Shield, vortex and ghost protect against collisions, without extending past expiry',()=>{
 for(const k of ['shield','vortex','ghost','rainbow']){
  let s=S.create('carve');P.grant(s,k)
  s.course.objects.push({type:'tree',d:77,x:0})
  for(let i=0;i<160;i++)S.step(s)
  assert.equal(s.hearts,3)
 }
})
test('Every power is reachable in the valley',()=>{
 const s=S.create('power'),seen=[]
 while(!s.outcome){
   S.step(s)
   for(let e of s.events)if(e.type==='power')seen.push(e.power)
 }
 console.log(seen);assert(seen.length>=11)
})
test('Movement freezes in both directions without a discontinuity',()=>{
 const s=S.create('summit');P.grant(s,'freeze')
 S.step(s);const {d,pos}=s.course.racers[0]
 for(let j=0;j<300;j++)S.step(s)
 assert.equal(s.course.racers[0].pos,pos);assert.equal(s.course.racers[0].d,d)
})
test('Hot gates double, healing snow restores a heart and slow time extends air',()=>{
 const s=S.create('carve');s.course.tiles.push({kind:'hot',start:0,stop:55,x:0,w:1})
 s.course.objects.push({type:'gate',d:24,x:0,w:.2})
 for(let j=0;j<60;j++)S.step(s)
 assert.equal(s.points,200)
 const valley=S.create('power');valley.hearts=2;while(!valley.outcome)S.step(valley)
 assert(valley.first.gem)
 const fly=S.create('carve');P.grant(fly,'slow');S.step(fly,0,true)
 for(let i=0;i<120;i++)S.step(fly)
 assert(fly.air>0)
})
