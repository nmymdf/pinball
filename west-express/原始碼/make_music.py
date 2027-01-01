# 把配樂剪成循環用的 music.mp3:python3 make_music.py 原曲.mp3   (要 numpy、soundfile、ffmpeg)
# 遊戲從頭播到 END 秒,跳回 START 秒(audio.js 的 LOOP 要一樣)。兩點剛好差 56 秒＝28 小節
# 交叉淡化提早 0.12 秒做完,接點前後的聲音和循環開頭相同,各瀏覽器的 MP3 開頭空白差一點也接得順
import sys,subprocess,numpy as np,soundfile as sf
START,LEN=12.119,56
subprocess.check_call(['ffmpeg','-v','error','-y','-i',sys.argv[1],'-vn','-ar','48000','-ac','2','/tmp/we_in.wav'])
x,sr=sf.read('/tmp/we_in.wav');s=round(START*sr);L=LEN*sr;E=s+L;f=int(.06*sr);c=E-int(.12*sr);t=int(.2*sr)
g=np.linspace(0,np.pi/2,f)[:,None]
y=x[:E+t].copy();y[c-f:c]=x[c-f:c]*np.cos(g)+x[c-f-L:c-L]*np.sin(g);y[c:]=x[c-L:E+t-L]
sf.write('/tmp/we_out.wav',y,sr)
subprocess.check_call(['ffmpeg','-v','error','-y','-i','/tmp/we_out.wav','-map_metadata','-1','-b:a','128k','music.mp3'])
