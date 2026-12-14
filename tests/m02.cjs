const test=require('node:test'),assert=require('node:assert/strict'),S=require('../src/physics')
function run(id){
 const s=S.create(id),events=[]
 while(!s.outcome){S.step(s);events.push(...s.events)}
 return events
}
test('Impact park covers the complete contact sequence',()=>{
 const events=run('impact')
 assert.deepEqual(events.filter(e=>e.type==='pole').map(e=>e.pole),['bend','snap'])
 assert.deepEqual(events.filter(e=>e.type==='smash').map(e=>e.count),[1,2])
 for(const key of ['bump','brush','crash','fence']) assert(events.some(e=>e.type===key))
})
test('Coin rush milestones, giant coin and magnetic trail',()=>{
 const events=run('reward'),coins=events.filter(e=>e.type==='coin')
 assert.deepEqual([coins[4].value,coins[9].value,coins[19].value],[60,160,510])
 assert(events.some(e=>e.type==='giant'));assert(coins.some(e=>e.magnet))
})
test('First visible steering response at 60 Hz and fast reversal',()=>{
 const s=S.create('carve');S.step(s,1);S.step(s,1)
 assert(s.x*280>=1)
 for(let i=0;i<35;i++)S.step(s,1)
 for(let i=0;i<7;i++)S.step(s,-1)
 assert(s.v<0)
})
