const Ski = (() => {
  const flow=typeof module==='undefined'?Flow:require('./flow')
  const legend=()=>typeof module==='undefined'?Legend:require('./legend')
  const loot=typeof module==='undefined'?Loot:require('./loot')
  const burst=typeof module==='undefined'?Aurora:require('./aurora')
  const encounters=typeof module==='undefined'?Encounters:require('./encounters')
  const rivals=typeof module==='undefined'?Challengers:require('./challengers')
  const stakes=typeof module==='undefined'?Stakes:require('./stakes')
  const edges=typeof module==='undefined'?Edges:require('./edges')
  const hills=typeof module==='undefined'?Mountain:require('./mountain')
  const modes=typeof module==='undefined'?Modes:require('./modes.js')
  const courses=typeof module==='undefined'?Courses:require('./course.js')
  const magic=typeof module==='undefined'?Powers:require('./powers.js')
  const team=typeof module==='undefined'?Team:require('./rivals.js')
  const worlds=typeof module==='undefined'?Worlds:require('./worlds.js')
  const events=typeof module==='undefined'?Festivals:require('./events.js')
  const free=typeof module==='undefined'?Freestyle:require('./tricks.js')
  const dt=1/120
  const bound=(n,r=1)=>Math.max(-r,Math.min(r,n))
  const ease=(a,b,k)=>a+(b-a)*(1-Math.exp(-dt*k))
  function create(id='summit',seed=37,tier=0){
    const s={id,seed,course:courses.build(id,seed,tier),tick:0,time:0,d:0,x:0,v:0,lean:0,
      rider:'nova',gates:0,found:[],duels:[],passes:0,powers:{},cooldowns:{},worldTime:0,timeScale:1,standing:0,assist:true,ignition:0,flatReady:true,sky:0,smooth:0,chainTricks:[],speed:66,ground:'packed',rush:0,cool:0,air:0,flight:0,rotation:0,trick:'',
      crash:0,shield:0,land:0,hearts:3,chain:0,combo:0,coins:0,points:0,score:0,
      crowns:0,restored:0,carrying:false,streak:0,perfects:0,smashes:0,smashTime:-10,stop:0,wobble:0,pressure:0,started:false,outcome:'',events:[],first:{},last:{},branch:'',bestChain:0}
    if(id==='descent'&&seed>=30000&&seed<42000){
      flow.init(s)
      legend().init(s)
    }
    return s
  }
  function step(s,dir=0,jump=false,held=false,brake=false,accelerate=false){
    if(s.outcome)return
    s.tick++;s.time=s.tick*dt
    const C=s.course
    if(s.tick===1&&!s.classic&&!C.mountain)courses.powderCoins(C)
    s.events=[]
    function emit(type,data={}){
      s.first[type]??=s.time;s.last[type]=s.time
      s.events.push({type,t:s.time,x:s.x,...data})
    }
    const vault=C.mountain?.vault
    if(vault?.save){
      if(jump){vault.save=0;s.charge=0;emit('rope',{name:'Rope save!'})}
      else if(!--vault.save){
        s.hearts=0;s.outcome='Wipeout!';stakes.settle(s,emit,false,true);emit('lose')
      }
      return
    }
    magic.update(s,dt)
    if(!s.powers.freeze)s.worldTime+=dt*s.timeScale
    if(s.stop>0){s.stop-=dt;return}
    const pivot=!!(s.legend?.plus&&jump&&brake&&!held&&!s.charge)
    if(pivot){
      // Neither the X shortcut nor a two-thumb chord should brake a launch.
      jump=brake=false
    }
    if(s.legend){
      legend().before(s,emit,dir,jump,held,brake,accelerate)
      flow.before(s,emit,dir,brake,accelerate)
    }
    function boost(){
      if(s.cool>0){s.points+=35;emit("bank");return}
      s.rush=1.97;s.ignition=.22;s.cool=3.8
      emit('boost')
    }
    function hurt(){
      if(s.id==="chill"||s.shield>0||s.legend&&flow.shield(s,emit)||magic.block(s,emit))return
      s.shield=1.4;s.hearts--;s.combo=s.chain=0;s.rush=0;burst.stop(s)
      if(s.carrying){s.carrying=false;emit('dropped',{name:'Crown lost'})}
      if(!s.hearts)s.outcome='Wipeout!'
    }
    function launch(kind,o){
      s.fastApproach=accelerate||s.tucking||!!s.aurora
      free.takeoff(s,o)
      if(C.mountain)edges.takeoff(s,kind,emit)
      if(s.powers.spring)s.flight*=1.32
      if(s.powers.glider)s.flight*=1.38
      if(s.legend)flow.takeoff(s,kind,accelerate,emit)
      s.air=s.flight=Math.min(s.flight,3.3)
      emit(kind,{ramp:s.ramp})
    }
    for(const key of ['ignition','rush','shield','cool','crash','land'])s[key]=Math.max(0,s[key]-dt)
    if(s.air>0){
      if(s.legend)flow.updraft(s,emit)
      s.air=Math.max(0,s.air-dt*s.timeScale*(s.flow?.airbrake?1.52:1))
      free.update(s,held,dt)
      if(!s.air){
        const result=free.land(s),bonus=result.bonus*(s.prism||1)
        s.prism=0
        s.points+=bonus;s.land=.26;emit('land',{...result,bonus,trick:s.trick,quality:Math.abs(s.lean)>.84?'rough':s.flight>1.3?'heavy':'land'})
        if(result.signature)emit('signature',{name:result.signature+' · +'+bonus})
        s.trick='';s.rotation=0
      }
    }
    if(C.mountain)jump=edges.controls(s,jump,held,brake,emit,dt)
    if(pivot&&!s.crash){
      if(!s.air)launch('jump')
      free.pivot(s,dir,emit)
    }
    if(jump&&!s.crash){
      if(!s.air)launch('jump')
      else free.act(s,dir,emit)
    }
    s.wobble=Math.sign(s.wobble)*Math.max(0,Math.abs(s.wobble)-dt)
    const tile=C.tiles.find(p=>p.start<=s.d&&s.d<p.stop&&Math.abs(p.x-s.x)<=p.w)
    const ground=courses.surface(tile,s.x,s.classic)
    if(!s.air&&ground!==s.ground){
      s.ground=ground;s.standing=0
      if(tile)emit(ground)
    }
    if(!s.air){
      s.standing+=dt
      if(ground==='spring'&&!s.land)launch('jump')
      if(ground==='candy'&&s.standing>.68){s.hearts=Math.min(3,s.hearts+1);emit('gem');s.standing=0}
      if(ground==='volcano'&&s.standing>.96){hurt();emit('collapse');s.standing=0}
    }
    const [pace,grip]=courses.snow[s.ground]
    s.smooth=ease(s.smooth,!s.air&&Math.abs(dir)>.13&&Math.abs(dir-s.lean)<.22?1:0,3)
    // Timed sprints prevent winning the short race or escape simply by holding Up.
    const sprint=s.id==='race'||s.id==='escape'||s.id==='chase'
    if(sprint){
      s.stamina??=1.75
      if(!accelerate)s.stamina=Math.min(1.75,s.stamina+dt*.43)
    }
    const tuck=(!sprint||s.stamina>0)&&!!accelerate&&s.id!=='tour'&&!s.braking&&!s.charge&&!s.air&&!s.crash
    if(tuck&&!s.tucking)emit('tuck')
    if(tuck&&sprint)s.stamina=Math.max(0,s.stamina-dt)
    s.tucking=tuck
    const f=s.flow
    if(s.legend)flow.move(s,accelerate,emit)
    else burst.update(s,accelerate,emit)
    const target=6*s.smooth+(82+Math.min(38,s.d*.009))*(s.air?1:pace)*(s.rush||s.powers.rocket||s.super?1.39:1)
    const power=s.crash?0:bound(dir)
    if(!s.air&&s.lean*power<-.56){if(s.lean*power<-.88)s.speed*=.95;emit('reverse')}
    if(!s.air&&Math.abs(s.lean)>.85&&!power)emit('brake')
    s.lean=ease(s.lean,power,s.air?8:28)
    if(C.mountain)rivals.activate(s,power,emit)
    if(C.mountain)edges.steer(s,power,emit,dt)
    const turn=C.mountain?(s.braking?1.4:Math.max(.68,1.1-(s.speed-80)*.003)):1
    const edge=turn*(f?.turn||1)*(s.air?s.lean:.45*power+.55*s.lean)*(1.97-.0039*s.speed)
    s.v=ease(s.v,edge,s.air?5:20*grip*(f?.grip||1))
    s.x=bound(s.x+s.v*dt)
    if(Math.abs(s.x)===1&&s.x*s.v>0)s.v=0
    const drag=Math.abs(edge-s.v)*9+Math.abs(s.lean)*3
    const boostFactor=(f?f.rush:s.aurora?1.5:0)||(tuck?1.28:1)
    const cruising=Math.min(C.mountain?212:176,target*(C.mountain?.grade||1)*(f?.pace||1)*boostFactor-drag)
    s.speed=ease(s.speed,s.crash?37:s.braking?40:cruising,f?.airbrake?4.8:s.air?.6:3.4)
    s.d+=(s.id==='tour'?100:s.speed)*dt*s.timeScale
    C.extend(s.d)
    if(s.legend&&C.mountain.current)flow.ride(s,emit)
    if(C.mountain)hills.update(s,emit,hurt,launch)
    team.update(s,emit,dt)
    for(const o of C.objects){
      if(o.e)encounters.move(s,o,emit)
      if(o.hazard)events.move(s,o)
      if(o.type==='discovery'&&!o.hit){
        o.base??=o.x
        if(o.find===2||o.find===3)o.x=o.base+.18*Math.sin(s.worldTime*3)
      }
      if(o.kind==='moving'&&!s.powers.freeze)o.x=.48*Math.sin(s.worldTime*2.25)
      if(!o.hit&&o.d>=s.d&&!o.warned&&o.type==='ramp'&&o.d-s.d<s.speed*.34&&Math.abs(s.x-o.x)<.35){o.warned=true;emit('launchPad')}
      if(o.hit||s.d<o.d)continue
      o.hit=s.time
      const gap=Math.abs(s.x-o.x),side=Math.sign(s.x-o.x)||1
      if(o.type==='gap'&&f?.rail){emit('clear',{name:'Rail crossing'});continue}
      if(C.mountain)hills.contact(s,o,gap,emit,hurt,launch)
      if(o.hazard)events.contact(s,o,gap,emit,hurt)
      if(o.type==='discovery')worlds.interact(s,o,gap,emit,launch)
      if(o.type==='fork'){s.branch=s.x>0?'Summit':'Valley';emit('branch',{label:s.branch})}
      if(o.lane&&o.lane!==s.branch)continue
      if(o.type==='power'&&gap<.26){
        const power=magic.grant(s,o.power)
        if(power){o.gone=true;emit('power',{power})}
      }
      if(o.type==='coin'&&(gap<Math.max(s.legend?.radius||0,s.aurora?.47:.175)||s.magnet)){
        o.gone=true;s.coins++;s.streak++
        const value=(s.powers.double?2:1)*(s.ground==='hot'?20:10)+(s.streak%20===0?500:s.streak%10===0?150:s.streak%5===0?50:0)
        const deep=!s.classic&&!s.air&&s.ground==='powder'
        const payout=value*(deep?2:1)*(s.aurora?2:1)*(1+(C.mountain?.current?.rank||0))
        s.points+=payout;emit('coin',{n:s.coins,chain:s.streak,powder:deep,value:payout,magnet:s.magnet})
      }else if(o.type==='coin'){s.streak=0}
      if(o.type==='giant'&&gap<.3){o.gone=true;s.points+=250;emit('giant')}
      if(o.type==='fence'&&!s.immune&&gap<.32&&!s.air){o.gone=true;emit('fence',{x:o.x});s.speed*=.82
      }
      if(o.type==='gem'&&gap<.18){o.gone=true;s.points+=100;emit('crystal',{name:'Crystal +100'})}
      if(o.type==='edge'&&gap<=.105&&!s.crash&&s.hearts){
        o.gone=true
        if(o.alternate)s.edgePass=o.d
        if(o.heart&&s.hearts<3&&s.id!=='chill'){
          s.hearts++;s.restored++
          emit('recoverHeart',{name:'Heart restored!'})
        }else{
          s.carrying=true
          emit('crown',{name:'Crown! Find the gate'})
        }
      }
      if(o.type==='bonus'&&gap<.26&&(s.air||s.sky>s.d)){o.gone=true;s.points+=300;emit('bonus')}
      if(o.type==='ramp'&&gap<.29){
        if(!s.air)launch(o.big?'big':'ramp',o)
        else if(C.mountain?.current?.k===14&&s.air<.68&&(s.fastApproach||accelerate)){
          // A fast approach can still be descending from the previous launch.
          const extra=.68-s.air
          s.flight+=extra;s.air+=extra;emit('skyLift',{name:'Updraft!'})
        }
      }
      if(o.type==='gate'){
        if(s.edgePass===o.d)continue
        const short=o.shortcut!=null&&Math.abs(s.x-o.shortcut)<.18
        if(Math.abs(gap-o.w)<.065){
          o.bend=side;o.pole=s.rush||s.ground==='turbo'?'snap':gap>o.w+.03?'fall':'bend'
          if(o.pole!=='snap'){s.wobble=side*.38;s.v=-side*.45;s.speed*=.92}
          emit('pole',{x:o.x+side*o.w,pole:o.pole})
        }
        if(short||gap<=o.w+.03){
          s.flatReady=true;s.gates++;s.combo++;s.bestChain=Math.max(s.combo,s.bestChain)
          const perfect=gap<=.119
          s.perfects=perfect?s.perfects+1:0
          if(C.mountain)edges.gate(s,perfect,emit)
          if(s.carrying){
            s.carrying=false;s.crowns++
            const prize=perfect?1400:900
            s.points+=prize
            emit('cash',{crown:prize,name:'Crown banked +'+prize})
          }
          s.points+=(s.ground==='hot'?2:1)*(short?250:perfect?100:50)*Math.min(4,1+Math.floor(s.combo/4))
          emit(short?'shortcut':perfect?'perfect':'gate')
          if(++s.chain===3||short){s.chain=0;boost()}
        }else{
          if(C.mountain)C.mountain.carves=0
          s.chain=s.combo=s.perfects=0;emit('miss')
          if(s.carrying){s.carrying=false;emit('dropped',{name:'Missed gate · Crown lost'})}
          if(s.id==='endless')hurt()
        }
      }
      if(o.type==='tree'){
        const clear=s.sky>s.d||s.air>.06&&s.flight-s.air>.06
        if(gap<=.14){
          if(s.powers.ghost)continue
          if(clear){s.flatReady=true;s.points+=80;emit('clear')}
          else if(s.aurora||s.rush||s.super||s.ground==='turbo'){
            s.smashes=s.time-s.smashTime<1.2?s.smashes+1:1;s.smashTime=s.time
            o.gone=true;s.points+=75*s.smashes;emit('smash',{x:o.x,count:s.smashes})
          }else if(!s.shield&&magic.block(s,emit)){o.bump=side}
          else if(!s.shield&&s.speed<72){
            o.bump=side;s.v=side*2;s.wobble=.35*side;s.speed*=.7;emit('bump',{x:o.x})
          }else if(!s.shield){
            o.bump=side;hurt();s.speed*=.39;s.stop=.042;s.crash=.66;s.v=side*2.7
            emit('crash',{x:o.x})
          }
        }else if(gap<.245&&!clear){
          o.bump=side;s.points+=40;emit('brush',{x:o.x})
        }
      }
    }
    if(!s.started&&!s.first.escaped&&s.d>=C.alarm){s.started=true;s.pressure=.36;emit('alarm',C.show===4?{name:'Yeti!'}:{})}
    if(s.started&&s.id==='tour')s.pressure=.4+.31*Math.sin((s.d-5500)/1000*Math.PI)
    else if(s.started){
      s.pressure=Math.max(.075,s.pressure+dt*(Math.min(120,94+s.d*.009)-s.speed)/85)
      if(s.pressure>=1){if(magic.block(s,emit))s.pressure=.2;else s.outcome=C.show===4?'Caught by the yeti!':'Snowed in!'}
    }
    if(!s.outcome)events.update(s,emit)
    if(!s.outcome)modes.update(s,emit)
    if(!s.outcome&&s.d>=C.end)s.outcome=s.failed?'Challenge missed':C.show===4?'Yeti escaped!':s.started?'Avalanche escaped!':'Finish!'
    if(vault)hills.journey.track(s)
    if(vault)stakes.update(s,emit,hills.sample(C.mountain.current,s.d))
    if(C.mountain)rivals.update(s,emit,hills.sample)
    if(s.legend){
      flow.after(s,emit)
      legend().after(s,emit,hurt,launch)
      if(s.outcome&&s.failed){
        stakes.settle(s,emit,false,true)
        if(s.legend.bet){vault.lost+=s.legend.bet.value;delete s.legend.bet}
      }
    }
    if(s.outcome)emit((s.d>=C.end||!!modes.limit(s.id))&&s.hearts&&!s.failed?'win':'lose')
    if(s.events.length)loot.record(s)
    s.score=modes.score(s)
    if(s.tick%120===0){
      C.objects.splice(0,C.objects.length,...C.objects.filter(o=>o.d>s.d-125))
      C.tiles.splice(0,C.tiles.length,...C.tiles.filter(o=>o.stop>s.d-125))
    }
  }
  return {create,step,dt}
})()
if(typeof module!=='undefined')module.exports=Ski
