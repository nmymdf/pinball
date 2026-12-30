import {createGame} from './game.bundle.mjs';import {U,F} from './geo.b.mjs';import fs from 'fs';
const out=[],pop={};for(let n=0;n<14;n++){const g=createGame('easy');g.start('easy',0);let t=0,hold=[0,0],cd=[0,0];const dt=1/240,last=new Map();
while(g.state!=='over'&&t<400){t+=dt;if(g.state==='launch'){g.charging=true;if(g.charge>.3+Math.random()*.6)g.plunge();}
g.flips.forEach((f,i)=>{cd[i]-=dt;if(hold[i]>0){hold[i]-=dt;if(hold[i]<=0){g.flip(i,false);cd[i]=.12;}return;}for(const b of g.balls){if(b.mode!=='field'||b.vy<-10)continue;const d=(b.x-f.px)*-f.s,yy=f.py+Math.sin(f.a)*d-b.y;if(d>.9&&d<f.len+.3&&yy<1.7+Math.max(0,b.vy)*.02&&yy>-.6&&cd[i]<=0&&Math.random()<.2){if(Math.random()<.1)cd[i]=.5;else{g.flip(i,true);hold[i]=.18;}}}});
g.update(dt);for(const b of g.balls){if(b.mode==='field'){const[u,v]=U(b.x,b.y);out.push(u|0,F(v)|0);}const p=last.get(b.id);const m=b.mode+(b.rk&&b.mode==='ride'?':'+b.rk:'');if(p&&p!==m){const k=p+'→'+m;pop[k]=(pop[k]||0)+1;}last.set(b.id,m);}}}
fs.writeFileSync('tr.bin',Buffer.from(new Int16Array(out).buffer));console.log(pop);
