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
  AudioEngine.set(state)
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
  AudioEngine.unlock()
  const info=['30 sec','Survival','Open slope','Two paths','Collisions','Escape','Tricks','20 coins','9 ramps','12 boosts','9 combos','90 sec','10 skiers']
  const choices=Object.entries(Courses.names).filter(([id])=>!/^(world|event)/.test(id)).map(([id,name],i)=>[name+'<small>'+info[i]+'</small>',()=>{selected=id;start()}])
  choices.splice(2,0,['Mountain map <small>12 routes</small>',mountains])
  choices.splice(3,0,['Event passes <small>15 challenges</small>',eventMenu])
  if(lastRun)choices.push(['Watch last run',()=>start(lastRun)])
  dialog('routes','Pick a course','Choose a run to start.',[...choices,['Back',home]])
  const link=document.createElement('a');link.href='original/index.html';link.textContent='Play the original version';$('#actions').append(link)
}
function motion(){reduced=!reduced;save('powderMotion',reduced);run?pause():help()}
function help(){
  AudioEngine.unlock()
  dialog('help','How to ski','<p>Drag anywhere or use ← → or A / D. Follow the coins. Pass three gates to charge a boost that breaks trees.</p><p>Tap Jump or press Space to launch. In the air, jump again to flip, or steer left and jump to spin.</p><p>At the fork, left is powder and turbo. Right is hot snow and low gravity. Escape the avalanche on yellow strips.</p>',[
    ['Play',()=>start()],['Ski controls',controls],['Sound studio',studio],['Reduced motion · '+(reduced?'On':'Off'),motion],['Choose course',routes],['Back',home]])
}
function pause(){
  dialog('pause','Paused',Courses.names[selected]+' · '+run.score+' points',[
    ['Resume',resume],['Restart',()=>start()],['Ski controls',controls],['Sound studio',studio],['Reduced motion · '+(reduced?'On':'Off'),motion],['Choose course',routes],['Main menu',home]])
}
function resume(){AudioEngine.unlock();display('play');previousTime=performance.now()}
function toggle(){if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='home')help();else home()}
function start(tape=null){
  if(tape&&tape.version!==Routes.version)return home()
  watch=tape;playIndex=0;inputs=[];recording=[]
  selected=tape?.id||selected
  startSeed=tape?.seed||(selected==='endless'?1+Math.floor(Math.random()*999999):37)
  run=Ski.create(selected,startSeed);run.assist=tape?.assist??Input.preferences.assist;run.initialAssist=run.assist
  stage=0;Effects.reset();AudioEngine.unlock();AudioEngine.set('start')
  display('play');scenery(false);redraw()
  previousTime=performance.now();acc=0
}
function finish(){
  if(!watch){
    if(run.duels.length){
      let results=[]
      try{results=JSON.parse(localStorage.rushDuels||'[]')}catch{}
      save('rushDuels',JSON.stringify([...results,...run.duels].slice(-50)))
    }
    lastRun={version:Routes.version,id:selected,seed:startSeed,assist:run.initialAssist,inputs,ticks:run.tick}
    if(['summit','endless'].includes(selected)&&run.score>best){run.record=true;AudioEngine.play({type:'record'});best=run.score;save('powderBest',best)}
  }
  let rivalNote=''
  if(run.duels.length){
    try{const results=JSON.parse(localStorage.rushDuels||'[]');rivalNote='<p>Rival wins · '+results.filter(r=>r.win).length+' / '+results.length+'</p>'}catch{}
  }
  const reason=run.course.show!=null&&!run.first.prize?'<p>'+Festivals.catalog[run.course.show][1]+'</p>':run.outcome==='Snowed in!'?'<p>Follow the yellow boost strips, then take the last ramp.</p>':''
  dialog('end',run.outcome,'<strong>'+run.score.toLocaleString()+' points</strong><br>'+run.coins+' coins · '+run.bestChain+' gate streak · '+run.time.toFixed(1)+'s'+reason+rivalNote,[
    ['Run again',()=>start()],['Watch replay',()=>start(lastRun)],['Choose course',routes],['Main menu',home]])
}
function advance(){
  let dir,jump,held
  if(watch){
    if(watch.inputs[playIndex+1]?.[0]===run.tick)playIndex++
    const [tick,value,pressed,hold,assist]=watch.inputs[playIndex]
    run.assist=assist;held=hold;dir=value;jump=pressed&&tick===run.tick
  }else{
    ;[dir,jump,held]=Input.sample(run)
    if(jump||run.assist!==inputs.at(-1)?.[4]||held!==inputs.at(-1)?.[3]||inputs.at(-1)?.[1]!==dir)inputs.push([run.tick,dir,jump,held,run.assist])
  }
  Ski.step(run,dir,jump,held)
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
  put('#speed',s.id==='tour'?72:Math.round(s.speed*.72*s.timeScale))
  put('#distance',Math.floor(s.d/5)+' m')
  if(lastSpeed!==Math.round(s.speed)){lastSpeed=Math.round(s.speed);$('#meter').style.setProperty('--speed',(lastSpeed/176*100)+'%')}
  put('#lives','♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts))
  $('#chain').style.setProperty('--pct',(s.streak%20|| (s.streak?20:0))*5+'%')
  put('#coins','● '+s.coins)
  $('#coins').style.transform=reduced?'none':'scale('+(1+Math.max(0,Effects.pop()-s.time))+')'
  cells.forEach((el,i)=>el.classList.toggle('lit',!!s.rush||i<s.chain))
  put('#combo',watch?'REPLAY':s.rush?'RUSH '+s.rush.toFixed(1)+'s':s.combo?s.combo+' streak':'Gates 0/3')
  put('#jump',s.air?(s.trick?'Air':s.lean<-.1?'Spin':'Flip'):'Jump')
  let text=s.ground==='packed'?'':Courses.snow[s.ground][2]
  if(s.course.world!=null&&s.time<3)text=Worlds.hints[s.course.world]
  const fork=s.course.objects.find(o=>o.type==='fork')
  if(fork&&fork.d-s.d<195&&!s.branch)text='← Powder  ·  Hot →'
  if(s.started)text='Escape · '+Math.ceil(Math.max(0,s.course.end-s.d)/5)+' m'
  put('#buffs',Object.entries(s.powers).map(([k,t])=>Powers.catalog[k][0]+' '+Math.ceil(t-s.time)+'s').join('  ·  '))
  if(s.id==='tour')text=Routes.beats[Math.min(17,Math.floor(s.d/500))]+' · '+Math.max(0,Math.ceil(90-s.d/100))+'s'
  const racing=s.course.racers.find(r=>!r.passed&&r.deadline)
  if(racing)text=(s.id==='tour'&&!racing.drafted?'Draft to win':'Pass')+' · '+Math.max(0,racing.deadline-s.time).toFixed(1)+' s'
  if(s.course.show!=null)text=Festivals.catalog[s.course.show][1]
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

function studio(){
  AudioEngine.unlock()
  const fields=['music','effects'].map(k=>'<label class="fader">'+k+'<input aria-label="'+k+'" type="range" min="0" max="100" id="'+k+'" value="'+AudioEngine.levels[k]+'"><output>'+AudioEngine.levels[k]+'</output></label>')
  dialog('studio','Sound studio',fields.join('')+'<p>Pick a coin sound. Both play the same three notes at equal volume.</p><strong id="choice"></strong>',[
    ['Glass bells',()=>select('glass')],['Brass bells',()=>select('brass')],[muted?'Unmute':'Mute',()=>{sound.click();show()}],['Back',()=>run?pause():help()]])
  function select(k){AudioEngine.select(k);show()}
  function show(){
    $('#choice').textContent=muted?'Muted':'Selected · '+AudioEngine.voice
    const btns=$('#actions').children
    for(const [i,v] of ['glass','brass'].entries()){
      const on=v===AudioEngine.voice
      btns[i].classList.toggle('go',on);btns[i].setAttribute('aria-pressed',on)
    }
    btns[2].textContent=muted?'Unmute':'Mute'
  }
  show()
  for(const input of panel.querySelectorAll('input'))input.oninput=()=>{AudioEngine.adjust(input.id,input.value);input.nextElementSibling.value=input.value}
}

function controls(){
  const p=Input.preferences
  const opt=(k,v)=>{Input.configure(k,v);if(run&&!watch)run.assist=p.assist;controls()}
  dialog('controls','Ski controls','<p>Hold Jump in the air for extra turns. Release upright. Left spins, right backflips. Tap again after a rotation for a grab.</p><p id="tiltNote"></p>',[
   ['Landing assist · '+(p.assist?'On':'Off'),()=>opt('assist',!p.assist)],
   ['Sensitivity · '+p.sensitivity+'×',()=>opt('sensitivity',p.sensitivity===1?1.25:p.sensitivity===1.25?.75:1)],
   ['Jump button · '+(p.left?'Left':'Right'),()=>opt('left',!p.left)],
   ['Tilt · '+(Input.tilting?'On':'Off'),async()=>{if(await Input.motion())controls();else $('#tiltNote').textContent='Tilt unavailable. Drag to steer.'}],
   ['Back',()=>run?pause():help()]])
}

function mountains(){
  dialog('mountains','Mountain map','Choose a trail. Look for one hidden encounter on each.',[
    ...Worlds.names.map((n,k)=>[n+'<small>'+String(k+1).padStart(2,'0')+'</small>',()=>{selected='world'+k;start()}]),['Back',routes]])
}

function eventMenu(){
 dialog('events','Event passes','Pick a challenge. Clear it for 500 points.',[
 ...Festivals.catalog.map(([name],i)=>[name,()=>{selected='event'+i;start()}]),['Back',routes]])
}
