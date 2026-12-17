import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile
SR=44100; out=sys.argv[1]; rng=np.random.default_rng(11)
T=lambda d: np.arange(int(SR*d))/SR
def bp_sweep(noise,f0,f1,tsw,q=0.35,curve=1.0):
    # sample-by-sample state-variable bandpass: smooth sweep, no zipper noise
    n=len(noise); x=np.arange(n)/SR; fc=f0*(f1/f0)**(np.clip(x/tsw,0,1)**curve)
    damp=q; lo=bp=0.0; y=np.empty(n)
    F=2*np.sin(np.pi*np.minimum(fc,SR/6)/SR)
    for i in range(n):
        hi=noise[i]-lo-damp*bp; bp+=F[i]*hi; lo+=F[i]*bp; y[i]=bp
    return y
def env(n,a,d,shape=2.0):
    x=np.arange(n)/SR; return np.where(x<a,(x/a)**shape,np.exp(-(x-a)/d))
def room(x,wet,length=0.8,dec=5.0,stereo=True):
    n=int(SR*length); chs=[]
    for c in range(2):
        ir=rng.standard_normal(n)*np.exp(-dec*np.arange(n)/n*2.5); ir=sosfilt(butter(2,6000,'lp',fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
        chs.append(ir)
    if x.ndim==1: x=np.stack([x,x],1)
    L=len(x)+n-1; y=np.zeros((L,2)); y[:len(x)]=x
    for c in range(2): y[:,c]+=wet*fftconvolve(x[:,c],chs[c])
    return y
def fin(x,ms=25):
    n=int(SR*ms/1000); x[-n:]*=np.linspace(1,0,n)[:,None] if x.ndim==2 else np.linspace(1,0,n); return x/np.max(np.abs(x))*0.9
def pan(x,p0,p1):  # p -1..1
    n=len(x); p=np.linspace(p0,p1,n); a=(p+1)*np.pi/4; return np.stack([x*np.cos(a),x*np.sin(a)],1)
def save(name,x): wavfile.write(f"{out}/{name}.wav",SR,(np.clip(x,-1,1)*32767).astype(np.int16))

# WHOOSH 1: crisp, fast, bright swoosh moving left->right (close to the classic phone "sent")
d=0.32;n=int(SR*d);x=T(d)
w=bp_sweep(rng.standard_normal(n),900,7500,0.16,0.4,0.8)*env(n,0.09,0.035,2.2)
w=w/np.abs(w).max()
save('whoosh1',fin(room(pan(w,-0.6,0.6),0.06,0.4)))
# WHOOSH 2: airy "fwip" with tonal glide and bubble pop at the end
d=0.36;n=int(SR*d);x=T(d)
w=bp_sweep(rng.standard_normal(n),700,5000,0.15,0.3)*env(n,0.08,0.03,1.8); w/=np.abs(w).max()
ph=2*np.pi*np.cumsum(600*(2400/600)**np.clip(x/0.13,0,1))/SR
tone=np.sin(ph)*env(n,0.07,0.03,1.6)*0.35
pop=np.zeros(n); s=int(0.12*SR); tt=x[:n-s]
pop[s:]=np.minimum(1,tt/0.0015)*np.sin(2*np.pi*np.cumsum(1400*np.exp(-tt/0.03)+700)/SR)*np.exp(-tt/0.025)*0.7
save('whoosh2',fin(room(pan(0.8*w+tone+pop,-0.4,0.4),0.08,0.4)))
# WHOOSH 3: smooth, deeper premium swish (longer, softer)
d=0.5;n=int(SR*d);x=T(d)
w=bp_sweep(rng.standard_normal(n),400,3800,0.26,0.45,0.7)*env(n,0.16,0.06,2.5); w/=np.abs(w).max()
w2=bp_sweep(rng.standard_normal(n),2000,9000,0.22,0.3)*env(n,0.15,0.04,3.0); w2/=np.abs(w2).max()
save('whoosh3',fin(room(pan(w+0.35*w2,-0.8,0.7),0.1,0.5)))

def bell(f,dur,parts,att=0.0015,click=0.15):
    n=int(SR*dur);x=T(dur)
    s=sum(a*np.sin(2*np.pi*f*r*x+rng.uniform(0,6))*np.exp(-x/dc) for r,a,dc in parts)
    tr=sosfilt(butter(2,[3000,12000],'bp',fs=SR,output='sos'),rng.standard_normal(n))*np.exp(-x/0.002)*click
    tail=np.ones(n);m=int(SR*0.3);tail[-m:]=np.linspace(1,0,m)**2
    return (s*np.minimum(1,x/att)+tr)*tail
glass=[(1,1,0.9),(2.32,0.35,0.35),(4.25,0.2,0.18),(6.63,0.08,0.09)]
crystal=[(1,1,1.2),(2.0,0.25,0.5),(3.01,0.12,0.25),(5.43,0.06,0.1)]
marimba=[(1,1,0.5),(3.93,0.25,0.12),(9.2,0.05,0.03)]
def mix(parts,L):
    y=np.zeros(int(SR*L))
    for off,sig,v in parts: o=int(off*SR); k=min(len(sig),len(y)-o); y[o:o+k]+=sig[:k]*v
    return sosfilt(butter(2,250,'hp',fs=SR,output='sos'),y)
# DING 1: single clear glass bell (bright, clean)
save('ding1',fin(room(mix([(0,bell(1760,1.4,glass),1)],1.4),0.16,0.9),60))
# DING 2: two-note rising crystal chime
save('ding2',fin(room(mix([(0,bell(1318.5,1.3,crystal),0.7),(0.09,bell(1975.5,1.3,crystal),0.9)],1.45),0.15,0.9),60))
# DING 3: soft pop + warm marimba "bloop-ding"
y=mix([(0,bell(1174.7,0.9,marimba,0.002,0.3),0.8),(0.075,bell(1760,1.0,marimba,0.002,0.2),0.9)],1.1)
save('ding3',fin(room(y,0.12,0.7),50))
print('ok')
