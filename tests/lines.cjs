// Compare two deterministic strategies on the same 100 courses. No player data.
const S=require('../src/physics'),assert=require('node:assert/strict')
function ski(seed,risk,interval,release,lead){
 const s=S.create('endless',seed)
 let dir=0
 while(!s.outcome&&s.time<90){
   if(!(s.tick%interval)){
     const gate=s.course.objects.find(o=>o.type==='gate'&&!o.hit)
     const edge=risk&&s.course.objects.find(o=>o.type==='edge'&&o.d===gate.d)
     const dx=(edge||gate).x-s.x-lead*s.v
     dir=Math.abs(dx)<release?0:Math.sign(dx)
   }
   S.step(s,dir)
 }
 return [s.score,s.crowns,s.restored,s.hearts]
}
for(const [interval,release,lead] of [[24,0,.13],[24,0,.06],[24,.14,.06],[12,.07,.06],[6,.04,.06]]){
const results=[]
for(const risk of [false,true]){
 const sample=Array.from({length:100},(_,i)=>ski(i+1,risk,interval,release,lead))
 const scores=sample.map(row=>row[0]).sort((a,b)=>a-b)
 results.push({risk,median:(scores[49]+scores[50])/2,banks:sample.reduce((a,r)=>a+r[1],0),heals:sample.reduce((a,r)=>a+r[2],0),survived:sample.filter(r=>r[3]>0).length})
}
console.log(interval,release,lead,results)
assert.equal(results[0].banks,0)
assert(results[1].banks>0)
// Blind alternating turns can lose the run. Controlled turns should pay off.
if(release>0)assert(results[1].median>results[0].median)
}
