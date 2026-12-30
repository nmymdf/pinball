import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const K=.01;                       // 邏輯座標 → 3D
const X=x=>(x-300)*K, Z=y=>(y-500)*K;
const FONT='"Microsoft JhengHei","PingFang TC","Noto Sans CJK TC","Noto Sans TC",sans-serif';
const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647);

/* ================= 物理（沿用平面做法，這裡只用來讓預覽自己會玩） ================= */
const R=11,G=800,DT=1/480;
const walls=[];
function W(x1,y1,x2,y2,o){walls.push(Object.assign({x1,y1,x2,y2,e:.3,kick:0,rub:0,fl:0},o||{}));}
(function(){let px=30,py=300;for(let i=1;i<=48;i++){const a=Math.PI+Math.PI*i/48,x=300+270*Math.cos(a),y=300+270*Math.sin(a);W(px,py,x,y,{e:.1});px=x;py=y;}})();
W(30,300,30,820);W(30,820,185,890);W(570,300,570,960);W(535,255,535,960);W(535,255,507,290);W(535,820,380,890);W(535,960,570,960);
W(80,690,80,790,{rub:1});W(80,790,150,830,{rub:1});W(80,690,150,830,{rub:1,kick:520,e:.2});
W(485,690,485,790,{rub:1});W(485,790,415,830,{rub:1});W(485,690,415,830,{rub:1,kick:520,e:.2});
const FL=[{px:190,py:890,dir:1,a:.42,act:0,w:0,t:0},{px:375,py:890,dir:-1,a:.42,act:0,w:0,t:0}];
const FLEN=84,A_REST=.42,A_UP=-.5,FSPD=18;
const bumpers=[{x:175,y:405,r:26,hit:0},{x:395,y:405,r:26,hit:0},{x:285,y:480,r:26,hit:0}];
const targets=[{x:200,y:215,w:46,h:56,up:1},{x:285,y:200,w:46,h:56,up:1},{x:370,y:215,w:46,h:56,up:1}];
let ball={x:552,y:947,vx:0,vy:0},score=0,state='wait',waitT=1.2,stuckT=0,resetT=0,lampsT=0;
function closest(x,y,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1;let k=((x-x1)*dx+(y-y1)*dy)/(dx*dx+dy*dy);k=Math.max(0,Math.min(1,k));return[x1+dx*k,y1+dy*k,k];}
function segHit(b,w){const c=closest(b.x,b.y,w.x1,w.y1,w.x2,w.y2);let nx=b.x-c[0],ny=b.y-c[1];const d=Math.hypot(nx,ny);if(d>=R||d===0)return;nx/=d;ny/=d;b.x+=nx*(R-d);b.y+=ny*(R-d);
  const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=(1+w.e)*vn*nx;b.vy-=(1+w.e)*vn*ny;if(w.kick&&vn<-60){const o=b.vx*nx+b.vy*ny;if(o<w.kick){b.vx+=(w.kick-o)*nx;b.vy+=(w.kick-o)*ny;}w.fl=.18;score+=10;}}}
function tipOf(f){return[f.px+f.dir*FLEN*Math.cos(f.a),f.py+FLEN*Math.sin(f.a)];}
function flipHit(b,f){const tp=tipOf(f),c=closest(b.x,b.y,f.px,f.py,tp[0],tp[1]),k=c[2],fr=9-4*k;let nx=b.x-c[0],ny=b.y-c[1];const d=Math.hypot(nx,ny);if(d>=R+fr||d===0)return;nx/=d;ny/=d;b.x+=nx*(R+fr-d);b.y+=ny*(R+fr-d);
  const r=k*FLEN,sx=f.w*(-f.dir*r*Math.sin(f.a)),sy=f.w*(r*Math.cos(f.a));let rx=b.vx-sx,ry=b.vy-sy;const vn=rx*nx+ry*ny;if(vn<0){rx-=1.2*vn*nx;ry-=1.2*vn*ny;b.vx=rx+sx;b.vy=ry+sy;}}
function bumpHit(b,m){const dx=b.x-m.x,dy=b.y-m.y,d=Math.hypot(dx,dy);if(d>=R+m.r||d===0)return;const nx=dx/d,ny=dy/d;b.x+=nx*(R+m.r-d);b.y+=ny*(R+m.r-d);const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.6*vn*nx;b.vy-=1.6*vn*ny;}b.vx+=nx*200;b.vy+=ny*200;m.hit=.3;score+=100;}
function rectHit(b,r){const cx=Math.max(r.x-r.w/2,Math.min(r.x+r.w/2,b.x)),cy=Math.max(r.y-r.h/2,Math.min(r.y+r.h/2,b.y));let nx=b.x-cx,ny=b.y-cy;const d=Math.hypot(nx,ny);if(d>=R||d===0)return false;nx/=d;ny/=d;b.x+=nx*(R-d);b.y+=ny*(R-d);const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.3*vn*nx;b.vy-=1.3*vn*ny;}return true;}
function simStep(){
  for(const f of FL){f.act=f.t>0?1:0;const tg=f.act?A_UP:A_REST,o=f.a;if(f.a<tg)f.a=Math.min(tg,f.a+FSPD*DT);else if(f.a>tg)f.a=Math.max(tg,f.a-FSPD*DT);f.w=(f.a-o)/DT;}
  const b=ball;b.vy+=G*DT;b.x+=b.vx*DT;b.y+=b.vy*DT;const sp=Math.hypot(b.vx,b.vy);if(sp>1700){b.vx*=1700/sp;b.vy*=1700/sp;}
  if(b.x>535&&b.y<235&&b.vy<0){const s=Math.hypot(b.vx,b.vy);b.vx=-s*.5;b.vy=-s*.866;}
  walls.forEach(w=>segHit(b,w));FL.forEach(f=>flipHit(b,f));bumpers.forEach(m=>bumpHit(b,m));
  targets.forEach(r=>{if(r.up&&rectHit(b,r)){r.up=0;score+=500;if(targets.every(x=>!x.up)){score+=3000;resetT=1.3;}}});
}
function simUpdate(dt){
  if(state==='wait'){waitT-=dt;ball.x=552;ball.y=947;ball.vx=ball.vy=0;if(waitT<=0){ball.vy=-(1280+Math.random()*500);state='play';}return;}
  // 自動玩家：球靠近擋板就按
  FL.forEach(f=>{f.t-=dt;const tp=tipOf(f),mx=(f.px+tp[0])/2,my=(f.py+tp[1])/2;if(ball.y>800&&ball.vy>-80&&Math.hypot(ball.x-mx,ball.y-my)<70&&f.t<=0)f.t=.28;});
  const n=Math.max(1,Math.round(dt/DT));for(let i=0;i<n;i++)simStep();
  bumpers.forEach(m=>m.hit=Math.max(0,m.hit-dt));walls.forEach(w=>w.fl=Math.max(0,w.fl-dt));
  if(resetT>0){resetT-=dt;if(resetT<=0)targets.forEach(r=>r.up=1);}
  const sp=Math.hypot(ball.vx,ball.vy);if(sp<30&&ball.x<535&&ball.y<940){stuckT+=dt;if(stuckT>1.5){ball.vx=(Math.random()-.5)*500;ball.vy=-300;stuckT=0;}}else stuckT=0;
  if(ball.y>1000){state='wait';waitT=1.2;}
}

/* ================= 場景 ================= */
const cvs=document.getElementById('c');
const renderer=new THREE.WebGLRenderer({canvas:cvs,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();scene.background=new THREE.Color('#0a0605');scene.fog=new THREE.Fog('#0a0605',18,40);
const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environmentIntensity=.55;
const camera=new THREE.PerspectiveCamera(46,1,.1,100);
const PRESETS={1:[0,6.4,11.2,0,0,-.6],2:[0,13,3,0,0,0],3:[-8,3.2,6,0,.2,-1.5]};
function setCam(k){const p=PRESETS[k];camera.position.set(p[0],p[1],p[2]);controls.target.set(p[3],p[4],p[5]);controls.update();}
const controls=new OrbitControls(camera,cvs);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.48;controls.minDistance=3;controls.maxDistance=24;
setCam(1);

/* ---- 光 ---- */
scene.add(new THREE.AmbientLight('#6a5a7a',.55));
const sun=new THREE.DirectionalLight('#ffe2b0',2.1);sun.position.set(-4,9,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-6,right:6,top:7,bottom:-7,near:1,far:30});sun.shadow.bias=-.0004;scene.add(sun);
const fill=new THREE.DirectionalLight('#6fd8ff',.7);fill.position.set(5,6,-4);scene.add(fill);
const bumpLights=bumpers.map(m=>{const l=new THREE.PointLight('#ffb040',6,3.2,2);l.position.set(X(m.x),.7,Z(m.y));scene.add(l);return l;});

/* ---- 紋理：玩法面板彩繪 ---- */
function paintField(){
  const S=2,c=document.createElement('canvas');c.width=600*S;c.height=1000*S;const g=c.getContext('2d');g.scale(S,S);const r=rnd(11);
  // 沙漠地面
  let gr=g.createLinearGradient(0,0,0,1000);gr.addColorStop(0,'#e9b86a');gr.addColorStop(.45,'#efd08f');gr.addColorStop(.75,'#d99a5a');gr.addColorStop(1,'#a8472c');g.fillStyle=gr;g.fillRect(0,0,600,1000);
  for(let i=0;i<2600;i++){g.fillStyle='rgba('+(r()<.5?'120,70,30':'255,240,200')+','+(r()*.12)+')';g.fillRect(r()*600,r()*1000,1+r()*3,1+r()*2);}
  // 藍綠河流
  g.strokeStyle='#2fa6a0';g.lineWidth=46;g.lineCap='round';g.beginPath();g.moveTo(560,430);g.bezierCurveTo(420,520,160,500,40,600);g.stroke();
  g.strokeStyle='#7fe0d6';g.lineWidth=12;g.beginPath();g.moveTo(560,430);g.bezierCurveTo(420,520,160,500,40,600);g.stroke();
  // 紅岩台地（俯視）
  [[90,150,90,60],[500,170,80,50],[300,110,70,40]].forEach(([x,y,w,h])=>{g.fillStyle='#8f3a22';g.beginPath();g.ellipse(x+6,y+8,w,h,0,0,7);g.fill();g.fillStyle='#c4572f';g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill();g.fillStyle='#e07a45';g.beginPath();g.ellipse(x-8,y-6,w*.7,h*.6,0,0,7);g.fill();});
  // 鐵軌（木枕 + 鋼軌）
  function track(pts){g.lineCap='butt';
    for(let i=0;i<pts.length-1;i++){const[a,b]=[pts[i],pts[i+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.floor(L/14);for(let k=0;k<=n;k++){const t=k/n,x=a[0]+(b[0]-a[0])*t,y=a[1]+(b[1]-a[1])*t,an=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;g.save();g.translate(x,y);g.rotate(an);g.fillStyle='#4a2a14';g.fillRect(-14,-3,28,6);g.restore();}}
    g.strokeStyle='#bfc4cc';g.lineWidth=3;[-7,7].forEach(o=>{g.beginPath();pts.forEach((p,i)=>{const nx=0,ny=o;i?g.lineTo(p[0]+nx,p[1]+ny):g.moveTo(p[0]+nx,p[1]+ny);});g.stroke();});}
  track([[30,170],[570,170]]);
  // 警長星形徽章（大）
  g.save();g.translate(300,790);g.fillStyle='rgba(120,20,10,.55)';g.beginPath();g.arc(0,0,215,0,7);g.fill();g.strokeStyle='#ffd24a';g.lineWidth=5;g.beginPath();g.arc(0,0,200,0,7);g.stroke();g.lineWidth=2;g.beginPath();g.arc(0,0,176,0,7);g.stroke();
  g.fillStyle='rgba(255,210,74,.2)';g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?70:160;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}g.closePath();g.fill();g.strokeStyle='#ffd24a';g.lineWidth=3;g.stroke();
  for(let i=0;i<5;i++){const a=-Math.PI/2+i*Math.PI*2/5;g.fillStyle='#ffd24a';g.beginPath();g.arc(Math.cos(a)*160,Math.sin(a)*160,8,0,7);g.fill();}g.restore();
  // 標題
  g.textAlign='center';g.textBaseline='middle';g.font='bold 74px '+FONT;g.fillStyle='rgba(60,10,0,.5)';g.fillText('鐵道劫案',304,552);g.fillStyle='#b8231a';g.fillText('鐵道劫案',300,548);g.lineWidth=3;g.strokeStyle='#ffd24a';g.strokeText('鐵道劫案',300,548);
  g.font='bold 30px '+FONT;g.fillStyle='#4a1a08';g.fillText('RAILROAD  ROBBERY',300,598);
  // 插入燈座（暗）
  LAMPS.forEach(l=>{g.fillStyle='#2a1208';g.beginPath();g.arc(l.x,l.y,l.r+4,0,7);g.fill();g.fillStyle='#5a3418';g.beginPath();g.arc(l.x,l.y,l.r,0,7);g.fill();});
  // 暗角
  const vg=g.createRadialGradient(300,500,250,300,500,620);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(30,8,0,.55)');g.fillStyle=vg;g.fillRect(0,0,600,1000);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;
}
const LAMPS=[];
[[110,470,'#ff4a3a'],[130,500,'#ffd24a'],[150,530,'#46ffd8'],[490,470,'#ff4a3a'],[470,500,'#ffd24a'],[450,530,'#c78bff'],
 [230,610,'#ffd24a'],[300,640,'#ff4a3a'],[370,610,'#ffd24a'],[300,330,'#46ffd8'],[200,330,'#ffd24a'],[400,330,'#ffd24a'],
 [200,100,'#7dff8a'],[285,92,'#7dff8a'],[370,100,'#7dff8a'],[120,710,'#ff3df2'],[480,710,'#ff3df2'],[300,900,'#ffd24a'],[240,860,'#ff4a3a'],[360,860,'#ff4a3a']]
 .forEach(([x,y,c],i)=>LAMPS.push({x,y,c,r:11,i}));
const glowCv=document.createElement('canvas');glowCv.width=600;glowCv.height=1000;const glowTex=new THREE.CanvasTexture(glowCv);glowTex.colorSpace=THREE.SRGBColorSpace;
function paintGlow(t){const g=glowCv.getContext('2d');g.clearRect(0,0,600,1000);g.fillStyle='#000';g.fillRect(0,0,600,1000);
  LAMPS.forEach(l=>{const on=((l.i+Math.floor(t*5))%4<2)||l.i%5===0&&Math.sin(t*3+l.i)>0;g.globalAlpha=on?1:.12;g.fillStyle=l.c;g.beginPath();g.arc(l.x,l.y,l.r,0,7);g.fill();});g.globalAlpha=1;
  // 河面微光
  g.strokeStyle='rgba(60,255,240,'+(.12+.06*Math.sin(t*2))+')';g.lineWidth=14;g.beginPath();g.moveTo(560,430);g.bezierCurveTo(420,520,160,500,40,600);g.stroke();
  // 徽章環
  g.strokeStyle='rgba(255,200,60,'+(.35+.25*Math.sin(t*4))+')';g.lineWidth=5;g.beginPath();g.arc(300,790,200,0,7);g.stroke();
  glowTex.needsUpdate=true;}

/* 玩法面板形狀 */
const shape=new THREE.Shape();shape.moveTo(30,1000);shape.lineTo(30,300);shape.absarc(300,300,270,Math.PI,2*Math.PI,false);shape.lineTo(570,1000);shape.lineTo(30,1000);
const fg=new THREE.ShapeGeometry(shape,64);{const p=fg.attributes.position,uv=fg.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,X(x),0,Z(y));uv.setXY(i,x/600,1-y/1000);}fg.computeVertexNormals();}
const fieldTex=paintField();
const field=new THREE.Mesh(fg,new THREE.MeshPhysicalMaterial({map:fieldTex,roughness:.38,clearcoat:1,clearcoatRoughness:.08,emissive:'#ffffff',emissiveMap:glowTex,emissiveIntensity:1.6,side:THREE.DoubleSide}));
field.receiveShadow=true;scene.add(field);

/* 木頭箱體 */
function woodTex(){const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d'),r=rnd(5);g.fillStyle='#5a3216';g.fillRect(0,0,512,512);
  for(let i=0;i<260;i++){g.strokeStyle='rgba('+(r()<.5?'30,14,4':'140,86,40')+','+(.1+r()*.25)+')';g.lineWidth=1+r()*3;g.beginPath();const y=r()*512;g.moveTo(0,y);g.bezierCurveTo(170,y+r()*14-7,340,y+r()*14-7,512,y+r()*10-5);g.stroke();}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(3,3);return t;}
const wood=new THREE.MeshStandardMaterial({map:woodTex(),roughness:.5,metalness:.05});
const metal=new THREE.MeshStandardMaterial({color:'#e8edf5',metalness:1,roughness:.16});
const brass=new THREE.MeshStandardMaterial({color:'#e0b050',metalness:1,roughness:.25});
const rubber=new THREE.MeshStandardMaterial({color:'#c4281c',roughness:.6,emissive:'#7a0c08',emissiveIntensity:.6});
function box(w,h,d,m,x,y,z,sh){const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(sh!==false)scene.add(o);return o;}
const base=box(8,.5,12.5,wood,0,-.27,-.2);   // 地板
box(.55,.9,11.4,wood,-3.4,.2,-.1);box(.55,.9,11.4,wood,3.4,.2,-.1);box(7.4,.9,.55,wood,0,.2,-5.4);box(7.4,.7,.5,wood,0,.1,5.6);
box(.08,.7,11.2,metal,-3.1,.35,-.1);box(.08,.7,11.2,metal,3.1,.35,-.1);box(.12,.12,11.3,brass,-3.15,.74,-.1);box(.12,.12,11.3,brass,3.15,.74,-.1);
// 腳
[[-3.4,-5.5],[3.4,-5.5],[-3.4,5.6],[3.4,5.6]].forEach(([x,z])=>box(.5,3,.5,wood,x,-2,z));

/* 導軌（沿物理牆面） */
walls.forEach((w,i)=>{const a=new THREE.Vector3(X(w.x1),.1,Z(w.y1)),b=new THREE.Vector3(X(w.x2),.1,Z(w.y2)),L=a.distanceTo(b);
  const m=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,L+.02,10),w.rub?rubber:metal);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize());m.castShadow=true;scene.add(m);w.mesh=m;
  if(!w.rub){const s=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),metal);s.position.copy(a);scene.add(s);}});
// 彈弓三角橡膠塊
function sling(a,b,c){const s=new THREE.Shape();s.moveTo(X(a[0]),-Z(a[1]));s.lineTo(X(b[0]),-Z(b[1]));s.lineTo(X(c[0]),-Z(c[1]));s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:.2,bevelEnabled:false});g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:'#7a1008',roughness:.5,emissive:'#ff3a1a',emissiveIntensity:.25}));m.castShadow=true;scene.add(m);}
sling([80,690],[80,790],[150,830]);sling([485,690],[485,790],[415,830]);

/* 電塔彈跳器 → 西部風：酒桶頂彈跳器 */
const bumpMeshes=bumpers.map(m=>{const g=new THREE.Group();g.position.set(X(m.x),0,Z(m.y));
  const body=new THREE.Mesh(new THREE.CylinderGeometry(.28,.32,.34,24),new THREE.MeshStandardMaterial({color:'#7a3a14',roughness:.55,map:wood.map}));body.position.y=.17;body.castShadow=true;g.add(body);
  [.07,.17,.27].forEach(y=>{const hp=new THREE.Mesh(new THREE.TorusGeometry(.3,.025,8,32),metal);hp.rotation.x=Math.PI/2;hp.position.y=y;g.add(hp);});
  const capM=new THREE.MeshStandardMaterial({color:'#ffcf5a',emissive:'#ff9a20',emissiveIntensity:.8,metalness:.6,roughness:.25});
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.22,.26,.14,24),capM);cap.position.y=.42;g.add(cap);
  const star=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.03,5),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff2a0',emissiveIntensity:1.2}));star.position.y=.5;g.add(star);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.33,.03,8,40),new THREE.MeshStandardMaterial({color:'#ff6a20',emissive:'#ff6a20',emissiveIntensity:1.5}));ring.rotation.x=Math.PI/2;ring.position.y=.36;g.add(ring);
  scene.add(g);return{g,capM,ring};});

/* 酒館目標（可倒下） */
function saloon(){const g=new THREE.Group();
  const front=new THREE.MeshStandardMaterial({color:'#b86a30',map:wood.map,roughness:.6});
  const b=new THREE.Mesh(new THREE.BoxGeometry(.46,.48,.3),front);b.position.y=.24;b.castShadow=true;g.add(b);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(.52,.1,.34),new THREE.MeshStandardMaterial({color:'#4a2410',roughness:.7}));roof.position.y=.54;g.add(roof);
  const fa=new THREE.Mesh(new THREE.BoxGeometry(.46,.2,.04),front);fa.position.set(0,.62,.12);g.add(fa);
  const win=new THREE.MeshStandardMaterial({color:'#ffd27a',emissive:'#ffb030',emissiveIntensity:1.6});
  [[-.12,.32],[.12,.32]].forEach(([x,y])=>{const w=new THREE.Mesh(new THREE.BoxGeometry(.12,.14,.02),win);w.position.set(x,y,.16);g.add(w);});
  const d=new THREE.Mesh(new THREE.BoxGeometry(.12,.2,.02),new THREE.MeshStandardMaterial({color:'#2a1408'}));d.position.set(0,.1,.16);g.add(d);
  const sg=new THREE.Mesh(new THREE.BoxGeometry(.3,.08,.02),new THREE.MeshStandardMaterial({color:'#ffe9a0',emissive:'#ffd24a',emissiveIntensity:.8}));sg.position.set(0,.62,.15);g.add(sg);
  g.userData.win=win;return g;}
const saloons=targets.map(t=>{const s=saloon();s.position.set(X(t.x),0,Z(t.y));scene.add(s);return s;});

/* 擋板（象牙色，像槍把） */
function flipMesh(dir){const g=new THREE.Group();const s=new THREE.Shape();s.moveTo(0,-.1);s.lineTo(.84,-.05);s.absarc(.84,0,.05,-Math.PI/2,Math.PI/2,false);s.lineTo(0,.1);s.absarc(0,0,.1,Math.PI/2,-Math.PI/2,false);
  const gm=new THREE.ExtrudeGeometry(s,{depth:.18,bevelEnabled:true,bevelSize:.02,bevelThickness:.02,bevelSegments:3});gm.rotateX(-Math.PI/2);
  const m=new THREE.Mesh(gm,new THREE.MeshStandardMaterial({color:'#f2e6c6',roughness:.3,metalness:.1}));m.castShadow=true;g.add(m);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,.24,16),brass);cap.position.set(0,.1,0);g.add(cap);
  const rb=new THREE.Mesh(new THREE.BoxGeometry(.7,.03,.04),new THREE.MeshStandardMaterial({color:'#c4281c',roughness:.5}));rb.position.set(.45,.2,0);g.add(rb);
  g.position.set(X(FL[dir<0?1:0].px),.05,Z(FL[dir<0?1:0].py));if(dir<0)g.scale.x=1;scene.add(g);return g;}
const flipMeshes=[flipMesh(1),flipMesh(-1)];

/* 鋼珠 */
const ballMat=new THREE.MeshStandardMaterial({color:'#ffffff',metalness:1,roughness:.04,envMapIntensity:1.6});
const ballMesh=new THREE.Mesh(new THREE.SphereGeometry(R*K,32,24),ballMat);ballMesh.castShadow=true;scene.add(ballMesh);
const ballLight=new THREE.PointLight('#8fe8ff',1.4,2.2,2);scene.add(ballLight);
const trailN=18,trail=[];for(let i=0;i<trailN;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(R*K*(1-i/trailN*.7),10,8),new THREE.MeshBasicMaterial({color:'#7fe6ff',transparent:true,opacity:.35*(1-i/trailN)}));scene.add(m);trail.push(m);}
const hist=[];

/* 鐵路橋 + 火車 */
const tz=Z(170),tH=.62;
box(6.2,.08,.5,new THREE.MeshStandardMaterial({color:'#3a2616',roughness:.8}),0,tH-.1,tz);
for(let x=-3;x<=3;x+=.22)box(.08,.06,.46,new THREE.MeshStandardMaterial({color:'#5a3a1e'}),x,tH-.04,tz);
[-.15,.15].forEach(o=>box(6.2,.05,.04,metal,0,tH,tz+o));
for(let x=-2.6;x<=2.6;x+=1.3){box(.12,tH-.06,.12,wood,x,(tH-.06)/2,tz-.16);box(.12,tH-.06,.12,wood,x,(tH-.06)/2,tz+.16);box(.12,.04,.4,wood,x,tH*.5,tz);}
const train=new THREE.Group();scene.add(train);
(function(){const blk=new THREE.MeshStandardMaterial({color:'#15151a',roughness:.35,metalness:.6}),red=new THREE.MeshStandardMaterial({color:'#9a1c14',roughness:.5}),
  w=new THREE.MeshStandardMaterial({color:'#222',roughness:.4,metalness:.8});
  const boiler=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.62,20),blk);boiler.rotation.z=Math.PI/2;boiler.position.set(.1,.3,0);boiler.castShadow=true;train.add(boiler);
  const cab=new THREE.Mesh(new THREE.BoxGeometry(.3,.4,.36),red);cab.position.set(-.32,.34,0);cab.castShadow=true;train.add(cab);
  const roof=new THREE.Mesh(new THREE.BoxGeometry(.36,.04,.42),blk);roof.position.set(-.32,.56,0);train.add(roof);
  const ch=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,.26,12),blk);ch.position.set(.34,.56,0);train.add(ch);
  const dome=new THREE.Mesh(new THREE.SphereGeometry(.08,12,8),brass);dome.position.set(.08,.5,0);train.add(dome);
  const hl=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),new THREE.MeshStandardMaterial({color:'#fff',emissive:'#fff2b0',emissiveIntensity:3}));hl.position.set(.43,.34,0);train.add(hl);
  const hlight=new THREE.PointLight('#fff2b0',2.5,2.6,2);hlight.position.set(.6,.36,0);train.add(hlight);
  [[-.3],[ -.05],[.18]].forEach(([x],i)=>[-.19,.19].forEach(z=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(i===0?.12:.09,i===0?.12:.09,.04,16),w);wh.rotation.x=Math.PI/2;wh.position.set(x,i===0?.12:.09,z);train.add(wh);}));
  [-1,-2,-3].forEach((k,i)=>{const c=new THREE.Mesh(new THREE.BoxGeometry(.74,.3,.34),i===0?new THREE.MeshStandardMaterial({color:'#6a4a2a',map:wood.map}):red);c.position.set(k*.86,.27,0);c.castShadow=true;train.add(c);
    [-.27,.27].forEach(o=>[-.19,.19].forEach(z=>{const wh=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.04,12),w);wh.rotation.x=Math.PI/2;wh.position.set(k*.86+o,.07,z);train.add(wh);}));});
})();
train.position.set(-5,tH,tz);
const puffs=[];for(let i=0;i<14;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:'#f4f0ea',transparent:true,opacity:0}));scene.add(m);puffs.push({m,t:i/14});}

/* 玻璃透明軌道（裝飾 + 球在裡面跑） */
function ramp(pts,col){const cur=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(X(p[0]),p[2],Z(p[1]))));
  const tube=new THREE.Mesh(new THREE.TubeGeometry(cur,60,.2,16,false),new THREE.MeshPhysicalMaterial({color:'#cfeeff',transparent:true,opacity:.2,roughness:.04,metalness:0,clearcoat:1,depthWrite:false,side:THREE.DoubleSide}));scene.add(tube);
  const core=new THREE.Mesh(new THREE.TubeGeometry(cur,60,.025,8,false),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:2.2}));core.position.y=-.14;scene.add(core);
  [.28,.62].forEach(t=>{const p=cur.getPointAt(t);const post=box(.08,p.y,.08,metal,p.x,p.y/2,p.z);});
  const bm=new THREE.Mesh(new THREE.SphereGeometry(.11,20,16),ballMat);scene.add(bm);return{cur,bm};}
const ramps=[ramp([[95,570,.18],[72,440,.3],[92,310,.6],[165,215,.82],[250,150,.86]],'#46ffd8'),ramp([[470,570,.18],[492,440,.3],[472,310,.6],[400,215,.82],[320,150,.86]],'#ffb040')];

/* 景物：紅岩台地、仙人掌、水塔 */
function mesa(x,z,w,d,h){const g=new THREE.Group();const cols=['#8f3a22','#b24a28','#cf6a38','#e08a4c'];for(let i=0;i<4;i++){const f=1-i*.12;const b=new THREE.Mesh(new THREE.BoxGeometry(w*f,h/4,d*f),new THREE.MeshStandardMaterial({color:cols[i],roughness:.9,flatShading:true}));b.position.y=h/8+i*h/4;b.castShadow=true;g.add(b);}g.position.set(x,0,z);scene.add(g);}
function cactus(x,z,h){const g=new THREE.Group(),m=new THREE.MeshStandardMaterial({color:'#2f9b4a',roughness:.7,emissive:'#0a3a10',emissiveIntensity:.4});
  const t=new THREE.Mesh(new THREE.CapsuleGeometry(.07,h,6,12),m);t.position.y=h/2+.07;t.castShadow=true;g.add(t);
  [[-1,.45],[1,.62]].forEach(([s,y])=>{const a=new THREE.Mesh(new THREE.CapsuleGeometry(.05,.18,6,10),m);a.position.set(s*.14,y*h+.1,0);g.add(a);const h2=new THREE.Mesh(new THREE.CapsuleGeometry(.045,.16,6,10),m);h2.rotation.z=Math.PI/2;h2.position.set(s*.07,y*h-.05,0);g.add(h2);});
  g.position.set(x,0,z);scene.add(g);}
mesa(X(48),Z(50),.9,.7,.85);mesa(X(555),Z(48),.8,.7,1);mesa(X(140),Z(18),.7,.5,.6);
mesa(X(40),Z(900),.6,.5,.5);mesa(X(560),Z(1000),.01,.01,.01);
cactus(X(45),Z(110),.55);cactus(X(560),Z(112),.62);cactus(X(95),Z(40),.4);cactus(X(505),Z(40),.5);cactus(X(60),Z(640),.35);
// 水塔
(function(){const g=new THREE.Group();const t=new THREE.Mesh(new THREE.CylinderGeometry(.2,.2,.3,16),wood);t.position.y=.95;t.castShadow=true;g.add(t);const r=new THREE.Mesh(new THREE.ConeGeometry(.24,.2,16),new THREE.MeshStandardMaterial({color:'#4a2a14'}));r.position.y=1.2;g.add(r);
  [[-.15,-.15],[.15,-.15],[-.15,.15],[.15,.15]].forEach(([x,z])=>{const l=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.8,6),wood);l.position.set(x,.45,z);g.add(l);});g.position.set(X(535),0,Z(130));g.scale.setScalar(.8);scene.add(g);})();

/* 背板（Backglass） */
const bgC=document.createElement('canvas');bgC.width=1320;bgC.height=640;const bgT=new THREE.CanvasTexture(bgC);bgT.colorSpace=THREE.SRGBColorSpace;
function paintBack(t){const g=bgC.getContext('2d');const gr=g.createLinearGradient(0,0,0,640);gr.addColorStop(0,'#1c3d6b');gr.addColorStop(.5,'#f0a04a');gr.addColorStop(.72,'#e0602e');gr.addColorStop(1,'#3a1208');g.fillStyle=gr;g.fillRect(0,0,1320,640);
  g.fillStyle='#ffe9a0';g.beginPath();g.arc(1000,320,86,0,7);g.fill();
  g.fillStyle='#5a1c10';g.beginPath();g.moveTo(0,640);g.lineTo(0,430);g.lineTo(140,380);g.lineTo(220,380);g.lineTo(280,470);g.lineTo(520,470);g.lineTo(560,360);g.lineTo(700,360);g.lineTo(760,500);g.lineTo(1320,470);g.lineTo(1320,640);g.fill();
  g.fillStyle='#0c0a10';g.fillRect(0,540,1320,100);g.fillStyle='#bfc4cc';g.fillRect(0,548,1320,4);
  const tx=((t*160)%1700)-380;g.fillStyle='#15151a';g.fillRect(tx,490,230,50);g.fillRect(tx+160,455,55,40);g.fillRect(tx+40,470,70,20);for(let i=1;i<4;i++)g.fillRect(tx-i*190,500,170,40);
  g.fillStyle='rgba(220,220,230,.5)';for(let i=0;i<4;i++){g.beginPath();g.arc(tx+190+i*28,450-i*30,18+i*7,0,7);g.fill();}
  g.textAlign='center';g.textBaseline='middle';g.font='bold 140px '+FONT;g.lineWidth=10;g.strokeStyle='#3a0a04';g.strokeText('鐵道劫案',660,150);g.fillStyle='#ffd24a';g.fillText('鐵道劫案',660,150);
  g.font='bold 56px '+FONT;g.strokeStyle='#3a0a04';g.strokeText('RAILROAD ROBBERY',660,250);g.fillStyle='#fff3cf';g.fillText('RAILROAD ROBBERY',660,250);
  g.fillStyle='#050005';g.fillRect(410,300,500,110);g.strokeStyle='#ff9a2a';g.lineWidth=6;g.strokeRect(410,300,500,110);
  g.font='bold 78px "Courier New","Liberation Mono",monospace';g.fillStyle='rgba(255,140,40,.15)';g.fillText('000000000',660,358);g.shadowColor='#ff9a2a';g.shadowBlur=18;g.fillStyle='#ffb347';g.fillText(String(Math.floor(score)).padStart(9,'0'),660,358);g.shadowBlur=0;
  bgT.needsUpdate=true;}
const back=new THREE.Mesh(new THREE.PlaneGeometry(6.6,3.2),new THREE.MeshStandardMaterial({map:bgT,emissive:'#fff',emissiveMap:bgT,emissiveIntensity:1.1,roughness:.4}));back.position.set(0,2.55,-5.45);back.rotation.x=-.12;scene.add(back);
box(6.9,.3,.5,wood,0,4.25,-5.5);box(.35,3.4,.5,wood,-3.4,2.6,-5.5);box(.35,3.4,.5,wood,3.4,2.6,-5.5);
[[-3.4],[3.4]].forEach(([x])=>box(.4,.9,.5,wood,x,.2,-5.4));

/* 地面反光（房間地板） */
const floorM=new THREE.Mesh(new THREE.PlaneGeometry(60,60),new THREE.MeshStandardMaterial({color:'#120a08',roughness:.7}));floorM.rotation.x=-Math.PI/2;floorM.position.y=-3.5;floorM.receiveShadow=true;scene.add(floorM);

/* 後製：霓虹光暈 */
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));
const bloom=new UnrealBloomPass(new THREE.Vector2(512,512),.62,.55,.82);composer.addPass(bloom);composer.addPass(new OutputPass());
function resize(){const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);composer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
addEventListener('keydown',e=>{if(PRESETS[e.key])setCam(e.key);});

/* ================= 主迴圈 ================= */
const clock=new THREE.Clock();let T=0,glowAcc=0;
paintGlow(0);paintBack(0);
const scoreEl=document.getElementById('sc');
function loop(){
  const dt=Math.min(clock.getDelta(),.033);T+=dt;simUpdate(dt);
  // 球
  const bx=X(ball.x),bz=Z(ball.y);ballMesh.position.set(bx,R*K+.02,bz);ballMesh.rotation.x+=ball.vy*dt*.09;ballMesh.rotation.z-=ball.vx*dt*.09;ballLight.position.set(bx,.5,bz);
  hist.unshift([bx,bz]);if(hist.length>trailN*2)hist.pop();const fast=Math.hypot(ball.vx,ball.vy)>350;
  trail.forEach((m,i)=>{const h=hist[Math.min(hist.length-1,i*2)];if(h&&fast){m.visible=true;m.position.set(h[0],R*K+.02,h[1]);}else m.visible=false;});
  // 擋板
  FL.forEach((f,i)=>{const gm=flipMeshes[i];gm.rotation.y=-Math.atan2(Math.sin(f.a),f.dir*Math.cos(f.a));if(f.dir<0)gm.scale.x=-1,gm.rotation.y=-Math.atan2(Math.sin(f.a),f.dir*Math.cos(f.a))+Math.PI;});
  // 彈跳器
  bumpMeshes.forEach((b,i)=>{const h=bumpers[i].hit;b.capM.emissiveIntensity=.8+h*10;b.ring.material.emissiveIntensity=1.5+h*8;b.g.scale.setScalar(1+h*.18);bumpLights[i].intensity=3+h*40;});
  walls.forEach(w=>{if(w.rub&&w.mesh)w.mesh.material.emissiveIntensity=.6+w.fl*8;});
  // 酒館
  saloons.forEach((s,i)=>{const up=targets[i].up;s.rotation.x+=((up?0:-1.35)-s.rotation.x)*Math.min(1,dt*10);s.position.y+=((up?0:-.1)-s.position.y)*Math.min(1,dt*10);s.userData.win.emissiveIntensity=1.2+.6*Math.sin(T*3+i);});
  // 火車
  train.position.x+=dt*.9;if(train.position.x>8)train.position.x=-6;
  puffs.forEach(p=>{p.t+=dt*.5;if(p.t>1)p.t-=1;p.m.position.set(train.position.x+.34-p.t*.6,tH+.7+p.t*.9,tz);p.m.scale.setScalar(.5+p.t*2.2);p.m.material.opacity=.5*(1-p.t)*(1-p.t);});
  // 軌道內的球
  ramps.forEach((r,i)=>{const u=((T*.14+i*.5)%1);const p=r.cur.getPointAt(u);r.bm.position.copy(p);r.bm.position.y+=.0;});
  glowAcc+=dt;if(glowAcc>.1){glowAcc=0;paintGlow(T);paintBack(T);}
  scoreEl.textContent=String(Math.floor(score)).padStart(9,'0');
  controls.update();composer.render();requestAnimationFrame(loop);
}
window.__ready=true;loop();
