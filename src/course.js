// Longitudinal units are quarters of a metre. X spans [-1, 1] across the piste.
const Courses = (() => {
  const names = {summit:'Summit sprint', endless:'Endless run', carve:'Free carve',
    fork:'Split ridge', impact:'Impact park', chase:'Avalanche', air:'Air park',reward:'Coin rush',tricks:'Flight school',power:'Power valley',fusion:'Fusion pass',tour:'Grand tour',traffic:'Rival ridge',descent:'Mountain descent'}
  const modes=typeof module==='undefined'?Modes:require('./modes.js')
  for(const [id,[name]] of Object.entries(modes.menu))names[id]=name
  const worlds=typeof module==='undefined'?Worlds:require('./worlds.js')
  worlds.names.forEach((name,i)=>names['world'+i]=name)
  const events=typeof module==='undefined'?Festivals:require('./events.js')
  events.catalog.forEach(([name],k)=>names['event'+k]=name)
  const snow = {
    spring:[1.05,1,'Spring','#47df8b'],candy:[.9,1,'Healing','#ff97d3'],
    sticky:[.55,1.6,'Sticky','#ff8525'],volcano:[1.15,.86,'Crumbling','#555070'],rainbow:[2,1,'Rainbow','#ff58db'],
    packed: [1,1,'Packed snow','#e9faff'],
    powder: [.76,1.45,'Deep powder','#89cdff'],
    ice: [1.16,.34,'Ice','#40e3ef'],
    turbo: [1.46,1,'Turbo','#ffcf1b'],
    hot: [1.6,.71,'Hot snow','#ff4942'],
    cosmic: [1.04,1,'Low gravity','#a56aff']
  }
  function build(id,seed=37,tier=0){
    let objects=[],tiles=[],racers=[],end=Infinity,alarm=Infinity,next=110,prev=0,n=0
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const add=(type,d,x=0,extra={})=>objects.push({type,d,x,...extra})
    const gate=(d,x=0,w=.34)=>add('gate',d,x,{w})
    const tree=(d,x)=>add('tree',d,x)
    const ramp=(d,x=0,big=false)=>add('ramp',d,x,{big})
    function coins(d,x,to=x,count=5,step=19){
      for(let i=0;i<count;i++) add('coin',d+i*step,x+(to-x)*i/(count-1))
    }
    function tile(kind,start,stop,x=0,w=1.1){tiles.push({kind,start,stop,x,w})}
    function split(a){
      tile('powder',a,a+174,-.55,.53)
      tile('hot',a,a+174,.55,.53)
      tile('turbo',a+185,a+324,-.55,.53)
      tile('cosmic',a+185,a+355,.55,.53)
      add('fork',a,0)
      coins(a+10,-.45,-.55,6)
      coins(a+10,.4,.76,7)
      tree(a+120,.24)
      tree(a+65,-.02)
      ramp(a+231,.54,true)
      coins(a+249,.54,.45,5)
      add('bonus',a+304,.5)
      coins(a+211,-.5,-.33,6)
      for(const obj of objects)if(obj.type==='coin'&&obj.d>=a&&obj.d<a+355)obj.lane=obj.x>0?'Summit':'Valley'
      gate(a+405,0,.46)
    }
    function chase(a){
      alarm=a;end=a+695
      coins(a+10,0,-.29)
      gate(a+109,-.29)
      tree(a+143,.45)
      tile('turbo',a+134,a+244,-.39,.33)
      coins(a+169,-.34,.3,7)
      gate(a+317,.29)
      tree(a+360,-.46)
      tile('turbo',a+350,a+469,.4,.33)
      coins(a+382,.32,0,6)
      ramp(a+524,0,true)
      coins(a+543,0,0,7)
      tree(a+590,0)
    }
    const powers=typeof module==='undefined'?Powers:require('./powers.js')
    if(id==='power')end=powers.demo({add,coins,tile,ramp,gate,tree})
    if(id==='fusion'){
      tile('ice',5,124);tile('powder',124,209)
      tile('turbo',226,320);tile('cosmic',320,543);ramp(349,0,true)
      tile('hot',719,823);gate(795,0,.16)
      tile('spring',880,970);add('bonus',920,0)
      add('power',1030,0,{power:'rocket'});ramp(1150,0,true)
      add('power',1410,0,{power:'slow'});ramp(1490,0,true)
      add('power',1780,0,{power:'magnet'});coins(1830,-.9,.9,20,12)
      add('power',2150,0,{power:'spring'});tile('cosmic',2190,2460);ramp(2250)
      add('power',2635,0,{power:'shield'});chase(2710)
    }
    if(id==='summit'||id==='ghost'){
      coins(41,0,0,5,17);gate(132)
      coins(164,0,-.18);gate(270,-.18)
      tree(245,.63);tree(324,-.71)
      coins(303,-.18,.14);gate(424,.14)
      tile('turbo',476,568,0,.39);coins(470,.13,0)
      add("power",580,0,{power:"spring"});ramp(612);tree(659,0);coins(630,0,0,6)
      gate(792,0,.44)
      add('edge',532,.91)
      add('edge',1180,-.91)
      add('edge',2016,-.91,{heart:true})
      split(934)
      tile('ice',1375,1540)
      add('power',1464,-.16,{power:'magnet'});coins(1385,0,-.33,7);gate(1556,-.27)
      tree(1484,.55);tree(1640,-.7)
      coins(1593,-.24,0)
      ramp(1700,0,true);coins(1725,0,0,6)
      racers.push({d:410,x:-.71,speed:41,hue:165},{d:872,x:.7,speed:42,hue:262})
      gate(1910,.18)
      coins(1940,.18,-.24,7);tree(2010,.67);gate(2100,-.23)
      tile('powder',2130,2330)
      coins(2140,-.23,.36,8,24);gate(2348,.34)
      tree(2260,-.56);coins(2374,.34,0)
      chase(2500)
    }
    if(id==='fork'){split(185);end=735}
    if(id==='chase')chase(120)
    if(id==='escape'){chase(610);gate(155);gate(293);gate(452);coins(55,0);coins(220,0);coins(420,0)}
    if(id==='impact'){
      gate(128,.34);tree(299,0);tree(477,.34)
      tile('turbo',550,780)
      tree(650,.15);tree(714,.15);gate(758,.49);add('fence',819,.15)
      tile('powder',906,1165);tree(1080,.15);end=1275
    }
    if(id==='reward'){
      coins(44,0,0,20,24);add('giant',575,0);gate(635);gate(739);gate(841)
      add('edge',959,.91);gate(1080,.2)
      coins(895,.6,-.65,7);end=1130
    }
    if(id==='tricks'){
      const kinds=['bump','blue','wood','yellow','ice','big','curve','hidden','moving']
      kinds.forEach((kind,i)=>{
        const at=110+i*268
        add('ramp',at,kind==='hidden'?.49:0,{kind,big:['big','wood','hidden'].includes(kind)})
        if(kind==='ice')tile('ice',at-91,at+28)
        if(kind==='hidden'){add('bonus',at+90,.5);tree(at+119,.48);add('giant',at+139,.48)}
        if(kind==='curve')coins(at+31,.3,.85)
        if(kind==='bump')coins(at+8,0)
      })
      end=2510
    }
    if(id==='air'){
      ramp(130);coins(150,0);tile('cosmic',320,483);ramp(408,0,true)
      coins(430,0,0,8);end=720
    }
    const routes=typeof module==='undefined'?Routes:require('./routes.js')
    const api={add,ramp,coins,tile,tree,racers,gate}
    const hills=typeof module==='undefined'?Mountain:require('./mountain')
    const mountain=id==='descent'?hills.build(seed,api):null
    if(mountain)end=mountain.total*hills.span
    end=modes.setup(id,api)||end
    if(id==='tour'){end=routes.reference(api);alarm=5500}
    const team=typeof module==='undefined'?Team:require('./rivals.js')
    end=team.course(api,id)||end
    const show=id.startsWith("event")?Number(id.slice(5)):null
    const place=show==null?worlds.create(id,api):events.build(show,api)
    const world=place?.world??(place?Number(id.slice(5)):null)
    if(place){end=place.end;alarm=place.alarm}
    const generator=routes.create(rand,api,tier)
    let secret=1140
    function extend(d){
      if(!['endless','daily','chill'].includes(id))return
      const first=objects.length
      generator.extend(d)
      // Tighten survival gates after the opening sequence.
      if(id==='endless')for(let i=first;i<objects.length;i++){
        const o=objects[i]
        if(o.type==='gate'&&o.d>1700)o.w=Math.max(.216,o.w-.068)
      }
      if(id==='daily')for(let i=first;i<objects.length;i++){
        if(objects[i].type==='edge'&&objects[i].d>end-260)objects[i].type='giant'
      }
      if(d+460>=secret){
        const find=Math.floor(rand()*12)
        add('discovery',secret,rand()>.5?.55:-.55,{find})
        secret+=1730+Math.round(rand()*1650)
      }
    }
    extend(0)
    if(isFinite(end))add('finish',end)
    return {id,mountain,world,show,version:routes.version,objects,tiles,racers,end,alarm,extend}
  }
  // Full-width powder has a groomed lane on the right. The same bounds
  // are used for both the ski surface and the visible lane.
  function powderCoins(course){
    for(const t of course.tiles){
      if(t.kind!=='powder'||t.w<1||course.objects.some(o=>o.type==='coin'&&o.d>=t.start&&o.d<t.stop))continue
      const count=Math.max(3,Math.floor((t.stop-t.start)/23))
      for(let i=0;i<count;i++){
        const u=(i+.5)/count
        course.objects.push({type:'coin',d:t.start+(t.stop-t.start)*u,x:-.25-.21*Math.sin(Math.PI*u)})
      }
    }
  }
  const groomed={x:.48,w:.215}
  function surface(tile,x,classic=false){
    if(!tile)return 'packed'
    return !classic&&tile.kind==='powder'&&tile.w>=1&&Math.abs(x-groomed.x)<=groomed.w?'turbo':tile.kind
  }
  return {build,names,snow,surface,groomed,powderCoins}
})()
if(typeof module!=='undefined')module.exports=Courses
