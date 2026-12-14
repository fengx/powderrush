const S=require('../src/physics'),fs=require('node:fs')
const result={}
for(const driver of ['idle','delayed','tracking']){
 const runs=[]
 for(let seed=1;seed<=100;seed++){
  const s=S.create('endless',seed)
  let aim=0
  while(s.time<90&&!s.outcome){
    if(driver==='tracking'||driver==='delayed'&&s.tick%125===0)aim=s.course.objects.find(o=>o.type==='gate'&&!o.hit)?.x||0
    S.step(s,driver==='idle'?0:(aim-s.x)*10-s.v*.41-s.lean*.24)
  }
  runs.push({seed,time:s.time,gates:s.gates,coins:s.coins,points:s.score,hearts:s.hearts})
 }
 result[driver]=runs
 console.log(driver,'survived',runs.filter(x=>x.hearts).length,'median s',runs.map(x=>x.time).sort((a,b)=>a-b)[50])
}
fs.writeFileSync('planning/m11/'+process.argv[2]+'.json',JSON.stringify(result))
