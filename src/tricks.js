// The fourth control sample is a held action. A tap always completes one assisted trick.
const Freestyle=(()=>{
 // Move identity is independent of accessories. All three riders are free.
 const crew={
   nova:{name:'Nova',move:'Solar grab',setup:'flip',cue:'Straight',kit:{suit:'#ff482c',pack:'#098fac',scarf:'#ffce19',accent:'#ffb500'}},
   pip:{name:'Pip',move:'Fox kick',setup:'backflip',cue:'Right',kit:{suit:'#04ab94',pack:'#382564',helmet:'#ff862e',crest:'fox',scarf:'#ff5289',lens:'#b0ffff',accent:'#25ecc2'}},
   lux:{name:'Lux',move:'Orbit cross',setup:'spin',cue:'Left',kit:{suit:'#8056ef',pack:'#362779',helmet:'#5338c0',crest:'comet',scarf:'#53e5ff',lens:'#ff8ed4',accent:'#a988ff'}}
 }
 const ramps={
  bump:[.62,'Bump','#98cde6'],blue:[1.01,'Kicker','#177cd6'],wood:[1.62,'Timber','#ab6737'],
  yellow:[1.24,'Long jump','#f49400'],ice:[1.12,'Glacier','#16a6ba'],big:[1.44,'Big air','#454ce7'],
  curve:[1.32,'Bank','#e15239'],hidden:[1.9,'Sky path','#832ab4'],moving:[1.55,'Slider','#099678']
 }
 const tricks={pivot:125,hop:25,grab:75,flip:150,backflip:175,spin:200,cross:250,double:450,helicopter:600,triple:900}
 const names={pivot:'180°',hop:'Hop',grab:'Grab',flip:'Front flip',backflip:'Backflip',spin:'360',cross:'Crossed skis',double:'Double flip',helicopter:'Helicopter',triple:'Triple flip'}
 function takeoff(s,o){
   const k=o?.kind||(o?.big?'big':o?'blue':null)
   s.signature=null;s.ramp=k;s.flight=(k?ramps[k][0]:.76)*(s.ground==='cosmic'?1.47:1)
   s.air=s.flight;s.trick='';s.rotation=0;s.chainTricks=[];s.turns=0;s.late=false;s.prepared=false
   if(k==='yellow')s.speed=Math.min(176,s.speed+57)
   if(k==='curve')s.v=-Math.sign(o.x||-1)*1.75
   if(k==='hidden')s.sky=s.d+154
   if(k==='ice')s.v*=1.45
 }
 function pivot(s,dir,emit){
   if(!s.legend?.plus||!s.air||s.trick||s.air<.30){
     emit('pivotLate',{name:'180° · Try on takeoff'})
     return
   }
   s.trick='pivot';s.chainTricks.push('pivot')
   s.turnTime=s.air;s.prepared=true
   s.flow.pivotDir=Math.sign(dir||s.lean||1)
   emit('pivot',{name:s.flow.switch?'180° · Forward':'180° · Switch'})
 }
 function act(s,dir,emit){
   if(s.trick==='pivot')return
   if((!s.ramp&&s.trick)||s.chainTricks.length>=3)return
   if(s.air<.26){s.late=true;return}
   if(s.trick&&s.turns<.84)return
   const t=dir<-.1?'spin':dir>.35?'backflip':'flip'
   s.trick=s.chainTricks.length?(s.chainTricks.length===1?'grab':'cross'):t
   const rider=crew[s.rider]
   if(s.ramp&&rider&&s.chainTricks.length===1&&s.chainTricks[0]===rider.setup&&s.turns>=.96){
     s.signature=rider.move
   }
   s.chainTricks.push(s.trick);s.turns=s.rotation=0;s.turnTime=s.air;s.prepared=false
   emit(s.trick==='spin'?'spin':'flip',{name:s.signature&&s.trick==='grab'?s.signature:names[s.trick]})
 }
 function update(s,held,dt){
   if(!s.trick)return
   // The skis follow a half turn with an eased takeoff and landing.
   // Use remaining flight time so that air brakes shorten the move cleanly.
   if(s.trick==='pivot'){
     const duration=Math.min(.58,s.turnTime)
     const q=Math.max(0,Math.min(1,Math.max((s.turnTime-s.air)/duration,1-s.air/duration)))
     s.turns=q*q*(3-2*q)
     s.rotation=s.turns*.5
     return
   }
   const rate=s.assist?2.6:2.25
   if(!held)s.prepared=true
   if(['grab','cross'].includes(s.trick)){
     s.turns=Math.min(1,s.turns+dt*4);return
   }
   if(s.assist){
     const limit=s.ramp&&held?Math.min(3,Math.max(1,Math.floor(s.turnTime*rate+.07))):Math.max(1,Math.round(s.turns))
     s.turns=Math.min(limit,s.turns+dt*Math.max(rate,1/s.turnTime))
   }else if(held)s.turns=Math.min(3,s.turns+dt*rate)
   else s.turns+=Math.sign(Math.round(s.turns)-s.turns)*Math.min(.65*dt,Math.abs(Math.round(s.turns)-s.turns))
   s.rotation=s.turns
 }
 function land(s){
   const error=s.assist?0:Math.abs(s.turns-Math.round(s.turns))
   const incomplete=s.trick&&!['grab','cross'].includes(s.trick)&&s.turns<.62
   const grade=s.late||incomplete||error>.38?'crash':error>.26?'unstable':error>.14||Math.abs(s.lean)>.91?'rough':
     (s.trick&&s.prepared&&Math.abs(s.lean)<.44&&error<.055)?'perfect':'clean'
   let name=s.trick||'hop'
   if(s.turns>=1.8&&!['grab','cross'].includes(name))name=name==='spin'?'helicopter':s.turns>=2.8?'triple':'double'
   const moves=[...s.chainTricks.slice(0,-1),name]
   let score=moves.reduce((v,k)=>v+tricks[k],0)
   if(s.course?.mountain&&s.ramp){
     const premium={backflip:25,double:200,helicopter:300,triple:600}
     score+=premium[name]||0
     if(s.signature&&grade==='perfect')score=Math.max(score,1025)
   }
   if(grade==='perfect'){score=Math.max(moves.length>1?750:0,score)*2;s.speed=Math.min(s.course?.mountain?212:176,s.speed+19)}
   if(grade==='rough'){score=Math.floor(score*.5);s.speed*=.82}
   if(grade==='unstable'){s.wobble=.42;score=0}
   if(grade==='crash'){s.crash=.66;s.speed*=.5;score=0}
   if(!s.ramp){
     // Only a new obstacle, gate or launch can refresh flat-ground points.
     if(!s.flatReady||!s.trick)score=0
     else score=Math.min(50,score)
     s.flatReady=false
   }
   // A clean trick starting backwards gets half again. The hop itself
   // doesn't multiply and ordinary flat-ground anti-spam still applies.
   if(s.flow?.switch&&s.trick&&s.trick!=='pivot'&&score)score+=Math.floor(score*.5)
   const signature=s.signature&&grade==='perfect'&&s.ramp&&!['race','frenzy'].includes(s.id)?s.signature:null
   if(signature){score+=450;s.specials=(s.specials||0)+1}
   s.ramp=null;s.signature=null
   return {grade,signature,bonus:score,name:moves.map(k=>names[k]).join(' + '),moves}
 }
 return {crew,ramps,tricks,names,takeoff,act,pivot,update,land}
})()
if(typeof module!=='undefined')module.exports=Freestyle

// Joint targets: crouch, arms out, ski spread, torso twist and head angle.
const poses={
 glide:[0,0,0,0,0], skate:[4,.28,.18,.08,0], carveL:[9,.24,.06,-.2,-.24],carveR:[9,.24,.06,.2,.24],
 tuck:[20,-.5,-.06,0,-.08],brake:[28,-.35,.39,0,-.21],look:[4,.16,0,.18,.65],goggles:[0,1.3,0,0,-.2],
 plant:[8,-.35,.12,.08,-.22],load:[21,-.1,.18,0,.2],launch:[-9,1,.32,0,-.15],fly:[-2,.46,.4,0,.2],
 grab:[19,-.8,.53,.3,-.25],cross:[9,.88,-.87,0,-.12],flip:[24,-.43,.2,0,.24],backflip:[13,.92,.1,0,-.25],
 pivot:[9,.85,.08,.1,.2],spin:[7,1,.24,.1,.2],flail:[1,1.23,.7,.25,.45],prepare:[2,.25,.18,0,.07],land:[22,-.4,0,0,.26],
 celebrate:[-8,1.78,.16,0,-.1],surprise:[-4,.94,.37,0,.2],panic:[3,1.33,.19,-.16,-.27],
 dizzy:[12,.24,.2,.4,-.45],shake:[8,.65,.13,-.17,.3],recover:[10,.47,.12,0,.17],
 buried:[32,1.42,.19,.6,.6],record:[-9,1.94,.18,.15,-.18],extreme:[24,-.64,-.1,0,-.15]
}
function poseFor(s){
 const t=s.time, idle=t%8
 const recent=(k,span)=>t-(s.last[k]??-10)<span
 const state=s.braking?'brake':s.charge?'load':s.outcome?(s.record?'record':s.outcome==='Snowed in!'?'buried':s.hearts?'celebrate':'dizzy'):
 s.crash>.46?'flail':s.crash>.18?'dizzy':s.crash?'recover':
 s.air?(s.late?'panic':s.air<.14?'prepare':s.trick||(s.flight-s.air<.14?'launch':'fly')):
 s.land?'land':s.wobble?'shake':recent('alarm',.48)?'panic':recent('launchPad',.28)?'load':
 recent('brush',.28)?'surprise':recent('brake',.15)?'brake':recent('pass',.36)?'look':
 s.tucking?'tuck':s.speed>139?'extreme':s.rush||s.speed>112?'tuck':Math.abs(s.lean)>.34?(s.lean<0?'carveL':'carveR'):
 t<.32?'plant':t<.8?'skate':idle>7.54?'goggles':'glide'
 let [crouch,arms,spread,twist,head]=poses[state]
 if(s.signature&&state==='grab'){
   if(s.rider==='pip'){spread=1.2;arms=1.38;twist=.25;crouch=-6}
   if(s.rider==='lux'){spread=-1.06;arms=1.65;twist=-.27;crouch=6}
   if(s.rider==='nova'){spread=.62;arms=-.95;twist=.44;crouch=28}
 }
 const flow=s.flow
 if(flow&&!s.crash&&!s.trick){
   if(flow.rail){arms=1.07;spread=.06;twist=.42;crouch=11}
   if(flow.airbrake){arms=1.25;spread=.85;twist=0;crouch=-6}
   if(flow.wall){arms=.88;twist=.36*Math.sign(s.x);crouch=18}
 }
 if(flow?.switch&&!s.air&&!s.crash&&!s.outcome){
   const look=(s.lean<-.13?-1:s.lean>.13?1:flow.pivotDir||1)
   twist-=look*.16;head+=look*.27;arms+=.20;spread+=.045
 }
 const elapsed=s.flight-s.air
 const preload=s.air&&!s.ramp&&elapsed<.1?Math.sin(pi*elapsed/.1):0
 const lip=s.charge?Math.min(1,s.charge/.65):state==='load'?Math.min(1,(s.time-s.last.launchPad)/.22):0
 const impact=s.land?Math.sin(Math.PI*(1-s.land/.26)**.66):0
 const edge=s.air||s.crash?0:s.braking?(s.lean<0?-1:1):s.lean
 const kick=state==='skate'?Math.sin(t*13)*7:0
 const flex=['flail','dizzy','shake','skate','panic'].includes(state)?Math.sin(t*27)*.36:0
 return {state,edge,kick,flow,switchYaw:s.trick==='pivot'?s.turns*flow.pivotDir*pi:0,tuck:crouch*(state==='land'?impact:state==='load'?lip:1)+preload*32,
  arms:arms+flex-impact*.56-preload*1.25,
  spread,twist:twist+flex,head:head-flex,pace:s.speed}
}
