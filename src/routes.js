// Every three beats form a phrase. Lower/upper case is the INSIDE risk side,
// digits select the arc (0 drop, 1 sweep, 2 s-turn, 3 hairpin, 4 traverse).
const Routes=(()=>{
 const phrases=[
  '0ccc','1ctc','2ttc','3tct','4cTc','1ctT','0TTc','4tTC','2tcC','1Tct',
  '2rct','3crC','4tRc','1rTc','0rcr','1trT','4Rtc','3Tcr','1RcR','2tTr',
  '0igc','1igT','2git','3cIg','4Gti','2gtG','1tiC','2cGI','0TgI','3icT',
  '2pct','4tpC','1cpT','0ptp','3Ptc','1Tpc','4pTr','3rPt','2tpR','1pGC',
  '0bgt','2btB','4cbt','1tBr','3ibC','0gbP','1bgT','3Gbt','2tbI','4rbT',
  '4srt','1sTp','3cRs','0Sts','1sGB','2Bsi','4Isr','3sgI','2tsP','0rst'
 ]
 // Alternate lines each specify entry width, reward type and exit distance.
 const forks=[
  [36,'coin',22],[43,'coin',48],[48,'gem',25],[53,'coin',38],[50,'giant',58],
  [45,'rocket',39],[42,'shield',57],[56,'magnet',47],[37,'gem',52],[48,'double',35],
  [40,'ghost',64],[58,'giant',28],[46,'freeze',41],[41,'gem',29],[54,'spring',52],
  [43,'coin',65],[51,'shield',33],[59,'double',62],[39,'magnet',28],[44,'giant',43]
 ]
 const arcs=[[0,.5,0],[.66,1,.35],[.5,-.55,-.15],[.4,1,-.02],[.8,.8,.8]]
 function safe(prev,row){
   // Worst-case 176 units/s, 240 ms reaction, reduced grip. Reserve a
   // corridor wide enough for a 0.10 steering error around the witness.
   const lead=Math.min(275,row.gap)-42
   const reach=lead/176*.72
   return Math.abs(prev-row.x)<=reach && row.w>=.2 &&
     row.objects.every(o=>o.type!=='tree'||Math.abs(o.x-row.x)>.32&&Math.abs(o.x-prev)>.25)
 }
 function create(rand,sink,tierOverride=0){
   const {add,tile}=sink
   // Mix the first draws of neighboring integer seeds.
   rand();rand();rand()
   let at=0,index=0,prev=0,phrase='',sign=1,chosen=-1
   function next(){
     const tier=tierOverride||Math.min(5,1+Math.floor(index/12)),beat=index%3
     if(!beat){
       let pick=Math.floor(rand()*(10+tier*10))
       if(pick===chosen)pick=(pick+1)%phrases.length
       chosen=pick;phrase=phrases[chosen];sign=rand()>.5?1:-1
     }
     const action=phrase[beat+1],k=action.toLowerCase()
     const recovery=index%12===11
     const gap=(recovery?235:190-9*tier)+(k==='r'?35:0)
     const x=recovery?0:arcs[+phrase[0]][beat]*sign*(.20+tier*.038)
     const side=action===k?-1:1
     const w=.395-tier*.028
     const row={x,w,gap,id:chosen,fork:-1,objects:[],tiles:[],at:at+gap}
     const push=(type,off,pos,more)=>row.objects.push({type,d:row.at+off,x:pos,...more})
     const gate={w,pattern:chosen,beat,tier}
     if(!recovery){
       const lane=x+side*.55
       if('tgip'.includes(k)&&Math.abs(lane)<=1)push('tree',-42,lane)
       if(k==='r'){push('ramp',-92,lane,{kind:'blue'});push('tree',-44,lane);push('bonus',-24,lane)}
       if(k==='g')push('gem',-58,x-side*.49)
       if(k==='c')push('giant',-45,lane)
       if('isp'.includes(k))row.tiles.push([k==='i'?'ice':k==='s'?'turbo':'powder',at+10,row.at-12,k==='s'?lane:x,.35])
       if(k==='b'||index%6===4){
         const n=Math.floor(rand()*forks.length),[width,reward,off]=forks[n]
         const alt=x>0?-.56:.56
         row.fork=n;gate.shortcut=alt;gate.fork=n
         if(reward==='coin')for(let j=0;j<3;j++)push('coin',-off+8*j,alt)
         else if(reward==='gem'||reward==='giant')push(reward,-off,alt)
         else push('power',-off,alt,{power:reward})
         row.tiles.push(['turbo',row.at-off-30,row.at,alt,width/235])
         row.objects=row.objects.filter(o=>o.type!=='tree'||Math.abs(o.x-alt)>.27)
       }
     }
     if(!safe(prev,row)){
       // Preserve a traversable gate at a rejected join, remove all hazards.
       row.x=prev*.55;row.objects=[];row.tiles=[];row.fallback=true;delete gate.shortcut;delete gate.fork;row.fork=-1;gate.fallback=true
     }
     if(index%4===3){
       // An outside pickup replaces this gate. Bank the crown at the next one.
       const edge=(row.x===0?sign:Math.sign(row.x))*.91
       row.objects=row.objects.filter(o=>Math.abs(o.x-edge)>.44)
       gate.edge=edge
       push('edge',0,edge,{heart:recovery,alternate:true})
     }
     for(let j=1;j<=5;j++)push('coin',gap*(j/6-1),prev+(row.x-prev)*j/6)
     push('gate',0,row.x,gate)
     if(add){
       for(const item of row.objects)add(item.type,item.d,item.x,item)
       for(const a of row.tiles)tile(...a)
     }
     prev=row.x;index++;at=row.at
     return row
   }
   return {next,extend(d){while(at<d+460)next()}}
 }
 function reference({coins,tree,ramp,tile,gate,add,racers}){
   for(let i=0;i<18;i++)coins(70+i*500,0,0,6,35)
   add('edge',320,.91);add('edge',7490,-.91,{heart:true})
   gate(475,0);gate(762,.19);gate(1020,-.14)
   tile('turbo',1050,1270);ramp(1360,0,true);tile('powder',2020,2400)
   racers.push({d:1580,x:.48,speed:45,hue:165})
   tile('hot',3540,3960,.52,.5);tile('powder',3540,3960,-.52,.5)
   tile('ice',4030,4300);tile('turbo',4330,4500);coins(4540,0,0,20,21)
   tree(5420,.46);tree(5700,-.61);tree(6210,.49)
   tile('turbo',5940,6200);tile('cosmic',6830,7350);ramp(6950,0,true);add('bonus',7090,0)
   for(let i=0;i<3;i++)gate(7650+i*295,i%2?.2:-.2)
   add('giant',8520,0);add('discovery',8100,0,{find:5})
   return 9000
 }
 const beats=['Coin trail','Slalom','Turbo','Trick line','Powder','Rival','Draft','Choose a fork','Ice run','Treasure','Warning','Avalanche','Breakaway','Escape ramp','Big air','Village','Festival','Final race']
 return {beats,phrases,forks,safe,create,reference,version:2}
})()
if(typeof module!=='undefined')module.exports=Routes
