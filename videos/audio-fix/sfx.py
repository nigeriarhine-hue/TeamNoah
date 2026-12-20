"""Builds the soundtrack (pad + UI sound effects) for the Noah audio short. Usage: python3 sfx.py sfx.json out.wav"""
import json, sys, wave, numpy as np
SR=48000; D=45.5; N=int(SR*D); rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)
def add(sig,t,g=1.0,pan=0.0):
    i=int(t*SR); s=sig[:max(0,min(len(sig),N-i))]*g
    L[i:i+len(s)]+=s*(1-pan)/1.0; R[i:i+len(s)]+=s*(1+pan)/1.0
def env(n,a=0.005,d=0.1):
    t=np.arange(n)/SR; return np.minimum(1,t/a)*np.exp(-t/d)
def pop(f0=700,f1=1100,dur=0.12):
    n=int(dur*SR); t=np.arange(n)/SR; f=np.linspace(f0,f1,n)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,0.002,0.035)
def whoosh(dur=0.55):
    n=int(dur*SR); x=rng.standard_normal(n); t=np.arange(n)/SR
    # moving one-pole lowpass sweep
    y=np.zeros(n); a=np.linspace(0.02,0.35,n); a=np.concatenate([a[:n//2*1],a[n//2*1:][::-1]]) if False else a
    for i in range(1,n): y[i]=y[i-1]+a[i]*(x[i]-y[i-1])
    sh=np.sin(np.pi*np.clip(t/dur,0,1))**2
    return y*sh*0.9
def click():
    n=int(0.04*SR); return rng.standard_normal(n)*env(n,0.0005,0.006)*0.8+pop(2200,1800,0.04)*0.5
def chime():
    out=np.zeros(int(1.6*SR))
    for k,(f,dt) in enumerate([(1046.5,0),(1318.5,0.09),(1568,0.18),(2093,0.27)]):
        n=int(1.3*SR); t=np.arange(n)/SR
        s=(np.sin(2*np.pi*f*t)+0.3*np.sin(2*np.pi*2*f*t))*env(n,0.004,0.45)
        i=int(dt*SR); out[i:i+n]+=s[:len(out)-i]
    return out*0.35
def broken(dur=0.9):
    n=int(dur*SR); t=np.arange(n)/SR
    s=np.sin(2*np.pi*196*t)+0.6*np.sin(2*np.pi*246.9*t)+0.4*np.sin(2*np.pi*293.7*t)
    s=np.round(s*3)/3                       # bit-crush
    gate=(rng.random(n//600+1)>0.35).repeat(600)[:n]  # dropouts
    crack=(rng.random(n)<0.004)*rng.standard_normal(n)*3
    return (s*gate*0.25+crack*0.3)*np.minimum(1,t/0.02)

# --- background pad (stops during the "broken audio" intro, swells after) ---
t=np.arange(N)/SR
chords=[[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392],[164.8,207.7,246.9,329.6]]
pad=np.zeros(N)
for ci in range(int(D/4)+1):
    a,b=int(ci*4*SR),int(min(N,(ci+1)*4*SR+SR))
    if a>=N: break
    tt=np.arange(b-a)/SR; e=np.minimum(1,tt/0.8)*np.minimum(1,np.maximum(0,(b-a)/SR-tt)/1.0)
    for f in chords[ci%4]:
        pad[a:b]+=(np.sin(2*np.pi*f*tt)+0.25*np.sin(2*np.pi*f*2.003*tt))*e*0.05
lfo=0.75+0.25*np.sin(2*np.pi*0.25*t)
fade=np.clip((t-0.9)/1.2,0,1)*np.clip((D-t)/1.5,0,1)
pad*=lfo*fade
# soft pulse (kick-ish) from 4.6s to 35s, 100 bpm
beat=60/100; k=np.zeros(N)
n=int(0.25*SR); tt=np.arange(n)/SR
kick=np.sin(2*np.pi*(55+70*np.exp(-tt/0.03))*tt)*np.exp(-tt/0.12)*0.32
hat=rng.standard_normal(int(0.05*SR))*env(int(0.05*SR),0.001,0.01)*0.05
bt=4.1
while bt<38.85:
    if not (20.9<bt<23.3): add(kick,bt); add(hat,bt+beat/2,pan=0.3)
    bt+=beat
L+=pad; R+=pad

# --- events ---
# (the 'broken audio' intro sting is left out: the voiceover starts at 0s)
X=3.9  # demo scene offset
for e in json.load(open(sys.argv[1])):
    if e['k']=='pop': add(pop(),e['t']+0.04,0.30,pan=rng.uniform(-.3,.3))
    else: add(whoosh(),max(0,e['t']-0.25),0.35)
TYPE="My mic stopped working in Zoom"
for i in range(len(TYPE)):
    if TYPE[i]!=' ': add(click(),X+19.9+1.2*i/len(TYPE),0.25,pan=0.2)
add(whoosh(0.35),X+21.15,0.3)
for i in range(3): add(pop(1200,1600,0.08),X+21.95+i*0.45+0.5,0.25)
add(whoosh(0.6),X+23.2,0.25)
add(click(),X+28.0,0.9)
add(chime(),X+29.1,1.0)

m=np.stack([L,R],1); m/=max(1e-9,np.abs(m).max()/0.89)
with wave.open(sys.argv[2],'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((m*32767).astype('<i2').tobytes())
print('ok')
