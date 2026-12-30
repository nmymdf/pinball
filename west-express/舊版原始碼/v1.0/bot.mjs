import {createGame,DIFF} from './game.js';
import {FLIP,SHOTS} from './layout.js';
const N=+process.argv[2]||6,dk=process.argv[3]||'easy',jit=+(process.argv[4]||.035);
const MISS=+(process.argv[6]||.12);const C={},stuck={};let T=0,sc=[],cl=[],ts=[],ballT=[];
for(let n=0;n<N;n++){const g=createGame(dk);g.start(dk,+(process.argv[5]||0));let t=0,hold=[0,0],cd=[0,0],trig=[0,0],bt=0;
 while(g.state!=='over'&&t<900){const dt=1/120;t+=dt;bt+=dt;
  if(g.state==='launch'){g.charging=true;if(g.charge>.55+Math.random()*.3)g.plunge();}
  g.flips.forEach((f,i)=>{cd[i]-=dt;if(hold[i]>0){hold[i]-=dt;if(hold[i]<=0){g.flip(i,false);cd[i]=.12;}return;}
   for(const b of g.balls){if(b.mode!=='field'||b.vy<-10)continue;const d=(b.x-f.px)*-f.s;const yy=f.py+Math.sin(f.a)*d-b.y;
    if(d>.9&&d<f.len+.3&&yy<1.6+Math.max(0,b.vy)*.02&&yy>-.6&&cd[i]<=0){if(!trig[i])trig[i]=t+Math.random()*jit+(b.vy<12?Math.random()*.12:0);if(t>=trig[i]){trig[i]=0;if(Math.random()<MISS)cd[i]=.5;else{g.flip(i,true);hold[i]=.18;}}}}});
  for(const e of g.update(dt)){const k=e.t==='shot'?'S:'+e.k:e.t;C[k]=(C[k]||0)+1;if(e.t==='unstick'){const q=`${e.x.toFixed(0)},${e.y.toFixed(0)}`;stuck[q]=(stuck[q]||0)+1;}if(e.t==='ball'||e.t==='over'){ballT.push(bt);bt=0;}if(e.t==='clear')C['clear'+(e.i+1)]=(C['clear'+(e.i+1)]||0)+1;}
  for(const b of g.balls)if(!isFinite(b.x)||b.x<-9.6||b.x>11.3||b.y<-.5){console.log('OUT',b);process.exit(1);}
 }T+=t;sc.push(g.score);cl.push(g.cleared);ts.push(t|0);}
console.log('秒',ts.join(' '),'\n分',sc.join(' '),'\n過關',cl.join(' '));
console.log(Object.entries(C).sort().map(([k,v])=>k+':'+(v/N).toFixed(1)).join('  '));console.log('stuck',stuck);
