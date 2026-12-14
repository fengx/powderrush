// All synthesis is local. A shared bus keeps the wind and score below one-shot cues.
const AudioEngine=(()=>{
  let ctx,bus,noise,hiss,wind,edge,rumble,beat=0,next=0,enabled=true,active=false
  function unlock(){
    if(!window.AudioContext)return
    if(!ctx){
      ctx=new AudioContext()
      bus=ctx.createGain()
      const limit=ctx.createDynamicsCompressor()
      limit.threshold.value=-14;limit.ratio.value=5
      bus.connect(limit).connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      hiss=bed(3200);wind=bed(450);edge=bed(1400);rumble=bed(105)
    }
    if(ctx.state==='suspended')ctx.resume()
    volume()
  }
  function volume(){if(ctx)bus.gain.setTargetAtTime(active&&enabled?.62:0,ctx.currentTime,.018)}
  function bed(hz){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
    src.buffer=noise;src.loop=true
    filter.type='bandpass';filter.frequency.value=hz
    gain.gain.value=0;src.connect(filter).connect(gain).connect(pan).connect(bus)
    src.start(0,Math.random())
    return (v,f,p=0)=>{
      const t=ctx.currentTime
      gain.gain.setTargetAtTime(v,t,.055);filter.frequency.setTargetAtTime(f,t,.065)
      pan.pan.setTargetAtTime(p,t,.04)
    }
  }
  function note(hz,dur,level,end=hz,wave='sine',delay=0,pan=0,attack=.006){
    const t=ctx.currentTime+delay,g=ctx.createGain(),st=ctx.createStereoPanner()
    st.pan.value=pan;g.connect(st).connect(bus)
    let src,pitch
    if(wave==='noise'){
      src=ctx.createBufferSource();src.buffer=noise;src.loop=true
      const filter=ctx.createBiquadFilter();filter.type='bandpass';pitch=filter.frequency
      src.connect(filter).connect(g)
    }else{
      src=ctx.createOscillator();src.type=wave;pitch=src.frequency;src.connect(g)
    }
    pitch.setValueAtTime(hz,t);pitch.exponentialRampToValueAtTime(end,t+dur)
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+attack)
    g.gain.exponentialRampToValueAtTime(.0001,t+dur)
    src.start(t);src.stop(t+dur+.01)
  }
  function play(e){
    if(!ctx||!enabled)return
    const p=e.x*.68
    const sweep=(a,b,v=.35,len=.38)=>note(a,len,v,b,'noise',0,p,len*.25)
    const chord=(list,base=.14)=>list.forEach((f,i)=>note(f,.42,base,f,'triangle',i*.065,p))
    const thud=()=>{note(190,.24,.56,42);sweep(1400,180,.74,.26)}
    switch(e.type){
      case 'coin':{
        const f=[784,988,1175,1568,1976][(e.n-1)%5]
        note(4200,.04,.18,2300,'noise',0,p)
        note(f*.78,.29,.23,f,'sine',0,p,.002)
        note(f*2.01,.17,.08,f*2,'sine',.008,-p)
        note(f*1.5,.34,.078,f*1.5,'triangle',.056,p)
        if(e.n%5===0)chord([1175,1568,2349],.085)
        break
      }
      case 'boost':case 'turbo':
        sweep(180,5800,.65,.67);note(58,.57,.45,360,'triangle')
        chord([293.66,440,587.33,880]);break
      case 'ramp':case 'big':case 'jump':
        note(150,.14,.29,76);sweep(370,6400,.57,.49)
        note(306,.39,.16,e.type==='big'?1370:815,'triangle',.025,p);break
      case 'spin':case 'flip':sweep(3100,540,.56,.43);chord([587,880]);break
      case 'land':thud();sweep(800,4900,.32,.36);if(e.bonus)chord([587,740,880,1175]);break
      case 'pole':note(1050,.48,.21,176,'triangle');note(327,.24,.19,550,'sine',.09);break
      case 'smash':case 'crash':
        thud();note(240,.28,.27,53,'sawtooth')
        for(let i=0;i<6;i++)note(2300-i*230,.17,.39,352,'noise',i*.043,p)
        if(e.type==='smash')chord([370,587,740]);break
      case 'brush':case 'pass':sweep(600,3800,.54,.3);break
      case 'gate':chord([392,587],.1);break
      case 'perfect':case 'shortcut':chord([587,740,1175]);break
      case 'alarm':
        for(let i=0;i<2;i++)note(165,.64,.33,147,'triangle',i*.47,0,.12)
        break
      case 'win':chord([392,494,587,784,988,1175,1568]);break
      case 'lose':chord([330,293,220,147]);break
      case 'bonus':case 'gem':chord([880,1175,1480,1760]);break
    }
  }
  function mix(s){
    if(!ctx||!enabled||!active)return
    const pace=s.speed/120,contact=s.air?0:1,cut=Math.abs(s.lean)
    hiss(.11*pace*contact,s.ground==='ice'?5400:3000)
    wind(.19*pace**2,240+290*pace)
    edge(.32*cut*contact,s.ground==='powder'?720:1300+cut*1300,s.lean*.8)
    rumble(s.started?s.pressure*.95:.055,85+25*pace)
    const now=ctx.currentTime
    if(next<now-.1)next=now
    while(next<now+.08){
      const i=beat%8,bar=Math.floor(beat/8)%4,root=[98,73.416,82.407,65.406][bar],wait=Math.max(0,next-now)
      if(!s.air){
        if(i%4===0||s.rush&&i%2===0)note(152,.19,.36,43,'sine',wait)
        if(i===2||i===6)note(1300,.14,.18,710,'noise',wait)
        note(root*(i===6?1.5:1),.23,.125,root,'triangle',wait)
      }
      if(i%2||s.rush)note(6100,.07,.066,5100,'noise',wait)
      if(i===0)for(const k of [2,3,4])note(root*k,1.8,.057,root*k,'sine',wait,0,.18)
      if((s.combo>=2||s.started||s.air)&&i%2===0){
        const f=root*[4,6,8,6][i/2]
        note(f,.36,.063,f,'triangle',wait,.25)
      }
      beat++;next+=s.started?.204:.234375
    }
  }
  return {unlock,play,mix,mute(m){enabled=!m;volume()},set(on,restart=false){
    active=on;if(ctx){hiss(0,3200);wind(0,450);edge(0,1400);rumble(0,105)}if(restart){beat=0;next=0}volume()
  }}
})()
