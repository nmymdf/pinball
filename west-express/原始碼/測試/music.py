# v2.5:配樂有沒有響、循環接點、音樂開關、自動暫停。python3 music.py
import glob,os,asyncio
D=os.path.dirname(os.path.abspath(__file__))+'/../..'
HTML='file://'+max(glob.glob(D+'/West-Express-3D-v*.html'),key=os.path.getmtime)
from playwright.async_api import async_playwright
bad=[]
def ok(n,v,x=''):
    print('✓' if v else '✗',n,x)
    if not v:bad.append(n)
# 攔下真正的 AudioContext,在最後輸出前接一個量表
HOOK="""const R=AudioContext;window.__srcs=[];window.AudioContext=class extends R{constructor(){super();window.__ac=this;this._an=this.createAnalyser();this._an.fftSize=32768;const o=this.createBufferSource.bind(this);this.createBufferSource=()=>{const s=o();__srcs.push(s);return s;};}};
window.__m=()=>__srcs.find(s=>s.buffer&&s.buffer.duration>30);window.__rms=()=>{const d=new Float32Array(32768);__ac._an.getFloatTimeDomainData(d);return Math.sqrt(d.reduce((a,x)=>a+x*x,0)/d.length);};
const cn=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(window.__ac&&d===__ac.destination)cn.call(this,__ac._an);return cn.call(this,d,...a);};"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(channel='chrome',args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    g=await b.new_page(viewport={'width':1180,'height':820});g.on('pageerror',lambda e:bad.append(str(e)[:300]))
    await g.add_init_script(HOOK);await g.goto(HTML+'?manual');await g.wait_for_function('window.__ready');E=g.evaluate
    await g.click('#go');await g.wait_for_function('window.__m()',timeout=15000);await g.wait_for_timeout(2500)
    ok('配樂在響,會循環',await E('__m().loop&&__rms()>.005'),await E('[__rms(),__m().loopStart,__m().loopEnd,__m().buffer.duration].join()'))
    await E("document.getElementById('bm').click()");await g.wait_for_timeout(1200);ok('音樂關:安靜',await E('__rms()<.0005'),await E('__rms()'))
    await E("document.getElementById('bm').click()");await g.wait_for_timeout(1200);ok('音樂開:又響',await E('__rms()>.005'))
    await E("dispatchEvent(new Event('blur'))");await g.wait_for_timeout(300);t=await E('__ac.currentTime');await g.wait_for_timeout(500);ok('自動暫停:配樂停住',await E('__ac.state')=='suspended' and await E('__ac.currentTime')==t)
    await g.mouse.click(300,300);await g.wait_for_timeout(1200);ok('點一下:配樂繼續',await E("__ac.state==='running'&&__rms()>.005"))
    await E("document.getElementById('home').click()");await E("document.getElementById('go').click()");await g.wait_for_timeout(300);ok('再開一局:不會疊兩份配樂',await E("__srcs.filter(s=>s.buffer&&s.buffer.duration>30).length")==1)
    # 離線算出接點前後的聲音,和同一段沒有跳的聲音比
    r=await E("""async()=>{const s0=__m(),c=new OfflineAudioContext(1,48000*71,48000),s=c.createBufferSource();s.buffer=s0.buffer;s.loop=true;s.loopStart=s0.loopStart;s.loopEnd=s0.loopEnd;s.connect(c.destination);s.start();const d=(await c.startRendering()).getChannelData(0);
      const e=Math.round(s0.loopEnd*48000);let st=0;for(let i=e-50;i<e+50;i++)st=Math.max(st,Math.abs(d[i]-d[i-1]));const a=[];for(let i=1;i<48000*60;i+=7)a.push(Math.abs(d[i]-d[i-1]));a.sort((x,y)=>x-y);
      const L=56*48000;let df=0,en=0;for(let i=e-4000;i<e+48000;i++){df+=(d[i]-d[i-L])**2;en+=d[i-L]**2;}return[st,a[a.length*.999|0],df/en];}""")
    ok('循環接點沒有爆音',r[0]<=r[1],r);ok('接點前後和循環開頭同一段聲音',r[2]<.01)
    await b.close();print('失敗',bad)
asyncio.run(m())
