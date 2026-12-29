import numpy as np, wave
SR=44100; BPM=168; B=60/BPM; rng=np.random.default_rng(3)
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
L=int(SR*70); mix=np.zeros((L,2))
def dazu(y,b,pan=0):
    i=int(b*B*SR); e=min(L,i+len(y)); y=y[:e-i]; mix[i:e,0]+=y*np.sqrt((1-pan)/2)*1.2; mix[i:e,1]+=y*np.sqrt((1+pan)/2)*1.2
# Zum Geburtstag viel Glück in G, Auftakt auf Schlag 3
HB=[(62,.5),(62,.5),(64,1),(62,1),(67,1),(66,2),(62,.5),(62,.5),(64,1),(62,1),(69,1),(67,2),(62,.5),(62,.5),(74,1),(71,1),(67,1),(66,1),(64,1),(72,.5),(72,.5),(71,1),(67,1),(69,1),(67,2)]
UN=[55,50,50,55,55,60,57,55]  # Grundtöne je Takt
# eigener Tanz als Zwischenspiel, dorisch
TZ=[(67,1),(69,.5),(70,.5),(69,1),(67,1),(65,.5),(67,.5),(69,1),(74,1),(72,.5),(70,.5),(69,1),(67,2),(65,1),(67,1),(69,.5),(70,.5),(69,1),(67,1),(65,.5),(64,.5),(62,1),(65,1),(64,.5),(65,.5),(66,1),(67,3)]
def spiel(N,b,ins,tr=0,v=1,pan=0,kurz=.92):
    for m,d in N:
        dazu(ins(m+tr,d*B*kurz,v*rng.uniform(.92,1.05)),b+rng.uniform(-.008,.008),pan); b+=d
def takt(b,n,voll=1):
    for k in range(n):
        dazu(bumm(.75),b+3*k); 
        if voll: dazu(bumm(.32,1),b+3*k+1.5); dazu(bumm(.4,1),b+3*k+2); dazu(schelle(.7),b+3*k+1,.4); dazu(schelle(.5),b+3*k+2,.4); dazu(schelle(.35),b+3*k+2.5,.4)
def laute(b,G,v=.5):
    for k,g in enumerate(G):
        for o,(q,m) in enumerate(((0,g),(1,g+7),(1.5,g+12),(2,g+(16 if g!=57 else 15)),(2.5,g+12))): dazu(zupf(m,1*B,v),b+3*k+q,-.45)
b=0; takt(0,4,0); takt(6,2); laute(0,[55,55,55,55],.45)
def borduen(b,t): dazu(leier(43,t*3*B+.3,.35),b,.2); dazu(leier(50,t*3*B+.3,.3),b,.25)
borduen(0,4); b=12
def strophe(b,wer):
    borduen(b,8); takt(b,8); laute(b,UN)
    for ins,tr,v,pan in wer: spiel(HB,b-1,ins,tr,v,pan)
strophe(b,[(floete,12,.5,.15)]); b+=24
strophe(b,[(floete,12,.45,.3),(schalmei,0,.5,-.15)]); b+=24
borduen(b,9); takt(b,9); laute(b,[55,53,55,53,55,53,50,55,55],.45); spiel(TZ[:],b,floete,12,.45,.2); b+=27
strophe(b,[(schalmei,0,.5,-.2),(schalmei,-5,.28,.3),(floete,12,.5,.1)]); b+=24
for m in(43,55,59,62,67): dazu(zupf(m,3,.6),b,-.3)
dazu(bumm(1),b); dazu(schelle(1),b,.4)
ende=int((b+4)*B*SR); mix=mix[:ende+int(SR*.8)]
# Hall eines Saals
n=int(SR*1.5); t=np.arange(n)/SR; out=mix*.8
for c in(0,1):
    ir=rng.normal(0,1,n)*np.exp(-t*4.2); ir=np.convolve(ir,np.ones(6)/6,'same'); N=len(mix)+n; w=np.fft.irfft(np.fft.rfft(mix[:,c],N)*np.fft.rfft(ir,N),N)[:len(mix)]; out[:,c]+=w/np.abs(w).max()*np.abs(mix[:,c]).max()*.28
out=np.tanh(out/np.percentile(np.abs(out),99.7)*.85); out[-int(SR*.8):]*=np.linspace(1,0,int(SR*.8))[:,None]
w=wave.open('selbst.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*30000).astype('<i2').tobytes()); w.close(); print(len(out)/SR)
