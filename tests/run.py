"""No third-party packages. Requires Node.js or the macOS JSC command."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
subprocess.run([sys.executable,'build.py','--check'], cwd=root, check=True)
for name in ['index','notebook','gift']:
    html = (root / 'docs' / (name+'.html')).read_text()
    ids = re.findall(r'\bid="([^"]+)"',html)
    if len(ids)!=len(set(ids)):
        sys.exit('Duplicate ID in '+name)
    js = (root / 'docs' / ('app.js' if name=='index' else name+'.js')).read_text()
    for key in re.findall(r"(?:byId|el)\('([^']+)'\)",js):
        if key not in ids:
            sys.exit('Unbound ID '+key)
    for path in re.findall(r'(?:src|href)="([^"]+)"',html):
        if not path.startswith(('https://','#')) and not (root/'docs'/path.split('#')[0].split('?')[0]).exists():
            sys.exit('Missing '+path)
for svg in (root/'docs').glob('*.svg'):
    ET.parse(svg)
paths = ['docs/guide.js','docs/letter.js','docs/records.js','docs/study.js','tests/check.js']
node = shutil.which('node')
if node:
    code = '\n'.join((root/p).read_text() for p in paths)
    subprocess.run([node,'-'],input=code,text=True,check=True)
    for path in ['docs/app.js','docs/notebook.js']:
        subprocess.run([node,'--check',path],cwd=root,check=True)
else:
    jsc = shutil.which('jsc') or '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
    subprocess.run([jsc]+paths,cwd=root,check=True)
subprocess.run([sys.executable,'research/check_study.py']+sys.argv[1:],check=True,cwd=root)
