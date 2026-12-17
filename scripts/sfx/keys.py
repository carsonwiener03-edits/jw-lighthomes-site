import numpy as np, sys
from scipy.signal import butter, sosfilt
from scipy.io import wavfile
SR=44100; out=sys.argv[1]; rng=np.random.default_rng(5)
T=lambda d: np.arange(int(SR*d))/SR
bp=lambda x,a,b: sosfilt(butter(2,[a,b],'bp',fs=SR,output='sos'),x)
def save(n,x):
    k=int(SR*0.004); x[-k:]*=np.linspace(1,0,k); x=x/np.abs(x).max()*0.85
    wavfile.write(f"{out}/{n}.wav",SR,(x*32767).astype(np.int16))
for v in range(4):
    j=1+rng.uniform(-0.06,0.06)
    # 1 soft tap: muted woody tap
    x=T(0.05); n=len(x)
    s=np.sin(2*np.pi*950*j*x)*np.exp(-x/0.004)+0.6*np.sin(2*np.pi*230*j*x)*np.exp(-x/0.006)+bp(rng.standard_normal(n),1500,5000)*np.exp(-x/0.0012)*0.5
    save(f'type1_{v}',s*np.minimum(1,x/0.0005))
    # 2 crisp click: bright, tight, phone-like
    x=T(0.035); n=len(x)
    s=bp(rng.standard_normal(n),2500,11000)*np.exp(-x/0.0009)*1.2+np.sin(2*np.pi*2300*j*x)*np.exp(-x/0.0022)*0.6+np.sin(2*np.pi*600*j*x)*np.exp(-x/0.004)*0.35
    save(f'type2_{v}',s*np.minimum(1,x/0.0002))
    # 3 keyboard clack: down + release transients
    x=T(0.09); n=len(x)
    def hit(at,amp,f):
        y=np.zeros(n); o=int(at*SR); t=x[:n-o]
        y[o:]=(bp(rng.standard_normal(n-o),1200,6000)*np.exp(-t/0.0015)+np.sin(2*np.pi*f*t)*np.exp(-t/0.005)*0.7)*amp
        return y
    s=hit(0,1,1150*j)+hit(0.045+rng.uniform(0,0.01),0.45,1500*j)
    save(f'type3_{v}',s)
print('ok')
