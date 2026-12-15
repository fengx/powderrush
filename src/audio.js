// Music and effects share an audio clock. Looped stems never depend on animation frames.
const AudioEngine=(()=>{
  let ctx,master,score,fx,duck,ambience,echo,bank,playing=false,enabled=true
  let scene='home',lastMix=-1,latest,coinVoice='glass',audioError=''
  const levels={music:68,effects:82},stems={},beds={},voices=new Set(),last=new Map()
  const clampPan=x=>Math.min(1,Math.max(-1,x))
  try{
    for(const k of Object.keys(levels)){
      const n=localStorage.getItem('rush.'+k)
      if(n!==null&&Number.isFinite(+n))levels[k]=Math.min(100,Math.max(0,+n))
    }
    if(localStorage.getItem('rush.voice')==='brass')coinVoice='brass'
  }catch{}
  function gain(parent,level=0){
    const node=ctx.createGain();node.gain.value=level;node.connect(parent);return node
  }
  function ramp(node,value,t=.045){
    if(!node||Math.abs(node.goal-value)<.002)return
    node.goal=value
    node.gain.setTargetAtTime(value,ctx.currentTime,t)
  }
  async function decode(str){
    const raw=atob(str),bytes=new Uint8Array(raw.length)
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
    return decoder.decodeAudioData(bytes.buffer)
  }
  let decoder
  const ready=(async()=>{
    try{
      decoder=new OfflineAudioContext(2,1,32000)
      bank=await decode(SampleData)
      for(const [key,data] of Object.entries(ScoreData)){
        stems[key]={buffer:await decode(data)}
      }
      decoder=null
      begin()
    }catch(err){audioError=String(err);console.warn('Audio unavailable',err)}
  })()
  function unlock(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext({latencyHint:'interactive'})
      const limit=ctx.createDynamicsCompressor()
      limit.threshold.value=-9;limit.knee.value=7;limit.ratio.value=6;limit.attack.value=.003;limit.release.value=.16
      const output=gain(ctx.destination,.78);limit.connect(output)
      master=gain(limit,0);score=gain(master);fx=gain(master);duck=gain(score,1)
      ambience=gain(fx)
      const delay=ctx.createDelay(.4)
      delay.delayTime.value=.17578;delay.connect(fx)
      echo=gain(delay,.19)
    }
    if(ctx.state==='suspended'||ctx.state==='interrupted')ctx.resume().catch(()=>{})
    volume();begin()
  }
  // WebKit versions that leave MP3 encoder padding intact need an offset.
  const pad=(buf,length)=>buf.duration>length+.038?1105/32000:0
  function begin(){
    if(!ctx||!bank||playing||Object.keys(stems).length!==8)return
    playing=true
    const now=ctx.currentTime+.025
    for(const entry of Object.values(stems)){
      const node=ctx.createBufferSource()
      node.buffer=entry.buffer;node.loop=true
      node.loopStart=pad(entry.buffer,15);node.loopEnd=node.loopStart+15
      entry.channel=gain(duck);node.connect(entry.channel)
      node.start(now,node.loopStart)
    }
    for(const key of ['hiss','edge','wind','rumble','avalanche']){
      const node=ctx.createBufferSource(),ch=gain(ambience),pan=ctx.createStereoPanner()
      node.buffer=bank;node.loop=true
      const [offset,len]=SampleMap[key]
      node.loopStart=offset+bankPad();node.loopEnd=node.loopStart+len
      node.connect(pan).connect(ch);node.start(now,node.loopStart)
      beds[key]={node,ch,pan}
    }
    arrange(latest)
  }
  function bankPad(){return pad(bank,SampleMap.cascade[0]+SampleMap.cascade[1])}
  function volume(){
    if(!ctx)return
    ramp(master,enabled&&scene!=='pause'&&!document.hidden?1:0,.012)
    ramp(score,.9*(levels.music/100)**1.45)
    ramp(fx,1.09*(levels.effects/100)**1.3)
    ramp(ambience,scene==='play'?1:0)
  }
  function quieter(amount,time){
    const t=ctx.currentTime,g=duck.gain
    g.cancelScheduledValues(t)
    g.setTargetAtTime(amount,t,.012)
    g.setTargetAtTime(1,t+time,.095)
  }
  function sample(name,volume=1,pan=0,rate=1,delay=0,priority=1,wet=false){
    if(!enabled||!bank||!ctx||!levels.effects||!SampleMap[name])return
    const now=ctx.currentTime
    if(voices.size>=22){
      const expendable=[...voices].find(v=>v.priority<priority)
      if(!expendable)return
      expendable.stop();voices.delete(expendable)
    }
    const voice=ctx.createBufferSource(),st=ctx.createStereoPanner()
    const [offset,length]=SampleMap[name]
    st.pan.value=clampPan(pan)
    voice.buffer=bank;voice.playbackRate.value=rate;voice.priority=priority
    const channel=gain(st,volume);voice.connect(channel);st.connect(fx)
    if(wet)st.connect(echo)
    voices.add(voice);voice.onended=()=>voices.delete(voice)
    voice.start(now+delay,offset+bankPad(),length)
  }
  function coin(n,p=0,variant=coinVoice){
    // Leave space for every fifth accent on dense coin lines.
    const dense=ctx.currentTime-(coin.previous??-1)<.14
    coin.previous=ctx.currentTime
    sample(variant+((n-1)%3),dense&&n%5?.46:.69,p,1,0,2,true)
    sample('pick',.15,-p,1.5,.06)
    if(n%20===0){quieter(.42,.48);sample('jackpot',.91,0,1,.09,4,true);sample('crowd',.38,0,1,.26)}
    else if(n%5===0)sample(n%10?'five':'ten',.55,-p,1,.09,2,true)
  }
  function play(e){
    if(!ctx||!bank||!enabled||!levels.effects)return
    const p=(e.x||0)*.74,t=ctx.currentTime
    if(t-(last.get(e.type)??-2)<(e.type==='coin'?.04:.11))return
    last.set(e.type,t)
    const v=.956+Math.random()*.09
    const hit=(key,vol=.8,delay=0,rate=v,pos=p)=>sample(key,vol,pos,rate,delay,2)
    switch(e.type){
      case 'pivot':hit('spin',.74,0,1.21);hit('brush',.44,.07);break
      case 'switchOn':hit('glass0',.59);hit('glass2',.34,.09);break
      case 'switchDrop':case 'pivotLate':hit('miss',.42);break
      case 'switchGate':hit('glass2',.47,0,1.12);break
      case 'switchCash':hit('ten',.76);hit('sky',.44,.06);break
      case 'surf':hit('powder',.64,0,.72);hit('sky',.38,.12);break
      case 'roof':hit('land',.53,0,1.23);hit('brass1',.4,.06);break
      case 'coupling':hit('clatter',.52,0,1.2);hit('glass2',.41,.08);break
      case 'duck':hit('pass',.66,0,.7);break
      case 'bail':hit('skid',.62);hit('miss',.51,.06);break
      case 'surfFinish':case 'trainFinish':hit('woo',.75);hit('ten',.54,.11);break
      case 'skill':{
        const key={rail:'ice',wall:'skid',carve:'chop',slide:'skid',draft:'pass',tail:'launch',sling:'sky',rebound:'snap',airbrake:'brush',chain:'chain',melt:'crack'}[e.skill]
        hit(key,.49)
        if(['rail','chain','carve','rebound'].includes(e.skill))hit('glass1',.43,.065)
        break
      }
      case 'gear':hit('pick',.53);hit('brass1',.32,.06);break
      case 'relic':hit('magnet',.45);hit('treasure',.63,.1);break
      case 'fusion':case 'jackpot':
        quieter(.42,.3);hit('brass0',.52);hit('brass2',.62,.09)
        hit(e.type==='jackpot'?'jackpot':'cosmic',.7,.18);break
      case 'overture':
        quieter(.38,.35)
        hit(['alarm','pass','sky','crack','approach','powder','cosmic','crowd'][e.kind],.85,0,.82)
        hit('brass1',.56,.26,.75,-.6);hit('brass2',.55,.39,.75,.6);break
      case 'seal':hit(['sky','chain','cosmic','ice','gem','powder'][e.kind],.65)
        hit('glass'+Math.min(2,e.level-1),.58,.07);break
      case 'curtain':
        if(!e.won){hit('miss',.52);break}
        quieter(.45,.42);hit('jackpot',.7);hit('crowd',.63,.25)
        if(e.final)hit('record',.68,.47)
        break
      case 'aurora':
        if(e.mode){
          const key={Supernova:'record',Inferno:'ignition',Phantom:'cosmic',Tempest:'boost'}[e.mode]
          hit(key,.68);hit('sky',.5,.16);hit('woo',.41,.34)
          quieter(.46,.29);break
        }
        quieter(.46,.26);hit('sky');hit('jackpot',.62,.09);hit('woo',.5,.28);break
      case 'arc':hit('five',.62);hit('gem',.54,.09);break
      case 'actionCue':hit('approach',.54,0,e.jump?1.1:.88);hit('pick',.38,.085,e.jump?1.55:.65);break
      case 'tuck':hit('sky',.4,0,.8);break
      case 'ability':hit('sky');hit('gem',.64,.09);break
      case 'notice':hit(e.special?'treasure':'crack',.74);hit(e.special?'five':'chop',.52,.16);break
      case 'rope':hit('snap');hit('woo',.6,.15);break
      case 'pulse':quieter(.65,.17);hit('land',.48,0,.56,0);hit('land',.3,.19,.65,0);break
      case 'skim':hit('sky',.52,0,.81+e.level*.12);hit('five',.42,.09);break
      case 'carve':hit('chop');hit('perfect',.64,.06);break
      case 'perfectLaunch':hit('sky');hit('five',.65,.08);break
      case 'crown':hit('giant');hit('five',.6,.09);break
      case 'cash':quieter(.48,.35);hit('jackpot');hit('crowd',.5,.16);break
      case 'dropped':hit('miss',.6);break
      case 'crystal':hit('gem',.7);break
      case 'recoverHeart':hit('gem');hit('treasure',.72,.15);break
      case 'signature':hit('trick');hit('woo',.52,.12);break
      case 'coin':coin(e.chain,p);if(e.magnet&&e.chain%3===1)hit('magnet',.34,.015);break
      case 'discovery':hit(['press','grunt','woo','hey','wind','treasure','crack','gem','snap','launch','hop','five'][e.find]);break
      case 'power':hit('gem',.65,0,1.25);break
      case 'spring':hit('hop');break
      case 'candy':hit('five');break
      case 'sticky':hit('skid',.82,0,.55);break
      case 'volcano':hit('break',.6,0,.57);break
      case 'collapse':hit('crack');break
      case 'rainbow':hit('jackpot');break
      case 'blocked':hit('crack');break
      case 'boost':case 'turbo':case 'hot':
        quieter(.64,.18);hit('ignition',1);hit(e.type==='hot'?'hot':'boost',.95,.04);break
      case 'launchPad':hit('approach',.47);break
      case 'ramp':case 'big':case 'jump':
        hit('press',.8);hit(e.type==='jump'?'hop':e.type==='big'?'sky':'launch',1,.032);break
      case 'spin':case 'flip':hit(e.type,.97,0,v,-.75);hit(e.type,.61,.12,1.25,.75);break
      case 'land':
        quieter(.56,.095);hit(e.quality,1)
        hit('cascade',.56,.045);if(e.bonus)hit('trick',.7,.05,1)
        if(e.quality==='heavy')hit('crowd',.35,.14)
        break
      case 'pole':hit(e.pole==='snap'?'snap':e.pole==='fall'?'slap':'pole');hit('whip',.57,.035);break
      case 'bump':hit('bump',.89);hit('grunt',.52,.05);break
      case 'smash':case 'crash':
        quieter(.28,.4);hit('trunk',1.18);hit('branch',.94,.042);hit('cascade',.78,.18)
        if(e.type==='crash'){hit('grunt',.87,.09);hit('clatter',.95,.19)}
        else{hit('break',.82,.081);if(e.count>1)hit('chain',.78,.15,1)}
        break
      case 'brush':hit('brush');hit('branch',.45,.02);hit('cascade',.33,.11);break
      case 'guide':case 'raceWin':case 'copy':case 'rescue':hit('treasure',.64);break
      case 'draft':hit('boost',.6);break
      case 'challenge':case 'jostle':case 'reaction':case 'closePass':case 'pass':hit('pass');hit(e.x<0?'woo':'hey',.44,.08);break
      case 'hazard':hit('crack');hit('grunt');break
      case 'festival':case 'prize':case 'saved':hit('crowd',.7);break
      case 'warning':case 'alarm':quieter(.47,.52);hit('alarm',.95);hit('alarm',.42,.35,1.5);break
      case 'win':case 'lose':case 'record':
        hit(e.type==='win'?'finish':e.type,.9,0,1)
        if(e.type!=='lose')hit('crowd',.65,.08);break
      case 'bonus':hit('treasure',.86,0,1);break
      case 'fence':hit('fence',1);hit('break',.58,.085);break
      case 'ice':hit('crack',.58);hit('ice',.2);break
      case 'gate':case 'perfect':case 'shortcut':case 'clear':case 'gem':case 'giant':
      case 'miss':case 'cosmic':hit(e.type,.62,0,1);break
      case 'brake':hit('skid',.54);break
      case 'reverse':hit('chop',.65);break
      case 'powder':hit('powder',.66);break
    }
  }
  function arrange(s){
    if(!playing)return
    const menu=scene==='home',end=scene==='end',ride=scene==='play'
    const air=!!s?.air,fast=s?.speed>99,rush=!!(s?.rush||s?.aurora),chase=s?.started||s?.course?.mountain?.vault&&(s.hearts===1||s.course.mountain.vault.mult>=4)
    // Gains follow kit, bass, syncopated keys, pad, hook, bells, arpeggio, chase.
    const mix=menu?[0,.12,.45,.72,.2,.46,0,0]:end?[0,0,.23,.48,.24,.1,0,0]:
      s?.crash?[.15,.23,.12,.52,0,0,0,0]:
      air?[.07,.12,.24,1,.6,.94,0,.08]:
      [.87,.93,.68,.55,.85,s?.combo>=2?.45:.1,rush?.92:fast?.62:.07,chase?.84:0]
    if(ride&&s?.legend&&!s.crash){
      const stage=s.course.mountain.current?.showpiece,mode=s.flow?.mode
      if(stage&&!stage.done){mix[7]=stage.final?1:.72;mix[4]*=.6;mix[3]=.74}
      if(s.course.mountain.current?.race?.start&&!s.course.mountain.current.race.done)mix[7]=.72
      if(mode==='Phantom'){mix[2]*=.5;mix[5]=1;mix[3]=.92}
      if(mode==='Tempest'){mix[4]=.85;mix[5]=.8;mix[6]=.78}
      if(mode==='Inferno'){mix[1]=1;mix[7]=.87}
      if(mode==='Supernova'||stage?.final&&stage.won)mix.splice(0,8,.95,.98,.63,.72,1,.75,1,.6)
    }
    let i=0
    for(const stem of Object.values(stems))ramp(stem.channel,mix[i++],ride?.063:.18)
  }
  function mix(s){
    latest=s
    if(!playing||!enabled||scene!=='play'||ctx.currentTime-lastMix<.032)return
    lastMix=ctx.currentTime
    const contact=s.air?0:1,v=s.speed/120,edge=Math.abs(s.lean),ice=s.ground==='ice'
    const area=s.course.world??0
    const volumes=[v*(.25+area*.008)*contact,contact*(s.braking?.69:edge*(ice?.68:.42)),.32*v*v,.39*Math.max(0,v-.66),s.pressure*.84+([7,8].includes(area)?.15:0)]
    const stage=s.legend&&s.course.mountain.current?.showpiece
    if(stage&&!stage.done){
      if(stage.kind===0)volumes[4]=.18+.7*stage.pressure
      if(stage.kind===3)volumes[3]+=.38
      if(stage.kind===5)volumes[4]+=.34
      if(stage.kind===4||stage.kind===1)volumes[3]+=.18*(1+Math.sin(s.time*(stage.kind===4?28:12)))
    }
    let i=0
    for(const b of Object.values(beds))ramp(b.ch,volumes[i++],.04)
    beds.edge.node.playbackRate.setTargetAtTime(ice?1.52:s.ground==='powder'?.49:.77+edge*.32,lastMix,.045)
    beds.edge.pan.pan.setTargetAtTime(s.lean*.85,lastMix,.04)
    arrange(s)
  }
  function set(state){
    scene=state
    if(!ctx)return
    if(state==='home'||state==='pause'||state==='start'){
      for(const v of voices)v.stop()
      voices.clear();last.clear();coin.previous=-1;latest=null
    }
    if(state==='start'){scene='play';sample('start',.48)}
    volume();arrange(latest)
  }
  function select(v){
    coinVoice=v
    save('rush.voice',v)
    unlock()
    for(let i=0;i<3;i++)sample(v+i,.69,0,1,i*.185,2,true)
  }
  function adjust(key,value){
    levels[key]=+value;save('rush.'+key,value);volume()
  }
  document.addEventListener('visibilitychange',volume)
  return {unlock,play,mix,set,select,adjust,levels,ready,get voice(){return coinVoice},
    get state(){return {playing,scene,voices:voices.size,error:audioError,layers:Object.keys(stems).length}},
    mute(m){enabled=!m;volume()}}
})()
