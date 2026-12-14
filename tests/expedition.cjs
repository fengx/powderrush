const S=require('../src/physics'),M=require('../src/mountain')
function pilot(s,side=-.35,bank=-.4,invite=false){
 const m=s.course.mountain,q=M.section(m,s.d),g=M.sample(q,s.d+14)
 let x=q.choices&&!q.locked?side:g.x
 const t=s.d-q.start
 let jump=false,hold=false,brake=false
 if(m.vault?.save)jump=true
 if(t>1080)x=bank
 const e=q.encounter
 if(e&&!e.done){
   const r=e.d-s.d,k=e.k
   if(e.special){
     if(k===14&&r<s.speed*1.01&&!s.air){hold=r>s.speed*.34;jump=hold&&!s.charge}
     if([2,10,12].includes(k)&&r<s.speed*.27&&!s.air)jump=true
     if(k===6&&r<190)x=g.x+.42
     if(k===7&&r<90)x=g.x-.24
   }else{
     if(r<98&&[5,6,7,9,10,15,16,17].includes(k))x=e.base+([9,17].includes(k)?.29:-.29)*Math.min(1,(98-r)/38)
     if(r<s.speed*.27&&[0,1,2,3,4,11,13].includes(k)&&!s.air)jump=k!==3
     if(k===3&&r<87)x=e.base-.28
     if(k===12&&r<119)brake=true
     if(k===14&&r<48)x=e.base
   }
 }
 if(e?.special&&e.k===6&&t>360&&t<469)x=g.x+.42
 if(s.course.objects.some(o=>o.type==='gap'&&!o.hit&&o.d-s.d<26&&!s.air))jump=true
 if(s.course.objects.some(o=>o.type==='arch'&&!o.hit&&o.d-s.d<48))brake=true
 return [Math.max(-1,Math.min(1,(x-s.x)*10-s.v*.41-s.lean*.24)),jump,hold,brake]
}
module.exports=pilot
