const {test}=require('node:test')
const a=require('node:assert/strict')
const S=require('../src/physics')
function start(){
 const s=S.create('descent',30000)
 a(s.legend.plus)
 return s
}
const hop=s=>S.step(s,0,true,false,true)
function land(s){
 a(s.air>0)
 while(s.air>0&&s.tick<1200)S.step(s)
 const result=s.events.find(e=>e.type==='land')
 a(result)
 return result
}
function gate(s,x=0){
 s.course.mountain.api.gate(s.d+.1,x,.30)
 S.step(s)
}
test('A single X chord hops into switch for assisted and manual players',()=>{
 for(const assist of [true,false]){
   const s=start();s.assist=assist;hop(s)
   a.equal(s.trick,'pivot');a(!s.flow.switch)
   const angle=[]
   for(let i=0;i<70;i++){
     S.step(s)
     angle.push(s.rotation)
   }
   a(angle.every((x,i)=>x>=0&&x<=.5&&(i===0||x>=angle[i-1])))
   a.equal(angle.at(-1),.5)
   a.equal(land(s).grade,'perfect')
   a(s.flow.switch)
   hop(s);a.equal(land(s).bonus,0,'flat hops cannot farm points')
   a(!s.flow.switch)
 }
})
test('Switch exit banks six gates at most. The third gives a surge and a missed gate resets the stake',()=>{
 const s=start();hop(s);land(s)
 gate(s,.2);a.equal(s.flow.switchPoints,150)
 gate(s);a.equal(s.flow.switchPoints,450);a.equal(s.flow.switchChain,2)
 gate(s,.8);a(s.flow.switch);a.equal(s.flow.switchChain,0)
 for(let j=0;j<8;j++)gate(s)
 a.equal(s.flow.switchBest,8)
 hop(s);land(s)
 a.equal(s.flow.switchPoints,450+8*300+1500)
 a.equal(s.flow.switchChain,0);a(s.flow.surge>s.tick)
 a.equal(s.events.find(e=>e.type==='switchCash').value,1500)
})
test('Switch gate turns remain directional but need more room. A collision clears stance and the exit stake',()=>{
 const s=start(),t=start();hop(s);land(s)
 for(let i=0;i<s.tick;i++)S.step(t)
 gate(s);gate(t)
 for(let i=0;i<10;i++){S.step(s,1);S.step(t,1)}
 a(s.x>0&&s.x<t.x)
 s.course.mountain.api.tree(s.d+.05,s.x)
 S.step(s)
 a(s.crash>0);a(!s.flow.switch);a.equal(s.flow.switchChain,0)
 a.equal(s.flow.switchPoints,300)
})
test('A switch trick earns 50% more. Late chords and second inputs do not overwrite an active trick',()=>{
 const s=start();hop(s);land(s)
 gate(s);S.step(s,0,true);S.step(s,0,true)
 a.equal(s.trick,'flip')
 hop(s);a.equal(s.trick,'flip')
 a.equal(land(s).bonus,75)
 a(s.flow.switch)
 S.step(s,0,true)
 while(s.air>.28)S.step(s)
 hop(s);a.equal(s.trick,'')
 a(s.events.some(e=>e.type==='pivotLate'))
 land(s);a(s.flow.switch)
})
test('Airborne 180 lands before switch scoring. Tapes using older controls retain normal braking',()=>{
 const s=start();S.step(s,0,true)
 for(let j=0;j<15;j++)S.step(s)
 hop(s);a.equal(s.trick,'pivot')
 gate(s);a.equal(s.flow.switchPoints,0)
 land(s);a(s.flow.switch)
 for(const t of [start(),S.create('descent',21344),S.create('summit')]){
   if(t.legend)t.legend.plus=false
   hop(t);a.notEqual(t.trick,'pivot');land(t);a(!t.flow?.switch)
 }
})
test('Switch school permits a clean exit on every rider and Lunar arc adds 400 per bank',()=>{
 const park=require('../src/park')
 for(const assist of [true,false]){
   const results=[]
   for(let skin=0;skin<8;skin++){
     const s=S.create('descent',30004)
     s.legend.skin=skin
     s.assist=assist
     park.setup(s,'switch')
     let exit=false
     while(!s.outcome&&s.tick<7000){
       const flag=s.course.objects.find(o=>o.type==='gate'&&!o.hit)
       const dir=flag?Math.max(-1,Math.min(1,(flag.x-s.x)*10-s.v*.41-s.lean*.24)):0
       const turn=s.tick===0||s.flow.switchChain===3&&!exit
       if(turn&&s.tick)exit=true
       S.step(s,dir,turn,false,turn,true)
     }
     a.equal(s.outcome,'Stunt landed!')
     a.equal(s.flow.switchPoints,1650);a.equal(s.hearts,3)
     results.push(s.score)
   }
   a.equal(results[5],results[0]+400)
 }
})
