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

 page.evaluate("go('Gear')")
 assert page.locator('.ei-panel').count()==2
 assert page.evaluate("eiModes(eiCameras[0],'4K UHD','PAL').join(',')==='25,50'")
 assert page.evaluate("eiModes(eiCameras[1],'4K UHD','NTSC').includes(120)")
 assert page.evaluate("eiCamera({name:'Sony A7R IV'})===null")
 assert page.evaluate("eiLens({name:'Tamron 28-75mm f/2.8'})===null")
 assert page.evaluate("paLens({name:'Tamron 28-75mm G2'}).ap===2.8")
 page.evaluate("eiChoose(2)")
 assert page.locator('#eiModeBody').inner_text().find('Nikon D5600')>=0
 assert page.locator('#eiModeBody select').first.locator('option').count()==2
 for width in (320,390,768,1280):
  page.set_viewport_size({'width':width,'height':844})
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
 page.evaluate("go('Projects')")
 page.locator('#projectNewName').fill('Equipment test')
 page.evaluate('createProject();go("Camera")')
 assert page.locator('#eiModeBody').count()==1
 assert not errors,errors
 print('v36: reference matching, recording modes, lens fallback, Gear and Camera UI, responsive checks passed')
 b.close()
