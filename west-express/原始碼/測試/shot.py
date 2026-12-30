import glob,os,asyncio,sys,json
D=os.path.dirname(os.path.abspath(__file__))+'/../..'
HTML='file://'+max(glob.glob(D+'/West-Express-3D-v*.html'),key=os.path.getmtime)  # 測最新一版
from playwright.async_api import async_playwright
# shot.py out W H js [out js ...] [query]
async def m():
    a=sys.argv;W,H=int(a[1]),int(a[2]);q=a[3];jobs=a[4:]
    async with async_playwright() as p:
        b=await p.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        g=await b.new_page(viewport={'width':W,'height':H},has_touch='touch' in q);g.on('console',lambda m:print('LOG',m.text[:300]) if m.type in('error',) else None);g.on('pageerror',lambda e:print('ERR',str(e)[:600]))
        await g.goto(HTML+'?manual&'+q);await g.wait_for_function('window.__ready',timeout=90000)
        for i in range(0,len(jobs),2):
            r=await g.evaluate(jobs[i+1]);await g.evaluate('__frame()');await g.screenshot(path=jobs[i],timeout=120000);print(jobs[i],r)
        await b.close()
asyncio.run(m())
