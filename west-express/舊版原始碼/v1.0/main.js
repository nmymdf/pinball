import {createGame,CHAPTERS,DIFF} from './game.js';
import {createScene} from './scene.js';
import {createAudio} from './audio.js';
import {SHOTS} from './layout.js';
import * as THREE from 'three';
const VER='v1.0',Q=new URLSearchParams(location.search),$=i=>document.getElementById(i),Z=y=>y-21;
const LS={g(k,d){try{const v=localStorage.getItem('we1_'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},s(k,v){try{localStorage.setItem('we1_'+k,JSON.stringify(v));}catch(e){}}};
const TOUCH=Q.has('touch')||(matchMedia('(pointer:coarse)').matches&&navigator.maxTouchPoints>0);if(TOUCH)document.body.classList.add('touch');
const RANK=['菜鳥牛仔','賞金獵人','追風騎士','淘金老手','快槍手','爆破專家','風暴遊俠','暗夜俠盜','傳奇大盜'];
let diff=LS.g('diff','easy'),view=LS.g('view',0),sOn=LS.g('snd',true),mOn=LS.g('mus',true),best=LS.g('best',0),reach=LS.g('reach',0),chSel=0,paused=false;
const au=createAudio();au.setS(sOn);au.setM(mOn);
const VN=['經典視角','跟著球跑','正上方'];
Promise.all([document.fonts.load('40px Rye'),document.fonts.load('900 40px WE','作者酒館')]).catch(()=>{}).then(boot);
function boot(){
 const g=createGame(diff),V=createScene($('c'),g,{ver:VER,view,back:window.__A.back,rl:window.__A.rl,rr:window.__A.rr,flen:3.1,low:Q.has('low')});window.__g=g;window.__v=V;
 /* 畫質自動調整 */
 let dpr=Math.min(devicePixelRatio||1,TOUCH?1.5:1.6),q=0,fa=0,fn=0;const rs=()=>V.resize(innerWidth,innerHeight);V.setRatio(Q.has('low')?.6:dpr);addEventListener('resize',rs);rs();
 function quality(dt){fa+=dt;fn++;if(fa<2)return;const f=fn/fa;fa=fn=0;if(document.hidden||f>47||q>3)return;q++;if(q===1)V.setRatio(dpr=Math.max(1,dpr*.8));else if(q===2)V.setRatio(dpr=Math.max(.8,dpr*.8));else if(q===3)V.rd.shadowMap.autoUpdate=false;else V.bloom.enabled=false;}
 /* 大字訊息 */
 const mq=[];let mt=0;const msg=(a,s,c,big)=>{if(mq.length>2)mq.shift();mq.push({a,s,c,big});if(mt>.7)mt=.7;};
 const showMsg=dt=>{mt-=dt;if(mt>0)return;const m=mq.shift(),e=$('msg');if(!m){e.className='';return;}mt=m.big?1.9:1.45;e.className='';void e.offsetWidth;e.innerHTML='<b></b><i></i>';e.firstChild.textContent=m.a;e.lastChild.textContent=m.s||'';e.style.setProperty('--c',m.c||'#ffd75e');e.className='on'+(m.big?' big':'');};
 const pops=Array.from({length:8},()=>{const d=document.createElement('div');d.className='pop';$('ui').append(d);return d;});let pi=0;
 const pop=(t,x,y,z,c)=>{const p=V.project(x,y,z),d=pops[pi];pi=(pi+1)%8;d.textContent=t;d.style.cssText=`left:${p[0]}px;top:${p[1]}px;color:${c}`;d.className='pop';void d.offsetWidth;d.className='pop go';};
 const VAL={drops:2000,lramp:6000,rramp:6000,lorbit:4000,rorbit:4000,mine:8000,saloon:8000,train:5000,tntL:2500,tntR:2500};
 let lastProg='',hot=0;
 const S=V.S;function music(){const p=g.state==='play'||g.state==='launch';au.mode(!p?(g.state==='over'?'over':'attract'):g.mb||g.ch===7?'multi':g.ch===3&&g.pr.go?'duel':g.ch===5?'storm':g.ch===6?'night':'main');}
 const wx=b=>BP[b.i];const BP=[[-2.7,8.7],[2.7,8.7],[0,11]];
 const H={
  flip(){au.p('flip');},flipHit(e){if(e.v>16)au.p('flipHit',e.v);},wall(e){au.p('wall',e.v);if(e.v>55)V.spark(e.x,.6,Z(e.y),4,'#ffd9a0',7,.22,.3);},post(e){au.p('post',e.v);},clack(){au.p('clack');},
  bump(e){au.p('bump',e.i);const c=['#ff4a2a','#4a9aff','#ffc23a'][e.i];V.ring(e.x,Z(e.y),c,2.6,.5);V.spark(e.x,1.3,Z(e.y),9,c,11,.35,.45);S.shake=Math.min(.12,S.shake+.035);},
  nug(e){V.coins(e.x,1.5,Z(e.y),3);au.p('coin');},sling(e){au.p('sling');S.shake=Math.min(.1,S.shake+.03);V.spark(e.i?4.7:-4.7,.7,Z(30.5),6,'#ff8a4a',9,.3,.35);},
  spin(){au.p('spin');},lane(e){au.p('lane');V.L['lane'+e.i].t=1.2;V.ring([-2.13,0,2.13][e.i],Z(5.4),'#6affb0',1.6);},side(e){au.p('side');V.L['side'+e.i].t=1.4;},
  rampIn(){au.p('rampIn');},rampOut(e){au.p('rampOut');},land(){au.p('wall',30);},
  shot(e){const k=e.k,s=SHOTS[k];if(k==='drops')au.p('drop');else if(k==='tntL'||k==='tntR')au.p('tnt');else if(k!=='train')au.p('shot',g.combo||1);V.ring(s.ax,Z(s.ay),s.c,2.6,.3);V.spark(s.ax,.8,Z(s.ay)+.3,12,s.c,12,.38,.6);if(V.L['s_'+k])V.L['s_'+k].t=1.5;S.flash=Math.min(1,S.flash+.12);S.shake=Math.min(.12,S.shake+.02);pop('+'+(VAL[k]*(k.length>4&&k!=='drops'&&k!=='train'&&k!=='saloon'&&!k.startsWith('tnt')?g.combo||1:1)*(g.x2>0?2:1)*(1+g.loop)).toLocaleString(),s.ax,2.4,Z(s.ay),s.c);},
  hole(e){au.p('hole');},eject(){au.p('eject');S.shake+=.03;},kick(e){au.p('kick');msg('救球成功','','#7dff9a');V.spark(e.i?8.3:-8.3,.8,Z(36),22,'#7dff9a',16,.45,.7);},launch(){au.p('launch');S.shake+=.05;V.spark(9.95,.6,Z(37),14,'#ffc25a',12,.35,.5);},
  trainHit(e){au.p('trainHit');S.shake=.14;V.spark(0,1.6,Z(17),26,'#ffb04a',17,.42,.8);V.puff(0,2,Z(17),.9);},trainUp(){au.p('horn');au.p('steam');for(let i=0;i<9;i++)V.puff((Math.random()-.5)*2.6,.5,Z(16.8),1.0);},trainDown(){au.p('steam');for(let i=0;i<5;i++)V.puff((Math.random()-.5)*2.4,.4,Z(16.8),.8);},
  lock(){au.p('jackpot');S.flash=1;S.cele=1.2;},mb(){au.p('horn');S.cele=2.5;S.shake=.15;S.flash=1;V.coins(0,2,Z(16),24);},mbEnd(){},
  jackpot(e){au.p('jackpot');S.flash=1.3;S.cele=1.4;S.shake=.16;const s=SHOTS[e.k]||{ax:0,ay:16};V.coins(s.ax,1.5,Z(s.ay),20);V.spark(s.ax,1.2,Z(s.ay),50,'#ffe07a',22,.5,1.1);V.ring(s.ax,Z(s.ay),'#ffe07a',7,.2);},
  bank(){au.p('prog');},dropsUp(){},combo(){},prog(){au.p('prog');$('goal').classList.remove('hit');void $('goal').offsetWidth;$('goal').classList.add('hit');},
  outlaw(){},gun(e){au.p('gun');S.flash=.8;S.shake=.12;V.spark(e.x,1.3,Z(e.y),30,'#ff4a3a',19,.45,.7);V.puff(e.x,1.5,Z(e.y),1);msg('命中','','#ff6a5a');},
  boom(e){au.p('boom');S.flash=2;S.shake=.4;S.cele=2.5;for(let i=0;i<5;i++)setTimeout(()=>{const x=(Math.random()-.5)*12,y=6+Math.random()*16;V.spark(x,1.5,Z(y),60,i%2?'#ff7a2a':'#ffd34a',26,.7,1.3);V.ring(x,Z(y),'#ff9a3a',8,.3);for(let k=0;k<3;k++)V.puff(x+Math.random(),2,Z(y),1.8,0x6a5048);},i*170);},
  chapter(e){const c=CHAPTERS[e.i];S.cc=new THREE.Color(c.c);if(e.i)au.p('chapter');card(e.i);if(reach<e.i){reach=e.i;LS.s('reach',reach);}},
  clear(e){au.p('clear');S.cele=3.6;S.flash=1.2;const c=CHAPTERS[e.i];V.coins(0,3,Z(20),36);for(let i=0;i<6;i++)setTimeout(()=>V.spark((Math.random()-.5)*15,5+Math.random()*3,Z(6+Math.random()*18),44,['#ff5a3a','#ffd34a','#5ab4ff','#7dff9a','#ff6ad5'][i%5],17,.5,1.4,12,1),i*330);mq.length=0;mt=0;msg('第 '+(e.i+1)+' 關 完成',c.rw,'#ffe27a',1);if(e.i===7){reach=7;msg('傳奇大盜','整列火車都是你的','#ff8a5a',1);}},
  drain(){au.p('drain');},saved(){au.p('saved');S.flash=.5;},bonus(e){if(e.v)msg('本球獎勵','+'+e.v.toLocaleString(),'#ffd75e');},ball(e){if(!e.ex&&e.n>1)msg('第 '+e.n+' 球','','#fff0c0');else if(e.ex)au.p('extra');},skill(){au.p('jackpot');S.flash=.8;},bx(){au.p('prog');},start(){V.S.intro=1;},
  say(e){msg(e.a,e.s,e.c,e.big);},over(){au.p('clear');end();}};
 let cT=0;function card(i){const c=CHAPTERS[i];$('card').innerHTML='<u></u><b></b><i></i>';const k=$('card').children;k[0].textContent=(g.loop?'第 '+(g.loop+1)+' 輪　':'')+'第 '+(i+1)+' 關';k[1].textContent=c.n;k[2].textContent=c.s;$('card').className='on';cT=2.6;}
 function end(){const nb=g.score>best;if(nb){best=g.score;LS.s('best',best);}const r=Math.min(8,g.best||0);const old=LS.g('rank',0);if(r>old)LS.s('rank',r);
  $('et').textContent=nb?'新紀錄':'遊戲結束';$('es').textContent=g.score.toLocaleString();$('er').textContent=RANK[r];$('ed').textContent='過了 '+g.cleared+' 關　　最高分 '+best.toLocaleString();g.best=0;setTimeout(()=>{$('end').classList.add('on');},900);}
 /* 開始畫面 */
 function menu(){document.querySelectorAll('#diff button').forEach(b=>b.classList.toggle('sel',b.dataset.d===diff));$('chs').style.display=reach>0?'':'none';if(chSel>reach)chSel=reach;$('chn').textContent=chSel===0?'從第 1 關開始':'從第 '+(chSel+1)+' 關「'+CHAPTERS[chSel].n+'」開始';$('hs').textContent=best?'最高分 '+best.toLocaleString()+'　　稱號 '+RANK[LS.g('rank',0)]:'';}
 document.querySelectorAll('#diff button').forEach(b=>b.onclick=()=>{diff=b.dataset.d;LS.s('diff',diff);menu();});$('chl').onclick=()=>{chSel=Math.max(0,chSel-1);menu();};$('chr').onclick=()=>{chSel=Math.min(reach,chSel+1);menu();};
 function go(){au.init();$('menu').classList.remove('on');$('end').classList.remove('on');paused=false;$('pz').classList.remove('on');mq.length=0;mt=0;g.start(diff,chSel);V.S.cele=1.2;au.p('horn');}
 function home(){g.reset();$('end').classList.remove('on');$('pz').classList.remove('on');paused=false;$('menu').classList.add('on');menu();}
 $('go').onclick=go;$('again').onclick=go;$('home').onclick=home;$('quit').onclick=home;$('res').onclick=()=>pause(false);
 function pause(v){const p=g.state==='play'||g.state==='launch';if(v&&!p)return;paused=v;$('pz').classList.toggle('on',v);v?au.suspend():au.resume();}
 const tg=()=>{$('bs').textContent=sOn?'音效 開':'音效 關';$('bm').textContent=mOn?'音樂 開':'音樂 關';$('bv').textContent=VN[view];};
 $('bs').onclick=()=>{sOn=!sOn;LS.s('snd',sOn);au.setS(sOn);tg();};$('bm').onclick=()=>{mOn=!mOn;LS.s('mus',mOn);au.setM(mOn);tg();};$('bv').onclick=()=>{view=(view+1)%3;LS.s('view',view);V.setView(view);tg();};$('bp').onclick=()=>pause(!paused);
 document.querySelectorAll('button').forEach(b=>{b.addEventListener('pointerup',()=>b.blur());b.tabIndex=-1;});
 /* 操作 */
 const K={},KL=['KeyZ','ArrowLeft'],KR=['Slash','ArrowRight'],KP=['Space','ArrowDown'];const tch=new Map();let mL=0,mR=0;
 const flips=()=>{let l=KL.some(k=>K[k])||mL,r=KR.some(k=>K[k])||mR;for(const s of tch.values())s?r=1:l=1;g.flip(0,!!l&&!paused);g.flip(1,!!r&&!paused);};
 const chg=v=>{if(paused)return;const lane=g.balls.some(b=>b.mode==='lane'&&!b.auto);if(v&&lane){g.charging=true;g.charge=0;}else if(!v&&g.charging)g.plunge();};
 addEventListener('keydown',e=>{if(e.ctrlKey||e.altKey||e.metaKey)return;const c=e.code;if([...KL,...KR,...KP,'ArrowUp','Enter'].includes(c))e.preventDefault();if(e.repeat)return;au.init();K[c]=1;
  if(c==='Enter'||c==='NumpadEnter'||(c==='Space'&&g.state==='attract')){if(paused)pause(false);else if($('menu').matches('.on')||$('end').matches('.on'))go();return;}if(c==='Escape'||c==='KeyP'){pause(!paused);return;}if(KP.includes(c))chg(true);flips();});
 addEventListener('keyup',e=>{K[e.code]=0;if(KP.includes(e.code))chg(false);flips();});
 const clr=()=>{for(const k in K)K[k]=0;tch.clear();mL=mR=0;if(g.charging){g.charging=false;g.charge=0;}flips();};addEventListener('blur',clr);document.addEventListener('visibilitychange',()=>{if(document.hidden){clr();pause(true);}});
 const cv=$('c');cv.addEventListener('pointerdown',e=>{e.preventDefault();au.init();if(e.pointerType==='mouse'){if(e.button===2)mR=1;else if(e.clientX<innerWidth/2)mL=1;else mR=1;}else tch.set(e.pointerId,e.clientX>innerWidth/2);flips();});
 const up=e=>{if(e.pointerType==='mouse')mL=mR=0;else tch.delete(e.pointerId);flips();};addEventListener('pointerup',up);addEventListener('pointercancel',up);
 const lb=$('lb');lb.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();au.init();try{lb.setPointerCapture(e.pointerId);}catch(_){}chg(true);});for(const n of['pointerup','pointercancel'])lb.addEventListener(n,()=>chg(false));
 ['contextmenu','gesturestart','selectstart'].forEach(n=>document.addEventListener(n,e=>e.preventDefault()));
 /* HUD */
 let ds=0,uiT=0;const pips=$('chp');for(let i=0;i<8;i++)pips.append(document.createElement('s'));
 function hud(dt){const p=g.state==='play'||g.state==='launch';$('ui').className=p?'on':'';ds+=(g.score-ds)*Math.min(1,dt*9);if(g.score-ds<9)ds=g.score;$('sc').textContent=Math.round(ds).toLocaleString();uiT-=dt;if(uiT>0)return;uiT=.1;if(!p)return;
  $('bl').textContent='第 '+g.ball+' 球／共 '+g.D.balls+' 球'+(g.extra?'　＋'+g.extra:'');const tg=[];if(g.x2>0)tg.push('分數加倍 '+Math.ceil(g.x2)+' 秒');if(g.save>0&&g.state==='play')tg.push('救球 '+Math.ceil(g.save)+' 秒');if(g.bx>1)tg.push('獎勵 ×'+g.bx);if(g.mb)tg.push('三球齊發');$('tags').innerHTML=tg.map(t=>'<em>'+t+'</em>').join('');
  [...pips.children].forEach((s,i)=>s.className=i<g.ch?'d':i===g.ch?'c':'');$('cn').textContent='第 '+(g.ch+1)+' 關　'+CHAPTERS[g.ch].n;
  if(g.chWait>0){$('gt').textContent='過關了，準備下一關';$('gp').innerHTML='';}else{const q=g.goal();$('gt').textContent=q[0];const h=q[2]>1?Array.from({length:q[2]},(_,i)=>`<s class="${i<q[1]?'d':''}"></s>`).join(''):'';if($('gp').innerHTML!==h)$('gp').innerHTML=h;}
  $('tr').textContent=g.trainUp?'火車頭已升起，打進車底':g.mb?'坡道 JACKPOT 開放':g.ch===7||g.ch===6?'':'火車頭再撞 '+(3-g.th)+' 下就升起';
  const ln=g.balls.some(b=>b.mode==='lane'&&!b.auto);lb.style.display=ln&&TOUCH?'flex':'none';$('hint').style.display=ln&&!TOUCH?'block':'none';$('pw').style.display=g.charging?'block':'none';$('pb').style.height=(g.charge*100)+'%';}
 function step(dt){if(!paused){for(const e of g.update(dt))H[e.t]&&H[e.t](e);if(S.bolt>.98)au.p('thunder');}music();if(cT>0){cT-=dt;if(cT<=0)$('card').className='';}if(g.charging)$('pb').style.height=(g.charge*100)+'%';showMsg(dt);hud(dt);V.update(dt);}
 window.__step=(n,dt=1/60)=>{for(let i=0;i<n;i++)step(dt);};window.__frame=()=>{V.update(.0001,true);V.render();};
 menu();tg();$('menu').classList.add('on');$('load').remove();
 if(Q.has('manual')){window.__ready=true;return;}
 let last=0;const loop=t=>{requestAnimationFrame(loop);const dt=Math.min(.05,(t-last)/1000||.016);last=t;step(dt);V.render();if(t>4000)quality(dt);};requestAnimationFrame(loop);window.__ready=true;}
