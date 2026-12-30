import {SHOTS,WALLS,BUMPERS,SLINGS,archPts} from './layout.js';
export const PX=96,X0=-9.2,PW=20,PH=42;
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')];};
export {mk};
let seed=7;export const rr=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
export const FONT='Rye,"WE",serif',CJK='"WE","Microsoft JhengHei","PingFang TC","Noto Sans CJK TC",sans-serif';
export function star(x,cx,cy,r,ri=.42,rot=0,n=5){x.beginPath();for(let i=0;i<n*2;i++){const a=rot-Math.PI/2+i*Math.PI/n,q=i%2?r*ri:r;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*q,cy+Math.sin(a)*q);}x.closePath();}
export function star3(x,cx,cy,r,l='#fff0b8',d='#b8741c'){for(let i=0;i<5;i++)for(const s of[-1,1]){const a=-Math.PI/2+i*Math.PI*.4,b=a+s*Math.PI/5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);x.lineTo(cx+Math.cos(b)*r*.42,cy+Math.sin(b)*r*.42);x.closePath();const br=Math.cos(b-2.4);x.fillStyle=br>0?l:d;x.fill();}star(x,cx,cy,r);x.lineWidth=r*.05;x.strokeStyle='#3a1a06';x.stroke();}
export function noise(x,w,h,n,a){x.save();for(let i=0;i<n;i++){x.fillStyle=rr()<.5?`rgba(0,0,0,${a*rr()})`:`rgba(255,240,210,${a*rr()})`;const s=1+rr()*2;x.fillRect(rr()*w,rr()*h,s*(1+rr()*3),s);}x.restore();}
export const CHP=Array.from({length:8},(_,i)=>{const a=(-49+i*14)*Math.PI/180;return{x:Math.sin(a)*4.75,y:34.3-Math.cos(a)*4.75};});
// 所有燈
export const LAMPS=[];
for(const k in SHOTS){const s=SHOTS[k];const tnt=k.startsWith('tnt');LAMPS.push({id:'s_'+k,x:s.lx,y:s.ly,sh:tnt?'dot':'arrow',sz:tnt?.36:k==='drops'||k==='saloon'?.72:.92,rot:Math.atan2(s.ax-s.lx,-(s.ay-s.ly)),c:s.c});}
[-2.13,0,2.13].forEach((x,i)=>LAMPS.push({id:'lane'+i,x,y:5.4,sh:'dot',sz:.42,rot:0,c:'#6affb0'}));
[[-8.2,30],[-6.6,30.1],[6.6,30.1],[8.2,30]].forEach((p,i)=>LAMPS.push({id:'side'+i,x:p[0],y:p[1],sh:'dot',sz:.4,rot:0,c:i%3?'#ffe08a':'#ff4a3a'}));
CHP.forEach((p,i)=>LAMPS.push({id:'ch'+i,x:p.x,y:p.y,sh:'dot',sz:.44,rot:0,c:['#ffb469','#ffa23c','#ffd34d','#ff5fae','#ff6a2a','#4ec3ff','#7d8cff','#ff3a3a'][i]}));
LAMPS.push({id:'save',x:0,y:37.2,sh:'dot',sz:.55,rot:0,c:'#ff8a2a'});
[-7.35,-7.35,-7.35,-7.35].forEach((x,i)=>LAMPS.push({id:'dr'+i,x:-6.55-.36*i,y:23.6+i*.85,sh:'dot',sz:.2,rot:0,c:'#ff5a3a'}));
for(let i=0;i<6;i++)LAMPS.push({id:'tr'+i,x:[-.95,.95][i%2],y:21+(i>>1)*1.05,sh:'dot',sz:.2,rot:0,c:'#ff3a2a'});

export function playfield(){
 const [c,x]=mk(PW*PX,PH*PX);x.scale(PX,PX);x.translate(-X0,0);const G=(y0,y1,st)=>{const g=x.createLinearGradient(0,y0,0,y1);st.forEach(s=>g.addColorStop(s[0],s[1]));return g;};
 // 天空
 x.fillStyle=G(0,24,[[0,'#070b26'],[.3,'#141a4e'],[.52,'#4b1f63'],[.7,'#a72f4c'],[.85,'#ee6a2c'],[1,'#ffc65a']]);x.fillRect(X0,0,PW,24.2);
 for(let i=0;i<330;i++){const y=rr()*rr()*15,r=.012+rr()*.03;x.globalAlpha=(1-y/16)*(.4+rr()*.6);x.fillStyle=rr()<.2?'#ffe6a8':'#dbe6ff';x.beginPath();x.arc(X0+rr()*PW,y,r,0,7);x.fill();}x.globalAlpha=1;
 // 太陽 + 光芒
 const HY=24;x.save();x.beginPath();x.rect(X0,0,PW,HY);x.clip();
 for(let i=0;i<36;i++){const a=i*Math.PI/18;x.beginPath();x.moveTo(0,HY-1);x.arc(0,HY-1,15,a,a+Math.PI/36);x.closePath();const g=x.createRadialGradient(0,HY-1,3,0,HY-1,13);g.addColorStop(0,'rgba(255,220,120,.42)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fill();}
 [[4.6,'#ff9a3a'],[4.1,'#ffb84e'],[3.55,'#ffd878'],[2.9,'#fff0b4']].forEach(q=>{x.fillStyle=q[1];x.beginPath();x.arc(0,HY-1.0,q[0],0,7);x.fill();});
 // 雲
 for(let i=0;i<26;i++){const y=14+rr()*7,cx=X0+rr()*PW,w=1.4+rr()*3;x.fillStyle=`rgba(${rr()<.5?'255,150,90':'120,40,90'},.32)`;x.beginPath();x.ellipse(cx,y,w,.1+rr()*.14,0,0,7);x.fill();}
 x.restore();
 // 平頂山剪影三層
 const mesa=(base,col,hi,h,sd)=>{seed=sd;x.beginPath();x.moveTo(X0,base);let px=X0;while(px<X0+PW){const w=1+rr()*2.4,t=h*(.35+rr()*.8),e=.25+rr()*.3,mid=Math.abs(px+w/2)<3.4?.35:1;x.lineTo(px,base-.12);x.lineTo(px+e,base-t*mid*.6);x.lineTo(px+e+.1,base-t*mid);x.lineTo(px+w-e-.1,base-t*mid*(.96+rr()*.08));x.lineTo(px+w-e,base-t*mid*.6);x.lineTo(px+w,base-.12);px+=w+rr()*.8;}x.lineTo(X0+PW,base);x.closePath();x.fillStyle=G(base-h,base,[[0,hi],[1,col]]);x.fill();};
 mesa(HY+.05,'#c4502e','#7a2a4a',3.1,11);mesa(HY+.1,'#8a2c22','#4c1838',2.1,29);
 // 沙漠地面:放射光束
 x.fillStyle=G(HY,42,[[0,'#d8642a'],[.18,'#a23a1e'],[.5,'#6a1c16'],[1,'#2c0a0c']]);x.fillRect(X0,HY,PW,PH-HY);
 x.save();x.beginPath();x.rect(X0,HY,PW,PH-HY);x.clip();
 for(let i=0;i<26;i++){const a=i*Math.PI/26;x.beginPath();x.moveTo(0,HY-.6);x.lineTo(Math.cos(a)*30,HY-.6+Math.sin(a)*30);x.lineTo(Math.cos(a+Math.PI/52)*30,HY-.6+Math.sin(a+Math.PI/52)*30);x.closePath();x.fillStyle='rgba(255,176,80,.24)';x.fill();}
 mesa(HY+.75,'#4a1414','#2a0c1c',.9,53);
 // 鐵道:由地平線蜿蜒到眼前
 const cen=t=>Math.sin(t*5.2)*2.2*(1-t)*Math.min(1,t*4),wid=t=>.08+t*t*1.5,ty=t=>HY+.3+t*13.5;
 for(let i=0;i<64;i++){const t=Math.pow(i/64,.62),w=wid(t);const y=ty(t);x.fillStyle=i%2?'#2a120a':'#3a1a0e';x.save();x.translate(cen(t),y);const a=Math.atan((cen(t+.01)-cen(t))/.135);x.rotate(-a*.7);x.fillRect(-w*1.45,-w*.13,w*2.9,w*.26);x.restore();}
 for(const s of[-1,1]){for(const[lw,co,ox]of[[.2,'#1a0c08',0],[.13,'#c9d2dc',0],[.045,'#ffffff',-.02]]){x.beginPath();for(let i=0;i<=80;i++){const t=i/80;x.lineTo(cen(t)+s*wid(t)+ox,ty(t));}x.strokeStyle=co;x.lineWidth=lw;x.stroke();}}
 x.restore();
 // 仙人掌剪影
 const cact=(cx,cy,h)=>{x.strokeStyle='#160811';x.lineCap='round';x.lineWidth=h*.2;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx,cy-h);x.stroke();x.lineWidth=h*.14;x.beginPath();x.moveTo(cx,cy-h*.4);x.lineTo(cx-h*.32,cy-h*.4);x.lineTo(cx-h*.32,cy-h*.72);x.moveTo(cx,cy-h*.52);x.lineTo(cx+h*.32,cy-h*.52);x.lineTo(cx+h*.32,cy-h*.85);x.stroke();};
 cact(-4.6,27.2,1.7);cact(4.9,27,1.5);cact(-3.6,26.1,.9);cact(3.7,26,.8);
 // 彈跳區:深藍圓盤 + 金環
 BUMPERS.forEach(b=>{const co='#'+b.c.toString(16).padStart(6,'0');for(let i=0;i<24;i++){const a=i*Math.PI/12;x.beginPath();x.moveTo(b.x,b.y);x.arc(b.x,b.y,2.15,a,a+Math.PI/24);x.closePath();x.fillStyle=co;x.globalAlpha=.55;x.fill();}x.globalAlpha=1;[[2.18,.1,'#ffd36a'],[1.95,.03,'#fff2c0'],[1.62,.06,'#ffd36a']].forEach(q=>{x.beginPath();x.arc(b.x,b.y,q[0],0,7);x.lineWidth=q[1];x.strokeStyle=q[2];x.stroke();});});
 // 跑道彩帶(左右外圈)與箭頭
 for(const s of[-1,1]){x.fillStyle='rgba(20,60,120,.75)';x.fillRect(s<0?-9:7.1,9,1.9,11);for(let y=10;y<20;y+=1.5){x.beginPath();const m=s*8.05;x.moveTo(m,y);x.lineTo(m+.55,y+.6);x.lineTo(m+.55,y+1);x.lineTo(m,y+.4);x.lineTo(m-.55,y+1);x.lineTo(m-.55,y+.6);x.closePath();x.fillStyle='rgba(120,215,255,.75)';x.fill();}}
 // 發球道
 x.fillStyle=G(8,42,[[0,'#3a1a10'],[1,'#1a0a08']]);x.fillRect(9.12,8.5,1.6,34);for(let y=12;y<38;y+=2.6){x.beginPath();x.moveTo(9.9,y);x.lineTo(10.35,y+.7);x.lineTo(10.05,y+.7);x.lineTo(10.05,y+1.4);x.lineTo(9.75,y+1.4);x.lineTo(9.75,y+.7);x.lineTo(9.45,y+.7);x.closePath();x.fillStyle='#ffb84a';x.fill();}
 // 牆邊描金
 const line=(p,w,co)=>{x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));x.lineWidth=w;x.strokeStyle=co;x.lineJoin='round';x.lineCap='round';x.stroke();};
 WALLS.forEach(w=>{line(w.pts,.52,'rgba(10,4,8,.55)');line(w.pts,.4,'#d79a3a');line(w.pts,.3,'#3a0f10');});
 SLINGS.forEach(s=>{x.beginPath();x.moveTo(...s.a);x.lineTo(...s.b);x.lineTo(...s.c);x.closePath();x.fillStyle='#c21f1a';x.fill();x.lineWidth=.34;x.strokeStyle='#ffd36a';x.stroke();x.lineWidth=.14;x.strokeStyle='#3a0f10';x.stroke();});
 // 內外側道底
 // 中央徽章:弧形字 + 大星
 x.save();x.translate(0,34.3);for(const[r,co]of[[3.95,'rgba(12,8,30,.86)'],[3.7,'#d79a3a'],[3.62,'#1a1440']]){x.beginPath();x.arc(0,0,r,Math.PI,0);x.closePath();x.fillStyle=co;x.fill();}
 x.fillStyle='#ffdf8a';x.font='.92px '+FONT;x.textAlign='center';x.textBaseline='middle';const T='WEST EXPRESS';let tot=0;const ws=[...T].map(ch=>{const w=x.measureText(ch).width+.03;tot+=w;return w;});let a=-tot/2/3.02;[...T].forEach((ch,i)=>{a+=ws[i]/2/3.02;x.save();x.rotate(a);x.translate(0,-3.02);x.lineWidth=.12;x.strokeStyle='#5a1408';x.strokeText(ch,0,0);x.fillText(ch,0,0);x.restore();a+=ws[i]/2/3.02;});
 for(let i=0;i<20;i++){const q=Math.PI+i*Math.PI/20;x.beginPath();x.moveTo(0,-.35);x.arc(0,-.35,2.35,q,q+Math.PI/40);x.closePath();x.fillStyle='rgba(214,60,40,.7)';x.fill();}
 star3(x,0,-1.15,1.25);x.restore();
 // 章節燈座與號碼
 CHP.forEach((p,i)=>{for(const[r,co]of[[.64,'#1a0a10'],[.58,'#e2a944'],[.5,'#1a0a10']]){x.beginPath();x.arc(p.x,p.y,r,0,7);x.fillStyle=co;x.fill();}});
 // 其他燈座
 LAMPS.forEach(l=>{if(l.id.startsWith('ch'))return;x.save();x.translate(l.x,l.y);x.rotate(l.rot);const S=l.sz;for(const[k,co]of[[1.24,'#140810'],[1.13,'#f0bd58'],[1.02,'#140810']]){x.beginPath();if(l.sh==='arrow'){const q=S*k;x.moveTo(0,-q*1.25);x.lineTo(q*.78,q*.1);x.lineTo(q*.36,q*.1);x.lineTo(q*.36,q*.95);x.lineTo(-q*.36,q*.95);x.lineTo(-q*.36,q*.1);x.lineTo(-q*.78,q*.1);x.closePath();}else x.arc(0,0,S*k,0,7);x.fillStyle=co;x.fill();}x.restore();});
 // 花紋(金色卷草)
 x.strokeStyle='rgba(255,205,110,.6)';x.lineWidth=.05;for(const s of[-1,1])for(let k=0;k<3;k++){x.save();x.translate(s*3.9,28.9+k*.95);x.scale(s*(1-k*.18),1-k*.18);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(.5,-.7,1.4,-.5,1.2,.05);x.bezierCurveTo(1.1,.35,.7,.2,.85,-.05);x.stroke();x.restore();}
 x.setTransform(1,0,0,1,0,0);noise(x,c.width,c.height,26000,.10);
 return c;}

export function sign(txt,w,h,o={}){const[c,x]=mk(w,h);const g=x.createLinearGradient(0,0,0,h);(o.g||['#7a3a16','#3a1608']).forEach((q,i,a)=>g.addColorStop(i/(a.length-1),q));x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(20,6,2,.4)';for(let i=1;i<4;i++){x.lineWidth=h*.015;x.beginPath();x.moveTo(0,h*i/4);x.lineTo(w,h*i/4+rr()*3);x.stroke();}
 x.lineWidth=h*.07;x.strokeStyle=o.b||'#e8b04a';x.strokeRect(h*.05,h*.05,w-h*.1,h-h*.1);
 x.textAlign='center';x.textBaseline='middle';let fs=h*(o.fs||.56);x.font=`900 ${fs}px ${o.f||FONT}`;const m=x.measureText(txt).width;if(m>w*.84){fs*=w*.84/m;x.font=`900 ${fs}px ${o.f||FONT}`;}
 x.lineWidth=fs*.14;x.lineJoin='round';x.strokeStyle='#240a04';x.strokeText(txt,w/2,h*.53);x.fillStyle=o.c||'#ffe6a0';x.fillText(txt,w/2,h*.53);return c;}
export function planks(w,h,base,n=6,v=0){const[c,x]=mk(w,h);for(let i=0;i<n;i++){const q=.78+rr()*.4;x.fillStyle=`rgb(${base.map(k=>k*q|0).join()})`;const a=v?w:h;v?x.fillRect(i*a/n,0,a/n,h):x.fillRect(0,i*a/n,w,a/n);for(let k=0;k<26;k++){x.strokeStyle=`rgba(${rr()<.6?'20,8,2':'255,210,150'},${rr()*.2})`;x.lineWidth=.6+rr()*1.6;const o=(i+rr())*a/n;x.beginPath();if(v){x.moveTo(o,0);x.bezierCurveTo(o+3,h*.3,o-3,h*.6,o,h);}else{x.moveTo(0,o);x.bezierCurveTo(w*.3,o+3,w*.6,o-3,w,o);}x.stroke();}x.fillStyle='rgba(10,4,0,.75)';v?x.fillRect(i*a/n,0,2,h):x.fillRect(0,i*a/n,w,2);}return c;}
export function rockTex(){const[c,x]=mk(256,256);x.fillStyle='#a8623c';x.fillRect(0,0,256,256);for(let i=0;i<1500;i++){const d=rr();x.fillStyle=d<.5?`rgba(50,18,10,${rr()*.25})`:`rgba(255,190,130,${rr()*.2})`;x.beginPath();x.ellipse(rr()*256,rr()*256,2+rr()*16,1+rr()*5,rr()*.5,0,7);x.fill();}return c;}
export function capTex(col){const[c,x]=mk(512,512);const h='#'+col.toString(16).padStart(6,'0');x.fillStyle='#f4e6c4';x.fillRect(0,0,512,512);for(let i=0;i<16;i++){x.beginPath();x.moveTo(256,256);x.arc(256,256,256,i*Math.PI/8,i*Math.PI/8+Math.PI/16);x.closePath();x.fillStyle=h;x.fill();}
 [[250,18,'#d99a34'],[178,10,'#d99a34']].forEach(q=>{x.beginPath();x.arc(256,256,q[0],0,7);x.lineWidth=q[1];x.strokeStyle=q[2];x.stroke();});x.beginPath();x.arc(256,256,172,0,7);x.fillStyle=h;x.fill();star3(x,256,256,160,'#fff6d8','#e0a640');return c;}
export function blade(img,flip){const[c,x]=mk(2048,360);const g=x.createLinearGradient(0,0,0,360);[[0,'#1b1c55'],[.35,'#7a2a6a'],[.62,'#f0702c'],[.8,'#ffc45a'],[1,'#7a2214']].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,2048,360);
 seed=flip?91:17;for(const[co,h,b]of[['#a8402c',150,300],['#5e1c26',100,325],['#1c0a14',60,362]]){x.beginPath();x.moveTo(0,b);let p=0;while(p<2048){const w=70+rr()*220,t=h*(.4+rr()*.7);x.lineTo(p,b);x.lineTo(p+22,b-t*.6);x.lineTo(p+30,b-t);x.lineTo(p+w-30,b-t);x.lineTo(p+w-20,b-t*.6);x.lineTo(p+w,b);p+=w+rr()*60;}x.lineTo(2048,360);x.lineTo(0,360);x.fillStyle=co;x.fill();}return c;}
// 環境反射圖
export function envMap(){const[c,x]=mk(1024,512);const g=x.createLinearGradient(0,0,0,512);[[0,'#2a2430'],[.3,'#17131c'],[.5,'#3a2418'],[.56,'#1a0e0a'],[1,'#120a08']].forEach(q=>g.addColorStop(q[0],q[1]));x.fillStyle=g;x.fillRect(0,0,1024,512);
 const L=(a,b,w,h,co,bl)=>{x.save();x.filter=`blur(${bl}px)`;x.fillStyle=co;x.fillRect(a,b,w,h);x.restore();};
 L(90,60,250,34,'#fff4e0',5);L(420,40,190,30,'#fff',4);L(690,64,250,34,'#ffe6c0',5);L(60,170,44,110,'#ffb25a',9);L(480,190,70,60,'#ff9a4a',12);L(900,170,44,110,'#58a8ff',10);L(250,205,30,60,'#ff5a4a',9);L(760,205,30,60,'#ff6ad0',9);
 for(let i=0;i<50;i++){x.fillStyle=['#ffd9a0','#ffb060','#ff7a50','#9ad0ff'][i%4];x.globalAlpha=.8;x.beginPath();x.arc(rr()*1024,190+rr()*70,1.5+rr()*4,0,7);x.fill();}return c;}
