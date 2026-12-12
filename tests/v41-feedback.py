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
 create('Feedback test','hybrid')
 page.evaluate("newShot('wide',undefined,true,'First');newShot('detail',undefined,true,'Second');state.stages.push('Scene 2');targetStage='Scene 2';setDefaultMedia('photo');newShot('portrait',undefined,true,'Third');go('Plan')")
 assert page.locator('.pr-timeline-card').count()==3
 assert page.locator('.pr-time-label').first.inner_text().startswith('0:00')
 page.evaluate("shiftShot(state.board[0].id,1)")
 assert page.evaluate('state.board[0].title')=='Second'
 page.evaluate("prSetView('compact');prMoveTo(0,1)")
 assert page.evaluate("state.board.find(x=>x.title==='Second').stage")=='Scene 2'
 page.evaluate("prSetView('scene');prToggleScenes(false)")
 assert page.locator('.pr-scene-fold[open]').count()==0
 page.wait_for_timeout(100)
 page.evaluate('prToggleScenes(true)')
 assert page.locator('.pr-scene-fold[open]').count()==2
 page.evaluate('prMoveScene(1,-1)')
 assert page.evaluate('state.stages[0]')=='Scene 2'
 page.evaluate("go('Home');fdOpenProjectSettings()")
 assert page.locator('#fdProjectDialog button[aria-pressed]').count()==15
 page.locator('#fdProjectDialog button').filter(has_text='Landscape & travel').click()
 assert page.evaluate('state.cover')=='landscape'
 assert page.evaluate('cleanImport(makeHandoff().data).cover')=='landscape'
 assert page.evaluate('currentProject().data.cover')=='landscape'
 page.locator('#fdProjectDialog button').filter(has_text='Close').click()
 assert page.locator('.hero-art img').get_attribute('src').find('28283869')>=0
 page.evaluate("go('Library')")
 assert page.locator('.fd-library-card').count()==16
 assert page.locator('.fd-alt-reference').count()==32
 page.evaluate("go('About')")
 assert page.locator('#fdCreditResults .fd-credit-row').count()>60
 page.locator('#fdCreditSearch').fill('Project cover')
 assert page.locator('#fdCreditResults .fd-credit-row').count()==13
 assert page.evaluate('location.hash')=='#about'
 for width in (320,390,768,1280):
  page.set_viewport_size({'width':width,'height':844})
  for view in ('storyboard','compact','scene'):
   page.evaluate("go('Plan')")
   page.evaluate('(v)=>prSetView(v)',view)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,view)
  for route in ('Library','About','Home'):
   page.evaluate('(v)=>go(v)',route)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,route)
 assert page.evaluate('Object.entries(fdSnapshot().records).every(([k,v])=>fdValidateBackup(k,v))')
 assert not errors,errors
 print('v41 feedback: timeline, cross-scene moves, collapse, cover persistence, handoff, credits, 24 responsive checks passed')
 b.close()
