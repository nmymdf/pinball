import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import * as A from './art.js';
import {R,WALLS,LANEDIV,POSTS,BUMPERS,SLINGS,DROPS,TNT,HOLES,FLIP,LANE,RAMPS,SHOTS,SPIN,GATE,archPts} from './layout.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),C=c=>new THREE.Color(c),PI=Math.PI,Z=y=>y-21;
export function createScene(canvas,g,opt){
 const rd=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
 rd.toneMapping=THREE.ACESFilmicToneMapping;rd.toneMappingExposure=1.08;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(46,1,1,200);
 const T=(c,rep)=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(...rep);}return t;};
 const img=s=>{const t=new THREE.TextureLoader().load(s);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
 const envC=A.envMap(),envT=T(envC);envT.mapping=THREE.EquirectangularReflectionMapping;const pm=new THREE.PMREMGenerator(rd);sc.environment=pm.fromEquirectangular(envT).texture;sc.environmentIntensity=.75;
 /* 背景 */
 {const[c,x]=A.mk(1024,512);const q=x.createLinearGradient(0,0,0,512);q.addColorStop(0,'#0a0710');q.addColorStop(.5,'#1d0f12');q.addColorStop(1,'#080507');x.fillStyle=q;x.fillRect(0,0,1024,512);for(let i=0;i<90;i++){const X=A.rr()*1024,Y=60+A.rr()*330,r=5+A.rr()*26,k=x.createRadialGradient(X,Y,0,X,Y,r);const co=['255,160,70','255,90,50','90,140,255','255,210,130'][i%4];k.addColorStop(0,`rgba(${co},.16)`);k.addColorStop(.8,`rgba(${co},.10)`);k.addColorStop(1,`rgba(${co},0)`);x.fillStyle=k;x.fillRect(X-r,Y-r,r*2,r*2);}sc.background=T(c);}
 /* 材質 */
 const M=(o)=>new THREE.MeshStandardMaterial(o),P=o=>new THREE.MeshPhysicalMaterial(o);
 const chrome=M({color:0xe8edf4,metalness:1,roughness:.14,envMapIntensity:1.7}),steel=M({color:0xaab2bd,metalness:1,roughness:.3,envMapIntensity:1.4}),brass=M({color:0xe0a03c,metalness:1,roughness:.24,envMapIntensity:1.5}),
  iron=M({color:0x23252c,metalness:.85,roughness:.36,envMapIntensity:1.5}),red=P({color:0xb5130f,roughness:.28,clearcoat:1,clearcoatRoughness:.08}),cream=P({color:0xfff0d2,roughness:.35,clearcoat:.8}),rubW=M({color:0xf2eee4,roughness:.7}),rubR=M({color:0xc4201a,roughness:.6}),black=M({color:0x0b0a0c,roughness:.55}),
  wood=M({map:T(A.planks(512,256,[150,84,44],5)),roughness:.72}),woodV=M({map:T(A.planks(512,256,[136,74,38],10,1)),roughness:.75}),dark=M({map:T(A.planks(512,256,[84,42,24],4)),roughness:.5}),roof=M({map:T(A.planks(256,256,[120,48,34],7)),roughness:.8}),
  rock=M({map:T(A.rockTex()),roughness:.95,vertexColors:true}),gold=M({color:0xffc22e,metalness:1,roughness:.22,emissive:0x7a3a00,emissiveIntensity:.55}),green=M({color:0x3f8f3a,roughness:.7}),
  warm=new THREE.MeshBasicMaterial({color:C('#ffb24a').multiplyScalar(2.4)}),winM=new THREE.MeshBasicMaterial({color:C('#ff9a3a').multiplyScalar(1.7)});
 const railM=M({color:0x6a4a30,metalness:.7,roughness:.55,envMapIntensity:1.2});
 const clear=(c,o=.2)=>P({color:c,transparent:true,opacity:o,roughness:.06,metalness:0,clearcoat:1,envMapIntensity:2.6,side:THREE.DoubleSide,depthWrite:false});
 /* 靜態合併 */
 const bk=new Map(),O=new THREE.Object3D();
 const put=(geo,mat,x=0,y=0,z=0,rx=0,ry=0,rz=0,s)=>{let q=geo.index?geo.toNonIndexed():geo.clone();O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.set(...(s||[1,1,1]));O.updateMatrix();q.applyMatrix4(O.matrix);if(mat===rock&&!q.attributes.color)q.setAttribute('color',new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(1),3));for(const k in q.attributes)if(!['position','normal','uv',...(mat===rock?['color']:[])].includes(k))q.deleteAttribute(k);if(!bk.has(mat))bk.set(mat,[]);bk.get(mat).push(q);};
 const box=(w,h,d)=>new THREE.BoxGeometry(w,h,d),cyl=(a,b,h,n=20)=>new THREE.CylinderGeometry(a,b,h,n),sph=(r,n=16)=>new THREE.SphereGeometry(r,n,n*.7|0);
 const tube=(pts,r,n,s=8,cl=false)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,cl,'centripetal'),n,r,s,cl);
 const shapeE=(pts,h,bev=.05)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],-Z(p[1]))));const e=new THREE.ExtrudeGeometry(s,{depth:h-bev*2,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:10});e.translate(0,0,bev);e.rotateX(-PI/2);return e;};
 const group=(fill)=>{const sv=new Map(bk);bk.clear();fill();const G=new THREE.Group();for(const[m,l]of bk){const q=new THREE.Mesh(mergeGeometries(l),m);q.castShadow=!m.transparent;q.receiveShadow=true;G.add(q);}bk.clear();for(const[k,v]of sv)bk.set(k,v);return G;};

 /* ===== 檯面 ===== */
 const pfC=A.playfield(),pfT=T(pfC);pfT.anisotropy=16;
 {const m=new THREE.Mesh(new THREE.PlaneGeometry(A.PW,A.PH),P({map:pfT,roughness:.34,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:.55}));m.rotation.x=-PI/2;m.position.set(A.X0+A.PW/2,0,0);m.receiveShadow=true;
  // 洞口:用裁切
  m.material.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('void main() {',`void main() {${Object.values(HOLES).map(h=>`if(distance(vWp.xz,vec2(${h.x.toFixed(2)},${Z(h.y).toFixed(2)}))<.66)discard;`).join('')}`);};sc.add(m);}
 for(const k in HOLES){const h=HOLES[k];put(new THREE.CylinderGeometry(.67,.6,1.8,28,1,true),M({color:0x1a0c08,side:THREE.BackSide,roughness:.8}),h.x,-.9,Z(h.y));put(new THREE.TorusGeometry(.7,.07,8,36),chrome,h.x,.02,Z(h.y),PI/2);put(new THREE.CircleGeometry(.66,24),black,h.x,-1.7,Z(h.y),-PI/2);}
 /* ===== 導軌與牆 ===== */
 for(const w of WALLS){if(w.k==='rail'){const h=w.outer?1.25:1.05,n=w.pts.length;for(let i=1;i<n;i++){const a=w.pts[i-1],b=w.pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);put(box(l+.02,h,.07),steel,(a[0]+b[0])/2,h/2,Z((a[1]+b[1])/2),0,-Math.atan2(dy,dx),0);}
   if(!w.outer||w.arch){const p=w.pts.map(q=>V(q[0],h,Z(q[1])));put(tube(p,.085,Math.max(12,p.length*3),8),chrome);}}
  else for(let i=1;i<w.pts.length;i++){const a=w.pts[i-1],b=w.pts[i],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);put(box(l+.1,.95,.12),red,(a[0]+b[0])/2,.475,Z((a[1]+b[1])/2),0,-Math.atan2(dy,dx),0);put(box(l+.1,.06,.17),brass,(a[0]+b[0])/2,.97,Z((a[1]+b[1])/2),0,-Math.atan2(dy,dx),0);}}
 const post=(x,y,h=1.1,r=.13,rb=rubW)=>{put(cyl(r,r,h,14),chrome,x,h/2,Z(y));put(new THREE.TorusGeometry(r+.04,.09,8,18),rb,x,.42,Z(y),PI/2);put(sph(r*1.15,12),brass,x,h,Z(y));};
 POSTS.forEach(p=>post(p[0],p[1],1.15,p[2]*.75,rubR));
 LANEDIV.forEach(d=>{put(box(.24,.8,d.y2-d.y1),red,d.x,.4,Z((d.y1+d.y2)/2));put(cyl(.14,.14,.95,14),chrome,d.x,.47,Z(d.y1));put(cyl(.14,.14,.95,14),chrome,d.x,.47,Z(d.y2));put(box(.3,.06,d.y2-d.y1+.3),brass,d.x,.9,Z((d.y1+d.y2)/2));});
 /* ===== 三角彈射 ===== */
 const slingL=[];
 SLINGS.forEach(s=>{const c=[s.a,s.b,s.c],mx=(s.a[0]+s.b[0]+s.c[0])/3,my=(s.a[1]+s.b[1]+s.c[1])/3;c.forEach(p=>post(p[0]+(mx-p[0])*.06,p[1]+(my-p[1])*.06,1.2,.11));
  for(const h of[.4,.62]){const p=[];c.forEach((q,i)=>{const n=c[(i+1)%3];for(let k=0;k<8;k++)p.push(V(q[0]+(n[0]-q[0])*k/8,h,Z(q[1]+(n[1]-q[1])*k/8)));});put(tube(p,.075,72,8,true),rubW);}
  const q=c.map(p=>[p[0]+(p[0]-mx)*.07,p[1]+(p[1]-my)*.07]);put(shapeE(q,.12,.03),red,0,1.2,0);
  const inn=c.map(p=>[p[0]+(mx-p[0])*.16,p[1]+(my-p[1])*.16]);const m=new THREE.MeshStandardMaterial({color:0xffc65a,emissive:0xff5a1a,emissiveIntensity:.5,roughness:.3});const e=new THREE.Mesh(shapeE(inn,.05,.0),m);e.position.y=1.33;sc.add(e);slingL.push(m);
  const[cc,x]=A.mk(256,256);A.star3(x,128,128,120);const st=new THREE.Mesh(new THREE.PlaneGeometry(1.25,1.25),new THREE.MeshBasicMaterial({map:T(cc),transparent:true,depthWrite:false}));st.rotation.x=-PI/2;st.position.set(mx-s.s*-.12,1.4,Z(my));sc.add(st);c.forEach(p=>put(cyl(.1,.12,.08,12),chrome,p[0]+(mx-p[0])*.1,1.38,Z(p[1]+(my-p[1])*.1)));});
 /* ===== 擋板 ===== */
 const flipM=[-1,1].map(s=>{const G=new THREE.Group(),L=opt.flen||3.1;const mkS=(o)=>{const sh=new THREE.Shape(),r1=FLIP.rb+o,r2=FLIP.rt+o,a=Math.asin((r1-r2)/L);sh.absarc(0,0,r1,PI/2-a,-PI/2+a+2*PI,false);sh.absarc(L,0,r2,-PI/2+a,PI/2-a,false);return sh;};
  const ex=(sh,h,b)=>{const e=new THREE.ExtrudeGeometry(sh,{depth:h,bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:3,curveSegments:18});e.rotateX(-PI/2);return e;};
  const a=new THREE.Mesh(ex(mkS(-.06),.62,.06),cream);a.position.y=.2;const b=new THREE.Mesh(ex(mkS(-.03),.34,.04),rubR);b.position.y=.3;const c=new THREE.Mesh(cyl(.2,.22,.14,20),chrome);c.position.y=.97;const d=new THREE.Mesh(box(1.5,.02,.1),red);d.position.set(1.5,.9,0);[a,b,c,d].forEach(m=>{m.castShadow=true;m.receiveShadow=true;G.add(m);});G.position.set(s*FLIP.x,0,Z(FLIP.y));G.userData={s};sc.add(G);return G;});
 /* ===== 彈跳器 ===== */
 const bumpM=BUMPERS.map(b=>{const G=new THREE.Group();G.position.set(b.x,0,Z(b.y));const col=C(b.c);
  put(cyl(1.3,1.36,.14,40),cream,b.x,.08,Z(b.y));put(new THREE.TorusGeometry(1.3,.05,8,44),brass,b.x,.16,Z(b.y),PI/2);
  const body=new THREE.Mesh(cyl(.72,.8,1.15,32,1),new THREE.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.9,roughness:.2,transparent:true,opacity:.9}));body.position.y=.7;G.add(body);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(1.08,.09,10,44),chrome);ring.rotation.x=PI/2;ring.position.y=.95;ring.castShadow=true;G.add(ring);
  const cm=P({map:T(A.capTex(b.c)),roughness:.25,clearcoat:1,clearcoatRoughness:.05,emissive:0xffffff,emissiveIntensity:.12});cm.emissiveMap=cm.map;
  const dome=new THREE.SphereGeometry(2.6,44,14,0,PI*2,0,Math.asin(1.26/2.6));dome.translate(0,-2.27,0);{const p=dome.attributes.position,u=dome.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/2.56,.5-p.getZ(i)/2.56);}
  const cap=new THREE.Mesh(dome,cm);cap.position.y=1.38;cap.castShadow=true;G.add(cap);const rim=new THREE.Mesh(new THREE.TorusGeometry(1.24,.085,10,44),brass);rim.rotation.x=PI/2;rim.position.y=1.39;rim.castShadow=true;G.add(rim);sc.add(G);return{G,ring,cap,rim,body,cm};});
 /* ===== 倒牌靶 / 炸藥 ===== */
 const face=T(A.sign('懸賞',160,220,{g:['#f0d9a0','#c99a58'],b:'#5a2410',c:'#8a1408',f:'"WE","Microsoft JhengHei","PingFang TC",sans-serif',fs:.34}));
 const dropM=DROPS.map(d=>{const m=new THREE.Mesh(box(.16,1.7,.9),[M({map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.55,roughness:.5}),dark,red,dark,red,red]);m.position.set((d.x1+d.x2)/2,.84,Z((d.y1+d.y2)/2));m.rotation.y=-.403;m.castShadow=true;sc.add(m);return m;});
 const tntF=T(A.sign('TNT',128,160,{g:['#e8321e','#8a0f0a'],b:'#ffd36a',fs:.4}));const tntM=TNT.map(d=>{const m=new THREE.Mesh(box(.86,1.2,.14),[red,red,red,red,M({map:tntF,emissive:0xffffff,emissiveMap:tntF,emissiveIntensity:.3}),red]);m.position.set((d.x1+d.x2)/2,.62,Z(d.y1)-.02);m.castShadow=true;sc.add(m);return m;});
 for(const d of TNT)for(const o of[-.22,0,.22])put(cyl(.11,.11,1.0,12),red,(d.x1+d.x2)/2+o,.6,Z(d.y1)-.3);
 /* ===== 轉盤 ===== */
 const spinM=new THREE.Mesh(box(1.55,.95,.05),M({map:T(A.sign('★ ★',256,150,{g:['#ffcf4a','#c4361c']})),metalness:.4,roughness:.3}));spinM.position.set(-8.05,.75,Z(SPIN.y));spinM.castShadow=true;sc.add(spinM);put(cyl(.04,.04,1.9,8),chrome,-8.05,1.24,Z(SPIN.y),0,0,PI/2);
 const gateM=new THREE.Mesh(box(3,.7,.04),clear(0xffffff,.4));gateM.position.set((GATE.x1+GATE.x2)/2,.6,Z((GATE.y1+GATE.y2)/2));gateM.rotation.y=-Math.atan2(GATE.y2-GATE.y1,GATE.x2-GATE.x1);sc.add(gateM);
 /* ===== 坡道 ===== */
 const chase=[];
 const rampMat={L:clear(0xff8a20,.36),R:clear(0x2a98ff,.36)};
 for(const k in g.ramps){const r=g.ramps[k],p=r.p,cut=RAMPS[k].cut,hw=r.w/2;const at=i=>p[Math.min(p.length-1,i)];
  const n=p.findIndex(q=>q.s>cut);{const pos=[],idx=[],prof=[[-hw,1.0],[-hw,0],[hw,0],[hw,1.0]];for(let i=0;i<=n;i++){const q=at(i),nar=q.s>cut-2.5?1-.42*(q.s-cut+2.5)/2.5:1;prof.forEach(f=>pos.push(q.x-q.ty*f[0]*nar,q.h+f[1]*Math.min(1,.5+q.s/3)+.03,Z(q.y+q.tx*f[0]*nar)));}
   for(let i=0;i<n;i++)for(let j=0;j<3;j++){const a=i*4+j;idx.push(a,a+4,a+1,a+1,a+4,a+5);}const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));e.setIndex(idx);e.computeVertexNormals();const m=new THREE.Mesh(e,rampMat[k]);m.renderOrder=3;sc.add(m);
   // 邊緣亮條 + 金屬邊
   for(const s of[-1,1]){const l=[];for(let i=0;i<=n;i+=3){const q=at(i),nar=q.s>cut-2.5?1-.42*(q.s-cut+2.5)/2.5:1;l.push(V(q.x-q.ty*s*hw*nar,q.h+Math.min(1,.5+q.s/3)+.04,Z(q.y+q.tx*s*hw*nar)));}put(tube(l,.05,60,6),chrome);
    for(let i=2;i<=n;i+=5){const q=at(i),nar=q.s>cut-2.5?1-.42*(q.s-cut+2.5)/2.5:1;chase.push([q.x-q.ty*s*(hw+.07)*nar,q.h+.12,Z(q.y+q.tx*s*(hw+.07)*nar),k==='L'?0:1,q.s]);}}
   // 坡面鐵軌枕木
   for(let i=3;i<n;i+=6){const q=at(i);put(box(hw*1.5,.03,.16),dark,q.x,q.h+.05,Z(q.y),0,-Math.atan2(q.ty,q.tx)+PI/2,0);}
   put(box(r.w,.04,.7),steel,p[0].x,.03,Z(20.15),.06);}
  // 後段鐵絲軌
  const wr=(a,b)=>{const l=[];for(let i=n-6;i<p.length;i+=4){const q=at(i);l.push(V(q.x-q.ty*a,q.h+b,Z(q.y+q.tx*a)));}return l;};
  for(const[a,b]of[[-.3,.05],[.3,.05],[-.62,.55],[.62,.55]]){const l=wr(a,b);put(tube(l,.055,l.length*3,7),chrome);}
  for(let i=n+4;i<p.length-2;i+=11){const q=at(i),c=[];for(let j=0;j<=10;j++){const a=PI+PI*j/10;c.push(V(Math.cos(a)*.64,.62+Math.sin(a)*.64,0));}put(tube(c,.045,16,6),chrome,q.x,q.h,Z(q.y),0,Math.atan2(q.tx,q.ty),0);}
  for(let i=n;i<p.length-8;i+=5){const q=at(i);for(const s of[-1,1])chase.push([q.x-q.ty*s*.66,q.h+.6,Z(q.y+q.tx*s*.66),k==='L'?0:1,q.s]);}
  // 支柱(避開球道)
  for(const s of k==='L'?[9.6,14.3,17.6]:[9.6,13.5,27.5,35]){const q=at(Math.round(s/r.step));if(!q)continue;const sx=q.x<0?-1:1;}
 }
 const supp=(x,y,h)=>{put(cyl(.09,.09,h,10),chrome,x,h/2,Z(y));put(cyl(.17,.2,.12,12),brass,x,.06,Z(y));};
 supp(-6.85,13.8,2.5);supp(6.85,13.8,2.4);supp(-6.5,6.9,3.5);supp(6.35,6.6,3.7);for(const q of[-1,1]){supp(q*7.42,28.3,1.05);put(box(1,.08,.12),chrome,q*7.0,1.0,Z(28.3));}supp(3.2,4.6,3.95);
 {const ch=new THREE.InstancedMesh(new THREE.SphereGeometry(.075,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),chase.length);chase.forEach((q,i)=>{O.position.set(q[0],q[1],q[2]);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();ch.setMatrixAt(i,O.matrix);ch.setColorAt(i,C(0));});ch.frustumCulled=false;sc.add(ch);chase.mesh=ch;}

 /* ===== 火車頭模型(朝 +z) ===== */
 const buildLoco=()=>group(()=>{
  put(cyl(.82,.82,3.1,36),iron,0,1.5,-.9,PI/2);for(const z of[.2,-.6,-1.4,-2.2])put(new THREE.TorusGeometry(.83,.035,8,40),brass,0,1.5,z);
  put(cyl(.9,.9,.45,36),iron,0,1.5,.75,PI/2);put(new THREE.TorusGeometry(.88,.06,10,40),brass,0,1.5,.98);put(cyl(.55,.7,.16,32),red,0,1.5,1.03,PI/2);put(cyl(.13,.13,.2,16),brass,0,1.5,1.15,PI/2);
  for(let i=0;i<12;i++){const a=i*PI/6;put(sph(.045,8),brass,Math.cos(a)*.76,1.5+Math.sin(a)*.76,1.0);}
  put(cyl(.2,.24,.75,20),iron,0,2.6,.6);put(cyl(.42,.2,.42,24),iron,0,3.1,.6);put(new THREE.TorusGeometry(.42,.05,8,28),brass,0,3.3,.6,PI/2);
  put(sph(.34,20),brass,0,2.4,-.35);put(cyl(.35,.4,.3,20),brass,0,2.3,-.35);put(sph(.28,18),brass,0,2.38,-1.25);put(cyl(.05,.05,.3,8),brass,0,2.6,-1.25);
  put(cyl(.36,.36,.34,24),brass,0,2.55,1.0,PI/2);
  put(box(2.0,.16,4.4),red,0,.78,-.9);put(box(2.2,.28,.24),red,0,.72,1.35);put(box(2.2,.06,.26),brass,0,.88,1.35);
  for(let i=-5;i<=5;i++){const a=i*.19;put(box(.075,.78,.07),red,a,.38,1.68-Math.abs(i)*.05,-.62,0,-i*.05);}put(box(2.0,.08,.12),brass,0,.1,1.88);
  put(box(1.95,1.5,1.35),red,0,1.95,-2.75);put(box(2.35,.12,1.8),iron,0,2.78,-2.75);put(box(2.0,.07,1.4),brass,0,2.7,-2.75);put(box(.6,.55,.04),winM,-.5,2.15,-2.05);put(box(.6,.55,.04),winM,.5,2.15,-2.05);for(const s of[-1,1])put(box(.04,.55,.7),winM,s*.99,2.15,-2.75);
  for(const s of[-1,1]){for(const z of[.6,-.55,-1.65]){const r=z>.3?.34:.52;put(new THREE.TorusGeometry(r-.05,.07,8,26),brass,s*1.05,r,z,0,PI/2);put(cyl(.1,.1,.12,10),chrome,s*1.08,r,z,0,0,PI/2);for(let i=0;i<4;i++)put(box(.05,r*1.8,.05),red,s*1.05,r,z,i*PI/4);}put(box(.07,.1,1.9),chrome,s*1.17,.52,-.75);put(cyl(.2,.2,.65,18),iron,s*1.02,.75,.95,PI/2);put(cyl(.035,.035,3.4,8),brass,s*.86,1.95,-.7,PI/2);}
 });
 const loco=buildLoco();loco.scale.setScalar(.93);loco.position.set(0,.05,Z(15.2));const lamp=new THREE.Mesh(new THREE.CircleGeometry(.29,24),new THREE.MeshBasicMaterial({color:C('#fff2c8').multiplyScalar(2)}));lamp.position.set(0,2.55,1.19);loco.add(lamp);sc.add(loco);
 // 升降橋
 const bridge=group(()=>{put(box(2.5,.12,4.6),wood,0,0,0);for(const s of[-1,1])put(box(.1,.1,4.6),chrome,s*.95,.1,0);for(let i=0;i<8;i++)put(box(2.6,.09,.22),dark,0,.08,-2.1+i*.6);});bridge.position.set(0,0,Z(14.9));bridge.visible=false;sc.add(bridge);
 /* ===== 山與礦坑 ===== */
 const hash=(a,b,c)=>{const s=Math.sin(a*12.9898+b*78.233+c*37.719)*43758.5453;return s-Math.floor(s);};
 const rk=(x,y,z,sx,sy,sz,ry=0,sd=1)=>{let e=new THREE.IcosahedronGeometry(1,2);const p=e.attributes.position,co=[];for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),k=.78+.4*hash(Math.round(a*4)+sd,Math.round(b*4),Math.round(c*4));p.setXYZ(i,a*k,(b>.55?.55+(b-.55)*.3:b)*k,c*k);const s=.55+.5*(b*.5+.5)+(hash(Math.round(b*7),sd,1)-.5)*.35;co.push(s,s*.95,s*.92);}e.setAttribute('color',new THREE.Float32BufferAttribute(co,3));e.deleteAttribute('normal');e.computeVertexNormals();put(e,rock,x,y,z,0,ry,0,[sx,sy,sz]);};
 rk(-3.3,1.5,Z(13.9),1.0,1.9,1.0,.4,2);rk(-2.0,2.3,Z(13.6),.75,1.5,.9,1.2,3);rk(-2.7,2.9,Z(14.5),1.15,1.1,.85,2,4);rk(-3.75,1.0,Z(15.4),.35,1.3,.7,0,5);rk(-1.6,1.4,Z(15.2),.24,1.3,.5,.3,6);
 for(const s of[-1,1])put(box(.22,1.75,.22),wood,-2.6+s*.95,.9,Z(16.55));put(box(2.4,.26,.28),wood,-2.6,1.85,Z(16.55));put(box(2.1,.2,.24),wood,-2.6,2.1,Z(16.5),0,0,.03);
 for(let i=0;i<26;i++){const a=hash(i,1,1),b=hash(i,2,1);put(new THREE.DodecahedronGeometry(.1+.09*hash(i,3,1)),gold,-3.35+a*1.5,.1+hash(i,4,1)*.25,Z(15.15+b*.12),a*6,b*6);}
 const signB=(t,w,h,x,y,z,o={},ry=0,rx=0,em=.55)=>{const tx=T(A.sign(t,Math.round(w/h*200),200,o));const m=new THREE.Mesh(box(w,h,.1),[dark,dark,dark,dark,new THREE.MeshStandardMaterial({map:tx,emissive:0xffffff,emissiveMap:tx,emissiveIntensity:em,roughness:.5}),dark]);m.position.set(x,y,z);m.rotation.set(rx,ry,0);m.castShadow=true;sc.add(m);return m;};
 signB('GOLD MINE',2.5,.72,-2.6,2.75,Z(16.45),{},0,-.3);
 for(const x of[-3.65,-1.6]){put(cyl(.1,.12,.24,10),brass,x,1.5,Z(16.75));put(sph(.09,10),warm,x,1.45,Z(16.75));}
 /* ===== 酒館 ===== */
 {const G=group(()=>{put(box(2.3,1.9,1.5),woodV,0,1.0,0);put(box(2.5,1.2,.14),woodV,0,2.35,.72);put(box(2.65,.12,.24),brass,0,2.98,.72);put(box(2.5,.1,1.7),roof,0,1.98,-.05);put(box(2.6,.09,.75),roof,0,1.42,1.05,.22);for(const x of[-1.15,-.4,.4,1.15])put(cyl(.05,.05,1.35,8),wood,x,.68,1.35);for(const x of[-.78,.78]){put(box(.5,.6,.04),winM,x,.85,.77);put(box(.04,.6,.06),wood,x,.85,.78);put(box(.5,.04,.06),wood,x,.85,.78);}put(box(.52,.95,.04),winM,0,.5,.77);put(box(.24,.55,.06),red,-.14,.55,.8);put(box(.24,.55,.06),red,.14,.55,.8);for(const x of[-.75,0,.75])put(sph(.07,8),warm,x,1.55,1.38);});G.position.set(8.25,1.18,Z(22.3));G.rotation.y=-.42;G.scale.setScalar(.95);sc.add(G);put(box(1.7,.1,2.2),clear(0xffd0a0,.35),8.2,1.14,Z(22.6),0,-.2);
  signB('SALOON',2.4,.7,7.93,4.15,Z(23.0),{g:['#c21a3a','#5a0818']},-.42,-.25,.9);}
 /* ===== 上方景物 ===== */
 rk(-8.3,1.6,Z(1.6),1.7,3.3,1.5,.5,8);rk(-6.4,1.1,Z(.4),1.7,2.0,.9,2,9);rk(10.0,1.5,Z(1.4),1.4,2.8,1.4,1,10);rk(-8.9,1.0,Z(4.3),.8,1.7,1.4,0,11);rk(10.5,.9,Z(4.3),.6,1.6,1.4,0,12);
 // 水塔
 {const G=group(()=>{for(const a of[0,1,2,3]){const s=a%2?1:-1,t=a<2?1:-1;put(cyl(.09,.11,2.8,8),wood,s*.65,1.4,t*.65,t*.09,0,-s*.09);}for(const y of[.8,1.9])for(const s of[-1,1]){put(box(1.5,.07,.07),wood,0,y,s*.68,0,0,.6);put(box(.07,.07,1.5),wood,s*.68,y,0,.6);}put(cyl(1.15,1.15,.12,24),wood,0,2.85,0);put(cyl(.95,1.0,1.5,24),woodV,0,3.65,0);for(const y of[3.1,3.65,4.2])put(new THREE.TorusGeometry(.99,.035,6,30),iron,0,y,0,PI/2);put(new THREE.ConeGeometry(1.2,.8,24),roof,0,4.8,0);});G.position.set(8.55,0,Z(1.2));G.scale.setScalar(.95);sc.add(G);}
 const cactus=(x,y,z,h)=>{put(new THREE.CapsuleGeometry(.17*h,h,6,12),green,x,y+h*.6,z);for(const s of[-1,1]){put(new THREE.CapsuleGeometry(.1*h,.25*h,4,10),green,x+s*.3*h,y+h*(.55+s*.08),z,0,0,PI/2);put(new THREE.CapsuleGeometry(.1*h,.35*h,4,10),green,x+s*.45*h,y+h*(.78+s*.08),z);}};
 cactus(-7.0,2.9,Z(.9),1.0);cactus(-5.3,1.6,Z(.7),.9);cactus(6.6,.3,Z(.8),1.2);cactus(-6.6,1.2,Z(17.2),.75);cactus(6.6,1.2,Z(17),.75);
 // 跑道與坡道間平台
 for(const s of[-1,1]){put(shapeE([[s*6.95,12.6],[s*6.95,19.7],[s*6.3,19.7],[s*6.4,14]].sort(()=>0),.1,.02),clear(s<0?0xffb060:0x70c0ff,.45),0,1.1,0);}
 // 風車
 const mill=new THREE.Group();{const b=group(()=>{for(const a of[0,1,2]){const q=a*2*PI/3;put(cyl(.05,.07,3.2,8),wood,Math.cos(q)*.4,1.6,Math.sin(q)*.4,Math.sin(q)*-.11,0,Math.cos(q)*.11);}for(const y of[.8,1.6,2.4])put(new THREE.TorusGeometry(.5-y*.12,.035,5,12),wood,0,y,0,PI/2);});b.position.set(6.7,0,Z(2.0));sc.add(b);
  const f=group(()=>{for(let i=0;i<14;i++){const a=i*PI/7;put(box(.2,.95,.03),steel,Math.cos(a)*.65,Math.sin(a)*.65,0,0,.4,a-PI/2);}put(new THREE.TorusGeometry(1.1,.035,6,32),red);put(sph(.15,12),brass,0,0,.05);});mill.add(f);mill.position.set(6.7,3.4,Z(2.0)+.35);mill.rotation.y=-.2;sc.add(mill);}
 /* ===== 後方高架鐵路 + 跑動列車 ===== */
 const trk=new THREE.CatmullRomCurve3([V(-13,5.2,-18.5),V(-8.8,5.2,-19.4),V(-4,5.2,-20.2),V(1,5.2,-20.4),V(6,5.2,-20.2),V(10.3,5.2,-19.4),V(14.5,5.2,-18.5)]);
 {const n=90;for(const s of[-1,1]){const l=[];for(let i=0;i<=40;i++){const p=trk.getPointAt(i/40),t=trk.getTangentAt(i/40);l.push(V(p.x-t.z*s*.3,p.y,p.z+t.x*s*.3));}put(tube(l,.045,120,6),chrome);}
  for(let i=8;i<n-8;i++){const p=trk.getPointAt(i/n),t=trk.getTangentAt(i/n);if(Math.abs(p.x-.8)>10)continue;put(box(.14,.08,1.0),wood,p.x,p.y-.08,p.z,0,-Math.atan2(t.z,t.x));if(i%7===0){for(const s of[-1,1])put(cyl(.08,.1,5.1,8),wood,p.x,2.55,p.z+s*.42,s*-.05);put(box(.1,.12,1.1),wood,p.x,5,p.z);put(box(.08,.08,1.1),wood,p.x,3,p.z,.5);}}}
 const cars=[];{const e=buildLoco();e.scale.setScalar(.42);const h=new THREE.Group();e.position.y=.05;h.add(e);cars.push(h);sc.add(h);for(let i=0;i<4;i++){const c=group(()=>{put(box(.75,.75,1.7),i%2?wood:red,0,.65,0);put(box(.85,.08,1.85),iron,0,1.06,0);for(const s of[-1,1])for(const z of[-.5,0,.5])put(box(.02,.28,.28),winM,s*.385,.72,z);for(const z of[-.55,.55])for(const s of[-1,1])put(cyl(.17,.17,.08,14),iron,s*.33,.18,z,0,0,PI/2);if(i===3)for(let k=0;k<9;k++)put(new THREE.DodecahedronGeometry(.17),gold,(k%3-1)*.22,1.15,(k/3|0)*.4-.4);});cars.push(c);sc.add(c);}}
 /* ===== 機櫃 ===== */
 const bw=T(A.blade(0,0)),bw2=T(A.blade(0,1));for(const[x,s,t]of[[-9.35,1,bw],[11.0,-1,bw2]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(45,4.6),M({map:t,roughness:.35,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.16}));m.rotation.y=s*PI/2;m.position.set(x,2.2,.3);sc.add(m);put(box(.75,5.6,45.6),dark,x-s*.42,1.7,.3);put(box(.95,.14,45.8),railM,x-s*.4,4.56,.3);}
 {const t=img(opt.back);const m=new THREE.Mesh(new THREE.PlaneGeometry(20.4,5.6),new THREE.MeshBasicMaterial({map:t,color:0xd8d0c8}));m.position.set(.82,6.4,-22.4);sc.add(m);sc.userData.back=m;put(box(20.4,3.8,.3),dark,.82,1.7,-22.3);put(box(21.9,.3,.6),brass,.82,9.35,-22.4);put(box(21.9,.2,.5),brass,.82,3.6,-22.2);for(const x of[-9.6,11.25])put(box(.6,9.6,.8),dark,x,4.7,-22.3);}
 const sgn=signB('WEST EXPRESS',8.4,1.35,.82,8.75,-22.0,{g:['#8a1c14','#3a0a10']},0,0,1);
 const bulbs=[];for(let i=0;i<22;i++)bulbs.push([-9.3+i*20.3/21,9.35,-22.05]);for(let i=0;i<9;i++){const d=.55;bulbs.push([-3.7+i*9.04/8,9.5,-21.8]);}
 for(const s of[-9.35,11.0])for(let i=0;i<16;i++)bulbs.push([s,4.7,-21+i*2.8]);
 const bulbM=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,10,8),new THREE.MeshBasicMaterial({color:0xffffff}),bulbs.length);bulbs.forEach((b,i)=>{O.position.set(...b);O.scale.set(1,1,1);O.rotation.set(0,0,0);O.updateMatrix();bulbM.setMatrixAt(i,O.matrix);bulbM.setColorAt(i,C(0));});bulbM.frustumCulled=false;sc.add(bulbM);
 // 前方護板 (apron)
 {const mkA=(s,src,u0,u1)=>{const pts=s<0?[[-9,36.8],[-2.3,40.1],[-2.3,42.4],[-9,42.4]]:[[9.05,36.8],[2.3,40.1],[2.3,42.4],[9.05,42.4]];put(shapeE(pts,.2,.04),steel,0,1.0,0);const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0]*.97+(s<0?-.12:.12),-Z(p[1]+(p[1]<41?.42:-.2)))));const e=new THREE.ShapeGeometry(sh);const p=e.attributes.position,u=e.attributes.uv;for(let i=0;i<p.count;i++){const X=(Math.abs(p.getX(i))-2.3)/6.8,Y=(p.getY(i)+21.4)/5.4;u.setXY(i,s<0?u0+(1-X)*(u1-u0):u0+X*(u1-u0),.03+Y*.8);}e.rotateX(-PI/2);const m=new THREE.Mesh(e,P({map:img(src),roughness:.3,clearcoat:1,emissive:0xffffff,emissiveIntensity:.12}));m.material.emissiveMap=m.material.map;m.position.y=1.225;sc.add(m);
   for(const q of[[s*8.5,37.9],[s*2.9,41.9],[s*8.5,41.9]])put(cyl(.17,.19,.1,14),chrome,q[0],1.27,Z(q[1]));};mkA(-1,opt.rl,0,.62);mkA(1,opt.rr,.36,1);
  const[c,x]=A.mk(1024,250);x.fillStyle='#1a0c10';x.fillRect(0,0,1024,250);x.strokeStyle='#e8b04a';x.lineWidth=12;x.strokeRect(10,10,1004,230);x.textAlign='center';x.textBaseline='middle';const q=x.createLinearGradient(0,60,0,190);q.addColorStop(0,'#fff0b0');q.addColorStop(1,'#e09a20');x.fillStyle=q;x.font='italic 900 92px "WE","Microsoft JhengHei",sans-serif';x.fillText('作者：ArchieKUO',512,92);x.font='italic 700 62px "WE","Microsoft JhengHei",sans-serif';x.fillText('版本 '+opt.ver,512,186);
  const m=new THREE.Mesh(new THREE.PlaneGeometry(6.4,1.56),new THREE.MeshBasicMaterial({map:T(c)}));m.rotation.x=-PI/2+.42;m.scale.setScalar(.7);m.position.set(0,.9,Z(41.15));sc.add(m);
  put(box(21.6,1.2,1.5),dark,.82,.5,Z(43.4));put(box(21.8,.16,1.7),steel,.82,1.12,Z(43.9));}
 // 發球彈簧
 const pl=new THREE.Group();{const pts=[];for(let i=0;i<=160;i++){const a=i/160*PI*2*11;pts.push(V(Math.cos(a)*.3,Math.sin(a)*.3+.55,i/160*3));}const s=new THREE.Mesh(tube(pts,.05,420,6),chrome);s.name='s';pl.add(s);const h=new THREE.Mesh(cyl(.42,.42,.28,22),red);h.rotation.x=PI/2;h.position.set(0,.55,0);pl.add(h);const r=new THREE.Mesh(cyl(.12,.12,4.2,12),steel);r.rotation.x=PI/2;r.position.set(0,.55,2);pl.add(r);pl.position.set(LANE.x,0,0);sc.add(pl);}

 for(const[m,l]of bk){const q=new THREE.Mesh(mergeGeometries(l),m);q.castShadow=!m.transparent;q.receiveShadow=true;sc.add(q);}bk.clear();

 /* ===== 燈 ===== */
 const glowT=(()=>{const[c,x]=A.mk(128,128);const q=x.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,128,128);return T(c);})();
 const arrow=new THREE.Shape();[[0,1.2],[.72,-.06],[.31,-.06],[.31,-.88],[-.31,-.88],[-.31,-.06],[-.72,-.06]].forEach((p,i)=>arrow[i?'lineTo':'moveTo'](...p));
 const lens=(()=>{const[c,x]=A.mk(128,128);x.fillStyle='#fff';x.fillRect(0,0,128,128);for(let i=0;i<14;i++)for(let j=0;j<14;j++){x.fillStyle='rgba(0,0,0,.16)';x.beginPath();x.arc(i*10+(j%2)*5,j*10,3,0,7);x.fill();}return T(c,[1,1]);})();
 const L={};const mkI=(sh,geo)=>{const l=A.LAMPS.filter(q=>q.sh===sh);const m=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0xffffff,map:lens}),l.length);m.frustumCulled=false;l.forEach((q,i)=>{O.position.set(q.x,.015,Z(q.y));O.rotation.set(-PI/2,0,-q.rot);O.scale.setScalar(q.sz);O.updateMatrix();m.setMatrixAt(i,O.matrix);L[q.id]={m,i,q,c:C(q.c),v:0,t:0};});sc.add(m);return m;};
 const aG=new THREE.ShapeGeometry(arrow);const lmA=mkI('arrow',aG),lmD=mkI('dot',new THREE.CircleGeometry(1,28));
 const gl=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:glowT,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),A.LAMPS.length);gl.frustumCulled=false;gl.renderOrder=2;A.LAMPS.forEach((q,i)=>{O.position.set(q.x,.03,Z(q.y));O.rotation.set(-PI/2,0,0);O.scale.setScalar(q.sz*6);O.updateMatrix();gl.setMatrixAt(i,O.matrix);L[q.id].gi=i;gl.setColorAt(i,C(0));});sc.add(gl);
 /* 燈光 */
 const hemi=new THREE.HemisphereLight(0xffe0c0,0x402030,1.0);sc.add(hemi);
 const sun=new THREE.DirectionalLight(0xfff0dc,2.5);sun.position.set(-8,30,15);sun.target.position.set(1,0,2);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-16,right:16,top:25,bottom:-25,near:5,far:60});sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3;sc.add(sun,sun.target);
 const pls=[[0,3.2,Z(8.6),0xff7a3a,30,9],[-2.6,1.2,Z(16.1),0xffb52a,16,5],[7.6,2.2,Z(24.4),0xff5fa0,9,6],[0,2.6,Z(19),0xffe0a0,0,9],[-6.6,3,Z(30),0xff6a2a,14,8],[6.6,3,Z(30),0xff6a2a,14,8]].map(q=>{const p=new THREE.PointLight(q[3],q[4],q[5],1.6);p.position.set(q[0],q[1],q[2]);p.userData.b=q[4];sc.add(p);return p;});
 /* ===== 球:即時反射檯面 ===== */
 const ballMat=new THREE.ShaderMaterial({uniforms:{pf:{value:pfT},ev:{value:envT},tint:{value:C(0xffffff)}},vertexShader:'varying vec3 w,n;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',
  fragmentShader:`uniform sampler2D pf,ev;uniform vec3 tint;varying vec3 w,n;void main(){vec3 N=normalize(n),I=normalize(w-cameraPosition),r=reflect(I,N);vec3 c;vec2 e=vec2(atan(r.z,r.x)/6.28318+.5,asin(clamp(r.y,-1.,1.))/3.14159+.5);vec3 sky=texture2D(ev,e).rgb*1.5;
   if(r.y<-.02){float t=w.y/-r.y;vec3 h=w+r*t;vec2 u=vec2((h.x-(${A.X0.toFixed(2)}))/${A.PW.toFixed(1)},1.-(h.z+21.)/${A.PH.toFixed(1)});float in_=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);vec3 q=texture2D(pf,clamp(u,0.,1.)).rgb*tint*.95*(1.-.55*exp(-t*1.6));c=mix(sky*.5,q,in_*smoothstep(.02,.12,-r.y));}else c=sky;
   float f=pow(clamp(1.-dot(-I,N),0.,1.),4.);float L=dot(c,vec3(.3,.5,.2));c=mix(c,vec3(L*1.25),.45)*(1.15+.6*f)+vec3(.20,.21,.24);vec3 l=normalize(vec3(-.3,.9,.15));c+=pow(max(dot(r,l),0.),220.)*5.;c+=pow(max(dot(r,normalize(vec3(.6,.7,.4))),0.),120.)*1.5*vec3(1.,.8,.5);gl_FragColor=vec4(c,1.);#include <tonemapping_fragment>
   }`.replace('#include <tonemapping_fragment>','\n')});
 const balls=[0,1,2,3].map(()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(R,40,28),ballMat);m.castShadow=true;m.visible=false;sc.add(m);const s=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.7),new THREE.MeshBasicMaterial({map:glowT,color:0,transparent:true,opacity:.75,depthWrite:false}));s.rotation.x=-PI/2;s.visible=false;sc.add(s);const h=new THREE.Sprite(new THREE.SpriteMaterial({map:glowT,color:0xffe9c8,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false}));h.scale.setScalar(3.1);h.renderOrder=4;sc.add(h);h.visible=false;m.scale.setScalar(1.18);return{m,s,h,tr:[]};});
 // 拖尾
 const TN=22;const trail=balls.map(()=>{const e=new THREE.BufferGeometry();e.setAttribute('position',new THREE.BufferAttribute(new Float32Array(TN*6),3));e.setAttribute('color',new THREE.BufferAttribute(new Float32Array(TN*6),3));const ix=[];for(let i=0;i<TN-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}e.setIndex(ix);const m=new THREE.Mesh(e,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.frustumCulled=false;sc.add(m);return m;});
 /* ===== 粒子 ===== */
 const PN=700,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),ps=new Float32Array(PN),pd=Array.from({length:PN},()=>({l:0}));let pi=0;const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));pg.setAttribute('sz',new THREE.BufferAttribute(ps,1));
 const pmMat=new THREE.ShaderMaterial({uniforms:{k:{value:600}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'attribute float sz;attribute vec3 color;varying vec3 c;uniform float k;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=sz*k/-m.z;gl_Position=projectionMatrix*m;}',fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(a*a*1.6+smoothstep(.35,0.,d)*2.),1.);}'});
 const pts=new THREE.Points(pg,pmMat);pts.frustumCulled=false;sc.add(pts);
 const rn=(a,b)=>a+Math.random()*(b-a);
 const spark=(x,y,z,n,col,v=10,sz=.35,life=.7,gr=22,up=.6)=>{const c=C(col);for(let i=0;i<n;i++){const d=pd[pi],j=pi;pi=(pi+1)%PN;const a=rn(0,6.28),e=rn(-.1,1)*up,s=v*rn(.3,1);d.x=x;d.y=y;d.z=z;d.vx=Math.cos(a)*s;d.vz=Math.sin(a)*s;d.vy=e*s*1.4;d.l=d.m=life*rn(.5,1.2);d.s=sz*rn(.5,1.3);d.g=gr;d.c=c;}};
 // 煙
 const smT=(()=>{const[c,x]=A.mk(64,64);const q=x.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return T(c);})();
 const smk=Array.from({length:36},()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smT,transparent:true,depthWrite:false,opacity:0}));s.visible=false;s.userData={l:0};sc.add(s);return s;});let si=0;
 const puff=(x,y,z,s=.6,c=0xd8ccc8)=>{const q=smk[si];si=(si+1)%36;q.visible=true;q.position.set(x,y,z);q.material.color.set(c);q.userData={l:1.5,m:1.5,s,vx:rn(-.3,.3),vy:rn(1.2,2.2)};};
 const rings=Array.from({length:8},()=>{const m=new THREE.Mesh(new THREE.RingGeometry(.86,1,56),new THREE.MeshBasicMaterial({transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}));m.rotation.x=-PI/2;m.visible=false;m.userData={l:0};sc.add(m);return m;});let ri=0;
 const ring=(x,z,c,s=3,y=.1)=>{const m=rings[ri];ri=(ri+1)%8;m.position.set(x,y,z);m.material.color.set(c).multiplyScalar(1.7);m.userData={l:.5,m:.5,s};m.visible=true;};
 // 金幣雨
 const CN=70,coin=new THREE.InstancedMesh(cyl(.26,.26,.07,18),gold,CN);coin.frustumCulled=false;const cd=Array.from({length:CN},()=>({l:0}));let ci=0;sc.add(coin);
 const coins=(x,y,z,n)=>{for(let i=0;i<n;i++){const d=cd[ci];ci=(ci+1)%CN;Object.assign(d,{x,y,z,vx:rn(-9,9),vz:rn(-7,9),vy:rn(9,18),l:rn(1.2,2.2),r:rn(0,6),w:rn(6,16)});}};
 /* ===== 指引箭頭 ===== */
 const guide=Array.from({length:8},()=>{const G=new THREE.Group();const m=new THREE.MeshBasicMaterial({color:0xffffff});const a=new THREE.Mesh(new THREE.ConeGeometry(.72,1.15,4),m);a.rotation.x=PI;G.add(a);const b=new THREE.Mesh(new THREE.ConeGeometry(.5,.75,4),m);b.rotation.x=PI;b.position.y=.88;G.add(b);const bm=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,5,24,1,true),new THREE.ShaderMaterial({uniforms:{c:{value:C(0xffffff)}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,vertexShader:'varying float h;void main(){h=uv.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;varying float h;void main(){gl_FragColor=vec4(c*pow(clamp(1.-h,0.,1.),2.2)*.42,1.);}'}));sc.add(bm);G.userData={m,bm};G.visible=bm.visible=false;sc.add(G);return G;});
 const cross=(()=>{const[c,x]=A.mk(256,256);x.strokeStyle='#ff2a2a';x.lineWidth=16;x.beginPath();x.arc(128,128,84,0,7);x.moveTo(128,8);x.lineTo(128,84);x.moveTo(128,172);x.lineTo(128,248);x.moveTo(8,128);x.lineTo(84,128);x.moveTo(172,128);x.lineTo(248,128);x.stroke();x.fillStyle='#ff2a2a';x.beginPath();x.arc(128,128,14,0,7);x.fill();const s=new THREE.Sprite(new THREE.SpriteMaterial({map:T(c),color:C(0xffffff).multiplyScalar(1.8),depthTest:false,transparent:true}));s.visible=false;s.renderOrder=20;sc.add(s);return s;})();

 /* ===== 後製 ===== */
 const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:opt.low?0:4});const cp=new EffectComposer(rd,rt);cp.addPass(new RenderPass(sc,cam));const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.42,.55,.92);cp.addPass(bloom);cp.addPass(new OutputPass());
 /* ===== 鏡頭 ===== */
 let view=opt.view||0,asp=1,W0=1,H0=1,ratio=1;const cp0=V(0,30,40),ct0=V(0,0,0);let fitK='';const fit={d:50,tx:.8,tz:0};
 const box8=[];for(const x of[-9.2,10.8])for(const q of[[6.2,-21.6],[1,8],[.6,20.6]])box8.push(V(x,q[0],q[1]));
 function doFit(){const port=asp<.95;const pit=port?1.02:.78;const k=asp+'|'+view;if(k===fitK)return;fitK=k;const c=new THREE.PerspectiveCamera(cam.fov,asp,.1,500);let best=1e9;for(let tz=-8;tz<=14;tz+=.4){const ok=d=>{c.position.set(.8,Math.sin(pit)*d,tz+Math.cos(pit)*d);c.lookAt(.8,0,tz);c.updateMatrixWorld(true);c.updateProjectionMatrix();return box8.every(p=>{const v=p.clone().project(c);return Math.abs(v.x)<.995&&v.y<(port?.79:1.0)&&v.y>-1.0;});};let a=20,b=160;for(let i=0;i<24;i++){const m=(a+b)/2;ok(m)?b=m:a=m;}if(b<best){best=b;Object.assign(fit,{d:b,tz,pit});}}}
 const S={shake:0,flash:0,fc:C(0),slow:0,cele:0,cc:C('#ffb469'),night:0,storm:0,bolt:0,intro:0,by:12,bx:0};
 const api={S,L,spark,puff,ring,coins,cam,sc,loco,SHOTS,setView:v=>{view=v;fitK='';},getView:()=>view,setRatio:r=>{ratio=r;api.resize(W0,H0);},bloom,rd,cp,
  setFlen:l=>{},
  resize(w,h){W0=w;H0=h;asp=w/h;rd.setPixelRatio(ratio);rd.setSize(w,h,false);cp.setPixelRatio(ratio);cp.setSize(w,h);cam.aspect=asp;cam.updateProjectionMatrix();fitK='';pmMat.uniforms.k.value=h*ratio*1.6;doFit();},
  project(x,y,z){const v=V(x,y,z).project(cam);return[(v.x*.5+.5)*W0,(-v.y*.5+.5)*H0];}};
 let tm=0,tpos=0,trainY=0,smT0=0;const tmpC=C(0),tint=C(0),base={hemi:C(0xffe0c0),sun:C(0xfff0dc)};
 const lampSet=(l,v)=>{const u=tmpC.copy(l.c);if(v>0)u.multiplyScalar(.35+2.3*v).lerp(C(0xffffff),.12*v);else u.multiplyScalar(.13);l.m.setColorAt(l.i,u);gl.setColorAt(l.gi,u.copy(l.c).multiplyScalar(v*.55));};
 api.update=(dt,snap)=>{tm+=dt;const st=g.state,play=st==='play'||st==='launch',F=S;
  // 球
  balls.forEach((o,i)=>{const b=g.balls[i];if(!b||b.mode==='gone'){o.m.visible=o.s.visible=o.h.visible=false;trail[i].visible=false;o.tr.length=0;return;}
   const y=R+b.h;const nx=b.x,nz=Z(b.y);o.m.visible=!(b.mode==='hole'&&b.h<-1.5);const dx=nx-o.m.position.x,dz=nz-o.m.position.z;o.m.position.set(nx,y,nz);o.s.visible=b.h>-.1&&b.mode!=='hole';o.h.visible=o.s.visible||b.mode==='ramp';o.h.position.set(nx,y,nz);o.s.position.set(nx+.12,.02,nz+.1);o.s.material.opacity=.75/(1+b.h);
   if(Math.hypot(dx,dz)>4)o.tr.length=0;o.tr.unshift([nx,y,nz]);if(o.tr.length>TN)o.tr.pop();const e=trail[i].geometry,p=e.attributes.position,c=e.attributes.color,v=Math.hypot(b.vx,b.vy),q=Math.min(1,Math.max(0,(v-28)/70));trail[i].visible=q>.02&&o.tr.length>3;const col=b.mode==='ramp'?[1,.6,.15]:S.night>.5?[.4,.6,1]:[1,.75,.35];
   for(let k=0;k<TN;k++){const a=o.tr[Math.min(k,o.tr.length-1)],n=o.tr[Math.min(k+1,o.tr.length-1)]||a,l=Math.hypot(a[0]-n[0],a[2]-n[2])||1,w=R*.8*(1-k/TN),px=-(a[2]-n[2])/l*w,pz=(a[0]-n[0])/l*w;p.setXYZ(k*2,a[0]+px,a[1],a[2]+pz);p.setXYZ(k*2+1,a[0]-px,a[1],a[2]-pz);const f=q*.5*(1-k/TN)**2;for(const s of[0,1])c.setXYZ(k*2+s,col[0]*f,col[1]*f,col[2]*f);}p.needsUpdate=c.needsUpdate=true;});
  // 擋板
  flipM.forEach((m,i)=>{const f=g.flips[i];m.rotation.y=f.s<0?-f.a:PI+f.a;const k=(f.len||3.1)/(opt.flen||3.1);m.scale.set(k,1,1);});
  bumpM.forEach((m,i)=>{const t=g.bumpers[i].t;m.ring.position.y=.95-t*.55;m.cap.position.y=1.38+t*.12;m.rim.position.y=1.39+t*.12;m.body.material.emissiveIntensity=(play?.8:.5)+t*4+(g.lit&&g.lit.bump?.6+.5*Math.sin(tm*8):0);m.cm.emissiveIntensity=.12+t*.9+S.cele*.4*(.5+.5*Math.sin(tm*20+i*2));});
  dropM.forEach((m,i)=>{const u=g.drops[i].up;m.position.y+=((u?.84:-.95)-m.position.y)*Math.min(1,dt*(u?9:22));});
  tntM.forEach((m,i)=>{m.rotation.x=-g.tnt[i].t*.25*Math.max(0,g.tnt[i].t);});
  slingL.forEach((m,i)=>{m.emissiveIntensity=.5+Math.max(0,g.slings[i].t)*4;});
  spinM.rotation.x=g.spin.a;mill.children[0].rotation.z+=dt*(1.2+S.storm*14);
  // 火車頭升降
  const tu=g.trainUp?1:0;trainY+=(tu-trainY)*Math.min(1,dt*3.2);loco.position.y=.05+trainY*2.35+(g.trainCd>0?g.trainCd*.5:0);loco.position.z=Z(15.2)-(g.trainCd>0?g.trainCd*1.6:0);loco.rotation.x=-trainY*.10;bridge.visible=trainY>.03;bridge.position.y=.0+trainY*2.3;bridge.rotation.x=-trainY*.10;
  lamp.material.color.set('#fff2c8').multiplyScalar(1.6+S.night*2.2+(g.lit&&g.lit.train?1.2*Math.sin(tm*9):0));
  if(tm-smT0>(g.mb?.09:.22)){smT0=tm;const p=loco.position;puff(p.x,p.y+3.2,p.z+.55,.45);const q=cars[0].position;if(Math.abs(q.x)<11)puff(q.x,q.y+1.5,q.z,.42);}
  // 後方列車
  tpos=(tpos+dt*(g.mb||g.ch===1&&play?.13:.05))%1.35;cars.forEach((c,i)=>{const u=tpos-i*.068+(i?-.012:0);c.visible=u>.07&&u<.93;if(!c.visible)return;const p=trk.getPointAt(u),t=trk.getTangentAt(u);c.position.copy(p);c.rotation.y=Math.atan2(t.x,t.z);});
  // 彈簧
  {const c=g.charge||0,z0=Z(LANE.rest+R)+.14+c*1.6;pl.position.z=z0;pl.getObjectByName('s').scale.z=Math.max(.3,(23-z0)/3);}
  // 燈
  const lit=g.lit||{},p1=.5+.5*Math.sin(tm*7),cl=S.cele>0,att=st==='attract'||st==='over';
  for(const id in L){const l=L[id];let v=0;if(cl)v=Math.max(0,Math.sin(tm*16-l.q.y*.6+Math.abs(l.q.x)*.5));else if(att)v=Math.max(0,Math.sin(tm*3.2+l.q.y*.35+l.q.x*.2))**2;else{
    if(id.startsWith('s_'))v=lit[id.slice(2)]?.35+.65*p1:0;else if(id.startsWith('lane'))v=g.lanes[+id[4]]?1:(g.skill||st==='launch')&&+id[4]===g.skillLane?p1:0;
    else if(id==='side0')v=g.kick[0]?1:0;else if(id==='side3')v=g.kick[1]?1:0;else if(id.startsWith('side'))v=.25;else if(id.startsWith('ch')){const i=+id[2];v=i<g.ch||(i===g.ch&&g.chWait>0)?1:i===g.ch?p1:0;}else if(id==='save')v=g.save>0?(g.save<4?(Math.sin(tm*18)>0?1:0):1):0;
    else if(id.startsWith('dr'))v=g.drops[+id[2]].up?0:1;else if(id.startsWith('tr'))v=g.trainUp?p1:(+id[2]>>1)>=3-g.th?1:0;}
   l.t=Math.max(0,l.t-dt*2.5);v=Math.max(v,l.t);l.v+=(v-l.v)*Math.min(1,dt*18);lampSet(l,l.v<.02?0:l.v);}
  lmA.instanceColor.needsUpdate=lmD.instanceColor.needsUpdate=gl.instanceColor.needsUpdate=true;
  {const m=chase.mesh;chase.forEach((q,i)=>{const on=q[3]?lit.rramp||g.mb:lit.lramp||g.mb;let v=on||cl||att?Math.max(0,Math.sin(tm*11-q[4]*1.3))**3:.0;const b=(on?.35:.14)+v*2.6;m.setColorAt(i,tmpC.set(q[3]?'#3aa8ff':'#ff8a1a').multiplyScalar(b));});m.instanceColor.needsUpdate=true;}
  bulbs.forEach((b,i)=>bulbM.setColorAt(i,tmpC.set(i%3?'#ffc25a':'#ff7a3a').multiplyScalar(cl||g.mb?((i+(tm*14|0))%3?.2:2.6):((i+(tm*3|0))%4?.55:1.9))));bulbM.instanceColor.needsUpdate=true;
  // 指引
  let gi2=0;const duel=g.ch===3&&g.pr&&g.pr.go&&!(g.chWait>0);const seen={};if(play)for(const k in lit){const s=SHOTS[k],G=guide[gi2++];if(!G)break;const u=G.userData;G.visible=u.bm.visible=true;const h=k==='train'?4.4:k==='mine'?3.9:k==='bump'?2.0:2.3;let gx=s.ax,gz=Z(s.ay);if(k==='bump'){gx=2.6;gz=Z(15.9);}if(k==='drops')gx=-7.4;G.position.set(gx,h+Math.sin(tm*5+gi2)*.22,gz);G.rotation.y=tm*2.4;u.m.color.set('#4dff3a').multiplyScalar(1.25);u.bm.position.set(gx,2.5,gz);u.bm.material.uniforms.c.value.set('#4dff3a');if(duel){cross.visible=true;cross.position.set(gx,h-.2,gz+.3);cross.scale.setScalar(2.5+.25*Math.sin(tm*9));G.visible=false;}}
  for(;gi2<guide.length;gi2++){guide[gi2].visible=guide[gi2].userData.bm.visible=false;}if(!duel||!play)cross.visible=false;
  // 粒子
  for(let i=0;i<PN;i++){const d=pd[i];if(d.l<=0){ps[i]=0;continue;}d.l-=dt;d.vy-=d.g*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;if(d.y<.05){d.y=.05;d.vy*=-.4;d.vx*=.7;d.vz*=.7;}pp[i*3]=d.x;pp[i*3+1]=d.y;pp[i*3+2]=d.z;const f=Math.max(0,d.l/d.m);pc[i*3]=d.c.r*f;pc[i*3+1]=d.c.g*f;pc[i*3+2]=d.c.b*f;ps[i]=d.s;}
  for(const k in pg.attributes)pg.attributes[k].needsUpdate=true;
  smk.forEach(s=>{const u=s.userData;if(u.l<=0){s.visible=false;return;}u.l-=dt;const f=u.l/u.m;s.position.y+=u.vy*dt;s.position.x+=(u.vx+S.storm*3)*dt;s.scale.setScalar(u.s*(1+2.6*(1-f)));s.material.opacity=.5*f;});
  rings.forEach(m=>{const u=m.userData;if(u.l<=0){m.visible=false;return;}u.l-=dt;const f=1-u.l/u.m;m.scale.setScalar(.6+u.s*f);m.material.opacity=1-f;});
  cd.forEach((d,i)=>{if(d.l>0){d.l-=dt;d.vy-=34*dt;d.x+=d.vx*dt;d.y+=d.vy*dt;d.z+=d.vz*dt;d.r+=d.w*dt;if(d.y<.2){d.y=.2;d.vy*=-.45;}O.position.set(d.x,d.y,d.z);O.rotation.set(d.r,d.r*.7,0);O.scale.setScalar(Math.min(1,d.l*3));}else{O.position.set(0,-9,0);O.scale.setScalar(0);}O.updateMatrix();coin.setMatrixAt(i,O.matrix);});coin.instanceMatrix.needsUpdate=true;
  if(S.storm>.3&&Math.random()<dt*30)spark(rn(-9,9),rn(.5,4),rn(-20,14),1,'#e8a860',12,.3,1.1,0,.1);if(S.storm>.5&&Math.random()<dt*.35)S.bolt=1;S.bolt=Math.max(0,S.bolt-dt*3.5);
  // 氣氛
  const inp=play&&!(g.chWait>0);const nT=inp&&g.ch===6?1:0,sT=inp&&g.ch===5?1:0;S.night+=(nT-S.night)*Math.min(1,dt*1.5);S.storm+=(sT-S.storm)*Math.min(1,dt*1.5);S.flash=Math.max(0,S.flash-dt*3);S.cele=Math.max(0,S.cele-dt);
  const dim=1-.93*S.night-.45*S.storm;tint.set(0xffffff).lerp(S.cc,.34);sun.color.copy(base.sun).multiply(tint);sun.intensity=2.5*dim+S.flash*1.6+S.bolt*5;hemi.color.copy(base.hemi).multiply(tint);if(S.night>.01)hemi.color.lerp(C(0x3a58ff),S.night*.92);hemi.intensity=1.05*(1-.72*S.night-.2*S.storm)+S.flash*1.2+S.bolt*2;sc.environmentIntensity=.75*(1-.62*S.night)+S.bolt*.6;sc.backgroundIntensity=1+S.flash;
  pls[0].intensity=30+90*Math.max(...g.bumpers.map(b=>b.t));pls[0].color.copy(S.cc);pls[1].intensity=16+(lit.mine?22*p1:0);pls[2].intensity=8+(lit.saloon?22*p1:0);pls[3].intensity=S.night*20+(lit.train?7*p1:0);pls[4].intensity=14+Math.max(0,g.slings[0].t)*60;pls[5].intensity=14+Math.max(0,g.slings[1].t)*60;
  ballMat.uniforms.tint.value.copy(tint).multiplyScalar(Math.max(.3,dim)+S.flash*.5);sc.userData.back.material.color.set(0xd8d0c8).multiply(tint).multiplyScalar(Math.max(.35,dim)+S.flash);
  // 鏡頭
  doFit();let bb=null;for(const b of g.balls)if(b.mode!=='gone'&&(!bb||b.y>bb.y))bb=b;const by=bb?bb.y:20,bx=bb?bb.x:0;const kf=snap?1:Math.min(1,dt*2.2);S.by+=((bb?by:20)-S.by)*kf;S.bx+=(bx-S.bx)*kf;
  let d=fit.d,tz=fit.tz,tx=.8,pit=fit.pit;
  if(view===1&&play){const u=Math.min(1,Math.max(0,(S.by-6)/26));d*=.74;tz=fit.tz+(-4.2+8.6*u);tx=.8+(S.bx-.8)*.18;}
  else if(view===2&&play){pit=1.32;d*=1.27;tz-=1.2;}
  else if(play){tz+=(S.by-20)*.02;tx+=(S.bx)*.02;}
  if(att){const a=Math.sin(tm*.22)*.42;d*=.9+.1*Math.sin(tm*.17);cp0.lerp(V(.8+Math.sin(a)*d*.62,Math.sin(pit*.86)*d,tz+Math.cos(pit*.86)*d*Math.cos(a)),snap?1:Math.min(1,dt*1.2));ct0.lerp(V(.8,1,tz),snap?1:Math.min(1,dt*1.2));}
  else{const k=snap?1:Math.min(1,dt*(3.2));cp0.lerp(V(tx,Math.sin(pit)*d,tz+Math.cos(pit)*d),k);ct0.lerp(V(tx,0,tz),k);}
  S.shake*=Math.exp(-dt*7);const sh=S.shake;cam.position.copy(cp0);cam.position.x+=Math.sin(tm*47)*sh;cam.position.y+=Math.sin(tm*39+1)*sh;cam.lookAt(ct0.x+Math.sin(tm*47)*sh*.6,ct0.y,ct0.z);
 };
 api.render=()=>cp.render(sc,cam);return api;}
