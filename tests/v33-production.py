from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes, os
from urllib.parse import urlparse
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
 c=b.new_context(service_workers='block',viewport={'width':390,'height':844})
 page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.hostname=='fd.test' and f.is_file():r.fulfill(path=str(f),content_type=mimetypes.guess_type(f)[0] or 'text/plain')
  else:r.abort()
 page.route('**/*',route)
 import re
 page.goto('about:blank');page.evaluate("""()=>{let db={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=String(v),removeItem:k=>delete db[k]}})}""")
 html=(root/'index.html').read_text();html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script>','<\/script>')+'</script>',html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html);page.set_content(html)

 def create(name,mode):
  page.evaluate("go('Projects')")
  page.locator('#projectNewName').fill(name)
  page.locator('#projectMode').select_option(mode)
  page.evaluate('createProject()')
  assert page.evaluate('productionMode()')==mode
 create('Photo test','photo')
 page.evaluate("newShot('medium',undefined,false,'Portrait set')")
 assert page.locator('#stillCount').count()==1
 assert page.get_by_text('Recording frame rate',exact=True).count()==0
 page.locator('#stillCount').fill('6');page.locator('#stillCount').press('Tab')
 page.evaluate("setPhotoField('orientation','Portrait');setPhotoField('stillShutter','500');setPhotoField('stillAperture','2.8');setPhotoField('stillISO','800');setPhotoField('lightingIntent','Side light')")
 page.evaluate("go('Plan')")
 assert page.locator('.filmstrip').count()==0
 assert '6' in page.locator('.duration-panel').inner_text()
 page.evaluate("go('Shots')")
 assert 'IMAGE TARGET' in page.locator('.shoot-focus').inner_text()
 assert 'FPS / SHUTTER' not in page.locator('.shoot-focus').inner_text()
 page.evaluate("markCurrent(state.board[0].id)")
 assert page.evaluate('state.board[0].done')
 assert page.evaluate("(()=>{let d=cleanImport(makeHandoff(projectDB.active,true).data),x=d.board[0];return d.productionMode==='photo'&&x.photoTarget===6&&x.stillShutter===500&&x.stillAperture===2.8&&x.stillISO===800&&x.orientation==='Portrait'&&x.lightingIntent==='Side light'&&x.done})()")
 create('Hybrid test','hybrid')
 page.evaluate("newShot('medium',undefined,true,'Video shot');setDefaultMedia('photo');newShot('portrait',undefined,true,'Still shot');go('Plan')")
 assert page.locator('.pr-timeline-card').count()==2
 assert page.locator('.pr-time-label').filter(has_text='STILL SET').count()==1
 assert page.locator('.pr-time-label').filter(has_text='0:00').count()==1
 assert page.locator('.duration-panel').count()==2
 assert page.evaluate("state.board.map(x=>shotMedia(x)).join(',')")=='video,photo'
 page.evaluate("openEditor(state.board[0].id)")
 assert page.get_by_text('Recording frame rate',exact=True).count()==1
 page.locator('#shotMedia').select_option('photo')
 assert page.locator('#stillCount').count()==1
 page.locator('#shotMedia').select_option('video')
 assert page.locator('#stillCount').count()==0
 for width in (320,390,1280):
  page.set_viewport_size({'width':width,'height':844})
  for view in ('Home','Plan','Shots','Shot List','Brief','Edit','Share'):
   page.evaluate('(v)=>go(v)',view)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,view)
 assert page.evaluate('Object.entries(fdSnapshot().records).every(([k,v])=>fdValidateBackup(k,v))')
 assert not errors,errors
 print('v33 photography/hybrid workflow, handoff, backup validation, 21 responsive views passed')
 b.close()
