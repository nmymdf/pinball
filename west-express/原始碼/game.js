import {R,P,U,S,Yof,F} from './geo.js';
import {WALLS,POSTS,SLINGS,BUMPERS,TARGETS,HOLES,RAMP,RIDES,AIMS,TRACK} from './layout.js';
import LJ from './lamps.json';
export const STEP=1/1200;
export const DIFF={easy:{g:20,save:22,as:.13,len:3.3,vf:31,balls:5,ez:1},normal:{g:22,save:18,as:.09,len:3.14,vf:33,balls:3},hard:{g:27,save:7,as:.02,len:3.0,vf:40,balls:3}};
export const MIS=[
 {n:'添煤點火',w:'火車要開，鍋爐先要有煤',how:'撞彈跳器，把煤打進鍋爐',rw:'汽笛響了　+50,000',hl:['bump']},
 {n:'城堡鑰匙',w:'金庫的兩把鑰匙，藏在城堡左塔和右塔',how:'衝上右坡道，進城堡拿鑰匙',rw:'分數加倍 40 秒',hl:['up']},
 {n:'礦坑運金',w:'金礦在地底下，要用礦車運出來',how:'打進礦坑洞，坐礦車出來',rw:'多一顆球',hl:['mine']},
 {n:'小屋的站長',w:'站長睡著了，沒人開號誌',how:'打進小屋，把站長叫醒',rw:'救球車道開通',hl:['house']},
 {n:'失控列車',w:'煞車壞了！火車正朝您衝過來',how:'用球把火車撞回隧道',rw:'+200,000',hl:['train']},
 {n:'河底寶箱',w:'寶箱掉進河裡，只能順著水流去撈',how:'打進水井，從瀑布沖下來',rw:'多一顆球',hl:['well']},
 {n:'空中強盜',w:'飛機來搶黃金，立牌就是高射砲',how:'撞立牌開砲，打下飛機',rw:'分數加倍 40 秒',hl:['JP','MB','coin','flap','wR']},
 {n:'寶藏列車',w:'鑰匙、黃金、寶箱都有了，裝車出發',how:'把亮的地方都打一次，裝滿列車',rw:'傳奇車長　+1,000,000',hl:[]}];
const FIN=['house','mine','up','well','JP','MB'];
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>v<a?a:v>b?b:v;
export const rides={};for(const k in RIDES){const p=RIDES[k],o=[];const g=i=>p[cl(i,0,p.length-1)];const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
 for(let i=0;i<p.length-1;i++)for(let q=0;q<16;q++)o.push([cr(g(i-1)[0],p[i][0],p[i+1][0],g(i+2)[0],q/16),cr(g(i-1)[1],p[i][1],p[i+1][1],g(i+2)[1],q/16)]);o.push(p.at(-1));
 let s=0;const L=[0];for(let i=1;i<o.length;i++){s+=Math.hypot(o[i][0]-o[i-1][0],(F(o[i][1])-F(o[i-1][1]))*1.35)/S((o[i][1]+o[i-1][1])/2);L.push(s);}rides[k]={k,p:o,L,len:s};}
export const rideAt=(r,s)=>{let a=0,b=r.L.length-1;if(s<=0)return r.p[0];if(s>=r.len)return r.p[b];while(b-a>1){const m=(a+b)>>1;r.L[m]<=s?a=m:b=m;}const t=(s-r.L[a])/(r.L[b]-r.L[a]||1);return[r.p[a][0]+(r.p[b][0]-r.p[a][0])*t,r.p[a][1]+(r.p[b][1]-r.p[a][1])*t];};
const INS=['i0','i1','i2','i3','i4','i5','i6','i7','i8','i9'];
export function createGame(dk='easy'){
 let D=DIFF[dk];const g={ev:[],balls:[],state:'attract',t:0};const ev=(t,d)=>g.ev.push({t,...d});
 const segs=[];for(const w of WALLS)for(let i=1;i<w.pts.length;i++){const a=P(...w.pts[i-1]),b=P(...w.pts[i]);segs.push({x1:a[0],y1:a[1],x2:b[0],y2:b[1],e:w.e,r:.06});}
 for(const o of SLINGS)segs.push({x1:o.a[0],y1:o.a[1],x2:o.b[0],y2:o.b[1],e:.4,r:.1},{x1:o.b[0],y1:o.b[1],x2:o.c[0],y2:o.c[1],e:.4,r:.1});
 g.slings=SLINGS.map((o,i)=>({i,s:o.s,x1:o.a[0],y1:o.a[1],x2:o.c[0],y2:o.c[1],t:0}));
 for(const s of segs){s.a=Math.min(s.x1,s.x2)-1;s.b=Math.max(s.x1,s.x2)+1;s.c=Math.min(s.y1,s.y2)-1;s.d=Math.max(s.y1,s.y2)+1;}
 g.bumpers=BUMPERS.map(b=>({...b,t:0}));g.targets=TARGETS.map((q,i)=>({...q,i,t:0}));
 const [fx,fy]=P(345,1018);g.flips=[-1,1].map((s,i)=>({i,s,px:s*4.09,py:fy,a:.54,w:0,wv:0,on:false,len:3.14}));const REST=.54,UP=-.5;
 const lp=Object.keys(LJ).filter(k=>/^(la|ra|i)\d/.test(k)).map(k=>{const p=P(LJ[k][0],LJ[k][1]-20);return{k,x:p[0],y:p[1],r:LJ[k][2]/50+.15};});
 const TB={};
 function res(b,nx,ny,pen,e){b.x+=nx*pen;b.y+=ny*pen;b.nx=nx;b.ny=ny;const vn=b.vx*nx+b.vy*ny;if(vn>=0)return .001;const ee=vn>-3?0:e/(1+.004*-vn);b.vx-=(1+ee)*vn*nx;b.vy-=(1+ee)*vn*ny;const tx=-ny,ty=nx,vt=b.vx*tx+b.vy*ty,f=cl(vt,.05*vn,-.05*vn);b.vx-=f*tx;b.vy-=f*ty;return -vn;}
 function hs(b,s,e,r){const dx=s.x2-s.x1,dy=s.y2-s.y1;const t=cl(((b.x-s.x1)*dx+(b.y-s.y1)*dy)/(dx*dx+dy*dy),0,1);const nx=b.x-s.x1-dx*t,ny=b.y-s.y1-dy*t,d=Math.hypot(nx,ny)||1e-6,q=R+r;return d>=q?0:res(b,nx/d,ny/d,q-d,e);}
 function hc(b,x,y,r,e){const nx=b.x-x,ny=b.y-y,d=Math.hypot(nx,ny)||1e-6;return d>=r+R?0:res(b,nx/d,ny/d,r+R-d,e);}
 function fs(f,h){const w0=f.on?-D.vf:16,a0=f.a;f.wv+=cl(w0-f.wv,-4200*h,4200*h);let a=f.a+f.wv*h;const T=f.on?UP:REST;if(f.on&&a<=T||!f.on&&a>=T){a=T;f.wv=0;}f.a=a;f.w=(a-a0)/h;}
 function hf(b,f){const dx=-f.s*Math.cos(f.a)*f.len,dy=Math.sin(f.a)*f.len;const t=cl(((b.x-f.px)*dx+(b.y-f.py)*dy)/(f.len*f.len),0,1),rad=.46-.17*t;const px=f.px+dx*t,py=f.py+dy*t;let nx=b.x-px,ny=b.y-py;const d=Math.hypot(nx,ny)||1e-6;if(d>=rad+R)return false;nx/=d;ny/=d;b.x+=nx*(rad+R-d);b.y+=ny*(rad+R-d);
  const om=f.w*-f.s,cx=px+nx*rad-f.px,cy=py+ny*rad-f.py,sx=-om*cy,sy=om*cx;let rx=b.vx-sx,ry=b.vy-sy;const vn=rx*nx+ry*ny;if(vn<0){const sp=-vn,e=sp<4?0:Math.abs(f.w)>4?.28:(f.on?.2:.4)/(1+.012*sp);rx-=(1+e)*vn*nx;ry-=(1+e)*vn*ny;const tx=-ny,ty=nx,vt=rx*tx+ry*ty,q=cl(vt,-.05*sp,.05*sp);rx-=q*tx;ry-=q*ty;b.vx=rx+sx;b.vy=ry+sy;if(sp>12)ev('fh',{v:sp});}if(f.w<-4)b.fl=f;return true;}
 const aim=Object.entries(AIMS).map(([k,q])=>{const p=P(q[0],q[1]);return{k,x:p[0],y:p[1]};});
 function assist(b){const v=Math.hypot(b.vx,b.vy);if(b.vy>-25||v<34)return;const a=Math.atan2(b.vx,-b.vy);let best=null,bd=1;for(const s of aim){const t=Math.hypot(s.x-b.x,s.y-b.y)/v,ta=Math.atan2(s.x-b.x,-(s.y-.5*D.g*t*t-b.y)),d=Math.abs(ta-a)/(D.as*(g.hl[s.k]?1.8:s.k==='house'?1.6:s.k==='up'?1.2:.8));if(d<bd){bd=d;best=ta;}}if(best!==null){b.vx=Math.sin(best)*v;b.vy=-Math.cos(best)*v;}}
 /* ---- 搭車(軌道/地下道) ---- */
 function ride(b,k,o={}){Object.assign(b,{mode:'ride',ride:rides[k],s:0,v:o.v||14,rk:k,wait:o.wait||0,then:o.then,up:o.up,hid:0,min:o.min||9});ev('ride',{k});}
 function rideStep(b,h){if(b.wait>0){b.wait-=h;return;}const r=b.ride,a=rideAt(r,b.s-.3),c=rideAt(r,b.s+.3),sl=(F(c[1])-F(a[1]))/40;b.v+=sl*D.g*(b.up?.95:1.1)*h;b.v-=b.v*.18*h;
  if(b.up){if(b.v<1&&b.s<r.len*.5){b.rev=true;}if(b.rev){b.v=Math.min(b.v,-1);}else if(b.s>r.len*.5)b.v=Math.max(b.v,12);}else b.v=cl(b.v,b.min,34);
  b.s+=b.v*h;if(b.s<=0&&b.rev){b.mode='field';b.rev=false;const p=P(912,530);b.x=p[0]-.2;b.y=p[1];b.vx=-3;b.vy=9;b.nr=.4;return;}
  if(b.up&&!b.got&&b.s>r.len*.5){b.got=1;shot('up',b);}
  if(b.s>=r.len){b.got=0;const f=b.then;b.then=null;const e=r.p.at(-1),p=P(e[0],e[1]-14);b.mode='field';b.up=false;b.x=p[0];b.y=p[1];b.vx=0;b.vy=6;b.nh=.5;b.nr=.4;if(f)f(b);else ev('drop',{u:e[0],v:e[1]});}}
 function sink(b,k,t,f){const H=HOLES[k];Object.assign(b,{mode:'sink',hk:k,wt:t,wt0:t,then:f,hu:H.u,hv:H.v,vx:0,vy:0});ev('hole',{k});}
 // 城堡:輪流由左塔、右塔、瀑布送出去(塔上的紅燈會先告訴您)
 function castle(b){const q=g.gateN++%3;ev('castle',{q});b.mode='inside';b.wt=.55;b.then=c=>{if(q===0)ride(c,'left');else if(q===1)ride(c,'right');else ride(c,'fall',{then:river});};if(g.m===1&&live()){prog(20000);}}
const top=q=>{const p=P(605,300);q.mode='field';q.x=p[0]+rnd(-.3,.3);q.y=p[1];q.vx=rnd(-5,5);q.vy=5;q.nh=.8;};
 const river=b=>{b.vx=rnd(-3,3);b.vy=8;ev('splash');};
 const live=()=>g.state==='play'&&!(g.mw>0);
 function add(p){const v=Math.round(p*(g.x2>0?2:1)*(1+g.loop));g.score+=v;return v;}g.add=add;const say=(a,s,big)=>ev('say',{a,s:s||'',big});g.say=say;
 function setHL(){const H={};if(live()){const m=g.m;for(const k of MIS[m].hl)H[k]=1;if(m===7)for(const k of FIN)if(!g.p[k])H[k]=1;if(m===7&&g.p.n>=FIN.length)H.train=1;if(m===6){for(const k in g.p.sh||{})delete H[k];}}if(g.open)H.tunnel=1;g.hl=H;}
 const need=()=>[D.ez?8:12,2,2,D.ez?1:2,D.ez?4:5,D.ez?1:2,D.ez?3:4,FIN.length+1][g.m];g.need=need;
 function prog(v){g.p.n++;const s=add(v);ev('prog',{n:g.p.n});if(g.p.n>=need())done();setHL();return s;}
 function done(){const m=g.m;add([50000,75000,100000,100000,200000,150000,200000,1000000][m]);if(m===1||m===6)g.x2=40;if(m===2||m===5)g.extra++;if(m===3)g.kick=[1,1];if(m===7){g.won=1;}g.clr++;g.best=Math.max(g.best,g.loop*8+m+1);g.tr.go=0;g.mw=4;ev('clear',{m});setHL();}
 function startM(m){g.m=m;g.p={n:0,sh:{}};g.mw=0;g.tr.t=0;g.tr.go=m===4?1:0;if(m===4){g.open=0;}if(m===7){g.open=0;pend(2);g.save=Math.max(g.save,18);}ev('mission',{m});setHL();}
 function shot(k,b){const V={up:8000,house:9000,mine:10000,well:10000,gate:5000,cell:6000,tunnel:20000,train:4000,JP:3000,MB:3000,coin:2500,flap:2500,wR:2500}[k];
  if(['up','house','mine','well','tunnel'].includes(k)){if(g.t-g.ct<9)g.combo++;else g.combo=1;g.ct=g.t;if(g.combo>1){say(g.combo+' 連擊','+'+(V*g.combo).toLocaleString());}}const v=add(V*(['up','house','mine','well','tunnel'].includes(k)?g.combo:1));ev('shot',{k,v});
  if(k==='house'){if(g.lane[0]<7)g.lane[0]=Math.min(7,g.lane[0]+3);chk();}if(k==='up'){g.lane[1]=Math.min(7,g.lane[1]+3);chk();}
  if(g.mb&&(k==='up'||k==='house')&&g.m!==7){const j=add(60000);ev('jp',{v:j,k});say('JACKPOT','+'+j.toLocaleString(),1);}
  if(!live())return;const m=g.m;if(m===2&&k==='mine'||m===3&&k==='house'||m===5&&k==='well')prog(25000);
  if(m===6&&g.targets.some(t=>t.k===k)&&!g.p.sh[k]){g.p.sh[k]=1;ev('flak',{k});prog(20000);if(g.m===6&&Object.keys(g.p.sh||{}).length>=5)g.p.sh={};setHL();}
  if(m===7&&FIN.includes(k)&&!g.p[k]){g.p[k]=1;const j=add(100000);ev('jp',{v:j,k});say('裝車 '+(g.p.n+1)+'/'+FIN.length,'+'+j.toLocaleString(),1);g.p.n++;ev('prog');setHL();}
  else if(m===7&&k==='train'&&g.p.n>=FIN.length)done();}
 function chk(){if(g.lane[0]>=7&&g.lane[1]>=7){g.lane=[0,0];const v=add(80000);say('雙線開通','+'+v.toLocaleString(),1);ev('jp',{v,k:'up'});}}
 function trainHit(b,sp){if(g.tr.cd>0)return;g.tr.cd=.3;g.tr.hit=1;ev('trainHit');if(g.m===4&&live()){g.tr.t=Math.max(0,g.tr.t-.34);const v=prog(15000);ev('pushed',{v});return;}shot('train',b);if(g.m===7||g.mb||g.open)return;g.th++;if(g.th>=3){g.th=0;g.open=1;g.otm=25;ev('trainOff');say('火車開走了','快打進隧道，搶三球齊發');setHL();}}
 function hole(b,k){shot(k,b);
  if(k==='house')sink(b,k,.8,c=>{ev('lift');c.mode='inside';c.wt=1.1;c.then=q=>{ev('gateOut');say('升降機到了','掉進彈跳器');top(q);};});
  else if(k==='mine')sink(b,k,1.3,c=>{ev('cartOut');ride(c,'cart',{v:6});});
  else if(k==='well')sink(b,k,1.2,c=>{ride(c,'fall',{then:river});c.s=6;});
  else if(k==='gate')sink(b,k,.35,castle);
  else if(k==='cell')sink(b,k,1.5,c=>{mystery();const p=P(206,800);c.mode='field';c.x=p[0];c.y=p[1];c.vx=12;c.vy=-9;c.nh=.9;ev('popout',{u:190,v:796});});
  else if(k==='tunnel'){g.open=0;setHL();sink(b,k,1.4,c=>{if(!g.mb){g.mb=true;pend(2);g.save=Math.max(g.save,16);ev('mb');say('三球齊發','衝右坡道、打小屋，搶 JACKPOT',1);}castle(c);});}}
 function mystery(){const o=[()=>{const v=add(50000);return['地窖有黃金','+'+v.toLocaleString()];},()=>{g.kick=[1,1];return['救球車道開通','左右兩邊各救一次'];},()=>{g.x2=Math.max(g.x2,25);return['分數加倍','25 秒'];},()=>{g.save=Math.max(g.save,18);return['護身符','18 秒內漏球再送一顆'];}];if(Math.random()<.12)o.push(()=>{g.extra++;return['多一顆球','運氣太好了'];});const r=o[Math.random()*o.length|0]();say(r[0],r[1],1);ev('myst');}
 const pend=n=>{g.pn+=n;g.pt=1.2;};
 function step(b,h){
  if(b.mode==='cup')return;if(b.mode==='lane'){laneStep(b,h);return;}if(b.mode==='ride'){rideStep(b,h);return;}
  if(b.mode==='sink'||b.mode==='inside'){b.wt-=h;if(b.wt<=0){const f=b.then;b.then=null;f(b);}return;}
  if(b.mode==='out'){return;}
  b.vy+=D.g*h;const q=1-.05*h;b.vx*=q;b.vy*=q;const v=Math.hypot(b.vx,b.vy);if(v>105){b.vx*=105/v;b.vy*=105/v;}b.x+=b.vx*h;b.y+=b.vy*h;if(b.nh>0)b.nh-=h;if(b.nr>0)b.nr-=h;
  for(const s of segs)if(b.x>s.a&&b.x<s.b&&b.y>s.c&&b.y<s.d){const i=hs(b,s,s.e,s.r);if(i>18)ev('wall',{v:i,x:b.x,y:b.y});}
  for(const p of POSTS){const i=hc(b,p[0],p[1],p[2],.55);if(i>14)ev('post',{v:i});}
  for(const m of g.bumpers){if(hc(b,m.x,m.y,m.r,.5)>2){const o=rnd(36,46),vn=b.vx*b.nx+b.vy*b.ny;b.vx+=(o-vn)*b.nx;b.vy+=(o-vn)*b.ny;m.t=1;g.bn++;add(700);ev('bump',{i:m.i});if(g.m===0&&live())prog(1500);if(g.bn%30===0){const v=add(30000);say('彈跳狂熱','+'+v.toLocaleString());}}}
  for(const s of g.slings){const i=hs(b,s,.45,.15);if(i>8&&b.ny<.3){const d=Math.hypot(b.x-s.x1,b.y-s.y1),l=Math.hypot(s.x2-s.x1,s.y2-s.y1);if(d>.7&&d<l-.2&&s.t<=0){s.t=1;const k=rnd(20,27);b.vx+=b.nx*k;b.vy+=b.ny*k;add(120);ev('sling',{i:s.i});}}}
  for(const t of g.targets){const i=hs(b,t,.45,.12);if(i>7&&t.t<=0){t.t=1;shot(t.k,b);}}
  // 火車(擋在隧道口,或正往前衝)
  if(!g.open||g.tr.out<.7){const T=TRACK(g.tr.t),y=Yof(T.v-26),w=1.42*(.7+.3*T.sc),x=P(T.u,T.v)[0];if(hs(b,{x1:x-w,y1:y,x2:x+w,y2:y},.5,.12)>6)trainHit(b);
   if(g.tr.t>.05){const y0=Yof(700);if(b.y>y0&&b.y<y-.3&&Math.abs(b.x-x)<w+R){b.x=x+Math.sign(b.x-x||1)*(w+R);b.vx=Math.sign(b.x-x)*Math.abs(b.vx)*.5;}}}
  if(!(b.nh>0))for(const k in HOLES){if(k==='tunnel'&&(!g.open||g.tr.out<.7))continue;const H=HOLES[k];if(Math.hypot(b.x-H.x,b.y-H.y)<H.r){hole(b,k);return;}}
  const M=RAMP.mouth;if(!(b.nr>0)&&b.vy<-5&&Math.abs(b.x-M.x)<1.0&&Math.abs(b.y-M.y)<.6){ride(b,'up',{v:Math.hypot(b.vx,b.vy)*.98,up:true,then:castle});b.rev=false;return;}
  let on=false;for(const f of g.flips)if(hf(b,f))on=true;if(b.fl&&!on){assist(b);b.fl=null;}
  for(const l of lp){if(Math.hypot(b.x-l.x,b.y-l.y)<l.r){if(!b['z'+l.k]){b['z'+l.k]=1;ev('roll',{k:l.k});if(l.k[0]==='i'){if(!g.ins[l.k]){g.ins[l.k]=1;add(800);if(INS.every(k=>g.ins[k])){g.ins={};g.bx=Math.min(8,g.bx+1);const v=add(40000);say('全燈點亮','獎勵倍數 ×'+g.bx,1);ev('jp',{v,k:'gate'});}}else add(150);}else{const i=l.k[0]==='l'?0:1,n=+l.k.slice(2);if(b.vy<0&&n===g.lane[i]+1){g.lane[i]=n;add(500);chk();}else add(100);}}}else b['z'+l.k]=0;}
  if(b.x<-11||b.x>11||b.y<Yof(240)||!isFinite(b.x)){ev('lost',{x:b.x,y:b.y});const p=P(605,300);Object.assign(b,{x:p[0],y:p[1],vx:0,vy:5,nh:.6});return;}
  // 外側道
  const yo=Yof(1004);if(b.y>yo&&(b.x<-5.6||b.x>5.6)){const i=b.x<0?0:1;if(g.kick[i]>0){g.kick[i]--;ev('kick',{i});add(2000);ride(b,i?'kickR':'kickL',{v:30,min:16});}else{ride(b,i?'outR':'outL',{v:12,min:12,then:c=>{c.mode='gone';}});ev('lane');}return;}
  if(b.y>Yof(1216))b.mode='gone';
  if(v<2&&!on){b.st=(b.st||0)+h;if(b.st>1.5){b.vx+=rnd(-16,16);b.vy-=rnd(8,22);b.st=0;ev('unstick',{x:b.x,y:b.y});}}else b.st=Math.max(0,(b.st||0)-h*4);
 }
 function newBall(auto){g.balls.push({mode:'cup',x:0,y:0,vx:0,vy:0,auto:auto?.6:0,id:Math.random()});}
 /* 彈簧發球:真的有速度跟重力,力道不夠會滾回彈簧上 */
 const LL=rides.launch.len,LG=()=>D.g*.8;g.LL=LL;
 g.plunge=()=>{const b=g.balls.find(b=>b.mode==='cup');const c=g.charge;g.charge=0;g.charging=false;if(!b)return;const auto=b.auto;b.sk=!auto&&c>.62&&c<.82;b.auto=0;const need=Math.sqrt(2*LG()*LL);Object.assign(b,{mode:'lane',ride:rides.launch,s:0,v:auto?need*1.35:need*(.55+c*1.75),weak:0,au:auto?1:0,rk:'launch'});ev('launch',{c});};
 function laneStep(b,h){b.v-=LG()*h;b.s+=b.v*h;
  if(b.s<=0&&b.v<0){b.s=0;if(b.v<-6){b.v*=-.32;ev('spring',{v:-b.v});}else{b.mode='cup';b.auto=b.au?.3:0;ev('weak');}return;}
  if(b.s>=LL){b.mode='inside';b.wt=.4;ev('portal');const sk=b.sk;b.sk=0;b.then=q=>{ev('gateOut');if(sk){const v=add(30000);say('完美發球','+'+v.toLocaleString(),1);ev('jp',{v,k:'gate'});ride(q,'right');}else{top(q);}};
   if(g.state==='launch'){g.state='play';if(g.fresh){g.fresh=0;g.save=D.save;}setHL();}}}
 g.flip=(i,on)=>{const f=g.flips[i];if(f.on===on||(on&&g.state!=='play'&&g.state!=='launch'))return;f.on=on;if(on)ev('flip',{i});};
 const base=()=>({score:0,ball:1,balls:[],charge:0,charging:false,x2:0,loop:0,kick:[0,0],extra:0,clr:0,best:g.best||0,mw:0,bn:0,combo:0,ct:-99,mb:false,th:0,open:0,otm:0,gateN:0,lane:[0,0],ins:{},bx:1,pn:0,pt:0,save:0,fresh:1,m:0,p:{n:0,sh:{}},hl:{},tr:{t:0,go:0,cd:0,hit:0,out:0},won:0});
 g.start=(d,m=0)=>{D=DIFF[d];g.D=D;Object.assign(g,base());g.best=0;g.state='launch';g.kick=D.ez?[1,1]:[1,0];g.flips.forEach(f=>{f.len=D.len;f.on=false;});newBall();startM(m);ev('start');};
 g.reset=()=>{Object.assign(g,base());g.D=D;g.state='attract';};g.reset();
 function drain(){if(g.balls.length||g.pn)return;if(g.save>0){newBall(true);ev('saved');say('救回來了','再打一次');g.save=Math.max(g.save,5);return;}
  const bo=(g.clr*12000+g.bn*250)*g.bx;add(bo);ev('bonus',{v:bo});g.bx=1;g.mb=false;if(g.extra>0){g.extra--;say('多一顆球','還沒結束',1);ev('ball',{ex:1});}else{g.ball++;if(g.ball>D.balls){g.state='over';ev('over');return;}ev('ball',{n:g.ball});}
  if(D.ez)g.kick=g.kick.map(k=>Math.max(k,1));g.state='launch';g.fresh=1;newBall();}
 let acc=0;g.update=dt=>{acc+=Math.min(dt,.05);while(acc>=STEP){acc-=STEP;const h=STEP;g.t+=h;if(g.charging){g.cd=g.charge<=0?1:g.charge>=1?-1:(g.cd||1);g.charge=cl(g.charge+g.cd*h*.7,0,1);}for(const f of g.flips)fs(f,h);
   for(let i=g.balls.length-1;i>=0;i--){const b=g.balls[i];step(b,h);if(b.mode==='gone'){g.balls.splice(i,1);ev('drain');if(g.balls.length+g.pn>0&&g.save>0&&(g.mb||g.m===7)){g.pn++;g.pt=.5;}else if(g.mb&&g.balls.length+g.pn<=1){g.mb=false;ev('mbEnd');}drain();}}
   for(let i=0;i<g.balls.length;i++)for(let j=i+1;j<g.balls.length;j++){const a=g.balls[i],b=g.balls[j];if(a.mode!=='field'||b.mode!=='field')continue;let x=b.x-a.x,y=b.y-a.y;const d=Math.hypot(x,y);if(d<2*R&&d>0){x/=d;y/=d;const p=R-d/2;a.x-=x*p;a.y-=y*p;b.x+=x*p;b.y+=y*p;const n=(b.vx-a.vx)*x+(b.vy-a.vy)*y;if(n<0){const q=-n*.95;a.vx-=x*q;a.vy-=y*q;b.vx+=x*q;b.vy+=y*q;if(q>10)ev('clack');}}}
   for(const m of g.bumpers)m.t=Math.max(0,m.t-h*5);for(const m of g.targets)m.t=Math.max(0,m.t-h*4);for(const m of g.slings)m.t=Math.max(0,m.t-h*4);
   const T=g.tr;if(T.cd>0)T.cd-=h;T.hit=Math.max(0,T.hit-h*4);T.out+=((g.open?1:0)-T.out)*h*2.2;
   if(g.state!=='play')continue;if(g.save>0)g.save-=h;if(g.x2>0)g.x2-=h;
   if(T.go&&live()){T.t+=h*(D.ez?.028:.045);if(T.t>=1){T.t=0;g.p.n=0;ev('crash');say('火車衝過來了','再來一次，把它撞回去',1);}}else if(!T.go&&T.t>0)T.t=Math.max(0,T.t-h*.6);
   if(g.open&&g.balls.every(b=>b.mode!=='sink')){g.otm-=h;if(g.otm<=0){g.open=0;setHL();ev('trainBack');}}
   if(g.pn>0){g.pt-=h;if(g.pt<=0&&!g.balls.some(b=>b.mode==='cup'||b.mode==='lane')){g.pn--;newBall(true);g.pt=1.4;}}
   for(const b of g.balls)if(b.mode==='cup'&&b.auto>0){b.auto-=h;if(b.auto<=0){b.auto=1;g.charge=.4;g.plunge();}}
   if(g.balls.length&&!g.pn&&g.balls.every(b=>b.mode==='cup'&&!b.auto))g.state='launch';
   if(g.mw>0){g.mw-=h;if(g.mw<=0){let n=g.m+1;if(n>7){n=0;g.loop++;}startM(n);}}
  }const e=g.ev;g.ev=[];return e;};return g;}
