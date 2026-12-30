# v2.1:加長檯面、加發球道、補完整兩側護欄
import cv2,numpy as np,json
exec(open('prep.py').read().split("# 1. 擋板")[0])
lit=cv2.imread('lit.png');off=cv2.imread('off.png');src=cv2.imread('../檯面圖/West-Express-原始檯面圖.png')[:,:,:3]
OX,W2=104,1492
v=np.arange(0,1313,dtype=np.float64);f=1.2+1.35*np.exp(-((v-825)/72)**2)+1.5*np.exp(-((v-508)/42)**2)+.5*np.exp(-((v-690)/40)**2);FT=np.concatenate([[0],np.cumsum((f[1:]+f[:-1])/2)]);H2=int(FT[-1]);print('H2',H2)
json.dump([round(float(x),2) for x in FT],open('ft.json','w'))
S=lambda v:45.2+.0222*(v-300)
# 角落:右下角圓洞換成左下角的星牌(左右對稱)
def corner(im):
    o=im.copy();b=o[1140:1312,0:392][:,::-1];g=o.copy();g[1140:1312,807:1199]=b;m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[815,1312],[838,1250],[905,1208],[1199,1158],[1199,1312]],np.int32)],255);m=cv2.GaussianBlur(m,(0,0),2);return blend(o,g,m)
lit,off=corner(lit),corner(off)

# ---- 直線幾何:所有側邊都是直線 ----
from scipy.ndimage import gaussian_filter1d as gf
CX=595.;Y0=float(FT[190])
cx=[0,190,300,420,540,650,760,860,920,1400];cy=[1066,1064,1080,1103,1130,1150,1172,1190,1199,1199]
cut0=gf(np.interp(v,cx,cy),28,mode='nearest')
lin=lambda Y,a,b:a+(b-a)*np.clip((np.asarray(Y,float)-Y0)/(H2-Y0),0,1)
IN=(1064.,1212.);LW=(58.,95.);SR=(42.5,68.)
z=np.clip((v-190)/150,0,1);e=1-z*z*(3-2*z)
wall=lin(FT,*IN);cR=wall+lin(FT,*LW)*e;kR=(cR-CX)/(cut0-CX);kL=(wall-CX)/(cut0-CX)
json.dump({'ft':[round(float(x),2) for x in FT],'kr':[round(float(x),5) for x in kR],'kl':[round(float(x),5) for x in kL],'OX':OX,'W2':W2,'H2':H2,'Y0':Y0,'IN':IN,'LW':LW},open('geo.json','w'))
YY=np.interp(np.arange(H2),FT,v);yb,xb=np.mgrid[0:H2,0:W2].astype(np.float64);V=YY[yb.astype(int)];X=xb-OX
KR=np.interp(V,v,kR);KL=np.interp(V,v,kL);s=lin(yb,*SR);RX=np.interp(V,v,cR);LX=1190-lin(yb,*IN)
mx=CX+(X-CX)/np.where(X>CX,KR,KL);my=V.copy()
top=yb<Y0
c0=np.interp(V,v,cut0);mx=np.where(top&(X>RX),c0+X-RX,mx);mx=np.where(top&(X<LX),1190-c0+X-LX,mx)
c=lin(yb,*IN);w=lin(yb,*LW);lane=(X>c)&(X<=c+w)&(V>340)
rail=cv2.imread('rail.png')[40:325,36:88]
def rm(im):return cv2.remap(im,mx.astype(np.float32),my.astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
A,B=rm(lit),rm(off)
rh=rail.shape[0];t=(yb-Y0)/1.15;ry=np.abs((t+rh-1)%(2*(rh-1))-(rh-1)).astype(np.float32)
RW=1.13*s
for x0,sg in((c+w,1),(LX,-1)):
    q=(X-x0)*sg/RW;m=((q>=0)&(q<=1)&~top);rr=cv2.remap(rail,(np.clip(q,0,1)*51).astype(np.float32),ry,cv2.INTER_CUBIC);shade=1.0
    for I in(A,B):I[m]=rr[m]
U0=X
q=np.clip((U0-c)/np.maximum(w,1),0,1);rng=np.random.RandomState(3);tex=rng.rand(80,220).astype(np.float32);tex=cv2.GaussianBlur(tex,(0,0),1.1,sigmaY=6);tex=(tex-tex.mean())/tex.std();sh=cv2.remap(tex,(q*219).astype(np.float32),((V/17.5)%79).astype(np.float32),cv2.INTER_LINEAR)
pool=.55+.55*np.exp(-((V-1180)/170)**2)+.35*np.exp(-((V-640)/120)**2);pl=(np.minimum(np.abs(q-.36),np.abs(q-.64))<.012);k=(1+.16*sh)*pool*np.where(pl,.45,1)*np.clip(np.minimum(q,1-q)*6,.35,1)
col=np.dstack([42*k,86*k,150*k])
for a,b in[(0,.12),(.90,1.0)]:
    t=(q-a)/(b-a);m=(t>=0)&(t<=1);g=np.clip(70+185*np.exp(-((t-.35)/.16)**2)+60*np.exp(-((t-.8)/.1)**2),0,255);g=np.where((t<.07)|(t>.93),25,g);col=np.where(m[...,None],np.dstack([g,g*.95,g*.93]),col)
# 橘色箭頭
F=lambda z:np.interp(z,v,FT)
arr=np.zeros((H2,W2),np.uint8)
for z in np.interp(np.linspace(545,1500,8),FT,v):
    cxx=OX+lin(F(z),*IN)+lin(F(z),*LW)/2;r=S(z)*.34;yy=F(z);p=np.array([[0,-1.3],[1,0],[.45,0],[.45,1.1],[-.45,1.1],[-.45,0],[-1,0]])*r+[cxx,yy];cv2.fillPoly(arr,[(p*16).astype(np.int32)],255,cv2.LINE_AA,4)
am=(cv2.GaussianBlur(arr,(0,0),.8)/255.)[...,None];gl=(cv2.GaussianBlur(arr,(0,0),12)/255.)[...,None];col=col*(1-am)+np.array([40,190,255])*am+gl*np.array([10,70,130])*(1-am)
lm=cv2.GaussianBlur(lane.astype(np.uint8)*255,(0,0),.7)[...,None]/255.
A=(A*(1-lm)+np.clip(col,0,255)*lm);B=(B*(1-lm)+np.clip(col,0,255)*lm)
# 山洞口
po=src[205:305,733:842];ph,pw=112,104;po=cv2.resize(po,(pw,ph));mm=np.zeros((ph,pw),np.uint8);cv2.ellipse(mm,(pw//2,52),(48,48),0,180,360,255,-1);cv2.rectangle(mm,(4,50),(pw-5,ph-6),255,-1);mm=cv2.GaussianBlur(mm,(0,0),2)[...,None]/255.
z=352;X=int(OX+lin(F(z),*IN)+lin(F(z),*LW)/2-pw/2);Y=int(F(z)-ph+10);dk=np.ones((ph,pw,1));yy,xx=np.mgrid[0:ph,0:pw];dk[...,0]=1-.6*np.exp(-(((xx-pw/2)/24)**2+((yy-74)/30)**2))
for I in(A,B):I[Y:Y+ph,X:X+pw]=I[Y:Y+ph,X:X+pw]*(1-mm)+po*dk*mm
# 外形:左右都是直邊
ed=np.where(top,np.interp(V,[0,186],[1130,1101])+RX-c0,c+w+RW);el=np.where(top,np.interp(V,[0,186],[80,108])+LX-(1190-c0),LX-RW)
M=(yb<1840)*(np.clip(np.minimum(ed-U0,U0-el)/1.5,0,1)*255).astype(np.uint8)
cv2.imwrite('lit2.jpg',A.astype(np.uint8),[1,90]);cv2.imwrite('off2.jpg',B.astype(np.uint8),[1,90]);cv2.imwrite('mask2.png',M)
cv2.imwrite('chk.png',(A*(M[...,None]/255.)).astype(np.uint8))
