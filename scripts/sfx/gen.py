import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; out=sys.argv[1]
rng=np.random.default_rng(7)
def t(d): return np.arange(int(SR*d))/SR
def env_ad(n,a,d,shape=1.0):
    x=np.arange(n)/SR; e=np.where(x<a,(x/a)**shape,np.exp(-(x-a)/d)); return e
def room(x,wet=0.12,length=0.6,decay=6.0):
    n=int(SR*length); ir=rng.standard_normal(n)*np.exp(-decay*np.arange(n)/n*3)
    ir=sosfilt(butter(2,5000,'lp',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
    w=fftconvolve(x,ir); y=np.concatenate([x,np.zeros(len(w)-len(x))])
    return y+wet*w
def fade(x,ms=8):
    n=int(SR*ms/1000); x[-n:]*=np.linspace(1,0,n); return x
def norm(x,peak=0.89): return x/np.max(np.abs(x))*peak
def save(name,x):
    wavfile.write(f"{out}/{name}.wav",SR,(np.clip(x,-1,1)*32767).astype(np.int16))

# ---------- SEND: soft airy "fwip" with tonal glide + gentle landing tick ----------
d=0.34; n=int(SR*d); x=t(d)
noise=rng.standard_normal(n)
# time-varying bandpass via short-block filtering (sweep 600 -> 5200 Hz)
y=np.zeros(n); blk=256
zi=None
fc=600*(5200/600)**np.clip(x/0.17,0,1)
for i in range(0,n,blk):
    f=fc[i]; sos=butter(2,[f*0.7,f*1.35],'bp',fs=SR,output='sos')
    seg=sosfilt(sos,noise[max(0,i-512):i+blk])[-min(blk,n-i):]
    y[i:i+blk]=seg
air=y*env_ad(n,0.075,0.045,1.6)
# tonal glide (gives the "swish" its pitch, kept quiet)
ph=2*np.pi*np.cumsum(520*(1900/520)**np.clip(x/0.16,0,1))/SR
tone=np.sin(ph)*env_ad(n,0.06,0.04,1.4)*0.22
# landing: soft wooden "tok" at 0.14s
tk=np.zeros(n); s=int(0.145*SR); tt=x[:n-s]
tk[s:]=(np.sin(2*np.pi*1180*tt)*np.exp(-tt/0.018)+0.35*np.sin(2*np.pi*2950*tt)*np.exp(-tt/0.008))*0.45
snd=norm(air)*0.8+tone+tk
snd=sosfilt(butter(2,180,'hp',fs=SR,output='sos'),snd)
save('send',fade(norm(room(snd,0.08,0.4)),20))

# ---------- RECEIVE: warm glass/marimba two-note chime (E6 -> A6) ----------
def mallet(f,dur,vol):
    n=int(SR*dur); x=t(dur)
    parts=[(1,1.0,0.55),(2.0,0.18,0.25),(3.98,0.22,0.09),(9.1,0.06,0.03)]
    s=sum(a*np.sin(2*np.pi*f*r*x+rng.uniform(0,6))*np.exp(-x/dc) for r,a,dc in parts)
    att=np.minimum(1,x/0.0025)
    # tiny mallet transient
    tr=sosfilt(butter(2,[2500,9000],'bp',fs=SR,output='sos'),rng.standard_normal(n))*np.exp(-x/0.0025)*0.25
    tail=np.ones(n); m=int(SR*0.25); tail[-m:]=np.linspace(1,0,m)**2
    return (s*att+tr)*vol*tail
dur=1.2; n=int(SR*dur); rec=np.zeros(n)
a=mallet(1318.5,1.0,0.75); rec[:min(n,len(a))]+=a[:n]
o=int(0.115*SR); b=mallet(1760.0,dur-0.115,0.9); rec[o:o+len(b)]+=b[:n-o]
rec=sosfilt(butter(2,300,'hp',fs=SR,output='sos'),rec)
save('receive',fade(norm(room(rec,0.14,0.7)),40))

# ---------- KEYS: 4 variants of a crisp iOS-style tap ----------
for k in range(4):
    d=0.045; n=int(SR*d); x=t(d)
    f=1650+k*120+rng.uniform(-40,40)
    body=np.sin(2*np.pi*f*x)*np.exp(-x/0.0045)
    low=np.sin(2*np.pi*(380+k*25)*x)*np.exp(-x/0.007)*0.5
    clk=sosfilt(butter(2,[3000,9000],'bp',fs=SR,output='sos'),rng.standard_normal(n))*np.exp(-x/0.0012)*0.9
    s=(body+low+clk)*np.minimum(1,x/0.0004)
    save(f'key{k}',fade(norm(s,0.8),5))
print('ok')
