// 全部即時合成,不用任何外部音檔
export function createAudio(){
 let ac,out,mus,sfx,rev,on=true,mon=true,mode='attract',next=0,step=0,timer=0;const kc=new Map();
 const init=()=>{if(ac){if(ac.state==='suspended')ac.resume();return;}try{ac=new(window.AudioContext||window.webkitAudioContext)();}catch(e){return;}
  const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=5;c.connect(ac.destination);out=ac.createGain();out.gain.value=.85;out.connect(c);mus=ac.createGain();mus.gain.value=mon?.42:0;mus.connect(out);sfx=ac.createGain();sfx.gain.value=on?.9:0;sfx.connect(out);
  rev=ac.createConvolver();const n=ac.sampleRate*1.6|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.2);}rev.buffer=b;const rg=ac.createGain();rg.gain.value=.3;rev.connect(rg);rg.connect(out);next=ac.currentTime+.1;timer=setInterval(tick,40);};
 const env=(t,a,d,v)=>{const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g;};
 const osc=(f,t,d,ty,v,f2,dst=sfx,a=.003)=>{const o=ac.createOscillator();o.type=ty;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);const g=env(t,a,d,v);o.connect(g);g.connect(dst);o.start(t);o.stop(t+d+a+.05);return g;};
 let nb;const noi=(t,d,v,f,q=1,ty='bandpass',dst=sfx,f2)=>{if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}const s=ac.createBufferSource();s.buffer=nb;s.loop=true;const b=ac.createBiquadFilter();b.type=ty;b.frequency.setValueAtTime(f,t);if(f2)b.frequency.exponentialRampToValueAtTime(f2,t+d);b.Q.value=q;const g=env(t,.002,d,v);s.connect(b);b.connect(g);g.connect(dst);s.start(t,Math.random()*.5);s.stop(t+d+.05);return g;};
 // 撥弦(Karplus-Strong)
 const pluck=(m,t,v,br=.5,dst=mus,len=1.5)=>{const k=m+'_'+br;let b=kc.get(k);if(!b){const sr=ac.sampleRate,f=440*Math.pow(2,(m-69)/12),n=Math.round(sr/f),N=sr*1.6|0;b=ac.createBuffer(1,N,sr);const d=b.getChannelData(0),r=new Float32Array(n);let l=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;l=l+(w-l)*(.25+.7*br);r[i]=l;}for(let i=0;i<N;i++){const a=r[i%n],c=r[(i+1)%n];r[i%n]=(a*.5+c*.5)*.9965;d[i]=a*Math.min(1,(N-i)/4000);}kc.set(k,b);}
  const s=ac.createBufferSource();s.buffer=b;const g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.setTargetAtTime(.0001,t+len*.6,.15);s.connect(g);g.connect(dst);g.connect(rev);s.start(t);s.stop(t+1.6);};
 const whistle=(m,t,d,v)=>{const f=440*Math.pow(2,(m-69)/12),o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f*.97,t);o.frequency.linearRampToValueAtTime(f,t+.05);l.frequency.value=5.6;lg.gain.value=f*.011;l.connect(lg);lg.connect(o.frequency);const g=ac.createGain();g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.05);g.gain.setValueAtTime(v,t+d*.75);g.gain.linearRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(mus);g.connect(rev);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05);};
 // 原創旋律,A 小調。每小節 16 格;[格,音,長度]
 const CH=[[45,57,60,64],[45,57,60,64],[41,57,60,65],[43,55,59,62],[45,57,60,64],[48,55,60,64],[43,55,59,62],[40,56,59,64]];
 const ME=[[[0,76,4],[4,81,6],[10,79,2],[12,76,4]],[[0,74,2],[2,76,2],[4,72,8]],[[0,77,4],[4,81,4],[8,79,4],[12,77,4]],[[0,74,10],[12,71,2],[14,72,2]],[[0,76,4],[4,81,6],[10,84,2],[12,83,4]],[[0,79,6],[6,76,2],[8,72,8]],[[0,74,4],[4,77,4],[8,76,4],[12,74,4]],[[0,71,6],[6,68,2],[8,76,8]]];
 const BPM={attract:96,main:126,duel:104,storm:138,night:112,multi:150,over:88};
 function tick(){if(!ac||ac.state!=='running')return;if(next<ac.currentTime-.3)next=ac.currentTime+.05;while(next<ac.currentTime+.16){play(step,next);next+=60/(BPM[mode]||126)/4;step=(step+1)%256;}}
 function play(s,t){if(!mon)return;const bar=(s>>4)%8,i=s&15,c=CH[bar],sec=(s>>7)&1,m=mode;
  if(m==='attract'||m==='over'){if(i%4===0)pluck(c[(i/4)%4===0?0:1+(i/4)%3],t,.34,.35);if(i===6||i===14)pluck(c[3]+12,t,.14,.3);for(const n of ME[bar])if(n[0]===i)whistle(n[1],t,n[2]*.15,.055);return;}
  const hot=m==='multi'||m==='storm';
  // 低音 + 馬蹄節奏
  if(i%8===0||i%8===6||(hot&&i%4===2))pluck(c[0]-(i===8?5:0),t,.62,.22);
  if(m!=='duel'){if(i%4===0||i%4===3||i%4===2)noi(t,.035,i%4===0?.20:.1,i%4===0?900:1500,6,'bandpass',mus);}else if(i===0||i===3||i===8)noi(t,.05,.2,700,8,'bandpass',mus);
  if(i===0||i===8||(hot&&(i===6||i===10)))osc(120,t,.16,'sine',.5,42,mus);if((i===4||i===12)&&m!=='night'&&m!=='duel'){noi(t,.13,.22,1900,.7,'bandpass',mus);osc(190,t,.08,'triangle',.18,120,mus);}
  if(hot||sec)if(i%2===0)noi(t,.03,.07,7800,1,'highpass',mus);
  if(i%4===2||(hot&&i%4===3))for(let k=1;k<4;k++)pluck(c[k],t+k*.007,.17,.6,mus,.35);
  if(m==='duel'){if(i===0&&bar%2===0)whistle(ME[bar][0][1],t,1.5,.09);if(i===10&&bar%2)pluck(ME[bar][0][1],t,.3,.8);return;}
  for(const n of ME[bar])if(n[0]===i){if(sec&&m!=='night'){whistle(n[1],t,n[2]*60/BPM[m]/4*.95,.1);if(hot)pluck(n[1]-12,t,.3,.85);}else{pluck(n[1]-(m==='night'?12:0),t,.4,.85);if(hot)pluck(n[1]+12,t,.12,.9);}}
  if(m==='night'&&i%2===0)pluck(c[1+(i/2)%3]+12,t,.09,.4);}
 const f={
  flip(){const t=ac.currentTime;noi(t,.03,.5,1400,1.2);osc(150,t,.05,'square',.2,70);noi(t,.02,.25,4200,2);},
  flipHit(v){const t=ac.currentTime;noi(t,.025,Math.min(.45,v*.006),2300,1.4);osc(260,t,.04,'triangle',Math.min(.3,v*.004),150);},
  wall(v){const t=ac.currentTime;noi(t,.03,Math.min(.35,v*.005),3200,2.5);},post(v){osc(330,ac.currentTime,.07,'triangle',Math.min(.3,v*.006),190);},clack(){const t=ac.currentTime;osc(2600,t,.03,'sine',.3,2100);noi(t,.015,.3,5000,3);},
  bump(i){const t=ac.currentTime,b=[523,659,784][i];osc(110,t,.13,'sine',.75,48);noi(t,.05,.45,1700,1);osc(b*2,t,.5,'sine',.2,b*1.99);osc(b*5.4,t,.22,'sine',.07);},
  sling(){const t=ac.currentTime;noi(t,.05,.5,1100,1);osc(210,t,.09,'square',.22,90);},
  drop(){const t=ac.currentTime;noi(t,.07,.6,850,1.2);osc(170,t,.12,'square',.25,60);osc(1568,t+.03,.3,'sine',.16);},tnt(){const t=ac.currentTime;osc(880,t,.12,'square',.16,440);noi(t,.18,.3,3000,.8);},
  spin(){const t=ac.currentTime;osc(1900,t,.03,'square',.06,1500);noi(t,.015,.16,4800,4);},lane(){const t=ac.currentTime;[988,1319].forEach((q,i)=>osc(q,t+i*.06,.28,'sine',.18));},side(){osc(740,ac.currentTime,.14,'triangle',.2,990);},
  rampIn(){const t=ac.currentTime;noi(t,.55,.22,500,1.6,'bandpass',sfx,2600);osc(220,t,.5,'sawtooth',.07,880);},rampOut(){const t=ac.currentTime;noi(t,.1,.3,2100,2);osc(420,t,.1,'triangle',.2,240);},
  shot(n=1){const t=ac.currentTime,b=523*Math.pow(2,Math.min(n-1,7)/6);[1,1.25,1.5,2].forEach((q,i)=>{osc(b*q,t+i*.055,.35,'triangle',.17).connect(rev);});},
  hole(){const t=ac.currentTime;osc(300,t,.35,'sine',.4,70);noi(t,.12,.35,500,1);},eject(){const t=ac.currentTime;osc(90,t,.12,'square',.4,220);noi(t,.08,.5,900,1);},
  launch(){const t=ac.currentTime;noi(t,.5,.4,350,1,'bandpass',sfx,2400);osc(80,t,.18,'sine',.7,200);},
  kick(){const t=ac.currentTime;osc(70,t,.22,'square',.5,260);noi(t,.15,.5,1200,1);[784,1047].forEach((q,i)=>osc(q,t+.08+i*.08,.3,'triangle',.2));},
  trainHit(){const t=ac.currentTime;for(const q of[310,467,713,1130,1740])osc(q,t,.9,'sine',.13).connect(rev);noi(t,.09,.6,1300,1);osc(90,t,.2,'sine',.6,45);},
  horn(){const t=ac.currentTime;for(const q of[311,370,466,554])for(const[a,d]of[[0,.35],[.45,1.1]]){const g=osc(q,t+a,d,'sawtooth',.07,q*.985,sfx,.06);g.connect(rev);}noi(t,.35,.12,2600,.6);noi(t+.45,1.1,.12,2600,.6);},
  steam(){noi(ac.currentTime,.9,.3,4200,.5,'highpass');},gun(){const t=ac.currentTime;noi(t,.35,1,1400,.4,'lowpass').connect(rev);osc(160,t,.15,'square',.5,40);osc(2400,t+.04,.5,'sine',.06,900);},
  boom(){const t=ac.currentTime;noi(t,1.6,1,900,.3,'lowpass',sfx,70).connect(rev);osc(95,t,1.1,'sine',1,24);},thunder(){noi(ac.currentTime,1.8,.55,260,.4,'lowpass',sfx,60);},
  prog(){const t=ac.currentTime;[659,988].forEach((q,i)=>osc(q,t+i*.07,.35,'triangle',.22));},
  jackpot(){const t=ac.currentTime;[523,659,784,1047,1319,1568,2093].forEach((q,i)=>{const g=osc(q,t+i*.06,.6,'triangle',.24);g.connect(rev);osc(q*1.005,t+i*.06,.5,'sawtooth',.05);});noi(t,.6,.2,6500,.6,'highpass');},
  clear(){const t=ac.currentTime;[[0,523],[.14,523],[.28,523],[.42,784],[.75,698],[.9,659],[1.05,784],[1.35,1047]].forEach(([a,q])=>[1,1.26,1.5].forEach(k=>osc(q*k,t+a,.42,'sawtooth',.075,0,sfx,.012).connect(rev)));},
  chapter(){const t=ac.currentTime;[196,294,392,587].forEach((q,i)=>osc(q,t+i*.09,.7,'sawtooth',.09,0,sfx,.02).connect(rev));},
  drain(){const t=ac.currentTime;[392,330,262,196].forEach((q,i)=>osc(q,t+i*.15,.3,'triangle',.25,q*.94));},saved(){const t=ac.currentTime;[523,784,1047].forEach((q,i)=>osc(q,t+i*.09,.3,'square',.09));},coin(){const t=ac.currentTime;osc(1976,t,.08,'square',.07);osc(2637,t+.07,.35,'square',.07);},
  extra(){const t=ac.currentTime;[784,988,1175,1568,1175,1568].forEach((q,i)=>osc(q,t+i*.09,.3,'square',.08).connect(rev));},tick(){osc(1200,ac.currentTime,.03,'square',.05);}};
 return{init,mode(m){if(m!==mode){mode=m;if(m!=='attract')step=0;}},p(n,...a){if(!ac||!on||ac.state!=='running')return;try{f[n]&&f[n](...a);}catch(e){}},
  setS(v){on=v;if(sfx)sfx.gain.value=v?.9:0;},setM(v){mon=v;if(mus)mus.gain.value=v?.42:0;},suspend(){ac&&ac.suspend();},resume(){ac&&ac.resume();}};}
