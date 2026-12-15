const Input=(()=>{
  let tilt=0,enabled=false,base=null
  const preferences={assist:true,left:false,sensitivity:1}
  try{Object.assign(preferences,JSON.parse(localStorage.powderControls||'{}'))}catch{}
  function configure(k,v){preferences[k]=v;save('powderControls',JSON.stringify(preferences));$('#jump').classList.toggle('left',preferences.left)}
  $('#jump').classList.toggle('left',preferences.left)
  async function motion(){
    if(!window.DeviceOrientationEvent)return false
    try{
      if(DeviceOrientationEvent.requestPermission&&await DeviceOrientationEvent.requestPermission()!=='granted')return false
      enabled=!enabled;base=null;tilt=0;return true
    }catch{return false}
  }
  window.addEventListener('deviceorientation',e=>{
    if(enabled&&e.gamma!=null){
      const angle=screen.orientation?.angle||0
      const value=angle%180?(angle===90?-1:1)*e.beta:e.gamma
      base??=value;tilt=clamp((value-base)/24)
    }
  })
  const keys=new Set()
  let braking=false,pull=false,push=false,pressing=false,drag=null,target=null,action=false,pivot=false
  const brakeHeld=()=>braking||pull||keys.has('arrowdown')||keys.has('s')
  function pressJump(){
    action=pressing=true
    // Latch a short chord even when both thumbs release before the next frame.
    if(run?.legend?.plus&&brakeHeld())pivot=true
  }
  const reset=()=>{braking=pull=push=pressing=false;tilt=0;base=null;keys.clear();drag=target=null;action=pivot=false}
  screen.orientation?.addEventListener?.('change',reset)
  window.addEventListener('orientationchange',reset)
  window.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase()
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(key==='escape'||key==='p'){
      if(!e.repeat)toggle()
      return
    }
    if(key==='m'&&run?.course.mountain?.vault&&['play','pause'].includes(mode)){if(!e.repeat)toggle();return}
    if(key==='r'&&run){if(!e.repeat)restartSlope();return}
    if(key==='x'&&mode==='play'&&run?.legend?.plus&&!clipEnd){
      e.preventDefault()
      if(!e.repeat)pivot=true
      return
    }
    if(key===' '||key==='enter'){
      if(e.target!==$('#jump')&&e.target.matches?.('button:focus-visible,a,input'))return
      e.preventDefault()
      if(e.repeat)return
      if(mode==="play"&&clipEnd)return exitClip()
      if(mode==="play")pressJump()
      else if(mode==='home'||mode==='end')restartSlope()
      else if(mode==='pause')resume()
    }
    if(mode==='play'&&key.startsWith('arrow'))e.preventDefault()
    keys.add(key)
  })
  window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());if([' ','Enter'].includes(e.key))pressing=false})
  cv.onpointerdown=e=>{
    if(mode!=='play'||drag)return
    cv.setPointerCapture(e.pointerId)
    drag={y:e.clientY,id:e.pointerId,at:e.clientX,start:run.x}
  }
  cv.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    pull=e.clientY-drag.y>54
    push=drag.y-e.clientY>54
    const delta=e.clientX-drag.at
    if(target===null&&Math.abs(delta)<2)return
    target=clamp(drag.start+delta/(U*.76*innerHeight/H))
  }
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId){drag=target=null;pull=push=false}
  }
  $('#jump').onpointerdown=e=>{e.preventDefault();if(clipEnd)return;pressJump();e.target.setPointerCapture(e.pointerId)}
  $('#jump').onlostpointercapture=$('#jump').onpointercancel=$('#jump').onpointerup=()=>pressing=false
  $('#jump').onclick=()=>{if(clipEnd)exitClip()}
  const brake=$('#brake')
  brake.onpointerdown=e=>{e.preventDefault();braking=true;brake.setPointerCapture(e.pointerId)}
  brake.onlostpointercapture=brake.onpointercancel=brake.onpointerup=()=>braking=false
  function sample(s){
    const right=keys.has('arrowright')||keys.has('d')
    const left=keys.has('arrowleft')||keys.has('a')
    const dir=target===null?(right||left?Number(right)-Number(left):enabled?tilt:0):clamp((target-s.x)*10-s.v*.41-s.lean*.24)
    const brake=!!s.course.mountain&&brakeHeld()
    // A one-tick brake + jump chord fits the existing seven-field replay format.
    const turn=!!s.legend?.plus&&(pivot||action&&brake)
    const jump=action||turn;action=pivot=false
    return [clamp(dir*preferences.sensitivity),jump,!turn&&pressing,brake||turn,push||keys.has('arrowup')||keys.has('w')]
  }
  return {sample,reset,preferences,configure,motion,get tilting(){return enabled}}
})()
