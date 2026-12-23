"""No third-party packages. Requires Node.js or the macOS JSC command."""
from pathlib import Path
import json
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
paths.extend(['docs/topics.js','docs/daily.js'])
data = {p.stem:json.loads(p.read_text()) for p in (root/'docs'/'daily').glob('*.json')}
payload = 'const editions = JSON.parse(' + json.dumps(json.dumps(data)) + ');'
node = shutil.which('node')
if node:
    code = '\n'.join((root/p).read_text() for p in paths)
    subprocess.run([node,'-'],input=code+'\n'+payload+'\n'+(root/'tests/daily.js').read_text(),text=True,check=True)
    for path in ['docs/app.js','docs/notebook.js']:
        subprocess.run([node,'--check',path],cwd=root,check=True)
else:
    jsc = shutil.which('jsc') or '/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc'
    import tempfile
    with tempfile.TemporaryDirectory() as work:
        fixture = Path(work)/'fixture.js'
        fixture.write_text(payload)
        subprocess.run([jsc]+paths+[str(fixture),'tests/daily.js'],cwd=root,check=True)
subprocess.run([sys.executable,'research/check_study.py']+sys.argv[1:],check=True,cwd=root)
