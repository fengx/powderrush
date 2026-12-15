const Journey=(()=>{
 const options=['quick','adventure','expert'],labels=['Quick','Adventure','Expert']
 const bands=['Beginner','Intermediate','Advanced','Expert','Legendary']
 const zones=['Summit','Glacier','Tree line','Foothills','Village']
 function index(seed){return seed>=20000&&seed<23000?Math.floor(seed/1000)-20:0}
 function build(m){
   if(!m.vault)return
   m.alt=m.total*1800*.131
   m.journey=index(m.seed);m.band=m.journey===2?2:m.journey
   m.sections.forEach((q,i)=>{
     q.zone=Math.floor(4*i/(m.total-1))
     q.zoneName=zones[q.zone]
   })
 }
 function enter(s,q){
   const m=s.course.mountain
   if(!m.vault||q.band!=null)return
   const prev=m.sections[m.sections.indexOf(q)-1]
   if(prev){
     const clean=!prev.damage&&s.gates-prev.gates>=2
     m.band=Math.min(4,Math.max(0,m.band+(prev.damage?-1:clean?1:0)))
   }
   q.band=m.band;q.gates=s.gates
   q.adjust=[.08,.04,0,-.02,-.04][m.band]
   q.rate=[.94,.98,1,1.04,1.08][m.band]
   q.rest=!!s.legend?.park||m.sections.indexOf(q)%5===3
 }
 function track(s){
   const m=s.course.mountain
   if(!m.vault)return
   const q=m.current
   if(s.events.some(e=>e.type==='crash'||e.type==='land'&&e.grade==='crash'))q.damage=true
   // Ease out the accumulated grade difference through the village.
   const left=Math.max(0,s.course.end-s.d)
   if(left<1800){
     m.lastAltitude??=m.alt
     m.alt=m.lastAltitude*left/1800
   }
   if(s.d>=s.course.end)m.arrived=true
 }
 return {options,labels,bands,zones,build,index,enter,track}
})()
if(typeof module!=='undefined')module.exports=Journey
