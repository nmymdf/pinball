# v2.4:失去鍵盤就自動暫停、點一下繼續;F/J 和複合鍵擋板。python3 focus.py [拍圖資料夾]
import glob,os,asyncio,sys
D=os.path.dirname(os.path.abspath(__file__))+'/../..'
HTML='file://'+max(glob.glob(D+'/West-Express-3D-v*.html'),key=os.path.getmtime)
OUT=sys.argv[1] if len(sys.argv)>1 else None
from playwright.async_api import async_playwright
bad=[]
def ok(n,v):
    print('✓' if v else '✗',n)
    if not v:bad.append(n)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    async def run(w,h,touch,tag):
        c=await b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,device_scale_factor=1);g=await c.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:300]))
        await g.goto(HTML+('?manual&touch' if touch else '?manual'));await g.wait_for_function('window.__ready')
        E=g.evaluate;shown=lambda:E("document.getElementById('pz').matches('.on')");title=lambda:E("document.getElementById('pt').textContent+'|'+document.getElementById('res').textContent")
        flips=lambda:E("__g.flips.map(f=>!!f.on).join()");blur=lambda:E("dispatchEvent(new Event('blur'))")
        if OUT:await E('for(let i=0;i<60;i++){__step(1);__frame()}');await g.screenshot(path=f'{OUT}/{tag}-menu.png')
        await blur();ok(tag+' 主畫面失去鍵盤:不出現暫停',not await shown())
        await E("document.getElementById('go').click();__step(5)")
        if touch:
            await blur();ok(tag+' 只用觸控時 blur 不暫停',not await shown())
        else:
            for k,w in(('f','true,false'),('j','false,true'),('z','true,false'),('/','false,true'),('ArrowLeft','true,false'),('ArrowRight','false,true')):
                await g.keyboard.down(k);v=await flips();await g.keyboard.up(k);ok(f'{tag} {k} 擋板',v==w and await flips()=='false,false')
            for mod in('Control','Alt','Shift'):
                await g.keyboard.down(mod);await g.keyboard.down('z');v=await flips();await g.keyboard.up('z');await g.keyboard.up(mod);ok(f'{tag} {mod}+Z 還能打、不卡住',v=='true,false' and await flips()=='false,false')
            for k in('Alt','Tab','F10','F5'):
                await g.keyboard.press(k);ok(f'{tag} {k} 不離開遊戲',await E("__g.state")=='launch' and not await shown())
            await g.keyboard.down('Space');await E('__step(20)');await blur();ok(tag+' 拉彈簧時失去鍵盤:暫停、彈簧放鬆',await shown() and await E('!__g.charging&&__g.state=="launch"'));await g.keyboard.up('Space')
            await g.mouse.click(30,h/2);ok(tag+' 點畫面任何地方就繼續',not await shown())
        await E("__g.charging=true;__g.charge=.7;__g.plunge();for(let i=0;i<360;i++){__step(1);if(i%6==0)__frame()}")
        if not touch:
            await g.keyboard.down('f');await blur();ok(tag+' 球在跑時失去鍵盤:暫停、擋板放下',await shown() and await flips()=='false,false');await g.keyboard.up('f')
            ok(tag+' 文字',await title()=='已自動暫停|點一下繼續')
            await g.keyboard.down('f');ok(tag+' 暫停中按擋板沒反應',await flips()=='false,false' and await shown());await g.keyboard.up('f')
            await blur();ok(tag+' 再失去一次仍是暫停',await shown())
        else:
            await E("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));delete document.hidden");ok(tag+' 切到別的分頁:自動暫停',await title()=='已自動暫停|點一下繼續' and await shown())
        ov=await E("[...document.querySelectorAll('#pz *')].filter(e=>e.offsetParent&&(r=>r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight)(e.getBoundingClientRect())).length");ok(tag+' 暫停畫面沒有超出螢幕',ov==0)
        if OUT:await E('__frame()');await g.wait_for_timeout(300);await g.screenshot(path=f'{OUT}/{tag}-pause.png')
        await g.click('#res');ok(tag+' 按鈕繼續',not await shown())
        if not touch:
            await g.keyboard.press('Escape');ok(tag+' Esc 是一般暫停',await shown() and await title()=='暫停中|繼續');await blur();await g.mouse.click(30,h/2);ok(tag+' 一般暫停點旁邊不會繼續',await shown());await g.keyboard.press('Enter');ok(tag+' Enter 繼續',not await shown())
        await blur() if not touch else await E("document.getElementById('bp').click()");await g.click('#quit');ok(tag+' 回主畫面',await E("document.getElementById('menu').matches('.on')&&!document.getElementById('pz').matches('.on')"))
        await c.close()
    await asyncio.gather(run(1600,900,False,'電腦'),run(1180,820,True,'iPad橫'),run(820,1180,True,'iPad直'),run(820,1100,False,'窄視窗'))
    await b.close();print('失敗',bad)
asyncio.run(m())
