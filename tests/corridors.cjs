// Full fixed-step drives along successive gates without jumps or invulnerability.
const S=require('../src/physics')
let failures=0,first=[],gates=0
for(let seed=1;seed<=Number(process.argv[2]||10000);seed++){
 const s=S.create('endless',seed,seed%5+1)
 let count=0,prev=0
 while(count<24&&!s.outcome){
   const next=s.course.objects.find(o=>o.type==='gate'&&!o.hit)
   if(!next)throw Error('missing gate')
   S.step(s,(next.x-s.x)*10-s.v*.41-s.lean*.24)
   if(next.hit){count++;gates++}
   if(s.first.miss||s.first.crash||s.first.bump){failures++;if(first.length<6)first.push([seed,count,s.d,s.x,s.first]);break}
 }
}
console.log({gates,failures,first:JSON.stringify(first)})
if(failures)process.exitCode=1
