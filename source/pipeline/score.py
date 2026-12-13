import numpy as np
from scipy import signal
from scipy.io.wavfile import write
sr=48000;dur=19
rng=np.random.default_rng(461);t=np.arange(sr*dur)/sr
out=np.zeros((len(t),2)); pi=np.pi
def add(v,pan=0):
 out[:,0]+=v*np.sqrt((1-pan)/2);out[:,1]+=v*np.sqrt((1+pan)/2)
def env(a,b,attack,release):
 return np.clip((t-a)/attack,0,1)**1.3*np.clip((b-t)/release,0,1)**1.7
def hz(m):return 440*2**((m-69)/12)
def tone(m,vib=.08,p=0):
 f=hz(m);z=2*pi*f*t+vib*np.sin(t*4.5+p)
 return (np.sin(z+p)+.32*np.sin(z*2+.17)+.10*np.sin(z*3-.2)+.055*np.sin(z*4+1.8))/1.48
chords=[[38,50,57,60,64,69],[34,46,53,57,60,64],[41,53,57,60,64,67],[36,48,55,59,62,67],[38,50,57,60,64,69]]
for k,notes in enumerate(chords):
 a,b=[(0,5.7),(3.8,9.1),(7.3,12.8),(11.1,16.5),(14.7,19)][k]
 for j,m in enumerate(notes):
  e=env(a+j*.13,b,2 if k!=4 else 1.2,2.3)
  add(.045*e*(.80+.20*np.sin(t*(.45+j*.05)+j))*tone(m,.12,j),(-.60+j*.24))
def bell(a,m,amp,p):
 u=np.maximum(t-a,0);e=(t>=a)*np.minimum(u/.012,1)*np.exp(-u/1.18);f=hz(m)
 v=e*(np.sin(2*pi*f*u)+.28*np.sin(2*pi*f*2.01*u)*np.exp(-u*1.4)+.16*np.sin(2*pi*f*3.008*u)*np.exp(-u*2.6))
 add(amp*v,p)
 add(np.r_[np.zeros(9200), v[:-9200]]*amp*.23,-p)
for i,(a,m) in enumerate([(1.18,69),(2.15,76),(3.29,74),(4.36,81),(5.49,76),(6.52,79),(7.28,81),(8.03,84),(8.53,86),(9.08,88),(9.80,81),(10.28,77),(11.46,79),(12.34,74),(13.9,76),(15.06,81),(15.6,84),(16.15,88),(17.2,86)]):bell(a,m,.036+(i%4)*.002,(-1)**i*.31)
noise=rng.standard_normal(len(t))
for i,(a,b) in enumerate([(2.2,4.9),(6.2,9.18),(13.6,16.4)]):
 lo=signal.sosfilt(signal.butter(2,[90,1500],btype='bandpass',fs=sr,output='sos'),np.roll(noise,i*17000))
 add(lo*env(a,b,(b-a)*.76,(b-a)*.23)*(.12 if i==1 else .073),.23*(-1)**i)
for k,a in enumerate([8.78,15.45]):
 u=np.maximum(t-a,0);e=(t>=a)*(1-np.exp(-u*18))*np.exp(-u*1.7)
 add(.16*e*np.sin(2*pi*(44*u+19*(1-np.exp(-u*1.9))/1.9)))
out*=env(0,19,.32,1.25)[:,None]
out=np.tanh(out*1.35);write('Starlight_Crossing_score.wav',sr,np.int16(out*32767))
