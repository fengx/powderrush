const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs')
const S=require('../src/physics'),C=require('../src/course'),P=require('../src/powers')
test('All named routes are reachable and finite routes terminate',()=>{
 const ids=Object.keys(C.names)
 assert.equal(ids.length,47)
 for(const id of ids){
   const s=S.create(id)
   while(!s.outcome&&s.tick<12000)S.step(s,id==='endless'?1:0)
   if(!['chill','carve'].includes(id))assert(s.outcome,id)
   assert(Number.isFinite(s.score))
 }
})
test('Sound samples, surfaces, powers and events meet inventory floors',()=>{
 const sounds=JSON.parse(fs.readFileSync('src/sounds.js','utf8').split('\n')[1].split('=')[1])
 const cases=new Set(Array.from(fs.readFileSync('src/audio.js','utf8').matchAll(/case '([^']+)'/g),m=>m[1]))
 console.log('samples',Object.keys(sounds).length,'event labels',cases.size)
 assert(Object.keys(sounds).length>=60&&cases.size>=45)
 assert.equal(Object.keys(C.snow).length,11)
 assert.equal(P.keys.length,12)
 assert.equal(require('../src/events').catalog.length,15)
 const s=S.create('power')
 while(!s.outcome)S.step(s)
 assert.equal(s.course.id,'power')
})
test('Daily, survival and fixed tour keep separate timing and repeatable scores',()=>{
 for(const id of ['daily','endless','tour']){
   const s=S.create(id,153),r=S.create(id,153)
   for(let i=0;i<11000;i++){S.step(s,.45*Math.sin(i/160));S.step(r,.45*Math.sin(i/160))}
   assert.deepEqual([s.tick,s.first,s.score],[r.tick,r.first,r.score])
 }
})
