"""Original Powder Rush score 'First Light'. Render deterministic stems and effects.
Run from repository root with numpy, scipy and ffmpeg. No external samples.
"""
import numpy as np, subprocess as sp, base64, json, tempfile
from scipy.signal import butter,sosfilt
from pathlib import Path
R=32000
rng=np.random.default_rng(218)
sin=lambda x:np.sin(x*2*np.pi)
hz=lambda n:440*2**((n-69)/12)
def time(d): return np.arange(round(d*R))/R
def env(t,a=.005,r=.022):return np.minimum(1,t/a)*np.minimum(1,(t[-1]-t)/r)
def noise(t,lo,hi):
    x=sosfilt(butter(2,[lo,hi],fs=R,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    return x/max(.0001,x.std())
def encode(x,bitrate='80k'):
    with tempfile.TemporaryDirectory() as folder:
        target=Path(folder)/'stem.mp3'
        sp.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(R),'-ac',str(1 if x.ndim==1 else x.shape[1]),'-i','pipe:0','-b:a',bitrate,str(target)],input=x.astype('<f4').tobytes(),check=True)
        return base64.b64encode(target.read_bytes()).decode()
beat=60/128
N=int(32*beat*R)
layers={k:np.zeros((N,2)) for k in ['kit','bass','keys','aurora','lead','bells','drive','pursuit']}
def put(k,b,y,v=1,p=0):
    i=int(b*beat*R)%N
    v=v*np.array([[np.sqrt(1-p),np.sqrt(1+p)]])
    z=y[:,None]*v
    n=min(N-i,len(z))
    layers[k][i:i+n]+=z[:n]
    if n<len(z):layers[k][:len(z)-n]+=z[n:]
def instrument(kind,n,d):
    t=time(d);f=hz(n);ph=t*f
    if kind=='bass':
        return np.tanh((sin(ph)+.39*sin(2*ph)+.24*sin(ph*3)*np.exp(-17*t))*1.7)*env(t,.004,.046)*np.exp(-1.9*t)
    if kind=='pad':
        return sum(sin(ph*m*(1+det))/m**1.5 for m in range(1,6) for det in [-.003,.003])*.48*env(t,.27,.56)
    if kind=='key':
        return (sin(ph+.18*np.exp(-9*t)*sin(2*ph))+.3*sin(ph*2.002)+.14*sin(ph*3.99))*np.exp(-6*t)*env(t,.003)
    if kind=='lead':
        w=ph+.055*sin(5.3*t)-.29*np.exp(-80*t)
        return (sin(w)+.48*sin(w*1.005)+.21*sin(2*w)+.11*sin(3*w))*env(t,.018,.065)*np.exp(-2.4*t)
    return (sin(ph)+.37*sin(2.003*ph)+.21*sin(3.98*ph))*env(t,.002)*np.exp(-10*t)
# Bm9 · Gmaj9 · D6/9 · A6sus · Bm9 · Gmaj9 · Em9 · A7sus
chords=[(35,[50,57,61,66]),(31,[50,54,59,69]),(38,[54,57,59,64]),(33,[52,57,62,66]),
        (35,[50,54,57,61]),(31,[50,57,59,66]),(40,[55,59,62,66]),(33,[52,55,59,62])]
hook=[[(0,74,1),(.75,78,.5),(1.5,81,.8),(2.5,78,.4),(3,76,.9)],
      [(.25,74,.55),(1,71,1.4),(2.75,69,.5),(3.5,71,.4)],
      [(0,74,.8),(1,78,.5),(1.5,81,1.25),(3,83,.65)],
      [(0,81,.9),(1,76,.6),(1.75,74,.5),(2.5,76,1.2)],
      [(0,74,.8),(.75,78,.6),(1.5,81,.75),(2.5,83,.5),(3,85,.95)],
      [(0,83,1.4),(1.75,81,.45),(2.5,78,.7),(3.5,74,.45)],
      [(0,76,.7),(.75,78,.8),(1.5,79,.8),(2.5,78,.45),(3,76,.6)],
      [(0,74,.65),(.75,71,.6),(1.5,69,.68),(2.5,73,.75),(3.5,76,.45)]]
for j,(root,notes) in enumerate(chords):
    b=j*4
    for i in range(4):
        t=time(.41)
        kick=sin(51*t+2.5*(1-np.exp(-47*t)))*np.exp(-10*t)+.13*noise(t,1700,6200)*np.exp(-180*t)
        put('kit',b+i,kick*env(t,.0006),.64)
        if i%2:
            t=time(.27)
            clap=noise(t,850,9700)*(.14+sum(np.exp(-112*np.maximum(0,t-off))*(t>off) for off in (0,.012,.024)))*np.exp(-9*t)
            put('kit',b+i+.009,env(t,.001)*(.42*sin(188*t)*np.exp(-22*t)+clap*.54),.52)
        for off,lev,decay in [(.5,.092,24),(.775,.04,65),(.02,.037,92)]:
            t=time(.2)
            put('kit',b+i+off,noise(t,6500,14100)*np.exp(-decay*t)*env(t,.0005),lev,.38 if off==.5 else -.5)
        for u in range(4):
            n=notes[[0,1,3,2,0,2,1,3][(i*4+u)%8]]
            put('drive',b+i+u*.25,instrument('key',n+12,.2),.071 if u%2 else .092,(-1)**u*.56)
            put('pursuit',b+i+u*.25,instrument('bass',root+12+(7 if u==3 else 0),.105),.16 if u%2 else .1)
        if i in [0,2]:
            t=time(.61)
            put('pursuit',b+i,sin(79*t+1.3*(1-np.exp(-26*t)))*np.exp(-6*t)*env(t),.36)
    for off,n,v in [(0,0,.7),(.5,0,1),(1.25,12,.73),(1.75,0,1),(2.5,0,1),(3.25,7,.76),(3.75,12,.62)]:
        put('bass',b+off,instrument('bass',root+n,.19 if off==3.25 else .17),.32*v)
    for i,n in enumerate(notes):
        put('aurora',b-.25,instrument('pad',n,2.46),.084,[-.63,.48,.72,-.4][i])
        for off,v in [(.48,1),(1.51,.78),(2.76,.9),(3.49,.8)]:
            put('keys',b+off+i*.012,instrument('key',n,.6),.113*v,(i-1.5)*.34)
    for off,n,length in hook[j]:
        put('lead',b+off,instrument('lead',n-12,length*beat),.13,-.12)
    for i,off in enumerate([.25,1.75,2.25,3.25]):
        put('bells',b+off,instrument('bell',notes[[1,3,2,0][i]]+12,.55),.11,(-1)**i*.46)
    if j%4==3:
        t=time(.46)
        put('pursuit',b+3,noise(t,500,7000)*env(t,.43),.065)
        for i in range(4):
            t=time(.1)
            put('kit',b+3+i*.25,noise(t,700,8500)*env(t,.001)*np.exp(-35*t),.05+i*.028)
for k,y in layers.items():
    if k not in ('kit','bass','pursuit'):
        for offset,gain in [(beat*.75,.18),(beat*1.5,.09),(.019,.09),(.037,.065),(.059,.045)]:
            y+=np.roll(y[:,::-1],round(R*offset),axis=0)*gain
        y*=1-.34*np.exp(-np.mod(time(15),beat)[:,None]*11)
    y[:]=np.tanh(y*1.25)
out=Path('src/score.js')
out.write_text('// Generated by tools/score.py. Eight aligned 15-second loops.\nconst ScoreData='+json.dumps({k:encode(y) for k,y in layers.items()})+'\n')

# Mono one-shots. Runtime panning, reflections and alternate takes add space.
samples={}
def save(name,y,target=.14):
    y=y*env(time(len(y)/R),.001,.012)
    y=y*min(.94/np.max(abs(y)),target/np.sqrt(np.mean(y*y)))
    samples[name]=y
def bell(f,alt=False):
    t=time(.56)
    x=(sin(f*t)*np.exp(-8*t)+.38*sin(2.007*f*t)*np.exp(-15*t)+.14*sin(3.73*f*t)*np.exp(-35*t))
    click=noise(t,3900,10200)*np.exp(-160*t)*.35
    ping=np.maximum(0,t-.059)
    if alt:x=.55*x+.85*sin(.5*f*t+.25*sin(f*t)*np.exp(-12*t))*np.exp(-8*t)
    return click+x+.26*sin(1.5*f*ping)*np.exp(-11*ping)
for i,n in enumerate([86,90,93]):
    for variant in ['glass','brass']:save(variant+str(i),bell(hz(n),variant=='brass'),.138)
def phrase(ns,delay=.073):
    out=np.zeros(round(R*(len(ns)*delay+.6)))
    for i,n in enumerate(ns):
        add=bell(hz(n),True)
        start=int(i*R*delay)
        out[start:start+len(add)]+=add
    return out
for title,seq in {
 'five':[78,81,86],'ten':[76,78,81,86,90],'jackpot':[74,78,81,83,86,90,93,95,98],
 'treasure':[62,69,74,78,81,86,90],'giant':[50,62,74,86],'gate':[66,69],'perfect':[74,78,81],
 'shortcut':[69,73,76,81],'gem':[78,83,86,90],'finish':[62,66,69,74,81,78,86],
 'record':[62,69,78,81,86,90,93,98],'lose':[69,66,64,59],'start':[74,81],'trick':[69,74,78,86],
 'miss':[61,55],'clear':[69,76],'pick':[81],'chain':[57,69,76,81]
 }.items():save(title,phrase(seq,.105 if title in ['record','finish','lose'] else .054))
def swish(name,d,f1,f2,low,high,peak,tonal):
    t=time(d)
    f=f1*(f2/f1)**(t/d)
    ph=np.cumsum(f)/R
    air=noise(t,low,high)
    z=(sin(ph)+.34*sin(ph*2))*tonal+air*.42
    gain=np.interp(t,[0,d*peak,d],[0,1,0])**1.7
    save(name,z*gain)
for args in [
 ('boost',.91,58,590,340,8500,.38,1.4),('ignition',.41,170,47,50,450,.05,1.4),
 ('approach',.37,108,400,500,2800,.85,.24),('hop',.31,180,720,900,7700,.22,.38),
 ('launch',.6,137,840,340,6200,.24,.5),('sky',.98,106,1050,160,4600,.31,.62),
 ('spin',.51,1400,160,400,7100,.52,.15),('flip',.38,360,70,240,4200,.36,.26),
 ('pass',.5,620,110,340,4400,.48,.12),('magnet',.33,380,1800,2400,7600,.48,.82),
 ('pole',.48,730,270,1700,7600,.04,1.2),('whip',.18,1300,190,1800,9700,.46,.21),
 ('brush',.35,330,91,1400,5400,.31,.01),('ice',.62,1980,2600,2600,9700,.23,.28),
 ('alarm',1.22,186,137,270,600,.15,2),('hot',.58,90,220,60,900,.34,.51),
 ('cosmic',.87,440,1760,1200,6800,.55,.73),('powder',.58,210,53,90,2000,.15,.11)
]:swish(*args)
def impact(title,d,f,lo,hi,taps,bass):
    t=time(d);y=np.zeros_like(t)
    for j,offset in enumerate(taps):
        u=np.maximum(t-offset,0);freq=f*rng.uniform(.84,1.16)
        z=sin(u*freq+1.12*(1-np.exp(-60*u)))+.3*sin(2.13*u*freq)
        y+=(t>=offset)*(bass*z*np.exp(-16*u)+noise(t,lo,hi)*np.exp(-26*u))/(1+.27*j)
    save(title,y+noise(t,75,1300)*.3*np.exp(-4*t))
for name,f,lo,hi,taps,bass in [
 ('press',71,200,3100,[0,.025],1),('land',61,720,4800,[0,.035],2),
 ('rough',84,690,5100,[0,.072,.137],1.6),('heavy',48,180,4200,[0,.031,.09],2.7),
 ('bump',135,120,850,[0,.028],2),('trunk',69,300,3400,[0,.02,.102],2.2),
 ('branch',353,680,6700,[0,.016,.069],1.24),('clatter',620,930,7600,[0,.068,.173,.208,.3],.9),
 ('break',110,190,6700,[0,.051,.062,.134,.27],1.34),('snap',320,1800,9300,[0,.015],1),
 ('fence',226,590,5100,[0,.03,.08,.15,.34],1.86),('crack',1170,1960,8400,[0,.04,.055,.112],1.3),
 ('slap',287,740,4900,[0,.07,.094],1),('chop',184,600,6800,[0,.012,.093,.176],.72)
]:impact(name,.69,f,lo,hi,taps,bass)
# Wordless skier calls using moving formants. No recorded voices.
def voice(d,pitch,peaks):
    t=time(d);x=np.zeros_like(t);f=np.interp(t,[0,d*.33,d],pitch)*(1+.024*sin(7*t))
    ph=np.cumsum(f)/R
    for h in range(1,24):
        v=sum(np.exp(-((h*f-k)/145)**2) for k in peaks)
        x+=sin(ph*h)*(.13+v)/np.sqrt(h)
    return x*env(t,.048,d*.38)
save('grunt',voice(.25,[138,205,86],[560,1270,2440]))
save('woo',voice(.54,[246,568,352],[510,1010,2570]))
save('hey',voice(.31,[163,320,203],[721,1690,2480]))
t=time(1.44)
crowd=noise(t,380,2300)*.63
for i in range(32):
    call=voice(rng.uniform(.33,.9),np.array([205,416,285])*rng.uniform(.63,1.57),[560,910,1750])
    a=int(R*rng.uniform(0,.48));crowd[a:a+len(call)]+=call*.35
save('crowd',crowd*env(t,.11,.74))
for name,lo,hi in [('hiss',2400,7200),('edge',650,4600),('wind',110,770),('rumble',32,167),('avalanche',52,470),('skid',460,2800),('cascade',180,1700)]:
    t=time(2.5)
    x=noise(t,lo,hi)
    if name in ['edge','skid','cascade']:x*=.59+.41*sin(t*21+.38*sin(t*9))
    if name=='avalanche':x+=1.2*noise(t,38,93)
    if name in ['cascade','skid']:x*=np.exp(-3*t)*env(t,.045)
    save(name,x)
starts={};audio=[]
for key,y in samples.items():
    audio.extend([np.zeros(2400),y])
    starts[key]=[(sum(len(i) for i in audio)-len(y))/R,len(y)/R]
Path('src/sounds.js').write_text('// Generated by tools/score.py\nconst SampleMap='+json.dumps(starts)+'\nconst SampleData="'+encode(np.concatenate(audio),'96k')+'"\n')
print(len(samples),'samples')
