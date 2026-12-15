// Standalone practice starts at the real section with its ordinary geometry.
const Park=(()=>{
 const list={
   surf:[30000,2,'Avalanche surf','Ride 105 m of the turquoise curl. Jump out and land back on it for a bonus.'],
   train:[30001,2,'Midnight express','Follow gold. Jump aboard, jump the coupling, crouch in the tunnel, then leap off. Make three moves.'],
   switch:[30004,0,'Switch school','Press X or hold Brake and tap Jump. Pass gates backwards. Repeat the 180° to bank the chain.'],
   crew:[30003,1,'Crew race','Pass two gates and beat both skiers to the third. Follow a wake for a slingshot.'],
   roofs:[30007,2,'Village rooftops','Jump through two red arches above the streets. Land on the gold balcony rail for +1,000.']
 }
 function setup(s,key){
   const [,i]=list[key],m=s.course.mountain,q=m.sections[i]
   s.legend.park=key
   s.d=1800*i;m.prevD=s.d;m.alt=450;m.current=q
   s.course.end=q.start+1180
   q.rest=true;q.cachePlaced=true
   q.choices=null;q.side=1;q.locked=true;q.committed=true;q.rank=1
   q.k=key==='crew'?3:key==='switch'?12:4
   delete q.race
   m.path.push({side:1,k:q.k,rank:q.rank,tick:0,layout:q.layout})
   s.legend.gear=[]
 }
 function hint(s){
   const l=s.legend,q=s.course.mountain.current
   if(!l?.park||s.outcome)return
   if(s.d<q.start)return {title:list[l.park][2],detail:['surf','train','roofs'].includes(l.park)?'Follow the marked line':l.park==='crew'?'Hold ↑ or drag up':'X or Brake + Jump',tone:'guide'}
   if(l.park==='switch'){
     const f=s.flow
     if(f.switchChain>=3||f.switch&&s.d-q.start>847)return {title:'Turn forward',detail:'X or Brake + Jump to bank',tone:'safe'}
     if(f.switch)return {title:'Switch · '+f.switchChain,detail:'Thread gates facing uphill',tone:'guide'}
     return {title:l.banked?'Chain banked!':'Try a 180°',detail:l.banked?'Switch +'+f.switchPoints:'X or hold Brake and tap Jump',tone:'guide'}
   }
 }
 function finish(s){
   const l=s.legend
   if(!l.park)return
   if(s.events.some(e=>e.type==='switchCash'&&e.value>0))l.banked=true
   if(!s.outcome||!s.hearts)return
   const won=l.park==='switch'?l.banked:l.park==='crew'?l.crewResults?.[0]?.place===1:
     l.park==='surf'?s.course.mountain.current.showpiece?.ride?.travel>=420:l.scenes?.[0]?.won
   s.failed=!won;s.outcome=won?'Stunt landed!':'Try the line again'
 }
 return {list,setup,hint,finish}
})()
if(typeof module!=='undefined')module.exports=Park

function openPark(key){
 if(!Object.hasOwn(Park.list,key))return
 selected='descent'
 start(null,Park.list[key][0],false,key)
}
function stuntMenu(key){
 const drill=Object.hasOwn(Park.list,key)?Park.list[key]:null
 const intro=drill?'<p>'+drill[3]+'</p>':'<p>Short runs with unlimited retries. Your mountain records stay separate.</p>'
 dialog('stunts',drill?drill[2]:'Stunt park','<div id="parkIntro">'+intro+'</div>',
   [...(drill?[['Start stunt',()=>openPark(key)],['Back',()=>stuntMenu()]]:
     [...Object.entries(Park.list).map(([id,v],i)=>[v[2]+' <small>'+['Surf','Ride','180°','Race','Jump'][i]+' ›</small>',()=>stuntMenu(id)]),
     ['Open replay file',importReplay],['Back',()=>legendMenu()]])])
}

// Imported inputs are untrusted. Rebuild a narrow data-only tape. The
// simulation computes the outcome and watching never updates local records.
function readRaceFile(raw){
 const t=JSON.parse(raw)
 const l=t?.legend,m=l?.memory||{}
 const safe=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isSafeInteger(v)&&v>=0&&v<=100000)
 const fail=()=>{throw Error('Invalid Legend replay')}
 if(!t||t.id!=='descent'||!validTape(t)||!l?.plus||t.seed<30000||t.seed>=42000||t.ticks>90000||
    !t.auroraRules||!Array.isArray(l.picks)||l.picks.length>3||!l.picks.every(id=>Gear.cards.some(c=>c.id===id))||
    !Number.isInteger(l.skin)||l.skin<0||l.skin>=suits.length||t.opponent||
    l.park&&(!Object.hasOwn(Park.list,l.park)||Park.list[l.park][0]!==t.seed)||
    !t.inputs.every(a=>a.length===7&&a.slice(2).every(v=>typeof v==='boolean'||v===0||v===1)))fail()
 const memory={storm:m.storm===true,wins:safe(m.wins,8)?m.wins:[],crew:safe(m.crew,8)?m.crew:[]}
 if(m.fall){
   const {i,k,d,trail}=m.fall
   if(!safe([i,k,d],3)||i>8||k>14||d>16200||!Array.isArray(trail)||!trail.length||trail.length>36||
      !trail.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isSafeInteger)&&p[0]>=0&&p[0]<=16200&&Math.abs(p[1])<=1000&&Math.abs(p[2])<=100))fail()
   memory.fall={i,k,d,trail}
 }
 const gear={}
 for(const [k,v] of Object.entries(t.gear||{}))if(/^[a-z]+$/.test(k)&&Number.isInteger(v)&&v>=0&&v<100)gear[k]=v
 return {id:t.id,seed:t.seed,inputs:t.inputs,ticks:t.ticks,date:t.date,score:t.score,version:t.version,format:2,
   auroraRules:1,rider:t.rider,assist:!!t.assist,gear,style:typeof t.style==='string'?t.style:'',badges:[],
   legend:{plus:true,park:l.park||null,skin:l.skin,picks:l.picks,memory}}
}
function exportReplay(t){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(t)],{type:'application/json'}))
 link.download='Powder-Rush-'+t.seed+'-'+t.score+'.json'
 link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
function importReplay(){
 const input=document.createElement('input')
 input.type='file';input.accept='.json,application/json'
 input.onchange=async()=>{
   const file=input.files[0]
   if(!file)return
   try{
     if(file.size>6000000)throw Error()
     const tape=readRaceFile(await file.text())
     start(tape)
   }catch{
     dialog('badReplay','Couldn’t open replay','Choose a Legend replay exported from Powder Rush 4.1.',[['Try another',importReplay],['Back',()=>stuntMenu()]])
   }
 }
 input.click()
}
