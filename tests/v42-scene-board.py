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
 create('Scene layout test','hybrid')
 page.evaluate("newShot('wide',undefined,true,'First');newShot('detail',undefined,true,'Second');state.stages.push('Scene 2');targetStage='Scene 2';setDefaultMedia('photo');newShot('portrait',undefined,true,'Third');go('Plan');prSetView('scene')")
 for width,columns in ((320,1),(390,1),(768,1),(1280,2),(1600,2)):
  page.set_viewport_size({'width':width,'height':844})
  assert page.evaluate("getComputedStyle(document.querySelector('.pr-scene-grid')).gridTemplateColumns.split(' ').length")==columns
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),width
  assert page.locator('.pr-scene-shot').count()==3
  assert page.locator('.pr-row').count()==0
  assert page.locator('.pr-scene-tile .pr-scene-head').count()==0
  assert page.locator('.pr-scene-metrics').count()==2
 page.locator('.pr-scene-tile summary').first.click()
 assert page.locator('.pr-scene-tile[open]').count()==1
 page.wait_for_timeout(80)
 page.evaluate('render()')
 assert page.locator('.pr-scene-tile[open]').count()==1
 page.evaluate('prToggleScenes(true)')
 page.locator('.pr-scene-shot button[aria-label="Move shot 2 up"]').click()
 assert page.evaluate('state.board[0].title')=='Second'
 page.locator('.pr-scene-shot select').first.select_option('1')
 assert page.evaluate("state.board.find(x=>x.title==='Second').stage")=='Scene 2'
 page.evaluate("prSetView('compact')")
 assert page.locator('.pr-row').count()==3
 assert page.locator('.pr-scene-grid').count()==0
 assert not errors,errors
 print('v42 scene board: 5 viewport checks, distinct rendering, collapse persistence, reorder and cross-scene moves passed')
 b.close()
