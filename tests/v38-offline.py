from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--no-sandbox'])
  c=b.new_context(viewport={'width':390,'height':844});page=c.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url,wait_until='domcontentloaded');page.wait_for_function('!!navigator.serviceWorker.controller',timeout=20000)
  page.evaluate("go('More')")
  assert page.locator('#fdOfflinePanel').count()==1
  assert page.evaluate('Object.keys(fdOfflineGroups()).length')==4
  page.evaluate('fdOfflineRefresh()')
  assert page.evaluate('Object.keys(fdOfflineCounts).length')==4
  page.evaluate("localStorage.setItem('offline-test-sentinel','keep')")
  page.evaluate("async()=>{await (await caches.open('field-director-photo-v6')).put('https://images.pexels.com/test.jpg',new Response('test'));await fdOfflineRequest('clear')}")
  assert page.evaluate("localStorage.getItem('offline-test-sentinel')")=='keep'
  assert not page.evaluate("caches.has('field-director-photo-v6')")
  c.set_offline(True);page.reload(wait_until='domcontentloaded');page.wait_for_function("typeof fdOfflineGroups==='function'")
  assert page.evaluate("localStorage.getItem('offline-test-sentinel')")=='keep'
  page.evaluate("go('More')")
  assert page.locator('#fdOfflinePanel').count()==1
  assert not errors,errors
  print('v38: real service worker installation, offline reload, status and isolated cache clearing passed')
  b.close()
finally: server.shutdown()
