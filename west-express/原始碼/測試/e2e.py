import glob,os,asyncio
D=os.path.dirname(os.path.abspath(__file__))+'/../..'
HTML='file://'+max(glob.glob(D+'/West-Express-3D-v*.html'),key=os.path.getmtime)  # 測最新一版
from playwright.async_api import async_playwright
BOT="""(ch)=>{const g=__g;let hold=[0,0],cd=[0,0],n=0,last=0,max=0;const seen={};
 while(g.state!=='over'&&n<60*1500){n++;if(g.state==='launch'){g.charging=true;if(g.charge>.6)g.plunge();}
 g.flips.forEach((f,i)=>{cd[i]--;if(hold[i]>0){if(--hold[i]<=0){g.flip(i,false);cd[i]=8;}return;}for(const b of g.balls){if(b.mode!=='field'||b.vy<-10)continue;const d=(b.x-f.px)*-f.s,yy=f.py+Math.sin(f.a)*d-b.y;if(d>.9&&d<f.len+.3&&yy<1.6+Math.max(0,b.vy)*.02&&yy>-.6&&cd[i]<=0&&Math.random()<.4){if(Math.random()<.15)cd[i]=30;else{g.flip(i,true);hold[i]=11;}}}});
 __step(1);seen[g.m]=1;}return JSON.stringify({st:g.state,score:g.score,sec:n/60|0,ch:Object.keys(seen).join(),cl:g.clr})}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    errs=[]
    for touch in(0,1):
        c=await b.new_context(viewport={'width':1180,'height':820},has_touch=bool(touch),is_mobile=bool(touch));g=await c.new_page();g.on('pageerror',lambda e:errs.append(str(e)[:300]));g.on('console',lambda x:errs.append(x.text[:200]) if x.type=='error' else None)
        await g.goto(HTML+'?low');await g.wait_for_function('window.__ready')
        st=lambda:g.evaluate("JSON.stringify({s:__g.state,m:__g.balls.map(b=>b.mode),f:__g.flips.map(f=>f.on),c:+__g.charge.toFixed(2)})")
        if touch:
            await g.tap('#go');await g.wait_for_timeout(800);T=lambda s,t,i,x=0:g.evaluate(f"document.querySelector('{s}').dispatchEvent(new PointerEvent('{t}',{{pointerId:{i},pointerType:'touch',bubbles:true,cancelable:true,clientX:{x},clientY:500}}))")
            await T('#lb','pointerdown',1);await g.wait_for_timeout(1500);print('按住',await st());await T('#lb','pointerup',1);await g.wait_for_timeout(500);print('放開',await st())
            await T('#c','pointerdown',2,100);await T('#c','pointerdown',3,1000);print('兩邊同按',await st());await T('#c','pointerup',2,100);print('放左',await st());await T('#c','pointerup',3);print('全放',await st())
        else:
            await g.keyboard.press('Enter');await g.wait_for_timeout(500);await g.keyboard.down('Space');await g.wait_for_timeout(1500);print('按空白',await st());await g.keyboard.up('Space');await g.wait_for_timeout(400);print('放開',await st())
            await g.keyboard.down('z');await g.keyboard.down('/');print('Z+/',await st());await g.keyboard.up('z');await g.keyboard.up('/')
            for k in 'ashiftdvm':
                if len(k)==1:await g.keyboard.press(k)
            await g.keyboard.press('Shift');await g.keyboard.press('Escape');print('暫停',await g.evaluate("getComputedStyle(document.getElementById('pz')).display"));await g.keyboard.press('Enter');print('續',await g.evaluate("getComputedStyle(document.getElementById('pz')).display"))
        await c.close()
    g=await b.new_page(viewport={'width':1600,'height':900});g.on('pageerror',lambda e:errs.append(str(e)[:300]));await g.goto(HTML+'?manual');await g.wait_for_function('window.__ready')
    for d in('easy','normal','hard'):
        await g.evaluate("d=>{document.querySelector(`#diff [data-d=${d}]`).click();(document.getElementById('end').matches('.on')?document.getElementById('home'):0)?.click?.();document.getElementById('go').click()}",d);print(d,await g.evaluate(BOT));await g.wait_for_timeout(1100)
        if d=='easy':
            await g.evaluate('__step(30);__frame()');await g.screenshot(path='e1.png');await g.evaluate("document.getElementById('home').click();__step(200);__frame()");await g.screenshot(path='e2.png')
        else:await g.evaluate("document.getElementById('home').click()")
    print('錯誤',errs);await b.close()
asyncio.run(m())
