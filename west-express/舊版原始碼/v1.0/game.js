// 西部特快 v1.0 物理 + 規則
import {R,W,FLIP,WALLS,LANEDIV,POSTS,BUMPERS,SLINGS,DROPS,TNT,HOLES,SPIN,GATE,LANE,RAMPS,SHOTS,sample} from './layout.js';
export const STEP=1/1200;
export const DIFF={
 easy:{n:'輕鬆',g:25,save:25,assist:.12,flen:3.1,kick:2,vf:32,balls:5},
 normal:{n:'標準',g:30,save:15,assist:.075,flen:2.98,kick:1,vf:36,balls:3},
 hard:{n:'高手',g:36,save:8,assist:.02,flen:2.85,kick:0,vf:40,balls:3}};
export const CHAPTERS=[
 {n:'通緝令',s:'四名大盜的懸賞單貼滿小鎮',c:0xffb469,rw:'救球器充電 +50,000'},
 {n:'追上火車',s:'寶藏列車開走了，沿著坡道追上去',c:0xffa23c,rw:'分數加倍 40 秒'},
 {n:'淘金熱',s:'礦坑裡滿地是金塊，快去撿',c:0xffd34d,rw:'多一顆球'},
 {n:'酒館決鬥',s:'三個槍手分別躲在不同地方',c:0xff5fae,rw:'救球器充電 +100,000'},
 {n:'炸毀鐵橋',s:'裝好炸藥，斷了追兵的路',c:0xff6a2a,rw:'分數加倍 40 秒'},
 {n:'沙漠風暴',s:'風暴來了，沿外圈跑道衝出去',c:0x4ec3ff,rw:'多一顆球'},
 {n:'夜襲列車',s:'趁著黑夜，攔下裝甲火車頭',c:0x5b6cff,rw:'救球器充電 +200,000'},
 {n:'世紀大劫案',s:'三顆球一起上，搶光整列火車',c:0xff2f2f,rw:'傳奇大盜 +1,000,000'}];
const STOP={x1:-3.2,y1:4.5,x2:-4.4,y2:1.2};
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>v<a?a:v>b?b:v;
export function createGame(diffKey='easy'){
 const g={ev:[],balls:[],state:'attract',t:0};let D;
 const segs=[];
 const ramps={};
 for(const k in RAMPS){const r=RAMPS[k],p=sample(r.pts);ramps[k]={id:k,p,w:r.w,len:p.len,step:p.step,h2:r.w/2};
  // 低處的側牆(h<1.35 球會撞到)
  let pl,pr;p.forEach((q,i)=>{if(i%4||q.s>14||q.h>1.35)return;const o=r.w/2+.06,a=[q.x+q.ty*o,q.y-q.tx*o],b=[q.x-q.ty*o,q.y+q.tx*o];
   if(pl){segs.push({x1:pl[0],y1:pl[1],x2:a[0],y2:a[1],e:.3,r:.05},{x1:pr[0],y1:pr[1],x2:b[0],y2:b[1],e:.3,r:.05});}pl=a;pr=b;});}
 g.ramps=ramps;
 for(const w of WALLS)for(let i=1;i<w.pts.length;i++){const a=w.pts[i-1],b=w.pts[i];segs.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],e:w.e,r:.06});}
 for(const d of LANEDIV)segs.push({x1:d.x,y1:d.y1,x2:d.x,y2:d.y2,e:.3,r:.14});
 g.slings=SLINGS.map((o,i)=>{segs.push({x1:o.a[0],y1:o.a[1],x2:o.b[0],y2:o.b[1],e:.4,r:.12},{x1:o.b[0],y1:o.b[1],x2:o.c[0],y2:o.c[1],e:.4,r:.12});
   return{i,x1:o.a[0],y1:o.a[1],x2:o.c[0],y2:o.c[1],nx:0,ny:0,t:0};});
 for(const s of segs){s.minx=Math.min(s.x1,s.x2)-1;s.maxx=Math.max(s.x1,s.x2)+1;s.miny=Math.min(s.y1,s.y2)-1;s.maxy=Math.max(s.y1,s.y2)+1;}
 // 依 y 分格加速
 const grid=Array.from({length:46},(_,i)=>segs.filter(s=>s.miny<=i+1&&s.maxy>=i));
 g.bumpers=BUMPERS.map((b,i)=>({...b,i,t:0}));
 g.drops=DROPS.map((d,i)=>({...d,i,up:true}));g.tnt=TNT.map((d,i)=>({...d,i,t:0,lit:false}));
 g.flips=[-1,1].map((s,i)=>({i,s,px:s*FLIP.x,py:FLIP.y,a:FLIP.rest,w:0,on:false,len:FLIP.len}));
 g.spin={a:0,w:0,acc:0};
 const ev=(t,d)=>g.ev.push({t,...d});g.emit=ev;

 /* ---------- 碰撞 ---------- */
 function hitSeg(b,s,e,rad){const dx=s.x2-s.x1,dy=s.y2-s.y1;let t=((b.x-s.x1)*dx+(b.y-s.y1)*dy)/(dx*dx+dy*dy);t=t<0?0:t>1?1:t;
  let nx=b.x-s.x1-dx*t,ny=b.y-s.y1-dy*t;const d2=nx*nx+ny*ny,rr=R+rad;if(d2>=rr*rr)return 0;const d=Math.sqrt(d2)||1e-6;nx/=d;ny/=d;
  return resolve(b,nx,ny,rr-d,e);}
 function resolve(b,nx,ny,pen,e){b.x+=nx*pen;b.y+=ny*pen;b.nx=nx;b.ny=ny;const vn=b.vx*nx+b.vy*ny;if(vn>=0)return .001;
  const ee=vn>-3?0:e/(1+.004*-vn);b.vx-=(1+ee)*vn*nx;b.vy-=(1+ee)*vn*ny;
  const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,f=clamp(vt,-.06*-vn,.06*-vn);b.vx-=f*tx;b.vy-=f*ty;return -vn;}
 function hitCirc(b,x,y,r,e){let nx=b.x-x,ny=b.y-y;const d=Math.hypot(nx,ny);if(d>=r+R)return 0;nx/=d||1;ny/=d||1;return resolve(b,nx,ny,r+R-d,e);}
 function flipStep(f,h){const tgt=f.on?FLIP.up:FLIP.rest,w0=f.on?-D.vf:18;const a0=f.a;
  f.wv=f.wv||0;f.wv+=clamp(w0-f.wv,-5200*h,5200*h);let a=f.a+f.wv*h;
  if(f.on&&a<=tgt||!f.on&&a>=tgt){a=tgt;f.wv=0;}f.a=a;f.w=(a-a0)/h;}
 function hitFlip(b,f){const c=Math.cos(f.a),s=Math.sin(f.a),dx=-f.s*c*f.len,dy=s*f.len;
  let t=((b.x-f.px)*dx+(b.y-f.py)*dy)/(f.len*f.len);t=clamp(t,0,1);const rad=FLIP.rb+(FLIP.rt-FLIP.rb)*t;
  const px=f.px+dx*t,py=f.py+dy*t;let nx=b.x-px,ny=b.y-py;const d=Math.hypot(nx,ny);if(d>=rad+R)return false;nx/=d||1;ny/=d||1;
  b.x+=nx*(rad+R-d);b.y+=ny*(rad+R-d);
  // 擋板表面速度(角度在螢幕座標,左右鏡射)
  const om=f.w*-f.s,cx=px+nx*rad-f.px,cy=py+ny*rad-f.py;const svx=-om*cy,svy=om*cx;
  let rx=b.vx-svx,ry=b.vy-svy;const vn=rx*nx+ry*ny;if(vn<0){
   const sp=-vn,e=Math.abs(f.w)>4?.28:(f.on?.22:.42)/(1+.012*sp);const ee=sp<4?0:e;rx-=(1+ee)*vn*nx;ry-=(1+ee)*vn*ny;
   const tx=-ny,ty=nx,vt=rx*tx+ry*ty,fr=clamp(vt,-.05*sp,.05*sp);rx-=fr*tx;ry-=fr*ty;b.vx=rx+svx;b.vy=ry+svy;
   if(sp>12)ev('flipHit',{v:sp});}
  if(f.w<-4)b.fl=f;return true;}
 g.shotLit=()=>g.lit||{};
 function assist(b){const v=Math.hypot(b.vx,b.vy);if(b.vy>-30||v<42)return;const a=Math.atan2(b.vx,-b.vy);let best=null,bd=9;const lit=g.lit||{};
  for(const k in SHOTS){const s=SHOTS[k];const d0=Math.hypot(s.ax-b.x,s.ay-b.y),t=d0/v;const ta=Math.atan2(s.ax-b.x,-(s.ay-.5*D.g*t*t-b.y));
   const L=lit[k],lim=D.assist*(L?1.8:.9);const d=Math.abs(ta-a)/lim;if(d<1&&d<bd){bd=d;best=ta;}}
  if(best!==null){b.vx=Math.sin(best)*v;b.vy=-Math.cos(best)*v;}}
 const holeAt=(b,H)=>{const d=Math.hypot(b.x-H.x,b.y-H.y);return d<H.r&&Math.hypot(b.vx,b.vy)<150;};
 function enterRamp(b){for(const k in ramps){const r=ramps[k],q=r.p[0];const dx=b.x-q.x,dy=b.y-q.y,al=dx*q.tx+dy*q.ty,of=-dx*q.ty+dy*q.tx;
   if(al>-.1&&al<.9&&Math.abs(of)<r.h2-.1){const v=b.vx*q.tx+b.vy*q.ty;if(v>8){b.mode='ramp';b.ramp=r;b.s=Math.max(.02,al);b.v=v*.97;b.of=of;b.ov=(-b.vx*q.ty+b.vy*q.tx)*.5;b.top=false;ev('rampIn',{k});return true;}}}return false;}
 function rampStep(b,h){const r=b.ramp,i=Math.min(r.p.length-1,Math.floor(b.s/r.step)),q=r.p[i];
  b.v+=(D.g*q.ty-150*q.dh)*h;b.v-=b.v*.12*h;if(b.top)b.v=clamp(b.v,16,52);b.s+=b.v*h;
  const lim=(b.s<RAMPS[r.id].cut?r.h2-R:.02);b.ov+=(-b.of*60-b.ov*3)*h;b.of+=b.ov*h;if(Math.abs(b.of)>lim){b.of=Math.sign(b.of)*lim;b.ov*=-.4;}
  if(!b.top&&b.s>13){b.top=true;shot(r.id==='L'?'lramp':'rramp',b);}
  if(b.s<=0){b.mode='field';b.x=q.x-q.ty*b.of;b.y=q.y+.25;b.vx=q.tx*b.v;b.vy=Math.max(4,Math.abs(b.v));b.h=0;b.vh=0;b.noR=.15;return;}
  if(b.s>=r.len){const e=r.p.at(-1);b.mode='field';b.x=e.x;b.y=e.y;b.h=e.h;b.vh=0;b.vx=0;b.vy=9;b.noR=.3;ev('rampOut',{k:r.id});return;}
  const f=b.s/r.step-i,n=r.p[Math.min(r.p.length-1,i+1)];b.x=q.x+(n.x-q.x)*f-q.ty*b.of;b.y=q.y+(n.y-q.y)*f+q.tx*b.of;b.h=q.h+(n.h-q.h)*f;b.vx=q.tx*b.v;b.vy=q.ty*b.v;}

 function stepBall(b,h){
  if(b.mode==='lane'){b.x=LANE.x;b.y=LANE.rest+g.charge*1.6;b.vx=b.vy=0;return;}
  if(b.mode==='hole'){b.ht-=h;b.h=Math.max(-1.6,b.h-9*h);if(b.ht<=0){const H=b.hole;b.mode='field';b.x=H.x;b.y=H.y;b.h=0;b.vh=0;b.noH=.5;const a=b.eject;b.vx=a[0]+rnd(-1,1);b.vy=a[1]+rnd(-1,1);ev('eject',{k:b.hk});}return;}
  if(b.mode==='ramp'){rampStep(b,h);return;}
  b.vy+=D.g*h;const dr=1-.05*h;b.vx*=dr;b.vy*=dr;
  const v=Math.hypot(b.vx,b.vy);if(v>150){b.vx*=150/v;b.vy*=150/v;}
  const oy=b.y,ox=b.x;b.x+=b.vx*h;b.y+=b.vy*h;
  if(b.h>0||b.vh){b.vh-=300*h;b.h+=b.vh*h;if(b.h<=0){b.h=0;if(b.vh<-12){ev('land');b.vh*=-.3;}else b.vh=0;}}
  if(b.noR>0)b.noR-=h;if(b.noH>0)b.noH-=h;
  const gi=b.y|0;if(gi>=0&&gi<46)for(const s of grid[gi])if(b.x>s.minx&&b.x<s.maxx){const i=hitSeg(b,s,s.e,s.r);if(i>22)ev('wall',{v:i,x:b.x,y:b.y});}
  for(const p of POSTS){const i=hitCirc(b,p[0],p[1],p[2]+.04,.55);if(i>15)ev('post',{v:i});}
  // 單向門
  if(b.x>8.4&&b.y<11.5){const gx=GATE.x2-GATE.x1,gy=GATE.y2-GATE.y1,l=Math.hypot(gx,gy),nx=gy/l,ny=-gx/l;const d=(b.x-GATE.x1)*nx+(b.y-GATE.y1)*ny;
   if(!b.gateIn&&d>.3){b.gateIn=true;}if(b.gateIn)hitSeg(b,GATE,.2,.02);}
  if(b.lau){if(b.y>6.8&&b.x<9)b.lau=0;else hitSeg(b,STOP,.42,.12);}
  // 彈跳器
  for(const m of g.bumpers){const i=hitCirc(b,m.x,m.y,m.r,.5);if(i>2){const out=rnd(46,58);const vn=b.vx*b.nx+b.vy*b.ny;b.vx+=(out-vn)*b.nx;b.vy+=(out-vn)*b.ny;m.t=1;onBump(m);}}
  // 三角彈射
  for(const s of g.slings){if(s.t>0)s.t-=h*4;const i=hitSeg(b,s,.45,.16);if(i>9&&b.ny<.2){const ds=Math.hypot(b.x-s.x1,b.y-s.y1),l=Math.hypot(s.x2-s.x1,s.y2-s.y1);if(ds>.8&&ds<l-.3&&s.t<=0){s.t=1;b.vx+=b.nx*rnd(26,34);b.vy+=b.ny*rnd(26,34);add(110);ev('sling',{i:s.i});}}}
  for(const d of g.drops)if(d.up){const i=hitSeg(b,d,.3,.08);if(i>6){d.up=false;shot('drops',b,d);}}
  for(const d of g.tnt){if(d.t>0)d.t-=h*3;const i=hitSeg(b,d,.4,.08);if(i>9&&d.t<=0){d.t=1;shot(d.i?'tntR':'tntL',b);}}
  // 火車頭(關著是靶,升起是洞)
  if(!g.trainUp){const i=hitSeg(b,{x1:-1.35,y1:17,x2:1.35,y2:17},.3,.1);if(i>12&&g.trainCd<=0){g.trainCd=.25;shot('train',b);}}
  else if(!(b.noH>0)&&!(g.trClose>0)&&holeAt(b,HOLES.lock))lockBall(b);
  if(b.mode!=='field')return;
  if(!(b.noH>0)){if(holeAt(b,HOLES.mine)){capture(b,'mine',1.5);shot('mine',b);return;}
   if(holeAt(b,HOLES.saloon)){capture(b,'saloon',1.5);shot('saloon',b);return;}}
  if(!(b.noR>0)&&b.h<.3&&b.vy<-6&&enterRamp(b))return;
  // 擋板
  let on=false;for(const f of g.flips)if(hitFlip(b,f))on=true;
  if(b.fl&&!on){assist(b);b.fl=null;b.lastShotT=g.t;}
  // 感應:外圈、轉盤、上方道、內外側道
  if(ox>-9&&b.x<-7.1&&(oy-SPIN.y)*(b.y-SPIN.y)<0){g.spin.w=clamp(Math.abs(b.vy)*.9,6,70)*(b.vy<0?1:-1);if(b.vy<0)b.orb={k:'lorbit',t:g.t};else if(b.orb&&b.orb.k==='rorbit'&&g.t-b.orb.t<4){b.orb=null;}}
  if(b.x>7.1&&b.x<9.1&&(oy-15)*(b.y-15)<0&&b.vy<0&&b.mode==='field')b.orb={k:'rorbit',t:g.t};
  if(b.orb&&b.y<6.5){const k=b.orb.k;b.orb=null;shot(k,b);}
  if(oy<5.3&&b.y>=5.3&&Math.abs(b.x)<3.2)onLane(b.x<-1.07?0:b.x<1.07?1:2,b);
  if(oy<29&&b.y>=29){if(b.x<-5.8&&b.x>-7.5)onSide(1);else if(b.x>5.8&&b.x<7.5)onSide(2);else if(b.x<-7.6)onSide(0);else if(b.x>7.6&&b.x<9.1)onSide(3);}
  if(b.y>36.4&&(b.x<-7.42||(b.x>7.42&&b.x<9))&&g.kick[b.x<0?0:1]&&g.state==='play'){const i=b.x<0?0:1;g.kick[i]--;b.x=i?8.35:-8.35;b.vx=0;b.vy=-68;ev('kick',{i});add(1000);}
  if(b.x>W.laneL&&b.y>LANE.rest-.1&&b.vy>=0){b.mode='lane';b.gateIn=false;b.orb=null;g.state==='play'&&!g.balls.some(o=>o!==b&&o.mode!=='lane')&&(g.state='launch');}
  if(b.y>40.5&&b.x<W.laneL)b.mode='gone';
  // 卡球保護
  if(v<2.2&&!on){b.still=(b.still||0)+h;if(b.still>1.6){b.vx+=rnd(-20,20);b.vy-=rnd(8,26);b.still=0;ev('unstick',{x:b.x,y:b.y});}}else b.still=Math.max(0,(b.still||0)-h*4);
 }
 const EJ={mine:[9,30],saloon:[-15,12],lock:[6,28]};
 function capture(b,k,t){const H=HOLES[k];b.mode='hole';b.hole=H;b.hk=k;b.ht=t;b.eject=EJ[k];b.x=H.x;b.y=H.y;b.vx=b.vy=0;b.h=0;ev('hole',{k});}
 function newBall(auto){const b={x:LANE.x,y:LANE.rest,vx:0,vy:0,h:0,vh:0,mode:'lane',auto:auto?.7:0,id:Math.random()};g.balls.push(b);return b;}
 g.plunge=()=>{for(const b of g.balls)if(b.mode==='lane'){const c=clamp(g.charge,.12,1);b.mode='field';b.gateIn=false;b.lau=1;b.y=LANE.rest-.2;b.vx=0;b.vy=-(Math.sqrt(2*D.g*30)+(b.auto?rnd(.35,.8):c)*23);b.auto=0;ev('launch',{c});if(g.state==='launch'){g.state='play';if(g.fresh){g.fresh=false;g.save=D.save;g.skill=c;}}}g.charge=0;g.charging=false;};

 /* ---------- 規則 ---------- */
 function add(p){const v=Math.round(p*(g.x2>0?2:1)*(1+g.loop));g.score+=v;return v;}
 g.add=add;
 const say=(a,s,c,big)=>ev('say',{a,s:s||'',c:c||'#ffd75e',big});
 function setLit(){const L={},c=g.ch,P=g.pr;if(g.state==='attract'||g.chWait>0){g.lit={};return;}
  if(c===0)L.drops=1;if(c===1)L.lramp=L.rramp=1;if(c===2){if(P.a<g.nugN)L.bump=1;else L.mine=1;}
  if(c===3){if(!P.go)L.saloon=1;else L[P.at]=1;}
  if(c===4){if(!P.l)L.tntL=1;if(!P.r)L.tntR=1;if(P.l&&P.r)L.lramp=L.rramp=1;}
  if(c===5){L.lorbit=L.rorbit=1;}if(c===6)L.train=1;if(c===7){if(P.n<7)for(const k of FIN)if(!P[k])L[k]=1;if(P.n>=7)L.train=1;}
  g.lit=L;}
 const FIN=['lorbit','lramp','mine','bump','rramp','rorbit','saloon'];
 g.goal=()=>{const c=g.ch,P=g.pr;return[
  ()=>['打倒左邊的通緝靶',P.n,D.balls>3?3:4],()=>['衝上左、右坡道',P.n,3],()=>P.a<g.nugN?['撞彈跳器撿金塊',P.a,g.nugN]:['把金子送進礦坑',0,1],
  ()=>!P.go?['進右邊酒館，開始決鬥',0,1]:['打有紅色準星的地方',P.n,3],
  ()=>P.l&&P.r?['衝上任一坡道點火',0,1]:['打中左右兩塊炸藥',(P.l?1:0)+(P.r?1:0),2],
  ()=>['繞行左、右外圈跑道',P.n,3],()=>['撞擊中間的火車頭',P.n,4],()=>P.n<7?['每個亮燈的地方都搶一次',P.n,7]:['最後一擊：撞火車頭',0,1]][c]();};
 const DUEL=['lramp','rramp','mine','drops','lorbit','rorbit','train'];
 function nextOut(){const P=g.pr;let k;do k=DUEL[Math.random()*DUEL.length|0];while(k===P.at);P.at=k;P.tm=20;ev('outlaw',{k});}
 function startCh(i){g.ch=i;g.pr={n:0,a:0};g.chWait=0;if(i===0)resetDrops();if(i===7){g.pr.n=0;addBalls(2);g.save=Math.max(g.save,20);}setLit();ev('chapter',{i});}
 function prog(p){add(p||5000);ev('prog');setLit();}
 function done(){const i=g.ch;add([50000,75000,100000,150000,150000,200000,250000,1000000][i]);
  if(i===0||i===3||i===6)g.kick=[Math.max(1,g.kick[0]),Math.max(1,g.kick[1])];if(i===1||i===4)g.x2=40;if(i===2||i===5){g.extra++;}
  g.cleared++;g.lit={};g.chWait=4.2;ev('clear',{i});g.best=Math.max(g.best||0,g.loop*8+i+1);}
 function onBump(m){add(500);ev('bump',{i:m.i,x:m.x,y:m.y});g.bn++;if(g.chWait>0)return;if(g.ch===2&&g.pr.a<g.nugN){g.pr.a++;ev('nug',{x:m.x,y:m.y});prog(500);}if(g.ch===7)finShot('bump');}
 function finShot(k){if(g.ch===7&&g.pr.n<7&&!g.pr[k]){g.pr[k]=1;g.pr.n++;const v=add(75000);ev('jackpot',{v,k});say('JACKPOT',v.toLocaleString(),'#ffe27a',1);setLit();}}
 function shot(k,b,d){ev('shot',{k,x:b.x,y:b.y});const c=g.ch,P=g.pr,live=!(g.chWait>0);
  const base={drops:2000,lramp:6000,rramp:6000,lorbit:4000,rorbit:4000,mine:8000,saloon:8000,train:5000,tntL:2500,tntR:2500}[k];let v=base;
  if(['lramp','rramp','lorbit','rorbit'].includes(k)){if(g.t-g.comboT<6){g.combo++;v=base*(g.combo);ev('combo',{n:g.combo});if(g.combo>=2)say(g.combo+' 連擊',(v*(g.x2>0?2:1)).toLocaleString(),'#7de3ff');}else g.combo=1;g.comboT=g.t;}
  add(v);
  if(g.mb&&(k==='lramp'||k==='rramp')&&c!==7){const j=add(50000);ev('jackpot',{v:j,k});say('JACKPOT',j.toLocaleString(),'#ffe27a',1);}
  if(k==='drops'&&!g.drops.some(q=>q.up)){add(15000);ev('bank');g.dropT=1.2;}
  if(k==='train'&&!g.mb&&c!==7){g.th++;ev('trainHit',{n:g.th});if(g.th>=3){g.trainUp=true;g.th=0;ev('trainUp');say('火車頭升起了','把球打進車底，鎖住它','#ff8a5a');}}
  if(!live)return;
  if(c===0&&k==='drops'){P.n++;prog();if(P.n>=(D.balls>3?3:4))done();}
  else if(c===1&&k.endsWith('ramp')){P.n++;prog(15000);if(P.n>=3)done();}
  else if(c===2&&k==='mine'&&P.a>=g.nugN)done();
  else if(c===3){if(!P.go){if(k==='saloon'){P.go=1;P.n=0;nextOut();setLit();say('決鬥開始','打有紅色準星的地方','#ff6ad5');}}else if(k===P.at){P.n++;ev('gun',{x:b.x,y:b.y});prog(25000);if(P.n>=3)done();else{nextOut();setLit();}}}
  else if(c===4){if(k==='tntL'&&!P.l){P.l=1;prog(10000);}else if(k==='tntR'&&!P.r){P.r=1;prog(10000);}else if(P.l&&P.r&&k.endsWith('ramp')){ev('boom',{x:0,y:12});done();}}
  else if(c===5&&k.endsWith('orbit')){P.n++;prog(20000);if(P.n>=3)done();}
  else if(c===6&&k==='train'){P.n++;prog(25000);if(P.n>=4)done();}
  else if(c===7){if(P.n>=7&&k==='train'){ev('boom',{x:0,y:15});done();g.won=true;}else if(FIN.includes(k))finShot(k);}}
 function lockBall(b){g.lk++;g.trClose=2.9;add(20000);ev('lock',{n:g.lk});ev('hole',{k:'lock'});
  if(g.lk>=2){g.lk=0;g.mb=true;capture(b,'lock',2);addBalls(2);g.save=Math.max(g.save,15);ev('mb');say('三球齊發','衝上坡道搶 JACKPOT','#ff5a3a',1);}
  else{capture(b,'lock',1.6);say('鎖住一顆球','再鎖一次就三球齊發','#ff8a5a');}}
 function addBalls(n){g.pend+=n;g.pendT=1;}
 function resetDrops(){g.drops.forEach(d=>d.up=true);ev('dropsUp');}
 function onLane(i){if(g.skill){g.skill=0;if(i===g.skillLane){const v=add(25000);say('神準發球',v.toLocaleString(),'#7dff9a',1);ev('skill',{i});}}
  if(!g.lanes[i]){g.lanes[i]=1;add(1000);ev('lane',{i});if(g.lanes.every(x=>x)){g.lanes=[0,0,0];g.bx=Math.min(8,g.bx+1);add(10000);say('獎勵 ×'+g.bx,'','#ffd75e');ev('bx');}}else add(300);}
 function onSide(i){add(i===1||i===2?1000:2000);ev('side',{i});}
 g.flip=(i,on)=>{const f=g.flips[i];if(f.on===on)return;if(on&&g.state!=='play'&&g.state!=='launch')return;f.on=on;if(on){ev('flip',{i});if(g.lanes&&g.lanes.some(x=>x)){i?g.lanes.unshift(g.lanes.pop()):g.lanes.push(g.lanes.shift());}}};
 g.start=(dk,ch0=0)=>{D=DIFF[dk||diffKey];g.D=D;g.flips.forEach(f=>{f.len=D.flen;f.on=false;});Object.assign(g,{score:0,ball:1,balls:[],state:'launch',charge:0,charging:false,x2:0,loop:0,kick:[D.kick,D.kick],extra:0,cleared:0,chWait:0,bn:0,combo:0,comboT:-9,mb:false,lk:0,th:0,trainUp:false,trainCd:0,trClose:0,lanes:[0,0,0],bx:1,pend:0,pendT:0,save:0,fresh:true,skill:0,skillLane:1,dropT:0,won:false,overT:0,idle:0});
  g.nugN=D.balls>3?8:12;resetDrops();newBall();startCh(ch0);ev('start');ev('ball',{n:1});};
 g.reset=()=>{D=DIFF[diffKey];g.D=D;Object.assign(g,{nugN:8,score:0,ball:1,state:'attract',balls:[],charge:0,x2:0,loop:0,kick:[0,0],extra:0,lanes:[0,0,0],bx:1,ch:0,pr:{n:0,a:0},lit:{},chWait:0,trainUp:false,trainCd:0,trClose:0,mb:false,th:0,lk:0,pend:0,save:0,combo:0,comboT:-9,cleared:0,dropT:0,skillLane:1});};g.reset();
 function drain(){
  if(g.balls.length||g.pend)return;
  if(g.save>0){newBall(true);ev('saved');say('救回來了','再打一次','#7dff9a');g.save=Math.max(g.save,6);return;}
  const bonus=(g.cleared*10000+g.bn*200)*g.bx;add(bonus);ev('bonus',{v:bonus});g.bx=1;g.mb=false;
  if(g.extra>0){g.extra--;ev('ball',{n:g.ball,ex:1});say('多一顆球','還沒結束','#7dff9a',1);}
  else{g.ball++;if(g.ball>D.balls){g.state='over';ev('over');return;}ev('ball',{n:g.ball});}
  g.kick=g.kick.map(k=>Math.max(k,D.kick?1:0));g.state='launch';g.fresh=true;g.skillLane=Math.random()*3|0;newBall();}
 let acc=0;
 g.update=dt=>{acc+=Math.min(dt,.05);while(acc>=STEP){acc-=STEP;const h=STEP;g.t+=h;
   if(g.charging)g.charge=Math.min(1,g.charge+h*1.1);
   if(D)for(const f of g.flips)flipStep(f,h);
   if(g.trainCd>0)g.trainCd-=h;if(g.trClose>0){g.trClose-=h;if(g.trClose<=0){if(g.balls.some(b=>b.mode==='field'&&Math.abs(b.x)<1.9&&b.y>14.3&&b.y<17.7))g.trClose=.3;else{g.trainUp=false;ev('trainDown');}}}
   for(let i=g.balls.length-1;i>=0;i--){const b=g.balls[i];stepBall(b,h);if(b.mode==='gone'){g.balls.splice(i,1);ev('drain',{x:b.x});if(g.mb&&g.balls.length+g.pend<=1&&g.ch!==7){g.mb=false;ev('mbEnd');}
     if(g.balls.length+g.pend>0&&g.save>0&&(g.mb||g.ch===7)){g.pend++;g.pendT=.6;}drain();}}
   // 球互撞
   for(let i=0;i<g.balls.length;i++)for(let j=i+1;j<g.balls.length;j++){const a=g.balls[i],b=g.balls[j];if(a.mode!=='field'||b.mode!=='field')continue;let dx=b.x-a.x,dy=b.y-a.y;const d=Math.hypot(dx,dy);if(d<2*R&&d>0&&Math.abs(a.h-b.h)<.8){dx/=d;dy/=d;const p=(2*R-d)/2;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p;const vn=(b.vx-a.vx)*dx+(b.vy-a.vy)*dy;if(vn<0){const q=-vn*.95;a.vx-=dx*q;a.vy-=dy*q;b.vx+=dx*q;b.vy+=dy*q;if(q>10)ev('clack');}}}
   for(const m of g.bumpers)m.t=Math.max(0,m.t-h*5);
   const S=g.spin;if(S.w){S.a+=S.w*h;S.w*=1-.9*h;S.acc+=Math.abs(S.w*h);if(S.acc>Math.PI){S.acc-=Math.PI;add(200);ev('spin');}if(Math.abs(S.w)<2)S.w=0;}
   if(g.state!=='play'&&g.state!=='launch')continue;
   if(g.state==='play'){if(g.save>0)g.save-=h;if(g.x2>0)g.x2-=h;}
   if(g.state==='play'&&!g.pend&&g.balls.length&&g.balls.every(b=>b.mode==='lane'&&!b.auto))g.state='launch';
   if(g.pend>0){g.pendT-=h;if(g.pendT<=0&&!g.balls.some(b=>b.mode==='lane')){g.pend--;newBall(true);g.pendT=1.3;}}
   for(const b of g.balls)if(b.mode==='lane'&&b.auto>0){b.auto-=h;if(b.auto<=0){b.auto=1;g.charge=1;g.plunge();}}
   if(g.dropT>0){g.dropT-=h;if(g.dropT<=0)resetDrops();}
   if(g.chWait>0){g.chWait-=h;if(g.chWait<=0){let n=g.ch+1;if(n>7){n=0;g.loop++;}startCh(n);}}
   if(g.ch===3&&g.pr.go&&!(g.chWait>0)&&g.state==='play'){g.pr.tm-=h;if(g.pr.tm<=0){nextOut();setLit();say('他換地方躲了','看紅色準星','#ff6ad5');}}
  }const e=g.ev;g.ev=[];return e;};
 g.say=say;return g;}
