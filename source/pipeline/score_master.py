import numpy as np
from scipy.io.wavfile import read,write
from scipy import signal
sr,pcm=read('Starlight_Crossing_score.wav')
buf=np.zeros((sr*24,2));buf[sr*5:]=pcm.astype('float64')/32768
t=np.arange(sr*24)/sr
fade=lambda a,b:np.clip((t-a)/(.8 if a==0 else .34),0,1)*np.clip((b-t)/1.05,0,1)
for f,a,pan in [(73.4162,.018,0),(110,.019,-.45),(146.832,.017,.49),(220,.011,.03),(293.664,.007,-.3)]:
 x=a*fade(0,6)*(np.sin(2*np.pi*f*t+.17*np.sin(8*t))+.28*np.sin(2*np.pi*f*2*t))* (.75+.25*np.sin(t*.7))
 buf+=np.stack([x*(1-pan),x*(1+pan)],1)
rng=np.random.default_rng(411);noise=signal.sosfilt(signal.butter(2,[110,510],btype='bandpass',fs=sr,output='sos'),rng.standard_normal(t.size))
x=.16*fade(3.2,5.8)*noise
buf+=np.stack([x*.74,x*1.27],1)
u=np.maximum(t-4.04,0)
x=.075*(t>=4.04)*np.minimum(u/.03,1)*np.exp(-u*1.33)*(np.sin(2*np.pi*587.33*u)+.26*np.sin(2*np.pi*880*u))
buf+=np.stack([x*.67,x],1)
buf=np.tanh(buf*2.3)
write('Starlight_Crossing_master_score.wav',sr,(buf*32767).astype('int16'))
