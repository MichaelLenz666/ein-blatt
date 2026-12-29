import numpy as np, wave
SR=44100; BPM=150; B=60/BPM; rng=np.random.default_rng(3)
f=lambda m:440*2**((m-69)/12)
def zupf(m,d,v=1,hell=.5):
    n=int(SR*max(d*1.0+.9,1.2)); p=SR/f(m); N=int(p); x=rng.uniform(-1,1,N); x=np.convolve(np.r_[x,x[:3]],[.25,.5,.25],'same')[:N]
    y=np.zeros(n); y[:N]=x; frac=p-N; g=.996 if m<60 else .993
    # blockweise Karplus-Strong
    for i in range(N,n,N-1):
        e=min(i+N-1,n); k=np.arange(i,e); a=y[k-N]; b=y[np.maximum(k-N-1,0)]; y[i:e]=g*((1-.5*(.5+frac*.5))*a+.5*(.5+frac*.5)*b)
    t=np.arange(n)/SR; return v*y*np.minimum(1,t*400)*np.exp(-t*1.1)
def hk(d,a,r,n):
    t=np.arange(n)/SR; return np.clip(t/a,0,1)*np.clip((d+r-t)/r,0,1)
def floete(m,d,v=1):
    n=int(SR*(d+.08)); t=np.arange(n)/SR; vib=1+.004*np.sin(2*np.pi*5.4*t)*np.clip(t*5-.6,0,1); ph=2*np.pi*np.cumsum(f(m)*vib*(1-.02*np.exp(-t*60)))/SR
    y=np.sin(ph)+.16*np.sin(2*ph)+.12*np.sin(3*ph)+.03*np.sin(5*ph); r=rng.normal(0,1,n); r=r-np.convolve(r,np.ones(12)/12,'same')
    return v*(y+.05*r+.25*r*np.exp(-t*70))*hk(d,.02,.06,n)*.5
def schalmei(m,d,v=1):
    n=int(SR*(d+.05)); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum(f(m)*(1+.005*np.sin(2*np.pi*5.8*t)))/SR; y=0
    for h in range(1,22):
        q=f(m)*h
        if q>12000:break
        y=y+np.sin(h*ph)*(1/h**.6)*(.25+np.exp(-((q-1250)/500)**2)+.7*np.exp(-((q-2900)/700)**2))
    return v*y*hk(d,.015,.04,n)*.22
def leier(m,d,v=1):
    n=int(SR*d); t=np.arange(n)/SR; y=0
    for c in(-.004,.003): 
        ph=2*np.pi*f(m)*(1+c)*t; y=y+sum(np.sin(h*ph)/h*np.exp(-h/7) for h in range(1,18))
    schn=.75+.25*np.maximum(0,np.sin(2*np.pi*t/(B*1.5)))**3
    return v*y*schn*hk(d-.3,.3,.3,n)*.3
def bumm(v=1,hoch=0):
    n=int(SR*.6); t=np.arange(n)/SR; ph=2*np.pi*np.cumsum((62+60*hoch)+70*np.exp(-t*35))/SR; return v*(np.sin(ph)*np.exp(-t*(8+10*hoch))+.12*rng.normal(0,1,n)*np.exp(-t*90))
def schelle(v=1):
    n=int(SR*.22); t=np.arange(n)/SR; r=np.diff(rng.normal(0,1,n+2),2); r=r*(.5+.5*np.sin(2*np.pi*31*t)**2); return v*r*np.exp(-t*20)*.18
L=int(SR*75); mix=np.zeros((L,2))
def dazu(y,b,pan=0):
    i=int(b*B*SR); e=min(L,i+len(y)); y=y[:e-i]; mix[i:e,0]+=y*np.sqrt((1-pan)/2)*1.2; mix[i:e,1]+=y*np.sqrt((1+pan)/2)*1.2

def warm(y,fc):
    F=np.fft.rfft(y);q=np.fft.rfftfreq(len(y),1/SR);return np.fft.irfft(F/(1+(q/fc)**4)**.5,len(y))
def fidel(m,d,v=1):
    n=int(SR*(d+.1));t=np.arange(n)/SR;ph=2*np.pi*np.cumsum(f(m)*(1+.003*np.sin(2*np.pi*5*t)*np.clip(t*4-.5,0,1)))/SR;y=0
    for h in range(1,16):
        q=f(m)*h
        if q>6000:break
        y=y+np.sin(h*ph+h*h*.7)/h*(.5+np.exp(-((q-450)/250)**2)+.6*np.exp(-((q-1500)/600)**2))
    return v*y*hk(d,.05,.1,n)*(1+.04*np.sin(2*np.pi*3*t))*.3
def darm(m,d,v=1):return warm(zupf(m,d,1),1900)*v*1.6
def holz(m,d,v=1):return warm(floete(m,d,v),2600)
def trommel(v=1,h=0):return warm(bumm(v,h*.45),900)
# Melodie von „Happy Birthday“ in g-dorisch (b statt h, f statt fis), Auftakt auf 3
HB=[(62,.5),(62,.5),(64,1),(62,1),(67,1),(65,2),(62,.5),(62,.5),(64,1),(62,1),(69,1),(67,2),(62,.5),(62,.5),(74,1),(70,1),(67,1),(65,1),(64,1),(72,.5),(72,.5),(70,1),(67,1),(69,1),(67,2)]
UN=[43,41,41,43,43,48,43,43]
TZ=[(67,1),(69,.5),(70,.5),(69,1),(67,1),(65,.5),(67,.5),(69,1),(74,1),(72,.5),(70,.5),(69,1),(67,2),(65,1),(67,1),(69,.5),(70,.5),(69,1),(67,1),(65,.5),(64,.5),(62,1),(65,1),(64,.5),(65,.5),(65,1),(67,3)]
def spiel(N,b,ins,tr=0,v=1,pan=0):
    for m,d in N: dazu(ins(m+tr,d*B*.95,v*rng.uniform(.88,1.06)),b+rng.uniform(-.015,.015),pan); b+=d
def takt(b,n):
    for k in range(n): dazu(trommel(.8),b+3*k); dazu(trommel(.3,1),b+3*k+1.5); dazu(trommel(.42,1),b+3*k+2)
def laute(b,G,v=.6):
    for k,g in enumerate(G):
        for q,m in ((0,g),(0,g+12),(1,g+19),(1.5,g+24),(2,g+19),(2.5,g+24)): dazu(darm(m,B,v*rng.uniform(.85,1.05)),b+3*k+q,-.35)
def bord(b,t):
    for m,v in((43,.3),(50,.26),(55,.12)): dazu(warm(leier(m,t*3*B+.4,v),1500),b,.25)
b=0; laute(0,[43,43,43,43]); bord(6,2); takt(6,2); b=12
def str_(b,W): bord(b,8);takt(b,8);laute(b,UN);[spiel(HB,b-1,*w) for w in W]
str_(b,[(fidel,0,.7,.1)]); b+=24
str_(b,[(fidel,0,.55,.2),(fidel,-5,.38,-.2),(holz,12,.28,.05)]); b+=24
bord(b,9);takt(b,9);laute(b,[43,41,43,41,43,41,43,43,43]);spiel(TZ,b,holz,12,.34,.15);spiel(TZ,b,fidel,0,.3,-.15); b+=27
str_(b,[(fidel,0,.65,-.1),(fidel,-5,.4,.25),(holz,12,.3,0)]); b+=24
for m in(43,50,55,62,67): dazu(darm(m,4,.7),b,-.2)
dazu(trommel(1),b)
ende=int((b+5)*B*SR); mix=mix[:ende+int(SR*.8)]
# Hall eines Saals
n=int(SR*1.5); t=np.arange(n)/SR; out=mix*.8
for c in(0,1):
    ir=rng.normal(0,1,n)*np.exp(-t*3.4); ir=np.convolve(ir,np.ones(14)/14,'same'); N=len(mix)+n; w=np.fft.irfft(np.fft.rfft(mix[:,c],N)*np.fft.rfft(ir,N),N)[:len(mix)]; out[:,c]+=w/np.abs(w).max()*np.abs(mix[:,c]).max()*.34
out=np.tanh(out/np.percentile(np.abs(out),99.7)*.85); out[-int(SR*.8):]*=np.linspace(1,0,int(SR*.8))[:,None]
w=wave.open('vorlage2.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*30000).astype('<i2').tobytes()); w.close(); print(len(out)/SR)
