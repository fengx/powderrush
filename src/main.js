const panel=$('#panel'),menu=$('#menu'),sound=$('#sound'),more=$('#more'),hud=$('#hud')
let mode='home',run=null,selected='summit',best=0,muted=false,previousTime=0,acc=0
let inputs=[],watch=null,lastRun=null,playIndex=0,recording=[],startSeed=37
const query=new URLSearchParams(location.search)
if(Object.hasOwn(Courses.names,query.get('course')))selected=query.get('course')
try{
  best=Number(localStorage.powderBest)||0
  muted=localStorage.powderMute==='true'
  if(localStorage.powderMotion)reduced=localStorage.powderMotion==='true'
}catch{}
function save(k,v){try{localStorage.setItem(k,v)}catch{}}
function speaker(){
  AudioEngine.mute(muted)
  sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2Z"/><path stroke="currentColor" stroke-width="2.5" fill="none" d="'+(muted?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
  sound.ariaLabel=muted?'Enable sound':'Mute sound'
}
speaker()
sound.onclick=()=>{muted=!muted;save('powderMute',muted);speaker();AudioEngine.unlock();sound.blur()}
function display(state){
  mode=state;sampleStart=frames=delayed=0
  menu.hidden=state!=='home';$('#best').hidden=menu.hidden
  hud.hidden=state!=='play'
  panel.hidden=!hud.hidden||!menu.hidden
  $('nav').hidden=!panel.hidden
  more.textContent=state==='play'?'Ⅱ':'?'
  more.ariaLabel=state==='play'?'Pause':'How to play'
  $('#best span').textContent='Best '+best.toLocaleString()
  $('#routes span').textContent=Courses.names[selected]
  $('#hint').innerHTML=navigator.maxTouchPoints?'Drag to carve · Tap Jump twice to flip':'← → Carve &nbsp; · &nbsp; Space to jump &nbsp; · &nbsp; R to retry'
  Input.reset()
  AudioEngine.set(state==='play'||state==='end')
  if(panel.hidden)document.activeElement?.blur()
}
function dialog(state,title,copy,actions){
  display(state)
  $('#title').textContent=title;$('#body').innerHTML=copy
  const box=$('#actions');box.replaceChildren()
  for(const [text,fn] of actions){
    const btn=document.createElement('button')
    btn.innerHTML=text;btn.onclick=fn
    if(!box.children.length)btn.className='go'
    box.append(btn)
  }
  panel.scrollTop=0
}
function home(){
  run=null;watch=null;d=x=stage=clock=0;display('home');scenery(true);redraw()
}
function routes(){
  const info=['30 sec','Survival','Open slope','Two paths','Collisions','Escape','Tricks']
  const choices=Object.entries(Courses.names).map(([id,name],i)=>[name+'<small>'+info[i]+'</small>',()=>{selected=id;start()}])
  if(lastRun)choices.push(['Watch last run',()=>start(lastRun)])
  dialog('routes','Pick a course','Choose a run to start.',[...choices,['Back',home]])
  const link=document.createElement('a');link.href='original/index.html';link.textContent='Play the original version';$('#actions').append(link)
}
function motion(){reduced=!reduced;save('powderMotion',reduced);run?pause():help()}
function help(){
  dialog('help','How to ski','<p>Drag anywhere or use ← → or A / D. Follow the coins. Pass three gates to charge a boost that breaks trees.</p><p>Tap Jump or press Space to launch. In the air, jump again to flip, or steer left and jump to spin.</p><p>At the fork, left is powder and turbo. Right is hot snow and low gravity. Escape the avalanche on yellow strips.</p>',[
    ['Play',()=>start()],['Reduced motion · '+(reduced?'On':'Off'),motion],['Choose course',routes],['Back',home]])
}
function pause(){
  dialog('pause','Paused',Courses.names[selected]+' · '+run.score+' points',[
    ['Resume',resume],['Restart',()=>start()],['Reduced motion · '+(reduced?'On':'Off'),motion],['Choose course',routes],['Main menu',home]])
}
function resume(){AudioEngine.unlock();display('play');previousTime=performance.now()}
function toggle(){if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='home')help();else home()}
function start(tape=null){
  watch=tape;playIndex=0;inputs=[];recording=[]
  selected=tape?.id||selected
  startSeed=tape?.seed||(selected==='endless'?1+Math.floor(Math.random()*999999):37)
  run=Ski.create(selected,startSeed)
  stage=0;Effects.reset();AudioEngine.unlock();AudioEngine.set(true,true)
  display('play');scenery(false);redraw()
  previousTime=performance.now();acc=0
}
function finish(){
  if(!watch){
    lastRun={id:selected,seed:startSeed,inputs,ticks:run.tick}
    if(['summit','endless'].includes(selected)&&run.score>best){best=run.score;save('powderBest',best)}
  }
  const reason=run.outcome==='Snowed in!'?'<p>Follow the yellow boost strips, then take the last ramp.</p>':''
  dialog('end',run.outcome,'<strong>'+run.score.toLocaleString()+' points</strong><br>'+run.coins+' coins · '+run.bestChain+' gate streak · '+run.time.toFixed(1)+'s'+reason,[
    ['Run again',()=>start()],['Watch replay',()=>start(lastRun)],['Choose course',routes],['Main menu',home]])
}
function advance(){
  let dir,jump
  if(watch){
    if(watch.inputs[playIndex+1]?.[0]===run.tick)playIndex++
    const [tick,value,pressed]=watch.inputs[playIndex]
    dir=value;jump=pressed&&tick===run.tick
  }else{
    ;[dir,jump]=Input.sample(run)
    if(jump||inputs.at(-1)?.[1]!==dir)inputs.push([run.tick,dir,jump])
  }
  Ski.step(run,dir,jump)
  Effects.tick(run)
  for(const e of run.events)recording.push(e)
  if(run.outcome)finish()
}
const cells=[...document.querySelectorAll('i')]
let lastSpeed=-1
const hudNodes={}
function updateHud(s){
  const put=(id,value)=>{const el=hudNodes[id]??=$(id);if(el.textContent!==String(value))el.textContent=value}
  put('#score',s.score.toLocaleString())
  put('#speed',Math.round(s.speed*.72))
  put('#distance',Math.floor(s.d/5)+' m')
  if(lastSpeed!==Math.round(s.speed)){lastSpeed=Math.round(s.speed);$('#meter').style.setProperty('--speed',(lastSpeed/176*100)+'%')}
  put('#lives','♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts))
  put('#coins','● '+s.coins)
  $('#coins').style.transform=reduced?'none':'scale('+(1+Math.max(0,Effects.pop()-s.time))+')'
  cells.forEach((el,i)=>el.classList.toggle('lit',!!s.rush||i<s.chain))
  put('#combo',watch?'REPLAY':s.rush?'RUSH '+s.rush.toFixed(1)+'s':s.combo?s.combo+' streak':'Gates 0/3')
  put('#jump',s.air?(s.trick?'Air':s.lean<-.1?'Spin':'Flip'):'Jump')
  let text=s.ground==='packed'?'':Courses.snow[s.ground][2]
  const fork=s.course.objects.find(o=>o.type==='fork')
  if(fork&&fork.d-s.d<195&&!s.branch)text='← Powder  ·  Hot →'
  if(s.started)text='Escape · '+Math.ceil(Math.max(0,s.course.end-s.d)/5)+' m'
  put('#status',text)
}
function redraw(){
  if(run){playfield(run);updateHud(run)}
  else snowfield(true)
}
let sampleStart=0,frames=0,delayed=0
function adapt(now,delta){
  if(!sampleStart){sampleStart=now;return}
  frames++
  if(delta>.024)delayed++
  if(now-sampleStart<1100)return
  if(detail>0 && delayed>frames*.22){detail--;resize()}
  sampleStart=now;frames=delayed=0
}
function frame(now){
  const delta=Math.max(0,Math.min(.12,(now-previousTime)/1000));previousTime=now
  if(mode==='play'){
    adapt(now,delta)
    acc+=delta
    while(acc>=Ski.dt&&mode==='play'){advance();acc-=Ski.dt}
    if(mode==='play')AudioEngine.mix(run)
    redraw()
  }else if(!run&&!reduced&&now-(frame.last||0)>32){
    frame.last=now;clock=now/1000;snowfield(true)
  }
  requestAnimationFrame(frame)
}
$('#start').onclick=()=>start()
$('#routes').onclick=routes
more.onclick=toggle
window.onblur=()=>{if(mode==='play')pause()}
window.onresize=()=>{Input.reset();resize()}
resize();home();requestAnimationFrame(frame)
