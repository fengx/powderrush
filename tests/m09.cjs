const {test}=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics'),P=require('../src/profile')
function play(id){
 const s=S.create(id)
 while(!s.outcome){
  const gate=s.course.objects.filter(o=>o.type==='gate'&&!o.hit).sort((a,b)=>a.d-b.d)[0]
  const dir=id==='world1'?((gate?.x||0)-s.x)*10-s.v*.4:0
  S.step(s,dir,s.air>0&&!s.trick&&s.flight-s.air>.08)
  P.observe(s)
 }
 return s
}
test('Speed, gates, landings and overtakes earned through course controls',()=>{
 const p=P.load(null,4500)
 for(const id of ['world1','world8','tricks','traffic'])P.finish(p,play(id))
 assert(p.progress.speed>=150&&p.progress.chain>=20&&p.progress.perfect>=3&&p.progress.passes>=5)
 assert.equal(p.records.legacy,4500)
 assert.equal(p.peaks,0)
})
test('Practice can’t skip peaks. Awards and records are idempotent',()=>{
 const p=P.load('bad'),s=play('world0')
 assert(P.finish(p,s).includes('Personal best'))
 assert.equal(p.peaks,1)
 assert.deepEqual(P.finish(p,play('world0')),[])
 p.gear.helmet=0
 assert.equal(P.outfit(P.load(JSON.stringify(p))).helmet,'#2ce1e8')
 assert.equal(P.load('{"version":1}').peaks,0)
})
test('All mountain unlocks obtainable in sequence',()=>{
 const p=P.load()
 for(let i=0;i<12;i++){P.finish(p,play('world'+i));assert.equal(p.peaks,i+1)}
})
