import numpy as np
from scipy import signal
from scipy.io import wavfile
P=48000;S=48;n=P*S
rng=np.random.default_rng(621772)
mix=np.zeros((n,2),np.float64);t=np.arange(n)/P
def put(start,buf,pan=0):
 k=int(start*P)
 if k>=n:return
 buf=buf[:n-k];mix[k:k+len(buf),0]+=buf*np.sqrt((1-pan)*.5);mix[k:k+len(buf),1]+=buf*np.sqrt((1+pan)*.5)
def e(u,a,b,d):
 return np.minimum(u/a,1)*np.maximum(0,np.minimum((d-u)/b,1))
def f(m):return 440*2**((m-69)/12)
def pluck(m,a,g,pan):
 u=np.arange(int(P*2.5))/P
 z=2*np.pi*f(m)*u
 q=(np.sin(z)+.40*np.sin(z*2.002)*np.exp(-u*2.7)+.19*np.sin(z*3.01+.61)*np.exp(-u*4.6)+.11*np.sin(z*4)*np.exp(-u*3.9))
 q*=g*np.exp(-u*(1.98 if m>55 else 1.08))*np.minimum(1,u/.012)*np.clip((2.5-u)/.31,0,1)
 put(a,q,pan);put(a+.16,q*.19,-pan);put(a+.34,q*.08,pan)
def flute(m,a,d,g,pan):
 u=np.arange(int(P*d))/P
 z=2*np.pi*f(m)*u+.31*np.sin((2*np.pi*4.7)*u)+.55*np.exp(-u*12)
 breath=signal.sosfilt(signal.butter(2,[1500,5000],btype='bandpass',output='sos',fs=P),rng.normal(size=len(u)))
 q=(np.sin(z)+.19*np.sin(z*2+.7)+.09*np.sin(z*3+.2)+.06*breath)*e(u,.22,.30,d)*g
 put(a,q,pan);put(a+.21,q*.21,-pan)
def drum(a,g,pan):
 u=np.arange(int(P*.62))/P
 x=signal.sosfilt(signal.butter(2,[150,2400],btype='bandpass',output='sos',fs=P),rng.normal(size=len(u)))
 z=2*np.pi*(44*u+33*(1-np.exp(-u*16))/16)
 q=g*(.69*np.sin(z)*np.exp(-u*10)+.38*x*np.exp(-u*44))*e(u,.006,.09,.62)
 put(a,q,pan)
def shaker(a,g,pan):
 u=np.arange(int(P*.20))/P
 q=signal.sosfilt(signal.butter(2,[2500,9000],btype='bandpass',output='sos',fs=P),rng.normal(size=len(u)))
 put(a,g*q*e(u,.022,.148,.20),pan)
def pad(m,a,d,g,pan):
 u=np.arange(int(P*d))/P;z=2*np.pi*f(m)*u
 q=(np.sin(z+.24*np.sin(u*2.3))+.24*np.sin(z*2+.55)+.111*np.sin(z*3-.28))*e(u,1.05,1.65,d)*g*(.84+.16*np.cos(u*2))
 put(a,q,pan)
beat=.53
chords=[[38,45,50,53],[34,41,46,50],[36,43,48,52],[33,40,45,48],[38,45,50,57]]
for k,a in enumerate(range(0,46,4)):
 notes=chords[(k+(1 if k>7 else 0))%len(chords)]
 for j,m in enumerate(notes):
  pad(m+12*(j>1),a+j*.15,5.8,.032 if j<2 else .024,(-1)**j*.40)
 baseline=.017 if a<6 else .041+.011*(a>=20)
 scale=[notes[0],notes[2]+12,notes[3]+12,notes[1]+12,notes[2]+12,notes[3]+12]
 for j in range(7):
  pluck(scale[j%6],a+.18+j*beat,baseline*(1+.18*(j%3==0)),(-1)**j*.22)
for k,a in enumerate(np.arange(6.7,44.8,beat)):
 if k%4 in (0,2):drum(a,.115 if k%4==0 else .072,-.17 if k%4==0 else .21)
 if k%4 in (1,3):shaker(a+.09,.047,(-1)**(k//2)*.56)
melody=[(2.8,69,1.07),(3.9,72,.93),(5.03,74,1.52),(7.5,69,.73),(8.32,65,.58),(9.02,67,.83),(10.15,69,1.55),(15.45,72,1.18),(16.75,74,.92),(18.04,77,1.88),(21.2,72,.81),(22.14,74,.81),(23.1,81,1.54),(25.16,77,1.55),(29.7,69,.85),(30.65,72,.81),(31.74,74,1.14),(33.1,77,1.22),(35.4,76,1.45),(39.0,81,1.13),(40.3,79,1.01),(41.51,76,1.34),(43.1,74,2.5)]
for j,(a,m,d) in enumerate(melody): flute(m,a,d,.070 if a>18 else .055,-.35 if j%3 else .28)
# All ambience synthesized; the cuts get a small, directional wind rush.
wind=signal.sosfilt(signal.butter(2,[82,970],btype='bandpass',fs=P,output='sos'),rng.normal(size=n))
put(0,wind*.032*e(t,.85,1.3,S),-.21)
for k,a in enumerate([6.38,13.38,20.3,28.4,37.23,43.7]):
 d=1.65;u=np.arange(int(d*P))/P
 q=signal.sosfilt(signal.butter(2,[180,2800],btype='bandpass',fs=P,output='sos'),rng.normal(size=len(u)))
 put(a,q*.096*e(u,.55,.96,d),(-1)**k*.64)
for k,a in enumerate([7,14,21,29,38,44.55]):drum(a,.097,(-1)**k*.25)
mix*=e(t,.41,1.9,S)[:,None]
mix=np.tanh(mix*1.68)
wavfile.write('Golden_Wind_Original_Score.wav',P,np.int16(32767*mix))
