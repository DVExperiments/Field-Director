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

 page.evaluate("clGo('Editing')")
 for i in range(18):
  page.evaluate('(i)=>{clRecipe=i;render()}',i)
  assert page.locator('.rr-panel').count()==1
  assert page.locator('.rr-guide').count()==1
 page.evaluate('clRecipe=0;render()')
 page.locator('#rr-version').fill('5.6.2');page.locator('#rr-file').fill('test.ARW');page.locator('#rr-transform').fill('sigmoid')
 for i in range(5):page.locator('#rr-check-'+str(i)).check()
 page.locator('#rr-outcome').select_option('Meets intention');page.get_by_role('button',name='Save test record').click()
 assert page.evaluate('clDB.recipeReviews[0].outcome')=='Meets intention'
 assert page.evaluate('fdValidateBackup(clKey,clDB)')
 assert page.evaluate("JSON.parse(localStorage.getItem(clKey)).recipeReviews[0].file")=='test.ARW'
 assert not errors,errors
 print('18 recipe panels, saved test record and backup validation passed')
 b.close()
