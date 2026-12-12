from playwright.sync_api import sync_playwright
from pathlib import Path
import mimetypes
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox']);c=b.new_context(service_workers='block',viewport={'width':390,'height':844});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 def route(r):
  from urllib.parse import urlparse
  u=urlparse(r.request.url);f=root/(u.path.lstrip('/') or 'index.html')
  if u.hostname=='fd.test' and f.is_file():r.fulfill(path=str(f),content_type=mimetypes.guess_type(f)[0] or 'text/plain')
  else:r.abort()
 page.route('**/*',route);page.goto('about:blank');page.evaluate("""()=>{let db={};Object.defineProperty(window,'localStorage',{value:{getItem:k=>db[k]??null,setItem:(k,v)=>db[k]=String(v),removeItem:k=>delete db[k]}})}""");import re;html=(root/'index.html').read_text();html=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>'+ (root/m[1]).read_text().replace('</script>','<\/script>')+'</script>',html);html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>'+ (root/m[1]).read_text()+'</style>',html);page.set_content(html);page.locator('#projectNewName').fill('Test production');page.evaluate('createProject()');page.evaluate("state.gear=[{id:'lens1',name:'28–75',kind:'lens',color:'#123456',spec:'f/2.8'},{id:'light1',name:'Lamp',kind:'lighting',color:'#654321'}];state.colorMode='manual';newShot('medium',undefined,true,'test');state.board[0].lens='lens1';state.board[0].gearIds=['light1'];state.board[0].color='#abcdef';save()")
 print('roundtrip',page.evaluate("(()=>{let d=cleanImport(makeHandoff(projectDB.active,true).data);return [d.board[0].lens,d.board[0].gearIds[0],d.board[0].color,d.colorMode,d.gear.length]})()"));assert page.evaluate("cleanImport(makeHandoff(projectDB.active,true).data).board[0].lens==='lens1'")
 page.evaluate('go("More")');assert page.locator('#fdBackupPanel').count()==1
 print('validation',page.evaluate('Object.entries(fdSnapshot().records).map(([k,v])=>[k,fdValidateBackup(k,v)])'));assert page.evaluate('Object.entries(fdSnapshot().records).every(([k,v])=>fdValidateBackup(k,v))')
 print('rollback',page.evaluate("(()=>{let old=state.project,fn=localStorage.setItem;localStorage.setItem=function(){throw Error('quota')};state.project='failed';let ok=save();localStorage.setItem=fn;return [ok,state.project===old]})()"));assert page.evaluate("state.project==='Test production'")
 page.locator('dialog button').first.click();print('errors',errors);assert not errors
 b.close()
