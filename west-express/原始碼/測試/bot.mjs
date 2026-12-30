import {createGame} from './game.bundle.mjs';
const N=+process.argv[2]||6,dk=process.argv[3]||'easy',jit=+(process.argv[4]||.09),MISS=+(process.argv[6]||.18);const C={},st={};let sc=[],cl=[],ts=[];
for(let n=0;n<N;n++){const g=createGame(dk);g.start(dk,+(process.argv[5]||0));let t=0,hold=[0,0],cd=[0,0],tr=[0,0];const dt=1/120;
 while(g.state!=='over'&&t<900){t+=dt;if(g.state==='launch'){g.charging=true;if(g.charge>.3+Math.random()*.6)g.plunge();}
  g.flips.forEach((f,i)=>{cd[i]-=dt;if(hold[i]>0){hold[i]-=dt;if(hold[i]<=0){g.flip(i,false);cd[i]=.12;}return;}for(const b of g.balls){if(b.mode!=='field'||b.vy<-10)continue;const d=(b.x-f.px)*-f.s,yy=f.py+Math.sin(f.a)*d-b.y;if(d>.9&&d<f.len+.3&&yy<1.7+Math.max(0,b.vy)*.02&&yy>-.6&&cd[i]<=0){if(!tr[i])tr[i]=t+Math.random()*jit+(b.vy<10?Math.random()*.15:0);if(t>=tr[i]){tr[i]=0;if(Math.random()<MISS)cd[i]=.5;else{g.flip(i,true);hold[i]=.18;}}}}});
  for(const e of g.update(dt)){const k=e.t==='shot'?'S:'+e.k:e.t==='ride'?'r_'+e.k:e.t==='clear'?'CLR'+(e.m+1):e.t;C[k]=(C[k]||0)+1;if(e.t==='unstick'){const q=e.x.toFixed(0)+','+e.y.toFixed(0);st[q]=(st[q]||0)+1;}}
  for(const b of g.balls)if(!isFinite(b.x)||Math.abs(b.x)>12||b.y<0&&b.mode==='field'){console.log('OUT',b.mode,b.x,b.y);process.exit(1);}
 }sc.push(g.score);cl.push(g.clr);ts.push(t|0);}
console.log('秒',ts.join(' '),' 分',sc.join(' '),' 過關',cl.join(' '));console.log(Object.entries(C).sort().map(([k,v])=>k+':'+(v/N).toFixed(1)).join('  '));console.log('stuck',st);
