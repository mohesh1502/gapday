from pathlib import Path
import re,sys
from playwright.sync_api import sync_playwright
from hashlib import sha256
import tempfile,os
gallery=tempfile.TemporaryDirectory()
root=Path('.')
# Accept only project files. Never walk repository internals or generated Python caches.
files=[]
for base,dirs,names in os.walk(root):
 dirs[:]=[d for d in dirs if d not in ('.git','__pycache__')]
 for name in names:
  entry=Path(base)/name
  assert not entry.is_symlink()
  files.append(entry)
files.sort()
for p in files:
 assert p.suffix in ('.js','.md','.css','.html','.py') or p.as_posix() in ('.github/workflows/check.yml','LICENSE','.gitignore')
 t=p.read_text()
 for s in (r'(?i)AKIA[0-9A-Z]{16}|gh[pousr]_[a-zA-Z0-9]{30,}|AIza[\w-]{30,}|sk-[\w-]{24,}',r'(?i)[\w.+-]+@[\w.-]+\.\w{2,}|\b\d{10,16}\b|(?:password|api_key|token)\s*=\s*["\x27][^"\x27]+',r'-----BEGIN [A-Z ]+PRIVATE KEY|/home/[a-z]+/|[A-Z]:\\Users\\'):
  assert not re.search(s,t),p
print(len(files),'text files, secret and PII patterns clear')
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 for w in (360,390,1280):
  errors=[]
  page=browser.new_page(viewport={'width':w,'height':720},offline=True,device_scale_factor=1.5 if w==1280 else 1,service_workers='block')
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
  page.on('request',lambda r:errors.append('unexpected network') if not r.url.startswith(('file:','blob:','data:')) else None)
  page.goto(Path('index.html').resolve().as_uri())
  def capture(n):
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth'),(w,n)
   if w==1280:
    assert page.locator('#fix').bounding_box()['y']+page.locator('#fix').bounding_box()['height']<720
    page.screenshot(path=str(Path(gallery.name)/('%02d.png'%n)))
  assert '1,160' in page.inner_text('#results')
  capture(1)
  page.locator('#late').press('Home');capture(2)
  for _ in range(5):page.locator('#late').press('ArrowRight')
  page.locator('#late').focus();capture(3)
  page.click('#ledger');assert page.locator('tbody tr').count()==28 and page.locator('tr.debit').count()==3;capture(4)
  page.click('#chart');page.locator('#apply').focus();capture(5)
  page.click('#apply');assert page.input_value('#due')=='13' and 'covered' in page.inner_text('#fix');capture(6)
  with page.expect_download() as receiving:page.click('#export')
  csv=receiving.value.path().read_text().splitlines()
  assert len(csv)==29 and csv[-1].endswith(',3760,3760')
  page.fill('#daily','-1');assert page.is_disabled('#export') and page.inner_text('#error')
  page.click('#reset');assert '1,160' in page.inner_text('#results')
  page.fill('#opening','0');assert not page.locator('#apply').count()
  page.fill('#pay','28');assert 'after day 28' in page.inner_text('#results')
  assert not errors,errors
  print(w,'PASS: chart, ledger, rent shift, CSV, invalid amounts, no solution, late pay, zero page overflow or console errors')
  page.close()
 browser.close()
