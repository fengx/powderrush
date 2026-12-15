const S=require('../src/physics'),L=require('../src/legend'),G=require('../src/gear'),pilot=require('./expedition.cjs')
const assert=require('node:assert/strict')
const matrix={}
for(const policy of ['idle','weave','safe','right','stormSafe','stormRight','stormMixed','stormCruise']){
 const a=matrix[policy]={runs:0,finished:0,gold:0,vault:0,duels:0,duelWins:0,sprints:0,podiums:0,score:0,penalties:0,crashes:0,caught:0,allIn:0,jackpots:0}
 for(let p=0;p<12;p++)for(let j=0;j<4;j++){
   const s=S.create('descent',30000+1000*p+j*231),l=s.legend
   L.restore(s,{storm:policy.startsWith('storm')})
   let draft=0
   while(!s.outcome&&s.tick<36000){
     const i=Math.floor(s.d/1800)
     if(i===draft*3){G.pick(s,G.options(s,i)[0].id);draft++}
     const rush=policy==='right'||policy==='stormRight'
     const mixed=policy==='stormMixed'
     const side=rush?.52:mixed?[.53,.35,.36,-.42,.47,-1,.53,.54,.34][i]:i%3===2?-1:-.38
     const inputs=pilot(s,side,rush?.87:-.4)
     if(policy==='idle')S.step(s)
     else if(policy==='weave')S.step(s,Math.floor(s.tick/78)%2?1:-1)
     else S.step(s,...inputs,policy!=='stormCruise')
     if(s.events.some(e=>e.name?.startsWith('Jackpot +')))a.jackpots++
   }
   assert(s.outcome&&Number.isSafeInteger(s.score))
   a.sprints+=l.crewResults?.length||0;a.podiums+=l.crewResults?.filter(r=>r.place===1).length||0
   a.runs++;a.finished+=+!!s.first.win;a.gold+=+(!!s.first.win&&!!l.medal)
   a.vault+=l.vaults;a.duels+=s.duels.length;a.duelWins+=s.duels.filter(r=>r.win).length
   a.penalties+=l.penalties||0;a.score+=s.score;a.crashes+=l.mistakes.length;a.caught+=+(s.outcome==='Storm caught you')
   a.allIn+=s.course.mountain.vault.choices.filter(c=>c.allIn).length
 }
 a.score=Math.round(a.score/a.runs)
}
console.table(matrix)
require('fs').writeFileSync('planning/m16plus/balance.json',JSON.stringify(matrix,null,2)+'\n')
