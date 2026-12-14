const test=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics'),R=require('../src/routes')
test('10,000 seeds × 24 segments across five tiers retain a safe corridor',()=>{
 let rejected=0;const patterns=new Set(),forks=new Set()
 for(let i=1;i<=10000;i++){
  let n=i,prev=0
  const gen=R.create(()=> (n=n*16807%2147483647)/2147483647,{},i%5+1)
  for(let j=0;j<24;j++){
   const r=gen.next()
   if(r.fallback)rejected++
   if(!R.safe(prev,r))assert.fail('seed '+i+' row '+j)
   const path=r.objects.find(o=>o.type==='gate')
   assert(Math.abs(path.x-r.x)<.01)
   for(const o of r.objects){
     const t=1-(r.at-o.d)/r.gap
     if(o.type==='tree')assert(Math.abs(o.x-(prev+(path.x-prev)*t))>.245)
     if(o.type==='ramp')assert(Math.abs(o.x-(prev+(path.x-prev)*t))>.29)
   }
   prev=r.x
   patterns.add(r.id);if(r.fork>=0)forks.add(r.fork)
  }
 }
 console.log({rejected,patterns:patterns.size,forks:forks.size})
 assert.equal(patterns.size,60);assert.equal(forks.size,20)
})
test('Grand tour lasts 90 seconds and multiple seeds are reproducible',()=>{
 const s=S.create('tour')
 while(!s.outcome&&s.time<96)S.step(s)
 assert(Math.abs(s.time-90)<.02)
 const runs=new Set()
 for(let i=1;i<=5;i++){
   const sample=()=>JSON.stringify(S.create('endless',i*1031).course.objects)
   runs.add(sample());assert.equal(sample(),sample())
 }
 assert.equal(runs.size,5)
})
