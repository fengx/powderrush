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
let volatileSave=false,clipEnd=0,summaryRun,summaryTape
function save(k,v){try{localStorage.setItem(k,v)}catch{volatileSave=true}}
function read(k){try{return localStorage.getItem(k)}catch{volatileSave=true}}
let lowEffects=read('rushLow')==='true',quietFlashes=read('rushFlashes')==='true'
if(lowEffects)detail=0
const profile=Passport.load(read('rushV2'),best)
function persist(){save('rushV2',JSON.stringify(profile))}
function validTape(t){
  return t?.version===Routes.version&&Object.hasOwn(Freestyle.crew,t.rider)&&t.format===2&&Object.hasOwn(Courses.names,t.id)&&
    (t.id!=='endless'||t.survival===2)&&Number.isSafeInteger(t.seed)&&Number.isSafeInteger(t.ticks)&&t.ticks>0&&
    Number.isSafeInteger(t.score)&&/^\d{4}-\d\d-\d\d$/.test(t.date)&&
    Array.isArray(t.inputs)&&t.inputs[0]?.[0]===0&&t.inputs.every((a,i)=>
      Array.isArray(a)&&(a.length===5||a.length===6||a.length===7&&typeof a[6]==='boolean')&&Number.isSafeInteger(a[0])&&a[0]<t.ticks&&
      (!i||a[0]>t.inputs[i-1][0])&&Number.isFinite(a[1])&&Math.abs(a[1])<=1)
}
function readTape(key){
  try{
    const t=JSON.parse(read(key))
    if(validTape(t)&&(!t.opponent||t.id==='ghost'&&validTape(t.opponent)&&t.opponent.id==='summit'&&t.opponent.seed===t.seed))return t
  }catch{}
  return null
}
let personal=readTape('rushGhost')
if(personal?.id!=='summit')personal=null
const recordKey=(id,date=Passport.day())=>id==='descent'?'descent-'+(Journey.options.includes(query.get('journey'))?query.get('journey'):'quick'):id==='endless'?'endless-v2':id==='daily'?'daily-'+Routes.version+'-'+date:id
lastRun=readTape('rushTape')
$('#best').onclick=passport
$('#crew').onclick=()=>riders()
function speaker(){
  AudioEngine.mute(muted)
  sound.innerHTML='<svg viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2Z"/><path stroke="currentColor" stroke-width="2.5" fill="none" d="'+(muted?'M16 9l6 6m0-6l-6 6':'M16 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>'
  sound.ariaLabel=muted?'Enable sound':'Mute sound'
}
speaker()
sound.onclick=()=>{muted=!muted;save('powderMute',muted);speaker();AudioEngine.unlock();sound.blur()}
function display(state){
  mode=state;sampleStart=frames=delayed=0
  menu.hidden=state!=='home';$('#crew').hidden=menu.hidden;$('#best').hidden=menu.hidden
  hud.hidden=state!=='play'
  panel.hidden=!hud.hidden||!menu.hidden
  $('nav').hidden=!panel.hidden
  more.textContent=state==='play'?'Ⅱ':'?'
  more.ariaLabel=state==='play'?'Pause':'How to play'
  $('#best span').textContent=(!profile.records[recordKey(selected)]&&profile.records.legacy?'Legacy ':'Best ')+(profile.records[recordKey(selected)]||profile.records.legacy||0).toLocaleString()+' ▸'
  $('#routes span').textContent=Courses.names[selected]
  if(selected==='descent'){
    const practice=['site','hazard','rare','duel','fork'].some(k=>query.has(k))
    $('#routes span').textContent=practice?'Practice':Journey.labels[Math.max(0,Journey.options.indexOf(query.get('journey')))]+' descent'
  }
  $('#hint').innerHTML=navigator.maxTouchPoints?'Drag up 3s for Aurora Rush':'← → Steer · Hold ↑ 3s for Aurora Rush · Space Jump'
  if(selected==='tour')$('#hint').textContent='Grand Tour · Fixed pace'
  if(['race','escape','chase'].includes(selected))$('#hint').textContent='Sprint · Release to recharge'
  Input.reset()
  AudioEngine.set(state)
  if(state==='play'){cv.tabIndex=-1;cv.focus({preventScroll:true})}
  else if(panel.hidden)document.activeElement?.blur()
}
function dialog(state,title,copy,actions){
  const keep=mode===state?Array.from($('#actions').children).indexOf(document.activeElement):-1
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
  Atlas.locate()
  const target=box.children[Math.max(0,keep)]
  if(target){
    target.focus({preventScroll:true})
    if(target.getBoundingClientRect().bottom>panel.getBoundingClientRect().bottom){
      if(keep>=0)target.scrollIntoView({block:'nearest'})
      else {$('#title').tabIndex=-1;$('#title').focus({preventScroll:true})}
    }
  }
}
function home(){
  run=null;watch=null;d=x=stage=clock=0;display('home');scenery(true);redraw()
}
let badgesThisSession=[]
function trophyCase(){
  if(badgesThisSession.length)return badgesThisSession
  try{
    const a=JSON.parse(read('summitBadges')||'[]')
    return Challengers.names.filter(n=>Array.isArray(a)&&a.includes(n))
  }catch{return []}
}
function rivalMenu(){
  const badges=trophyCase()
  dialog('rivals','Mountain rivals','<p>Steer through the star to accept. Each win earns a badge for your skier.</p>',
    [...Challengers.goals.map((title,i)=>{
      const name=Challengers.names[Challengers.lineup[i]]
      return [(badges.includes(name)?'★ ':'')+name+' <small>'+title+'</small>',()=>duelRun(i)]
    }),['Back',routes]])
}
function openDescent(i=0,seed,storm=false){
  query.set('journey',Journey.options[i])
  for(const key of ['duel','rare','hazard','site','fork'])query.delete(key)
  selected='descent';start(null,seed,storm)
}
function duelRun(kind){
  selected='descent'
  for(const key of ['rare','hazard','site','fork'])query.delete(key)
  query.set('duel',String(kind));start()
}
function routes(){
  AudioEngine.unlock()
  const info=['30 sec','Survival','Open slope','Two paths','Collisions','Escape','Tricks','20 coins','9 ramps','12 boosts','9 combos','90 sec','10 skiers','New']
  const choices=Object.entries(Courses.names).filter(([id])=>!/^(world|event)/.test(id)&&(!Modes.menu[id]||id==='endless')).map(([id,name],i)=>[name+'<small>'+info[i]+'</small>',id==='descent'?journeyMenu:()=>{selected=id;start()}])
  choices.splice(2,0,['Mountain map <small>12 routes</small>',mountains])
  choices.splice(3,0,['Event passes <small>15 challenges</small>',eventMenu])
  choices.splice(4,0,['Ski passport <small>Gear & goals</small>',passport])
  choices.splice(2,0,['Game modes <small>8 ways to ski</small>',modesMenu])
  choices.push(['Mountain rivals <small>'+trophyCase().length+' / 8 badges</small>',rivalMenu])
  if(lastRun)choices.push(['Watch last run',()=>start(lastRun)])
  dialog('routes','Pick a course','Choose a run to start.',[...choices,['Back',()=>run?(run.outcome?results():pause()):home()]])
  const link=document.createElement('a');link.href='original/index.html';link.textContent='Play the original version';$('#actions').append(link)
}
function displayOptions(){
  dialog('display','Display & motion','<p>Low effects limits particles and canvas resolution. Reduced motion also softens impact effects.</p>',[
    ['Reduced motion · '+(reduced?'On':'Off'),()=>{reduced=!reduced;save('powderMotion',reduced);displayOptions()}],
    ['Soften flashes · '+(quietFlashes?'On':'Off'),()=>{quietFlashes=!quietFlashes;save('rushFlashes',quietFlashes);displayOptions()}],
    ['Low effects · '+(lowEffects?'On':'Auto'),()=>{lowEffects=!lowEffects;save('rushLow',lowEffects);detail=lowEffects?0:2;resize();displayOptions()}],
    ['Back',()=>run?pause():help()]])
}
function help(){
  AudioEngine.unlock()
  dialog('help','How to ski','<p>Steer with ← → or drag. Hold ↑ or W, or drag up for speed. Release to recharge sprints. Three gates give a boost.</p><p>Tap Jump or Space. Tap again to flip, steering right for a backflip or left to spin. Brake under low arches.</p><p>Bring crowns through the next gate for 900 points or 1,400 at the center. Hearts heal.</p>',[
    ['Play',()=>start()],['Ski controls',controls],['Sound studio',studio],['Display & motion',displayOptions],['Choose course',routes],['Back',home]])
}
function pause(){
  dialog('pause','Paused',Courses.names[selected]+' · '+run.score+' points'+legendSummary(run)+Loot.summary(run)+(run.course.mountain?.vault?trailMap(run):''),[
    ['Resume',resume],
    ...(selected==='chill'&&!watch?[['Finish ride',()=>{if(!run.tick)advance();run.outcome='Ride complete';run.first.win=run.time;finish()}]]:[]),
    ...(selected==='ghost'&&run.shadow?[['Ghost · '+(run.hideGhost?'Hidden':'Visible'),()=>{run.hideGhost=!run.hideGhost;save('hideGhost',run.hideGhost);pause()}]]:[]),
    ['Restart',()=>restartSlope()],['Ski controls',controls],['Sound studio',studio],['Display & motion',displayOptions],['Choose course',routes],['Main menu',home]])
}
function resume(){AudioEngine.unlock();display('play');previousTime=performance.now()}
function toggle(){
  if(mode==='draft')return run.tick?undefined:legendMenu(run.seed)
  if(!panel.hidden&&mode!=='pause'&&mode!=='end'){
    const back=[...$('#actions').children].find(el=>el.textContent==='Back')
    if(back)return back.click()
  }
  if(mode==='play')pause();else if(mode==='pause')resume();else if(mode==='home')help();else home()}
function restartSlope(){
  if(run?.legend?.park)return openPark(run.legend.park)
  if(run?.legend)return openDescent(0,run.seed,run.legend.storm)
  start()
}
function start(tape=null,plannedSeed=null,storm=false,park=null){
  if(tape&&tape.version!==Routes.version)return home()
  clipEnd=0;watch=tape;playIndex=0;inputs=[];recording=[]
  selected=tape?.id||selected
  const date=tape?.date||Passport.day()
  const opponent=selected==='ghost'?(tape?tape.opponent:personal):null
  startSeed=tape?.seed||opponent?.seed||(selected==='daily'?Modes.dailySeed(date,Routes.version):['chill','endless'].includes(selected)?1+Math.floor(Math.random()*999999):37)
  if(selected==='descent'&&!tape&&!park){
    const i=Journey.options.indexOf(query.get('journey'))
    if(i>=0)startSeed=plannedSeed??(20000+i*1000+Math.floor(Math.random()*1000))
  }
  if(selected==='descent'&&!tape&&!park)for(const [key,base,n] of [['hazard',12000,18],['rare',13000,15],['duel',14000,6]]){
    const value=query.get(key)
    if(/^\d{1,2}$/.test(value)&&Number(value)<n)startSeed=base+Number(value)
  }
  if(selected==='descent'&&!tape&&/^([0-9]|1[0-4])$/.test(query.get('site')))startSeed=10000+Number(query.get('site'))
  if(selected==='descent'&&!tape&&/^(?:[0-9]|[12][0-9])$/.test(query.get('fork')))startSeed=11000+Number(query.get('fork'))
  if(park)startSeed=plannedSeed
  run=Ski.create(selected,startSeed);run.assist=tape?.assist??Input.preferences.assist;run.initialAssist=run.assist;run.outfit=Passport.outfit(profile);run.date=date
  run.classic=!!tape&&!tape.auroraRules
  if(run.course.mountain)run.course.mountain.classic=run.classic
  if(tape&&run.course.mountain){
    const m=run.course.mountain
    for(const key of ['duel','rare','hazard','site','fork']){
      const value=key==='fork'?m.layout:m[key]
      if(value==null)query.delete(key)
      else query.set(key,String(value))
    }
    if(m.vault)query.set('journey',Journey.options[m.journey])
  }
  if(run.course.mountain)run.badges=tape?.badges||trophyCase()
  run.rider=tape?.rider||profile.rider||'nova'
  if(tape)run.outfit=Passport.outfit({...profile,rider:run.rider,style:tape.style,gear:tape.gear||{}})
  if(opponent){
    run.opponent=opponent;run.shadow=Ski.create('summit',opponent.seed);run.shadow.rider=opponent.rider||'nova'
    run.shadow.classic=!opponent.auroraRules
    run.hideGhost=read('hideGhost')==='true';run.shadow.index=0
  }
  if(run.legend)prepareLegend(run,tape,storm)
  const drill=tape?.legend?.park||park
  if(run.legend&&Object.hasOwn(Park.list,drill))Park.setup(run,drill)
  stage=0;Effects.reset();AudioEngine.unlock();AudioEngine.set('start')
  display('play');scenery(false);redraw()
  previousTime=performance.now();acc=0
  if(run.legend&&!watch&&!run.legend.park)draft(run,0)
}
function finish(){
  if(!watch){
    if(run.duels.length){
      if(run.course.mountain){
        badgesThisSession=[...new Set([...trophyCase(),...run.duels.filter(d=>d.win).map(d=>d.rival)])]
        save('summitBadges',JSON.stringify(badgesThisSession))
      }
      let results=[]
      try{results=JSON.parse(localStorage.rushDuels||'[]')}catch{}
      save('rushDuels',JSON.stringify([...(Array.isArray(results)?results:[]),...run.duels].slice(-50)))
    }
    if(run.legend&&!run.legend.park)saveLegend(run)
    lastRun={legend:run.legend?{plus:run.legend.plus,park:run.legend.park,picks:run.legend.picks,memory:run.legend.memory,skin:run.legend.skin}:undefined,auroraRules:1,badges:run.badges,rider:run.rider,style:profile.style,gear:{...profile.gear},format:2,survival:2,version:Routes.version,id:selected,seed:startSeed,assist:run.initialAssist,inputs,ticks:run.tick,score:run.score,date:run.date,opponent:run.opponent}
    const m=run.course.mountain
    run.notes=run.legend?.park||m&&!m.vault?['Practice']:Passport.finish(profile,run,run.date,run.legend?(run.legend.storm?'storm-':'legend-')+run.legend.region:m?'descent-'+Journey.options[m.journey]:recordKey(selected,run.date))
    persist()
    save('rushTape',JSON.stringify(lastRun))
    if(['summit','ghost'].includes(selected)&&run.first.win&&(!personal||run.tick<personal.ticks)){
      personal={...lastRun,id:'summit',opponent:undefined}
      save('rushGhost',JSON.stringify(personal))
      run.notes.push('Fastest Summit')
    }
    if(run.record)AudioEngine.play({type:'record'})
    best=profile.records.legacy||0
  }
  if(!watch)summaryRun=run
  results()
}
function results(){
  let rivalNote=legendSummary(run)
  if(run.duels.length){
    try{const results=JSON.parse(localStorage.rushDuels||'[]');rivalNote='<p>Rival wins · '+results.filter(r=>r.win).length+' / '+results.length+'</p>'}catch{}
  }
  if(run.course.mountain&&run.duels.length){
    const r=run.duels.at(-1)
    rivalNote+='<p>'+r.rival+' · '+(r.win?'★ Badge earned':'Try a rematch')+'</p>'
  }
  if(selected==='ghost'&&run.first.win)rivalNote='<p>'+(run.opponent?run.tick===run.opponent.ticks?'Dead heat':Math.abs((run.tick-run.opponent.ticks)/120).toFixed(2)+' s '+(run.tick<run.opponent.ticks?'ahead':'behind'):'Ghost recorded')+'</p>'
  if(selected==='daily')rivalNote='<p>'+run.date+' UTC</p>'
  const reason=run.course.show!=null&&!run.first.prize?'<p>'+Festivals.catalog[run.course.show][1]+'</p>':run.outcome==='Snowed in!'?'<p>Follow the yellow boost strips, then take the last ramp.</p>':''
  const haul=[run.bursts&&run.bursts+(run.legend?' adrenaline bursts':' Aurora Rush'),run.crowns&&run.crowns+' banked',run.restored&&run.restored+' ♥ restored',run.specials&&run.specials+' signature'].filter(Boolean)
  if(haul.length)rivalNote+='<p>'+haul.join(' · ')+'</p>'
  rivalNote+=Loot.summary(run)
  if(run.course.mountain?.vault)rivalNote+=trailMap(run)
  const prize=run.notes?.length?'<p class="prize">'+run.notes.join(' · ')+'</p>':''
  dialog('end',run.outcome,'<canvas id="celebrate" width="560" height="134" aria-hidden="true"></canvas><strong id="count">'+run.score.toLocaleString()+' points</strong><br>'+run.coins+' coins · '+run.bestChain+' gate streak · '+run.time.toFixed(1)+'s'+reason+rivalNote+prize+'<p>'+nextGoal()+'</p>',[
    ['Run again',restartSlope],...(run.legend?.park?[['Stunt park',()=>stuntMenu()]]:run.legend?[['Legend lodge',()=>legendMenu(run.seed)]]:[]),...(!run.legend&&run.course.mountain&&run.duels.length?[['Rematch '+run.duels.at(-1).rival,()=>duelRun(run.duels.at(-1).kind)]]:[]),...(run.legend?.finalTick?[['Replay finale',()=>highlight(true)]]:[]),...(run.highlight?[['Best trick · '+run.highlight.bonus,highlight]]:[]),['Watch replay',()=>start(watch||lastRun)],...(run.legend?.plus?[['Save replay file',()=>exportReplay(watch||lastRun)]]:[]),['Gear & goals',passport],['Choose course',routes],['Main menu',home]])
  const scene=$('#celebrate')
  function settle(f){
    const main=c;c=scene.getContext('2d')
    try{
      c.clearRect(0,0,560,134)
      const loss=!run.first.win
      rider(280,122,.72,loss?.45:0,loss?0:Math.sin(Math.PI*f)*18,loss?.8*f:0,true,{...poseFor(run),kit:run.outfit})
      for(let j=0;j<38;j++){
        const a=280+Math.sin(j*27)*(60+150*f),b=116-Math.sin(Math.PI*f)*(32+j*1.82)
        if(loss)oval(a,b,12,7,white,'#abd4f0',2)
        else spark(a,b,4+j%8,j%2?gold:'#1cbae9')
      }
    }finally{c=main}
  }
  settle(reduced?1:0)
  if(!reduced){
    const count=$('#count'),score=run.score,at=performance.now()
    function step(now){
      if(!count.isConnected||mode!=='end')return
      const f=Math.min(1,(now-at)/610)
      settle(f)
      count.textContent=Math.round(score*(1-(1-f)**3)).toLocaleString()+' points'
      if(f<1)requestAnimationFrame(step)
    }
    requestAnimationFrame(step)
  }
}
function highlight(finale=false){
  const peak=finale===true?run.legend.finalTick:run.highlight.tick
  summaryRun=run;summaryTape=watch
  start(watch||lastRun)
  while(run.tick<peak-(finale===true?840:320)&&!run.outcome)advance(true)
  clipEnd=peak+70;previousTime=performance.now()
  $('#jump').textContent='Skip'
}
function exitClip(){
  clipEnd=0;run=summaryRun;watch=summaryTape;redraw();results()
}
function advance(seek=false){
  if(run.legend&&!run.legend.park&&!run.outcome){
    const act=run.legend.picks.length
    if(act<3&&run.d>=act*5400){
      if(!watch)return draft(run,act)
      takeGear(run,act,watch.legend?.picks?.[act])
    }
  }
  let dir,jump,held,brake,fast
  if(watch){
    if(watch.inputs[playIndex+1]?.[0]===run.tick)playIndex++
    const [tick,value,pressed,hold,assist,stop,up=false]=watch.inputs[playIndex]
    fast=up;brake=stop;run.assist=assist;held=hold;dir=value;jump=pressed&&tick===run.tick
  }else{
    ;[dir,jump,held,brake=false,fast=false]=Input.sample(run)
    if(jump||fast!==inputs.at(-1)?.[6]||brake!==inputs.at(-1)?.[5]||run.assist!==inputs.at(-1)?.[4]||held!==inputs.at(-1)?.[3]||inputs.at(-1)?.[1]!==dir)inputs.push([run.tick,dir,jump,held,run.assist,brake,fast])
  }
  Ski.step(run,dir,jump,held,brake,fast)
  if(run.shadow&&!run.shadow.outcome){
    const g=run.shadow,t=run.opponent.inputs
    if(t[g.index+1]?.[0]===g.tick)g.index++
    const [tick,value,pressed,hold,assist,stop,up]=t[g.index]
    g.assist=assist
    Ski.step(g,value,pressed&&tick===g.tick,hold,stop,up)
  }
  if(watch&&selected==='chill'&&run.tick>=watch.ticks){run.outcome='Ride complete';run.first.win=run.time}
  Passport.observe(run)
  if(seek)return
  if(clipEnd&&(run.tick>=clipEnd||run.outcome))return exitClip()
  Effects.tick(run)
  for(const e of run.events)recording.push(e)
  if(run.outcome)finish()
}
const cells=[...document.querySelectorAll('i')]
let lastSpeed=-1
const hudNodes={}
function updateHud(s){
  const put=(id,value)=>{const el=hudNodes[id]??=$(id);if(el.textContent!==String(value))el.textContent=value}
  put('#score',s.id==='race'?s.time.toFixed(1)+'s':s.score.toLocaleString())
  $('#charge').hidden=!!Modes.limit(s.id)
  $('#brake').hidden=!s.course.mountain||!!watch
  $('#brake').classList.toggle('on',!!s.braking)
  const gauge=$('#balance')
  gauge.hidden=!(s.course.mountain&&(s.charge||s.air&&s.trick&&s.trick!=='pivot'))
  if(!gauge.hidden){
    const error=s.turns-Math.round(s.turns)
    const aim=s.charge?.5+(s.charge-.65)*1.5:.5+error
    gauge.style.setProperty('--aim',(Math.min(.98,Math.max(.01,aim))*100)+'%')
  }
  $('#dial').classList.toggle('fast',!!s.tucking)
  const bar=$('#rushBar')
  bar.hidden=!(s.aurora||s.windup||s.restTicks)
  $('#dial').classList.toggle('aurora',!!s.aurora)
  if(s.legend){
    bar.hidden=false
    const f=Flow.hud(s)
    bar.style.setProperty('--fill',Math.round(f.ratio*100)+'%')
    bar.style.setProperty('--mode',f.color)
    put('#rushBar',f.text)
  }else if(!bar.hidden){
    bar.style.removeProperty('--mode')
    const fraction=s.aurora?s.aurora/(Aurora.duration+120*s.extensions):s.restTicks?1-s.restTicks/Aurora.rest:s.windup/Aurora.windup
    bar.style.setProperty('--fill',Math.round(fraction*100)+'%')
    put('#rushBar',s.aurora?'×2 · '+(s.aurora/120).toFixed(1)+'s':s.restTicks?'Rest '+Math.ceil(s.restTicks/120)+'s':'Rush '+Math.ceil((360-s.windup)/120)+'s')
  }
  put('#speed',Passport.kmh(s))
  put('#distance',Math.floor(s.d/4)+' m')
  if(lastSpeed!==Math.round(s.speed)){lastSpeed=Math.round(s.speed);$('#meter').style.setProperty('--speed',(lastSpeed/(s.course.mountain?212:176)*100)+'%')}
  put('#lives',s.id==='chill'?'∞':'♥'.repeat(s.hearts)+'♡'.repeat(3-s.hearts))
  $('#chain').style.setProperty('--pct',(s.streak%20|| (s.streak?20:0))*5+'%')
  put('#coins','● '+s.coins)
  $('#coins').style.transform=reduced?'none':'scale('+(1+Math.max(0,Effects.pop()-s.time))+')'
  cells.forEach((el,i)=>el.classList.toggle('lit',!!s.rush||i<s.chain))
  if(!s.course.mountain?.vault||watch)put('#combo',watch?'REPLAY':s.id==='attack'?'Trick points':s.id==='frenzy'?'Coin points':s.rush?'RUSH '+s.rush.toFixed(1)+'s':s.combo?s.combo+' streak':'Gates 0/3')
  const ready=s.ramp&&s.air>=.26&&s.chainTricks.length===1&&s.turns>=.96&&s.trick===Freestyle.crew[s.rider].setup
  put('#jump',clipEnd?'Skip':s.trick==='pivot'?'180°':s.legend?.plus&&s.braking?'180°':s.air?(s.air<.26?'Land':ready?'Special':s.trick?(s.turns>=.84&&s.ramp&&s.chainTricks.length<3?'Link':'Air'):s.lean<-.1?'Spin':s.lean>.35?'Back':'Flip'):'Jump')
  $('#jump').classList.toggle('ready',!!ready&&!clipEnd)
  let text=s.ground==='packed'?'':Courses.snow[s.ground][2]
  if(s.course.world!=null&&s.time<3)text=Worlds.hints[s.course.world]
  const fork=s.course.objects.find(o=>o.type==='fork')
  if(fork&&fork.d-s.d<195&&!s.branch)text='← Powder  ·  Hot →'
  if(s.started)text='Escape · '+Math.ceil(Math.max(0,s.course.end-s.d)/4)+' m'
  if(!s.course.mountain?.vault)put('#buffs',Object.entries(s.powers).map(([k,t])=>Powers.catalog[k][0]+' '+Math.ceil(t-s.time)+'s').join('  ·  '))
  if(s.id==='tour')text=Routes.beats[Math.min(17,Math.floor(s.d/500))]+' · '+Math.max(0,Math.ceil(90-s.d/100))+'s'
  const racing=s.course.racers.find(r=>!r.passed&&r.deadline)
  if(racing)text=(s.id==='tour'&&!racing.drafted?'Draft to win':'Pass')+' · '+Math.max(0,racing.deadline-s.time).toFixed(1)+' s'
  if(s.course.show!=null)text=Festivals.catalog[s.course.show][1]
  if(s.mission&&s.time<4)text=s.mission
  if(!text&&s.time<4)text='Daily · '+s.coins+' / '+Passport.task(s.date)+' coins'
  if(Modes.limit(s.id))text=(s.id==='attack'?'Tricks':'Coins')+' · '+Math.ceil(Modes.limit(s.id)-s.time)+'s'
  if(s.id==='race')text='Rank '+(s.place||4)+' / 4 · '+Math.ceil((s.course.end-s.d)/4)+' m'
  if(s.id==='escape'&&!s.started)text='Gates → yellow lanes'
  if(s.id==='endless'&&s.time<4)text='Stay inside gates'
  if(s.id==='ghost')text=s.shadow?Math.abs(Math.round((s.d-s.shadow.d)/4))+' m '+(s.d<s.shadow.d?'behind':'ahead'):'Set your time'
  if(s.id==='daily')text=s.date+' UTC'
  if(s.id==='chill'&&s.time<4)text='Pause to finish'
  const edge=s.course.objects.find(o=>o.type==='edge'&&!o.hit&&o.d-s.d<=285)
  if(edge){
    const target=edge.heart&&s.hearts<3?'♥ +1':'♛ Gate +900–1,400'
    text=(edge.x<0?'« ':'')+target+' · '+Math.ceil((edge.d-s.d)/4)+' m'+(edge.x>0?' »':'')
  }
  if(s.carrying)text='♛ Next gate +900 · Center +1,400'
  if(s.course.mountain){
    const m=s.course.mountain
    text=Mountain.sites[(m.current||m.sections[0]).k][0]+' · '+Math.round(m.alt)+' m'
    const v=m.vault
    if(v&&!watch)put('#combo','◆ '+v.loot+' ×'+v.mult)
    const j=m.current||m.sections[0]
    if(v)put('#distance',j.zoneName||'Summit')
    if(j.choices&&!j.locked)text=(v?Journey.bands[j.band??m.band]:'Choose')+' · '+Math.ceil((j.start-s.d)/4)+' m'
    else if(j.rank!=null)text=Mountain.sites[j.k][0]+' · Coins ×'+(j.rank+1)
    text=Challengers.hint(s)||text
    if(v){
      const [name,n]=Challengers.skills[s.rider]
      put('#buffs',m.ready?{nova:'Jump · Air',pip:'Turn + brake',lux:'Brake · Focus'}[s.rider]:s.powers.slow?'Focus':name+' '+(m.energy||0)+'/'+n)
    }
    const gap=s.course.objects.find(o=>o.type==='gap'&&!o.hit&&o.d-s.d<165)
    const arch=s.course.objects.find(o=>o.type==='arch'&&!o.hit&&o.d-s.d<224)
    if(arch)text=(s.air?'Low roof':s.speed*.9>arch.limit?'Brake':'Stay low')+' · '+arch.limit+' km/h'
    else if(s.charge)text=s.charge>=.59&&s.charge<=.71?'Release!':'Jump · '+Math.min(100,Math.round(s.charge/.65*100))+'%'
    else if(s.braking)text='Braking'
    else if(s.air&&s.trick)text=s.prepared?'Landing':'Release upright'
    else if(gap)text=s.air?'Over the gap':gap.d-s.d<48?'Jump!':'Gap · '+Math.ceil((gap.d-s.d)/4)+' m'
  }
  if(s.legend&&!watch){
    const q=s.course.mountain.current
    if(q?.locked&&!q.showdown&&!q.checked)put('#buffs',s.gates-q.gates>=2?'Gates ✓':'Gates '+(s.gates-q.gates)+'/2')
  }
  if(s.flow?.switch&&!watch){
    const q=s.course.mountain.current
    const gates=q?.locked&&!q.showdown&&!q.checked?' · '+Math.min(s.gates-q.gates,2)+'/2':''
    put('#buffs','↶ Switch '+(s.flow.switchChain||0)+gates)
  }
  const heat=s.course.mountain?.current?.crew
  if(heat?.finished&&s.time-heat.finished<1.35&&!watch)put('#buffs',Crew.status(s))
  $('#combo').classList.toggle('storm',!!s.legend?.storm&&!watch)
  if(s.legend?.storm&&!watch){
    const lead=Math.max(0,s.legend.lead??12)
    put('#combo','Storm '+lead.toFixed(1)+'s')
    $('#combo').style.color=lead<4?'#ffb0ad':'#ffe872'
  }else $('#combo').style.color=''
  if(s.course.mountain)text=Encounters.hint(s)||text
  const purse=s.course.mountain?.vault
  if(purse?.save)text='Jump now!'
  else if(purse?.lodge)text=!purse.loot?'Empty purse · keep skiing':purse.mult===5?'Maximum · banking':'Lodge · steer to choose'
  $('#tally').classList.toggle('danger',!!purse&&s.hearts===1)
  const pin=$('#routePin')
  pin.hidden=!purse
  $('#distance').hidden=!!purse
  if(purse){
    put('#routePin',s.legend?.park?'Pause':'Map '+(Math.min(Math.floor(s.d/Mountain.span)+1,s.course.mountain.total))+'/'+s.course.mountain.total)
    const initial=s.legend?.park?s.course.mountain.current.start-360:0
    pin.style.setProperty('--pct',Math.min(100,Math.floor(100*(s.d-initial)/(s.course.end-initial)))+'%')
  }
  let advice=Guidance.read(s,!!navigator.maxTouchPoints)
  if(s.legend)advice=Legend.hint(s,advice)
  const card=$('#advice')
  card.hidden=!advice
  const move=advice?.action||''
  if(card.dataset.move!==move)card.dataset.move=move
  put('#brake',move==='crouch'?'Crouch':'Brake')
  if(move==='crouch'&&!s.course.mountain?.current?.showpiece?.ride)text=s.braking?'Stay low · '+Math.ceil(s.speed*.9)+' km/h':'No jumping'
  if(move==='jump')text=advice.tone==='jump'?(s.charge?'Release now!':'Jump now!'):s.charge?'Release on cue':'Watch for yellow'
  if(card.className!==(advice?.tone||'')){
    card.className=advice?.tone||''
    if(mode==='play'&&(card.className==='jump'||card.className==='brake'))AudioEngine.play({type:'actionCue',jump:card.className==='jump'})
  }
  if(advice){
    const side=(s.course.mountain?.current?.race?.side||1)>0?'left':'right'
    if(card.dataset.side!==side)card.dataset.side=side
    put('#advice strong',advice.title)
    put('#advice span',advice.detail)
  }
  if(s.stamina!=null&&s.stamina<1.75)put('#buffs',s.stamina>0?'Sprint '+s.stamina.toFixed(1)+' s':'Release to recharge')
  const snow=s.course.tiles.find(t=>t.kind==='powder'&&s.d>=t.start-135&&s.d<t.stop)
  if(snow&&!s.classic&&!move&&s.id!=='attack'&&s.id!=='race'&&!purse?.save&&!purse?.lodge&&!s.carrying){
    text=snow.w>=1?'Powder ×2 coins · Mint » speed':snow.x<0?'← Powder ×2 coins':'Powder · ×2 coins →'
    if(s.ground==='powder'&&!s.air)text='×2 coins · Tight turns'+(s.stamina==null&&s.id!=='tour'?' · ×2 charge':'')
    else if(s.ground==='turbo'&&snow.w>=1)text='Fast lane »'
  }
  const item=Loot.receipt(s)
  const show=item&&!purse?.save&&!purse?.lodge&&!move&&!(s.course.mountain?.current?.choices&&!s.course.mountain.current.locked)
  $('#status').classList.toggle('loot',!!show)
  if(show)text=item.join('\n')
  else if(s.carrying&&!move)text='♛ Next gate +900 · Center +1,400'
  if(s.legend&&!move&&!show&&!purse?.save&&!purse?.lodge)text=Legend.status(s,text)
  put('#status',text)
}
function redraw(){
  if(run){updateHud(run);playfield(run)}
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
    acc+=delta*(!reduced&&(run.crash>.23||clipEnd)?.55:1)
    while(acc>=Ski.dt&&mode==='play'){advance();acc-=Ski.dt}
    if(mode==='play')AudioEngine.mix(run)
    redraw()
  }else if(!run&&!reduced&&now-(frame.last||0)>32){
    frame.last=now;clock=now/1000;snowfield(true)
  }
  requestAnimationFrame(frame)
}
$('#start').onclick=()=>start()
$('#legendRun').onclick=()=>legendMenu()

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
  dialog('controls','Ski controls','<p>Drag up or hold ↑ for 3s for Aurora Rush on open courses. Hold Jump in the air for extra turns. Release upright. Left spins, right backflips. Tap again after a rotation for a grab.</p><p id="tiltNote"></p>',[
   ['Landing assist · '+(p.assist?'On':'Off'),()=>opt('assist',!p.assist)],
   ['Sensitivity · '+p.sensitivity+'×',()=>opt('sensitivity',p.sensitivity===1?1.25:p.sensitivity===1.25?.75:1)],
   ['Jump button · '+(p.left?'Left':'Right'),()=>opt('left',!p.left)],
   ['Tilt · '+(Input.tilting?'On':'Off'),async()=>{if(await Input.motion())controls();else $('#tiltNote').textContent='Tilt unavailable. Drag to steer.'}],
   ['Back',()=>run?pause():help()]])
}

function mountains(){
  const ski=k=>{selected='world'+k;start()}
  const next=Math.min(11,profile.peaks)
  dialog('mountains','Mountain map','<p>'+profile.peaks+' / 12 cleared · '+(profile.peaks===12?'All peaks open':'Finish the gold peak to advance')+'</p>'+Atlas.peaks(profile.peaks)+(profile.peaks<11?'<p>Tap any gray peak to practice.</p>':''),[
    [(profile.peaks===12?'Replay ':'Ski ')+Worlds.names[next],()=>ski(next)],['Descent map',journeyMenu],['Back',routes]])
  for(const b of panel.querySelectorAll('[data-peak]'))b.onclick=()=>ski(Number(b.dataset.peak))
}

function eventMenu(){
 dialog('events','Event passes','Pick a challenge. Clear it for 500 points.',[
 ...Festivals.catalog.map(([name],i)=>[name,()=>{selected='event'+i;start()}]),['Back',routes]])
}

function nextGoal(){
 const g=Passport.goals.find((g,i)=>!Passport.earned(profile,i))
 return g?g[2]+' · '+(profile.progress[g[0]]||0)+' / '+g[1]+' for '+g[3]:'Collection complete!'
}
function passport(){
 const today=Passport.day(),count=Passport.goals.filter((_,i)=>Passport.earned(profile,i)).length
 dialog('passport','Ski passport',
  (volatileSave?'<p>Session only · storage unavailable</p>':'')+
  '<p class="prize">Daily · '+(profile.days[today]?'Medal earned':'Collect '+Passport.task(today)+' coins in one run')+'</p>'+
  '<p>'+nextGoal()+'</p>',[
  ['Locker <small>'+count+' / '+Passport.goals.length+'</small>',()=>locker(0)],
  ['Peak tour <small>'+profile.peaks+' / 12</small>',()=>{selected='world'+Math.min(profile.peaks,11);start()}],
  ['Riders · Free',()=>riders()],['Records & tricks',records],['Mountain map',mountains],['Main menu',home]])
}
function records(){
 const list=Object.entries(profile.records).filter(([k])=>k==='legacy'||Journey.options.some(n=>k==='descent-'+n)||k.startsWith('v3.0/')||k==='endless-v2'||Object.hasOwn(Courses.names,k)||/^daily-\d+-\d{4}-\d\d-\d\d$/.test(k))
 dialog('records','Logbook','<p>'+Object.entries(Freestyle.names).filter(([m])=>profile.moves[m]).map(([m,n])=>n+' ×'+Number(profile.moves[m])).join(' · ' )+'</p>'+
  (list.map(([k,n])=>'<p>'+(k.startsWith('descent-')?'Descent · '+k.slice(8):k.startsWith('v3.0/')?'3.0 · '+(Courses.names[k.slice(5)]||'Survival'):k==='endless-v2'?'Endless Rush':k==='endless'?'Earlier survival':Courses.names[k]||(k.startsWith('daily-')?'Daily '+k.slice(-10):'Legacy best'))+' · '+Number(n).toLocaleString()+'</p>').join('')||'<p>Complete a run to set your first record.</p>'),[['Back',passport]])
}
function locker(i){
 const {goals,earned}=Passport
 const [k,total,mission,name,slot,,route]=goals[i],on=profile.gear[slot]===i,ready=earned(profile,i)
 const kit=Passport.outfit(profile,i)
 const target=k==='summits'?'world'+Math.min(profile.peaks,11):k==='stars'?'event'+(Array.from({length:15},(_,j)=>j).find(j=>!profile.wins['event'+j])??0):route
 dialog('locker',name,'<canvas id="model" width="550" height="320"></canvas><p>'+mission+' · '+Math.min(total,profile.progress[k]||0)+' / '+total+'</p>',[
  [ready?(on?'Unequip':'Equip'):'Try · '+Courses.names[target],()=>{
   if(!ready){selected=target;start();run.mission=mission;return}
   if(on)delete profile.gear[slot]
   else {
     if(slot==='board')delete profile.gear.skis
     if(slot==='skis')delete profile.gear.board
     profile.gear[slot]=i
   }
   persist();locker(i)
  }],
  ['‹ Previous',()=>locker((i+goals.length-1)%goals.length)],['Next ›',()=>locker((i+1)%goals.length)],['Back',passport],
  ...goals.map((g,j)=>[g[3]+'<small>'+(profile.gear[g[4]]===j?'On':earned(profile,j)?'Ready':'Locked')+'</small>',()=>locker(j)])])
 const main=c;c=$('#model').getContext('2d')
 try{
   if(kit.trail)for(let j=0;j<10;j++)spark(30+j*25,280-j*2,17-j,kit.trail)
   rider(148,270,1.34,-.3,0,0,true,{kit})
   rider(402,270,1.34,.18,0,0,false,{kit})
 }finally{c=main}
}

function modesMenu(){
 dialog('modes','Game modes','Pick a challenge or take a free ride.',[
   ...Object.entries(Modes.menu).map(([id,[name,goal]])=>[name+'<small>'+(id==='daily'?Passport.day():id==='ghost'&&personal?(personal.ticks/120).toFixed(2)+'s':Modes.limit(id)?Modes.limit(id)+'s':'›')+'</small>',()=>{
     dialog('brief',name,'<p>'+goal+'</p>'+(id==='daily'?'<p>'+Passport.day()+' UTC</p>':'')+'<p>Best · '+(profile.records[recordKey(id)]||0)+'</p>',[
       ['Start',()=>{selected=id;start()}],['Back',modesMenu]])
   }]),['Back',routes]])
}

function riders(id=profile.rider,style=profile.style){
 function equip(){
   profile.rider=id;profile.style=style
   // Choosing a new character replaces a previous character costume.
   delete profile.gear.character
   persist()
 }
 const chosen=Freestyle.crew[id]
 const setup=Freestyle.names[chosen.setup].toLowerCase()
 const cue={nova:'Keep straight',pip:'Steer right',lux:'Steer left'}[id]
 dialog('riders','Choose a rider',
  '<div id="lineup"></div><div id="styles" role="group" aria-label="Free outfits"></div><div id="signature"><strong>'+chosen.move+
  '</strong> · +450<p>Off a big ramp, '+cue.toLowerCase()+' and tap Jump for a '+setup+
  '. Tap Special after one turn. Release and land straight.</p><p>Descent · '+({nova:'3 perfect tricks extend the next jump.',pip:'3 close calls unlock a dash. Brake while turning hard.',lux:'5 perfect gates unlock slow motion. Brake to focus.'})[id]+'</p></div>',[
    ['Ski as '+chosen.name,()=>{equip();home()}],
    ['Train in Flight school',()=>{equip();selected='tricks';start()}],
    ['Back',home]])
 const box=$('#lineup')
 for(const [key,r] of Object.entries(Freestyle.crew)){
   const btn=document.createElement('button')
   btn.setAttribute('aria-pressed',key===id)
   btn.innerHTML='<canvas width="216" height="235"></canvas>'+r.name
   btn.onclick=()=>riders(key,style)
   box.append(btn)
   const main=c;c=btn.firstChild.getContext('2d')
   const kit=Passport.outfit({...profile,rider:key,style,gear:{...profile.gear,character:null}})
   try{rider(112,194,1.06,-.25,0,0,true,{kit})}finally{c=main}
 }
 for(const [key,item] of Object.entries(Passport.styles)){
   const btn=document.createElement('button')
   btn.textContent=item.name;btn.setAttribute('aria-pressed',key===style)
   btn.onclick=()=>{riders(id,key);$('#styles [aria-pressed=true]').focus({preventScroll:true})}
   $('#styles').append(btn)
 }
 $('#lineup [aria-pressed=true]').focus({preventScroll:true})
}

function journeyMenu(i=0){
  if(!Number.isInteger(i))i=0
  const seed=20000+i*1000+Math.floor(Math.random()*1000)
  const preview=Ski.create('descent',seed)
  const tabs=Journey.labels.map((name,n)=>'<button aria-pressed="'+(n===i)+'">'+name+'<small>'+['~90 sec','3–5 min','6–10 min'][n]+'</small></button>').join('')
  dialog('expedition','Mountain descent','<div id="journeys">'+tabs+'</div>'+Atlas.view(preview,true)+
    '<p>Scroll the map. Steer at each fork. ★ is an optional rival. Bank left or risk double at lodges.</p>',[
    ['Ski '+Journey.labels[i],()=>openDescent(i,seed)],
    ['★ Legend · 9 forks',()=>legendMenu()],['Mountain rivals',rivalMenu],['Practice terrain',()=>rehearse()],['Back',home]])
  $('#journeys').querySelectorAll('button').forEach((button,n)=>button.onclick=()=>{if(n!==i){journeyMenu(n);$('#journeys [aria-pressed=true]').focus({preventScroll:true})}})
}
function rehearse(page=0){
  const groups=[Mountain.sites,Encounters.hazards,Encounters.rare]
  dialog('practice',['Terrain','Hazards','Rare events'][page],'Practice runs stay out of the journey records.',[
    [['Hazards','Rare events','Terrain'][page]+' ›',()=>rehearse((page+1)%3)],
    ...groups[page].map(([title],i)=>[title,()=>{
      selected='descent'
      for(const key of ['duel','rare','hazard','site','fork'])query.delete(key)
      query.set(['site','hazard','rare'][page],String(i));start()
    }]),['Back',journeyMenu]])
}
function trailMap(s){
  if(s.legend?.park)return '<p>'+Park.list[s.legend.park][3]+'</p>'
  const m=s.course.mountain,v=m.vault
  return Atlas.view(s)+'<p>Banked '+v.bank+' · Lost '+v.lost+' · '+Math.round(Math.max(0,s.course.end-s.d)/4)+' m left</p>'
}
$('#routePin').onclick=()=>{if(mode==='play')pause()}
$('#expedition').onclick=journeyMenu
if(Object.hasOwn(Park.list,query.get('stunt')))stuntMenu(query.get('stunt'))
else if(/^([3][0-9]|4[01])[0-9]{3}$/.test(query.get('legend')))legendMenu()
