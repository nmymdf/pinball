# 從原圖右側鋼邊抽出一條「對齊成直條」的鋼邊材質 → rail.png(prep2.py 用它畫兩側直邊)
import cv2,numpy as np
s=cv2.imread('../檯面圖/West-Express-原始檯面圖.png')[:,:,:3];vs=np.arange(200,545);W=110
def strip(off):
    r=[]
    for v,o in zip(vs,off):
        sc=(45.2+.0222*(v-300))/45.2
        xs=np.array([[1097+.262*(v-190)+o+(i-85)*sc for i in range(W)]],np.float32);r.append(cv2.remap(s,xs,np.full_like(xs,v),cv2.INTER_LINEAR)[0])
    return np.array(r)
off=np.zeros(len(vs))
for it in range(6):
    st=strip(off).astype(np.float32).mean(2);m=st.mean(0);d=[np.argmin([((np.roll(r,k)-m)[12:-12]**2).mean() for k in range(-10,11)])-10 for r in st]
    off=np.polyval(np.polyfit(vs,off-np.array(d),2),vs)
cv2.imwrite('rail.png',strip(off))
