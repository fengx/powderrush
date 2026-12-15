const test=require('node:test'),a=require('node:assert/strict')
const Gear=require('../src/gear'),Ski=require('../src/physics'),Stakes=require('../src/stakes')
function run(...items){
 const s=Ski.create('descent',30000)
 s.course.mountain.current=s.course.mountain.sections[0]
 items.forEach(id=>a(Gear.pick(s,id)))
 Gear.before(s,()=>{})
 return s
}
const no=()=>{}
function tick(s,type,detail={}){
 s.events=type?[{type,...detail}]:[]
 Gear.after(s,(type,data)=>s.events.push({type,...data}))
}
test('36 items, deterministic 3-card drafts with viable combinations in every region',()=>{
 const all=new Set()
 for(let seed=30000;seed<42000;seed+=7){
   const s=Ski.create('descent',seed)
   for(const i of [0,3,6]){
     const hand=Gear.options(s,i)
     a.deepEqual(hand,Gear.options(s,i))
     a.equal(new Set(hand.map(c=>c.id)).size,3)
     if(i===0)hand.forEach(c=>all.add(c.id))
     if(i===3)a(hand[0].fusion)
     a(Gear.pick(s,hand[0].id))
     a(!Gear.pick(s,hand[0].id))
   }
   a.equal(Gear.inventory(s).length,3)
   a(!Gear.pick(s,'wrong'))
 }
 a.equal(all.size,36)
})
test('18 equipment pairs trigger distinct benefits',()=>{
 const pair=n=>run(...Gear.cards.slice(n*2,n*2+2).map(x=>x.id))
 let s=pair(0)
 for(let i=0;i<10;i++)tick(s,'coin')
 a.equal(s.points,600);a.equal(s.powers.magnet,4)
 s=pair(1);tick(s,'land',{bonus:100,grade:'perfect'});a.equal(s.points,1500)
 s=pair(2);Gear.before(s,no,0,false,false,false,true);a(s.magnet);a(s.legend.speed>1)
 s=pair(3);s.course.mountain.vault.loot=650;Stakes.settle(s,no,false,true);a.equal(s.points,650)
 s=pair(4);tick(s,'perfect');a.equal(s.powers.magnet,3)
 s=pair(5);a.equal(Stakes.bankValue(s,1000),1500)
 s=pair(6);a.equal(s.legend.charge,1.5)
 s=pair(7);s.hearts=1;tick(s);a.equal(s.hearts,2);s.hearts=1;tick(s);a(s.powers.shield)
 s=pair(8);tick(s,'land',{bonus:180});a.equal(s.points,360)
 s=pair(9);tick(s,'skim');a.equal(s.shield,2)
 s=pair(10);tick(s,'aurora');a(s.powers.shield)
 s=pair(11);for(let i=0;i<10;i++)tick(s,'coin');a.equal(s.points,1150)
 s=pair(12);s.legend.cache={kind:2,d:0,x:1};tick(s);a(s.powers.shield)
 s=pair(13);s.aurora=90;tick(s,'coin');a.equal(s.points,180)
 s=pair(14);s.hearts=2;tick(s,'raceWin');a.equal(s.hearts,3)
 s=pair(15);Gear.before(s,no,0,false,false,true,false);a(s.magnet)
 s=pair(16);tick(s,'crash');a.equal(s.shield,4)
 s=pair(17);tick(s,'gate');a.equal(s.points,200)
})
test('All in locks only the current purse, pays ×5 after three centers and never retroactively charges points',()=>{
 for(const result of ['miss','crash','branch','gate','perfect']){
   const s=run(),m=s.course.mountain
   s.x=.85;s.d=m.current.start+1361;m.vault.loot=125;m.vault.mult=2
   s.points=200
   Stakes.update(s,no,{})
   a.equal(s.legend.bet.value,250)
   a.equal(m.vault.loot,0)
   m.current.side=-1;tick(s,'perfect');tick(s,'perfect');tick(s,result)
   a.equal(s.points,result==='perfect'?1450:200)
   a(!s.legend.bet)
   a.equal(m.vault.lost,result==='perfect'?0:250)
 }
})
test('All six relics pay on delivery, failures do not pay',()=>{
 for(let kind=0;kind<6;kind++){
   const s=run(),l=s.legend
   l.cache={kind,d:0,x:0};s.hearts=2
   tick(s);a(l.relic);a(Gear.cue(s))
   Gear.before(s,no)
   if(kind===4)a.equal(l.charge,2)
   if(kind===5)a(s.powers.magnet)
   tick(s,'land',{bonus:250});tick(s,'perfect');tick(s,'gate')
   s.d=s.course.mountain.current.start+1025;tick(s)
   a.equal(l.delivered,1);a.equal(s.points,[5000,3000,6000,2000,800,1200][kind])
   if(kind===3)a.equal(s.hearts,3)
   const f=run()
   f.legend.cache={kind,d:0,x:0};tick(f);tick(f,'crash')
   a(!f.legend.relic);a(!f.legend.delivered)
 }
})
