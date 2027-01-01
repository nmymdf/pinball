import subprocess,base64,glob,re,os
VER='v2.5';b=lambda f:base64.b64encode(open(f,'rb').read()).decode()
subprocess.check_call('npx esbuild main.js --bundle --minify --format=iife --outfile=b.js --log-level=warning',shell=True)
src=''.join(open(f,encoding='utf8').read() for f in ['main.js','game.js','layout.js','page.html']);ch=''.join(sorted(set(c for c in src if ord(c)>0x2000 or 32<=ord(c)<127)))
open('ch.txt','w').write(ch)
if 1:subprocess.check_call(['pyftsubset','/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc','--font-number=3','--text-file=ch.txt','--flavor=woff2','--output-file=we.woff2','--layout-features='])
h=open('page.html',encoding='utf8').read();js=open('b.js',encoding='utf8').read().replace('</script','<\\/script')
rye=[g for g in glob.glob('node_modules/@fontsource/rye/files/*latin-400*.woff2') if 'ext' not in g][0]
n=lambda f:'data:image/png;base64,'+b(f)
j=lambda f:'data:image/jpeg;base64,'+b(f)
for k,v in {'RYE':b(rye),'CJK':b('we.woff2'),'LIT':j('lit2.jpg'),'OFF':j('off2.jpg'),'BG':j('bg.jpg'),'TRAIN':n('train.png'),'PLANE':n('plane.png'),'MILL':n('mill.png'),'BALL':n('ball.png'),'MASK':n('mask2.png'),'FRAME':n('frame.png'),'MUSIC':b('music.mp3'),'VER':VER,'JS':js}.items():h=h.replace('@@'+k+'@@',v)
open('web.html','w',encoding='utf8').write(h)
i=h.index('<canvas');full='<!DOCTYPE html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover">'+h[:i]+'</head><body>'+h[i:]+'</body></html>'
o='../West-Express-3D-%s.html'%VER.replace('.','_');open(o,'w',encoding='utf8').write(full);print(o,len(full)//1024,'KB')
