const S=require('../src/physics'),M=require('../src/mountain'),pilot=require('./expedition.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs')
const report={checks:0,policies:{}}
for(let layout=0;layout<30;layout++){
 const m=S.create('descent',11000+layout).course.mountain,q=m.sections[0]
 for(const opt of [...q.choices,...(q.secret?[q.secret]:[])])for(let band=0;band<5;band++){
  Object.assign(q,opt,{band,adjust:[.08,.04,0,-.02,-.04][band]})
  for(let t=0;t<=1050;t+=3){
   const g=M.sample(q,q.start+t)
   assert(g.lo<g.x&&g.hi>g.x&&Math.abs(g.x)<1&&g.grade>0)
   report.checks++
  }
 }
}
const median=a=>a.slice().sort((a,b)=>a-b)[Math.floor(a.length/2)]
for(const policy of ['idle','weave','leftBank','rightCarry','secretCarry']){
 const rows=[]
 for(const length of [20,21,22]){
  const runs=[]
  for(let i=0;i<24;i++){
    const s=S.create('descent',length*1000+i),m=s.course.mountain
    while(!s.outcome&&s.tick<92000){
      const input=policy==='idle'?[0]:policy==='weave'?[Math.sin(2.8*s.time)]:
       pilot(s,policy==='leftBank'?-.35:policy==='secretCarry'?-1:.35,policy==='leftBank'?-.4:.4)
      S.step(s,...input)
    }
    assert(s.outcome)
    const segments=m.sections.filter(q=>q.locked)
    const decisions=m.path.length+m.vault.choices.length+segments.filter(q=>q.encounter?.done).length+
     segments.filter(q=>q.race?.start||q.race?.done).length+s.gates
    runs.push({time:Math.round(s.time),forks:m.path.length*60/s.time,opportunities:decisions*60/s.time,
      win:+!!s.first.win,score:s.score,crashes:segments.filter(q=>q.damage).length})
  }
  const summary={journey:M.journey.labels[length-20],wins:runs.filter(r=>r.win).length,total:runs.length}
  for(const key of ['time','score','forks','opportunities','crashes'])summary[key]=+median(runs.map(r=>r[key])).toFixed(2)
  rows.push(summary)
 }
 report.policies[policy]=rows
}
fs.writeFileSync('planning/m14/balance.json',JSON.stringify(report,null,2)+'\n')
console.log(report.checks,Object.entries(report.policies).map(([k,r])=>[k,...r.map(v=>v.wins)]))
