import cv2,numpy as np
im=cv2.imread('../檯面圖/West-Express-原始檯面圖.png')[:,:,:3];H,W=im.shape[:2];src=im.copy()
def poly(p,f=0):
    m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array(p,np.int32)],255);return cv2.GaussianBlur(m,(0,0),f) if f else m
def ell(x,y,a,b,f=0):
    m=np.zeros((H,W),np.uint8);cv2.ellipse(m,(x,y),(a,b),0,0,360,255,-1);return cv2.GaussianBlur(m,(0,0),f) if f else m
def blend(dst,s,m): a=(m[...,None]/255.).astype(np.float32);return (dst*(1-a)+s*a).astype(np.uint8)
# 1. 擋板、球拿掉 → 木板
fl=poly([(312,985),(345,972),(395,985),(530,1050),(534,1105),(505,1126),(330,1062),(312,1035)])|poly([(875,985),(840,972),(795,985),(655,1050),(650,1105),(680,1126),(862,1062),(875,1035)])|ell(590,1096,44,44)
fl=cv2.dilate(fl,np.ones((5,5),np.uint8))
x0,y0,x1,y1=290,940,900,1205
try:
    roi=cv2.cvtColor(im[y0:y1,x0:x1],cv2.COLOR_BGR2Lab);dst=np.zeros_like(roi);mk=255-fl[y0:y1,x0:x1]
    # 不可取樣的地方(徽章、金屬)先不排除,shiftmap 會挑相似處
    cv2.xphoto.inpaint(roi,mk,dst,cv2.xphoto.INPAINT_SHIFTMAP);out=cv2.cvtColor(dst,cv2.COLOR_Lab2BGR);print('shiftmap ok')
except Exception as e: print(e);out=cv2.inpaint(im[y0:y1,x0:x1],fl[y0:y1,x0:x1],7,cv2.INPAINT_TELEA)
cv2.imwrite('fill_a.png',out)
def smap(img,hole,avoid,box):
    x0,y0,x1,y1=box;roi=cv2.cvtColor(img[y0:y1,x0:x1],cv2.COLOR_BGR2Lab);dst=np.zeros_like(roi)
    cv2.xphoto.inpaint(roi,255-(hole|avoid)[y0:y1,x0:x1],dst,cv2.xphoto.INPAINT_SHIFTMAP);out=img.copy();out[y0:y1,x0:x1]=cv2.cvtColor(dst,cv2.COLOR_Lab2BGR);return blend(img,out,cv2.GaussianBlur(hole,(0,0),2))
bad=poly([(290,1060),(400,1110),(445,1140),(560,1172),(630,1172),(740,1140),(790,1110),(900,1060),(900,1205),(290,1205)])|poly([(290,940),(900,940),(900,1000),(640,1000),(600,1036),(570,1036),(540,1000),(290,1000)])
im=smap(src,fl,bad,(290,940,900,1205))
# 右下角杯子裡的球拿掉
cup=ell(1063,1257,54,54);im=blend(im,np.full_like(im,(14,12,12)),cv2.GaussianBlur(cup,(0,0),3))
# 2. 火車頭切下來,後面換成隧道口
tr=poly([(553,560),(612,560),(616,580),(612,600),(640,612),(656,628),(657,690),(648,692),(640,728),(585,734),(530,726),(524,694),(508,690),(506,625),(520,612),(556,598),(552,578)])
rgba=np.dstack([src,cv2.GaussianBlur(tr,(0,0),1.2)]);cv2.imwrite('train.png',rgba[552:740,500:664])
smoke=poly([(540,500),(620,500),(640,545),(610,562),(555,562),(525,540)],6)
portal=src[205:305,733:842];portal=cv2.resize(portal,(196,190),interpolation=cv2.INTER_CUBIC)
g=np.zeros_like(im);g[545:735,484:680]=portal;pm=np.zeros((H,W),np.uint8);cv2.ellipse(pm,(582,650),(96,96),0,180,360,255,-1);cv2.rectangle(pm,(486,648),(678,722),255,-1);im=blend(im,g,cv2.GaussianBlur(pm,(0,0),2.5))
# 隧道內部變深、軌道接進去
dk=poly([(515,722),(520,650),(545,610),(582,598),(620,610),(645,650),(650,722)],7);im=blend(im,(im*.32).astype(np.uint8),dk)
tk=src[735:790,500:668];t2=cv2.resize(tk,(136,46));
for i in range(1):
    g=im.copy();g[690:736,515:651]=(t2*.75).astype(np.uint8);im=blend(im,g,poly([(552,694),(612,694),(632,740),(530,740)],3))
# 3. 飛機切下來,背景補樹林
pl=poly([(186,181),(200,180),(300,204),(318,199),(324,210),(368,225),(378,236),(366,243),(345,240),(340,262),(372,268),(366,276),(330,272),(292,262),(290,278),(276,280),(268,266),(250,262),(232,268),(228,256),(218,250),(232,240),(230,234),(190,220),(194,215),(210,216),(208,198)])
rgba=np.dstack([src,cv2.GaussianBlur(pl,(0,0),1)]);cv2.imwrite('plane.png',rgba[172:288,180:384])
hole=cv2.dilate(pl,np.ones((9,9),np.uint8));im=smap(im,hole,poly([(380,100),(600,100),(600,340),(380,340)])|poly([(0,100),(148,100),(148,330),(0,330)]),(140,120,480,345))
# 4. 風車葉片切下來
bl=ell(191,321,43,44,1);rgba=np.dstack([src,bl]);cv2.imwrite('mill.png',rgba[273:369,143:239])
# 5. 記分板清空
x0,y0,x1,y1=434,14,792,117;im[y0:y1,x0:x1]=(8,14,26)
cv2.imwrite('base_lit.png',im)
import json
# 擋板根部的雜點用第一次的結果蓋掉
a=cv2.imread('fill_a.png');t=im.copy();t[940:1205,290:900]=a;im=blend(im,t,poly([(300,962),(410,962),(410,1034),(300,1034)],4)|poly([(780,962),(892,962),(892,1034),(780,1034)],4))
P0=src[1012:1054,524:654]
w=np.concatenate([P0,P0[:,::-1]],1);rows=[w,cv2.resize(np.roll(w,57,1)[::-1],(260,46)),cv2.resize(np.roll(w,143,1),(260,50))]
st=np.concatenate(rows,0);st=np.concatenate([st]*3,1);g=im.copy();x0=589-st.shape[1]//2;g[1012:1012+st.shape[0],x0:x0+st.shape[1]]=st
wm=cv2.erode(fl,np.ones((3,3),np.uint8));wm[:1012]=0;wm=wm|poly([(520,1040),(660,1040),(680,1128),(500,1128)]);im=blend(im,g,cv2.GaussianBlur(wm,(0,0),3.5))
z=im[930:1012,290:900].astype(int);bl2=((z[:,:,0]>150)&(z[:,:,2]<60)&(z[:,:,1]<110)).astype(np.uint8)*255;bl2=cv2.dilate(bl2,np.ones((9,9),np.uint8));im[930:1012,290:900]=cv2.inpaint(im[930:1012,290:900],bl2,5,cv2.INPAINT_TELEA)
yy2,xx2=np.mgrid[0:90,0:90];rr=np.hypot(xx2-45,yy2-45);ba=src[1051:1141,545:635];cv2.imwrite('ball.png',np.dstack([ba,(np.clip((39.5-rr)/1.5,0,1)*255).astype(np.uint8)]))
cv2.imwrite('lit.png',im)
L=json.load(open('lamps.json'));m=np.zeros((H,W),np.float32)
yy,xx=np.mgrid[0:H,0:W]
for k,q in L.items():
    x,y,rx,ry=q[:4];d=np.sqrt(((xx-x)/rx)**2+((yy-y)/ry)**2) if len(q)<6 else np.maximum(abs(xx-x)/rx,abs(yy-y)/ry)
    m=np.maximum(m,np.clip((1.75-d)/.65,0,1) if len(q)<6 else np.clip((1.15-d)/.15,0,1))
b_,g_,r_=[im[:,:,i].astype(np.float32) for i in range(3)];ye=cv2.GaussianBlur(np.clip((r_-b_-70)/50,0,1)*np.clip((g_-105)/45,0,1),(0,0),1.6)
for k in ['BO','BOs','EX','EXs']:
    x,y,rx,ry=L[k][:4];z=(slice(y-ry-6,y+ry+6),slice(x-rx-6,x+rx+6));m[z]=np.minimum(m[z],np.clip(ye[z]*1.5,0,1))
f=im.astype(np.float32);g=f.mean(2,keepdims=True);dark=(f*.55+g*.45)*.36+np.array([12,7,4]);off=f*(1-m[...,None])+dark*m[...,None]
cv2.imwrite('off.png',off.astype(np.uint8))
