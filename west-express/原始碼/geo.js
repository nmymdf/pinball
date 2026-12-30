// 原圖像素(u,v) ↔ 檯面(單位)。v2.1:F(v) 把檯面拉長;右邊加發球道
import GJ from './geo.json';
const FT=GJ.ft;export const OX=GJ.OX,W2=GJ.W2,H2=GJ.H2,CX=595,R=.6;
export const F=v=>{if(v<=0)return v;if(v>=1312)return FT[1312]+v-1312;const i=v|0;return FT[i]+(FT[i+1]-FT[i])*(v-i);};
export const FI=y=>{if(y<=0)return y;if(y>=FT[1312])return 1312+y-FT[1312];let a=0,b=1312;while(b-a>1){const m=(a+b)>>1;FT[m]<=y?a=m:b=m;}return a+(y-FT[a])/(FT[b]-FT[a]);};
export const S=v=>45.2+.0222*(v-300);
const rt=v=>Math.min(.60,Math.max(.40,.42+.13*(v-360)/580));
const T=[];{let y=0;for(let v=100;v<=1320;v++){T.push(y);y+=(F(v+1)-F(v))/(S(v)*rt(v));}}
export const Yof=v=>{const q=Math.max(0,Math.min(1219.99,v-100)),i=q|0;return T[i]+(T[Math.min(1220,i+1)]-T[i])*(q-i);};
export const Vof=y=>{let a=0,b=1220;if(y<=0)return 100+y*18;while(b-a>1){const m=(a+b)>>1;T[m]<=y?a=m:b=m;}return 100+a+(y-T[a])/(T[b]-T[a]||1);};
export const P=(u,v)=>[(u-CX)/S(v),Yof(v)];
export const U=(x,y)=>{const v=Vof(y);return[CX+x*S(v),v];};
// 橫向拉正:讓桌子兩側是直線。G:原圖 u → 畫面 x
const kk=(a,v)=>{const q=Math.max(0,Math.min(1311.99,v)),i=q|0;return a[i]+(a[i+1]-a[i])*(q-i);};
export const G=(u,v)=>CX+(u-CX)*kk(u>CX?GJ.kr:GJ.kl,v);
export const GI=(x,v)=>CX+(x-CX)/kk(x>CX?GJ.kr:GJ.kl,v);
const ln=([a,b],v)=>a+(b-a)*Math.max(0,Math.min(1,(F(v)-GJ.Y0)/(H2-GJ.Y0)));
export const cut=v=>ln(GJ.IN,v);            // 發球道左緣(畫面 x)
export const laneX=v=>cut(v)+ln(GJ.LW,v)*.51;
export const laneU=v=>GI(laneX(v),v);
export const REST_Y=1612,END_Y=1812,TOP_Y=-32,BOT_Y=1864,REST_V=FI(REST_Y);
export const laneXY=y=>laneX(FI(y));export const TILT=Math.atan((laneXY(END_Y)-laneXY(REST_Y))/(END_Y-REST_Y));
