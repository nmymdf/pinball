// 西部特快 v1.0 檯面配置。單位:英吋(照真實彈珠台尺寸)。x 左右,y 由上往下 0~42,h 為高度
export const R=.53;
export const W={l:-9,r:9,laneL:9.25,laneR:10.65,bot:42};
export const ARCH={cx:.825,cy:9.2,rx:9.825,ry:8.6};
export const FLIP={x:3.6,y:35,len:3.1,rb:.4,rt:.24,rest:30*Math.PI/180,up:-27*Math.PI/180};
export const archPts=(n=90)=>{const a=[];for(let i=0;i<=n;i++){const t=Math.PI+Math.PI*i/n;a.push([ARCH.cx+ARCH.rx*Math.cos(t),ARCH.cy+ARCH.ry*Math.sin(t)]);}return a;};
// 牆:pts 折線;e 彈性;k 類型(rail 鐵軌/rubber 橡皮/wood)
export const WALLS=[
 {k:'rail',e:.3,outer:1,pts:[[-9,42],[-9,26.8]]},
 {k:'rail',e:.3,outer:1,pts:[[-9,21.4],[-9,9.2]]},
 {k:'rail',e:.25,outer:1,arch:1,pts:archPts()},
 {k:'rail',e:.3,outer:1,pts:[[10.65,9.2],[10.65,42]]},
 {k:'rail',e:.3,pts:[[9.12,42],[9.12,10.6]]},
 {k:'rail',e:.3,pts:[[-7.1,20],[-7.1,10.2],[-6.85,8.6],[-6.1,7],[-5,5.7],[-3.2,4.5]]},
 {k:'rail',e:.3,pts:[[7.1,20],[7.1,10.2],[6.85,8.6],[6.1,7],[5,5.7],[3.2,4.5]]},
 // 彈跳區底板:往右滑出
 {k:'wood',e:.35,pts:[[-7.1,11.2],[1.4,14.6],[1.4,17]]},
 {k:'wood',e:.35,pts:[[7.1,11.2],[3.95,15.8]]},
 // 礦坑口袋
 {k:'wood',e:.15,pts:[[-3.85,17.3],[-3.75,15],[-1.45,15],[-1.45,17]]},
 {k:'wood',e:.15,pts:[[-1.45,17],[-1.45,14.6],[1.4,14.6]]},
 // 左側倒牌後牆、導板
 {k:'wood',e:.3,pts:[[-9,21.4],[-7.25,22.55]]},{k:'wood',e:.25,pts:[[-7.4,22.7],[-8.85,26.3]]},{k:'wood',e:.3,pts:[[-8.65,26.3],[-9,26.8]]},
 // 右側酒館
 {k:'wood',e:.3,pts:[[9,21.2],[7.55,22.3],[7.4,23.6],[9,23.75]]},{k:'wood',e:.1,pts:[[9.0,23.7],[9.0,26.2]]},
 // 內外側道導軌
 {k:'rail',e:.3,pts:[[-7.42,27.6],[-7.42,31.5],[-4.0,34.55]]},
 {k:'rail',e:.3,pts:[[7.42,27.6],[7.42,31.5],[4.0,34.55]]},
];
export const LANEDIV=[-3.2,-1.07,1.07,3.2].map(x=>({x,y1:4.5,y2:6.2}));
export const POSTS=[[-7.42,27.5,.12],[7.42,27.5,.12],[-7.1,20.1,.16],[7.1,20.1,.16],[-3.72,20.1,.16],[3.72,20.1,.16],[-6.08,20.1,.16],[6.08,20.1,.16],[1.4,17,.16],[-1.45,17,.14],[9.12,10.5,.16],[3.95,15.9,.18]];
export const BUMPERS=[{x:-2.7,y:8.7,c:0xff2a1a},{x:2.7,y:8.7,c:0x2a7bff},{x:0,y:11.0,c:0xffb21a}].map(b=>({...b,r:1.22}));
export const SLINGS=[-1,1].map(s=>({s,a:[s*5.75,27.7],b:[s*5.75,30.9],c:[s*3.85,32.6]}));
export const DROPS=[0,1,2,3].map(i=>{const f=t=>[-7.1-1.45*t,22.75+3.4*t],a=f(i/4+.015),b=f((i+1)/4-.015);return{x1:a[0],y1:a[1],x2:b[0],y2:b[1]};});
export const TNT=[{x1:-6.95,y1:20.15,x2:-6.2,y2:20.15},{x1:6.2,y1:20.15,x2:6.95,y2:20.15}];
export const HOLES={mine:{x:-2.6,y:15.9,r:.62},saloon:{x:8.15,y:24.75,r:.62},lock:{x:0,y:15.6,r:.62}};
export const SPIN={x1:-8.95,x2:-7.15,y:15};
export const GATE={x1:9.12,y1:10.4,x2:10.5,y2:7.6};
export const LANE={x:9.95,rest:38.4,floor:39};
export const RAMPS={
 L:{w:2.2,cut:9,pts:[[-4.9,20,0],[-5.1,17.6,.75],[-5.35,14.6,2.1],[-5.55,11,3.1],[-5.55,8,3.5],[-6.05,5.6,3.6],[-7.35,4.9,3.6],[-8.25,6.4,3.5],[-8.35,9.5,3.25],[-8.3,14.5,2.75],[-7.75,18.6,2.4],[-6.8,22,2.0],[-6.45,25.5,1.45],[-6.55,29.2,.75]]},
 R:{w:2.2,cut:9,pts:[[4.9,20,0],[5.1,17.6,.75],[5.35,14.6,2.0],[5.5,11.4,2.7],[5.45,8.6,3.3],[4.6,6.3,3.8],[2.7,5.3,4.1],[.7,6.2,4.3],[-.2,8.3,4.4],[.7,10.4,4.45],[2.8,11.4,4.45],[5.3,11.3,4.4],[7.4,11.9,4.2],[8.3,13.8,3.85],[7.95,17.8,3.0],[6.9,21.8,2.3],[6.45,25.5,1.5],[6.55,29.2,.75]]},
};
export function sample(P,step=.15){
  const raw=[],g=i=>P[Math.max(0,Math.min(P.length-1,i))];
  const cr=(a,b,c,d,t)=>.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  for(let i=0;i<P.length-1;i++)for(let k=0;k<24;k++){const t=k/24;raw.push([0,1,2].map(j=>cr(g(i-1)[j],g(i)[j],g(i+1)[j],g(i+2)[j],t)));}
  raw.push(P[P.length-1].slice());
  const cum=[0];for(let i=1;i<raw.length;i++)cum.push(cum[i-1]+Math.hypot(raw[i][0]-raw[i-1][0],raw[i][1]-raw[i-1][1]));
  const L=cum.at(-1),n=Math.round(L/step),out=[];let j=0;
  for(let k=0;k<=n;k++){const s=L*k/n;while(j<raw.length-2&&cum[j+1]<s)j++;const t=(s-cum[j])/(cum[j+1]-cum[j]||1);
    out.push({s,x:raw[j][0]+(raw[j+1][0]-raw[j][0])*t,y:raw[j][1]+(raw[j+1][1]-raw[j][1])*t,h:Math.max(0,raw[j][2]+(raw[j+1][2]-raw[j][2])*t)});}
  out.forEach((q,i)=>{const a=out[Math.max(0,i-1)],b=out[Math.min(n,i+1)],l=Math.hypot(b.x-a.x,b.y-a.y);q.tx=(b.x-a.x)/l;q.ty=(b.y-a.y)/l;q.dh=(b.h-a.h)/l;});
  out.len=L;out.step=L/n;return out;}
// 射擊路線(瞄準點、中文名、指引箭頭燈位置)
export const SHOTS={
 drops:{n:'通緝靶',ax:-7.75,ay:24.5,lx:-5.2,ly:25.5,c:'#ff5a3a'},
 lorbit:{n:'左跑道',ax:-8.0,ay:19.8,lx:-7.35,ly:22.0,c:'#39c6ff'},
 lramp:{n:'左坡道',ax:-4.9,ay:20.2,lx:-4.55,ly:22.0,c:'#ffb42a'},
 mine:{n:'礦坑',ax:-2.6,ay:17.4,lx:-2.35,ly:19.3,c:'#ffd84a'},
 train:{n:'火車頭',ax:0,ay:17.2,lx:0,ly:19.3,c:'#ff3a2a'},
 bump:{n:'彈跳區',ax:2.6,ay:17.4,lx:2.35,ly:19.3,c:'#7dff6a'},
 rramp:{n:'右坡道',ax:4.9,ay:20.2,lx:4.55,ly:22.0,c:'#ffb42a'},
 rorbit:{n:'右跑道',ax:8.0,ay:19.8,lx:7.0,ly:22.0,c:'#39c6ff'},
 saloon:{n:'酒館',ax:8.0,ay:24.7,lx:5.2,ly:25.8,c:'#ff6ad5'},
 tntL:{n:'炸藥',ax:-6.58,ay:20.2,lx:-6.05,ly:21.6,c:'#ff7a2a'},
 tntR:{n:'炸藥',ax:6.58,ay:20.2,lx:5.85,ly:21.6,c:'#ff7a2a'},
};
