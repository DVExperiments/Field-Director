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
 create('Planner test','hybrid')
 page.evaluate("newShot('medium',undefined,true,'Video shot');setDefaultMedia('photo');newShot('portrait',undefined,true,'Still shot');go('Plan')")
 assert page.locator('#prBoard .frame').count()==2
 page.evaluate("prSetView('compact')")
 assert page.locator('#prBoard .pr-row').count()==2
 page.locator('#prSearch').fill('Still')
 assert page.locator('#prBoard .pr-row').count()==1
 page.evaluate('prSelectAll(true)')
 assert page.evaluate('prSelected.size')==1
 page.evaluate("$('prPriority').value='yes';prBulk()")
 assert page.evaluate('state.board[1].priority&&!state.board[0].priority')
 page.evaluate("prSearch('');prSetView('scene');prDuplicateScene(0)")
 assert page.evaluate('state.board.length')==4
 assert page.evaluate('new Set(state.board.map(x=>x.id)).size')==4
 page.evaluate("$('prTemplate').value='0';prAddTemplate()")
 assert page.evaluate('state.board.length')==8
 for width in (320,390,768,1280):
  page.set_viewport_size({'width':width,'height':844})
  for view in ('storyboard','compact','scene'):
   page.evaluate('(v)=>prSetView(v)',view)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,view)
 assert page.evaluate('Object.entries(fdSnapshot().records).every(([k,v])=>fdValidateBackup(k,v))')
 assert not errors,errors
 print('v34 planner: search, bulk selection, scene duplication, templates, 12 responsive views, backup validation passed')
 b.close()
