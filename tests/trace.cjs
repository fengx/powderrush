const S=require('../src/physics')
let s=S.create('endless',993,5)
console.log('| Gate | Target x | Actual x | Width from center | Shortcut x |')
console.log('|---|---|---|---|---|')
while(s.d<3650){
 const next=s.course.objects.find(o=>o.type==='gate'&&!o.hit)
 S.step(s,((process.argv.includes("--shortcuts")?next.shortcut??next.x:next.x)-s.x)*10-s.v*.41-s.lean*.24)
 if(next.hit)console.log('|',next.d,'|',next.x.toFixed(3),'|',s.x.toFixed(3),'|',next.w.toFixed(3),'|',next.shortcut||'—','|')
}
