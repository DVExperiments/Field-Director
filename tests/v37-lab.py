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

 page.evaluate("clGo('Discover');clOpenStyle(0)")
 assert page.locator('.cl-reference-open').count()==3
 page.locator('.cl-reference-open').first.click()
 assert page.locator('dialog[open].cl-viewer').count()==1
 page.locator('[data-next]').click()
 assert '2 of 3' in page.locator('.cl-viewer-head').inner_text()
 page.keyboard.press('Escape');page.locator('.cl-viewer').wait_for(state='detached')
 page.locator('.cl-study-links button').first.click()
 assert page.evaluate('clTab')=='Techniques'
 page.locator('.tech-gallery button').filter(has_text='Enlarge reference').first.click()
 assert page.locator('dialog[open].cl-viewer').count()==1
 page.locator('[data-close]').click()
 page.evaluate("clGo('Discover');clSurprise=true;render()")
 page.evaluate("clChallengePrefs.focus='any';clChallengePrefs.minutes=90;clChallengePrefs.people=true;clChallengePrefs.support=true;clChallengePrefs.night=true;render()")
 draws=[]
 for _ in range(6):
  page.evaluate('clRoll()');draws.append(page.evaluate('clChallenge'))
 assert len(set(draws))==6
 for focus in ('technical','creative'):
  page.evaluate('(f)=>clPref("focus",f)',focus)
  assert page.evaluate('clChallengePool(clChallengePrefs).every(i=>clExerciseMeta[i].focus===clChallengePrefs.focus)')
 page.evaluate('clRoll();clSendPractice(clChallenge,true)')
 assert page.evaluate('clTab')=='Practice'
 assert page.evaluate('clChosen.includes(clChallenge)')
 for width in (320,390,1280):
  page.set_viewport_size({'width':width,'height':844})
  for target in ('Discover','Techniques','Practice'):
   page.evaluate('(t)=>clGo(t)',target)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(width,target)
 assert not errors,errors
 print('v37: reference viewer, technique links, challenge focus, non-repetition, planner handoff and responsive checks passed')
 b.close()
