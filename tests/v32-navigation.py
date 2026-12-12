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
 page.locator('[data-fd-nav="Creative Lab"]').click();assert page.evaluate('page')=='Creative Lab'
 assert page.url.endswith('#lab/discover')
 page.evaluate('clDiscoverSearch("fitness")');page.evaluate('clOpenStyle(0)');assert page.url.endswith('/style/0')
 page.go_back();page.wait_for_function('clStylePage===-1');assert page.evaluate('clDiscoverQuery')=='fitness'
 page.go_forward();page.wait_for_function('clStylePage===0')
 page.evaluate("fdApplyRoute('lab/discover/style/0',null)");assert page.evaluate('clStylePage===0')
 page.locator('[data-fd-nav="Home"]').click();page.locator('#projectNewName').fill('Navigation test');page.evaluate('createProject()');assert page.url.endswith('#planner')
 for width in (320,390,768,1280):
  page.set_viewport_size({'width':width,'height':844})
  for target in ('Home','Plan','Library','Gear','More','Creative Lab'):
   page.evaluate('(target)=>fdNavigate(target)',target)
   assert page.locator('#nav button.active').count()==1,(width,target)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,target)
   heights=page.locator('#nav button').evaluate_all('(bs)=>bs.map(b=>b.getBoundingClientRect().height)');assert max(heights)-min(heights)<1,(width,target,heights)
  for tab in ('Discover','Techniques','Practice','Editing','Journal'):
   page.evaluate('(t)=>clGo(t)',tab);assert page.locator('#nav button.active').count()==1;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,tab)
 assert not errors,errors
 print('v32 route, history, deep-link parsing, search retention, 44 responsive view checks passed')
 b.close()
