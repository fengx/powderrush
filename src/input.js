const Input=(()=>{
  const keys=new Set()
  let drag=null,target=null,action=false
  const reset=()=>{keys.clear();drag=target=null;action=false}
  window.addEventListener('keydown',e=>{
    const key=e.key.toLowerCase()
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(key==='escape'||key==='p'){
      if(!e.repeat)toggle()
      return
    }
    if(key==='r'&&run){if(!e.repeat)start();return}
    if(key===' '||key==='enter'){
      if(mode!=='play'&&e.target.tagName==='BUTTON'&&e.target.matches(':focus-visible'))return
      e.preventDefault()
      if(e.repeat)return
      if(mode==='play')action=true
      else if(mode==='home'||mode==='end')start()
      else if(mode==='pause')resume()
    }
    keys.add(key)
  })
  window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
  cv.onpointerdown=e=>{
    if(mode!=='play'||drag)return
    cv.setPointerCapture(e.pointerId)
    drag={id:e.pointerId,at:e.clientX,start:run.x}
  }
  cv.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return
    const delta=e.clientX-drag.at
    if(target===null&&Math.abs(delta)<2)return
    target=clamp(drag.start+delta/(U*.76*innerHeight/H))
  }
  cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{
    if(drag?.id===e.pointerId)drag=target=null
  }
  $('#jump').onpointerdown=e=>{e.preventDefault();action=true}
  function sample(s){
    const right=keys.has('arrowright')||keys.has('d')
    const left=keys.has('arrowleft')||keys.has('a')
    const dir=target===null?Number(right)-Number(left):clamp((target-s.x)*10-s.v*.41-s.lean*.24)
    const jump=action;action=false
    return [dir,jump]
  }
  return {sample,reset}
})()
