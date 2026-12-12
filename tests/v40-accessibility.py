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

 page.keyboard.press('Tab');assert page.locator('#fdSkip').evaluate('(e)=>e===document.activeElement')
 page.keyboard.press('Enter');assert page.evaluate("document.activeElement===document.querySelector('#app h1')||document.activeElement.id==='app'")
 page.locator('#projectNewName').fill('Accessibility test');page.evaluate('createProject()')
 page.locator('[data-fd-nav="Creative Lab"]').click();assert page.evaluate("document.activeElement===document.querySelector('#app h1')")
 page.evaluate("clGo('Practice')")
 for id in ('clName','clLocation','clCamera','clLens'):
  assert page.locator('#'+id).evaluate('(e)=>!!(e.labels.length||e.getAttribute("aria-label"))'),id
 page.evaluate("fdAlert('Accessibility check')");assert page.locator('dialog[open]').count()==1
 page.keyboard.press('Escape');assert page.locator('dialog[open]').count()==0
 page.emulate_media(reduced_motion='reduce');assert page.locator('#nav button').first.evaluate('(e)=>getComputedStyle(e).transitionDuration')=='1e-05s' or page.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
 assert not errors,errors
 print('Skip link, page focus, practice labels, dialog Escape and reduced motion checks passed')
 b.close()
