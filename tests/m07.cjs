const assert=require('node:assert/strict'),{test}=require('node:test'),S=require('../src/physics')
test('Twelve destinations, all discoveries collectible and distinct',()=>{
 const found=new Set()
 for(let i=0;i<12;i++){
  const s=S.create('world'+i)
  while(!s.outcome){
   const o=s.course.objects.find(o=>o.type==='discovery')
   const target=o&&o.d-s.d<162?o.x:0
   S.step(s,(target-s.x)*10-s.v*.41-s.lean*.24)
  }
  assert.equal(s.found[0],i)
  found.add(s.found[0])
 }
 assert.equal(found.size,12)
})
test('Rare encounters repeat for equal course seeds',()=>{
 function secrets(){
  const s=S.create('endless',522)
  while(s.d<9000){s.hearts=999;S.step(s)}
  const r=S.create('endless',522)
  const result=[]
  for(let d=0;d<9000;d+=80)r.course.extend(d)
  for(const o of r.course.objects)if(o.type==='discovery')result.push(o.find)
  return result
 }
 assert.deepEqual(secrets(),secrets());assert(secrets().length>=3)
})
test('Snow twin has a safe exit',()=>{
 const s=S.create('world11')
 while(s.d<795)S.step(s,((s.d>565?.42:0)-s.x)*10-s.v*.41-s.lean*.24)
 assert(s.first.discovery&&!s.first.crash)
})
