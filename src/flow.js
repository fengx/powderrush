// Legend runs replace the single Aurora timer with three independent skill meters.
// All state travels with the run (including a ghost), never with the renderer.
const Flow=(()=>{
 const hill=typeof module==='undefined'?Mountain:require('./mountain')
 const styles=['Inferno','Phantom','Tempest','Supernova']
 const colors={Inferno:'#ff7535',Phantom:'#46eaff',Tempest:'#cf8bff',Supernova:'#ffdb47'}
 function init(s){
   s.flow={switch:false,switchChain:0,switchPoints:0,switchBest:0,mode:'',mastered:0,charge:[0,0,0],held:0,draft:0,rest:0,active:0}
   s.aurora=s.extensions=0
 }
 function hud(s){
   const f=s.flow
   if(!f)return {text:'↑ Inferno',ratio:0,color:colors.Inferno}
   if(f.mode)return {text:f.mode+' '+Math.ceil(s.aurora/120)+'s',ratio:s.aurora/f.active,color:colors[f.mode]}
   const c=f.charge,k=c.indexOf(Math.max(...c)),name=styles[k]
   return {text:f.rest?'Rest '+Math.ceil(f.rest/120)+'s':c[k]?name+' '+Math.floor(100*c[k]/360)+'%':'↑ Inferno',
     ratio:f.rest?1-f.rest/240:c[k]/360,color:colors[name]}
 }
 function add(s,k,value){
   const f=s.flow
   if(f.mode===styles[k]||f.mode==='Supernova'||s.crash)return
   f.charge[k]=Math.min(360,f.charge[k]+value*(s.legend.charge||1))
 }
 function activate(s,i,emit){
   const f=s.flow
   if(i<3){
     f.charge[i]=0
     f.mastered|=1<<i
     if(f.mastered===7&&!f.nova)f.pending=true
   }else{f.nova=true;f.pending=false}
   f.mode=styles[i];f.active=s.aurora=i===3?960:480
   f.guard=i===1
   s.bursts=(s.bursts||0)+1
   emit('aurora',{mode:f.mode,name:f.mode+' · ×2 coins'})
 }
 function stop(s){
   const f=s.flow
   if(!f.mode)return
   s.aurora=0;f.mode='';f.guard=false;f.rest=240
 }
 function shield(s,emit){
   if(!s.flow.guard)return false
   s.flow.guard=false;s.shield=1.1;emit('blocked')
   return true
 }
 function terrain(s,q){
   if(!q?.ready||q.flowReady)return
   q.flowReady=true
   const i=Math.floor(q.start/hill.span)
   if(i%3===2)return
   if(q.k===8)q.rail=true
   // The exit straight is clear of mandatory jumps, ice and speed checks.
   if([2,9,12].includes(q.k))return
   const kind=['hot','cosmic','turbo','sticky','powder','ice'][(q.k+s.seed+i)%6]
   const center=hill.sample(q,q.start+853).x
   s.course.mountain.api.tile(kind,q.start+735,q.start+975,center,.31)
 }
 function skill(s,emit,key,name,value=0){
   s.points+=value
   emit('skill',{skill:key,name:name+(value?' +'+value:'')})
 }
 function before(s,emit,dir,brake,up){
   const f=s.flow,q=s.course.mountain.current
   terrain(s,q)
   if(f.rest)f.rest--
   if(f.mode&&(!s.aurora||s.crash||!--s.aurora||brake&&!s.air&&f.mode==='Inferno'))stop(s)
   if(f.pending&&!f.mode&&!s.crash)activate(s,3,emit)
   if(f.mode==='Supernova'){s.super=s.magnet=s.immune=true}
   if(f.mode==='Phantom'&&s.tick<f.focus)s.timeScale*=.74
   f.airbrake=!!(brake&&s.air&&s.trick!=='pivot')
   if(f.airbrake&&!f.airbraked){skill(s,emit,'airbrake','Air brake');f.airbraked=true}
   if(!s.air)f.airbraked=false
   if(s.air||s.crash){f.held=0;return}
   if(brake&&Math.abs(dir)>.6){
     if(!f.sliding&&s.speed>82)skill(s,emit,'slide','Power slide')
     f.sliding=true
   }else f.sliding=false
   if(f.held>=32&&f.held<=94&&s.speed>=78&&!brake&&Math.abs(s.x)<.96){
     if(dir*f.side<-.4){
       skill(s,emit,'carve','Edge switch',100);add(s,1,60)
       f.surge=s.tick+42
     }else if(Math.abs(dir)<.14){
       skill(s,emit,'sling','Slingshot',60);f.surge=s.tick+60
     }
   }
   if(!brake&&Math.abs(dir)>.5){
     if(f.side!==Math.sign(dir))f.held=0
     f.side=Math.sign(dir);f.held++
   }else f.held=0
   if(f.rebound>=s.tick&&dir*s.v>.28){f.rebound=0;s.wobble=0;f.surge=s.tick+70;skill(s,emit,'rebound','Rebound',110)}
   if(!up)f.charge[0]=0
   // Drafting requires a sustained line behind a live opponent, once per duel.
   const r=q?.race
   if(r?.start&&!r.done&&!r.slip&&r.lead>0&&r.lead<96&&Math.abs(s.x-r.pos)<.155){
     if(++f.draft===48){r.slip=true;f.surge=s.tick+130;skill(s,emit,'draft','Slipstream',150)}
   }else f.draft=0
 }
 // Automatic kickers can otherwise force a late landing on a gap. Only assist if
 // the next jump window is too short, never extend manual jumps or air brakes.
 function updraft(s,emit){
   const f=s.flow
   if(!s.ramp||f.airbrake||f.airbraked||s.air>.13||f.lifted)return
   const gap=s.course.objects.find(o=>o.type==='gap'&&!o.hit&&o.d>=s.d&&o.d-s.d<s.speed*(s.air+.13))
   if(!gap)return
   f.lifted=true;s.air+=.28;s.flight+=.28
   emit('skyLift',{name:'Updraft!'})
 }
 function takeoff(s,kind,up,emit){
   const f=s.flow
   f.rail=f.wall=f.lifted=false
   if(kind!=='jump'&&up){s.flight*=1.10;skill(s,emit,'tail','Tail press')}
   if(f.mode==='Tempest'||f.mode==='Supernova')s.flight*=1.23
   if(kind==='jump'&&s.ground==='cosmic')s.flight*=1.47
   s.flight*=s.legend.airtime||1
   // Avoid forced launches that carry a skier under a low ceiling.
   const q=s.course.mountain.current
   if(kind!=='jump'&&[7,9].includes(q?.k)&&s.d<q.start+645)
     s.flight=Math.min(s.flight,Math.max(.3,(q.start+645-s.d)/212-.09))
 }
 function move(s,up,emit){
   const f=s.flow
   if(!up)f.charge[0]=0
   if(s.tucking&&!f.rest)add(s,0,s.ground==='powder'||s.ground==='hot'?2:1)
   if(!s.aurora&&!f.rest&&!s.crash&&!s.braking){
     const k=f.charge.indexOf(360)
     if(k>=0)activate(s,k,emit)
   }
   const ice=s.ground==='ice'&&!s.air
   const melt=ice&&f.mode==='Inferno'
   if(melt&&!f.melting)skill(s,emit,'melt','Steam boost')
   f.melting=melt
   f.grip=(s.legend.grip||1)*(melt?3:f.sliding?1.55:1)
   f.turn=(s.legend.turn||1)*(f.mode==='Phantom'?1.26:f.mode==='Inferno'?.9:s.air&&f.mode==='Tempest'?1.35:1)
   if(f.switch&&!s.air&&!s.braking){
     // Keep left and right intuitive. The price of skiing switch is a
     // longer edge change, not reversed controls or random steering.
     f.grip*=.68;f.turn*=.93
   }
   f.pace=(s.legend.speed||1)*(f.airbrake?.57:f.surge>s.tick?1.28:melt?1.22:1)
   f.rush=f.mode==='Inferno'?1.55:f.mode==='Supernova'?1.5:0
 }
 function ride(s,emit){
   const q=s.course.mountain.current,f=s.flow,t=s.d-q.start
   if(q.rail&&t>=515&&t<=695&&!s.air&&!s.crash){
     const x=hill.sample(q,s.d).x
     if(!f.rail&&t<=606&&s.land>.20&&Math.abs(s.x-x)<.135){
       f.rail=true;skill(s,emit,'rail','Rail grind',420);add(s,2,120)
     }
     if(f.rail){s.x=x;s.v=0;s.speed=Math.min(212,s.speed+.5)}
   }else f.rail=false
   if(q.k===11&&t>=80&&t<970&&!s.air&&!s.crash&&s.braking&&Math.abs(s.x-hill.sample(q,s.d).x)>.47){
     if(!q.wallRidden){q.wallRidden=true;skill(s,emit,'wall','Wall ride',190);add(s,2,75)}
     f.wall=true
     s.x=hill.sample(q,s.d).x+.528*Math.sign(s.x)
     s.speed=Math.max(s.speed,95)
   }else f.wall=false
 }
 function switchEvent(s,e,emit){
   const f=s.flow
   if(e.type==='land'&&e.trick==='pivot'&&e.grade!=='crash'){
     f.switch=!f.switch
     if(f.switch){
       emit('switchOn',{name:'Switch · Gates +150 / +300'})
     }else{
       const value=Math.min(f.switchChain,6)*250
       if(f.switchChain>=3)f.surge=s.tick+144
       f.switchChain=0
       s.points+=value;f.switchPoints+=value
       emit('switchCash',{value,name:value?'Forward +'+value:'Forward'})
     }
     return
   }
   if(!f.switch)return
   if(e.type==='miss'||e.type==='crash'||e.type==='land'&&e.grade==='crash'){
     if(f.switchChain)emit('switchDrop',{name:'Switch streak lost'})
     f.switchChain=0
     if(e.type!=='miss')f.switch=false
   }else if((e.type==='perfect'||e.type==='gate'||e.type==='shortcut')&&!s.crash){
     const value=e.type==='perfect'?300:150
     f.switchBest=Math.max(f.switchBest,++f.switchChain)
     s.points+=value;f.switchPoints+=value
     emit('switchGate',{value,chain:f.switchChain,name:'Switch ×'+f.switchChain+' +'+value})
   }
 }
 function after(s,emit){
   const f=s.flow
   for(const e of s.events){
     if(s.legend.plus)switchEvent(s,e,emit)
     if(e.type==='pole'||e.type==='bump')f.rebound=s.tick+34
     if(e.type==='perfect')add(s,1,90)
     if(e.type==='skim'||e.type==='carve'){add(s,1,90);f.focus=s.tick+40}
     if(e.type==='land'&&e.bonus&&e.trick){
       add(s,2,e.grade==='perfect'?180:90)
       if(e.grade==='perfect'&&f.mode==='Tempest'){
         skill(s,emit,'chain','Tempest wave',450);f.surge=s.tick+98
         for(const o of s.course.objects)if(!o.hit&&o.type==='tree'&&o.d-s.d<75){o.gone=o.hit=true;emit('smash',{x:o.x,count:1})}
       }
     }
   }
   if(s.crash){stop(s);f.charge[0]=0;f.switch=false;f.switchChain=0}
 }
 return {colors,init,hud,before,move,ride,shield,takeoff,updraft,after}
})()
if(typeof module!=='undefined')module.exports=Flow
