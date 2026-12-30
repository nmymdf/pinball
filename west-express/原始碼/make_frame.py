# 外框(背板木框、左右接頭、下橫桿):frame.html → frame.png(透明)
import os
from playwright.sync_api import sync_playwright as P
D=os.path.dirname(os.path.abspath(__file__))
with P() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page(viewport={'width':1700,'height':1907});g.goto('file://'+D+'/frame.html');g.screenshot(path=D+'/frame.png',omit_background=True)
