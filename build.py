"""Keep the full offline clipboard payload identical to the plain-text guide."""
import hashlib
import re
import json
from pathlib import Path
import sys

base = Path(__file__).parent / 'docs'
guide = (base / 'brief.txt').read_text(encoding='utf-8').strip()
script = '// Generated from brief.txt by build.py\nconst guideText = ' + json.dumps(guide, ensure_ascii=False) + '\n'
target = base / 'guide.js'
if '--check' in sys.argv:
    if not target.exists() or script != target.read_text(encoding='utf-8'):
        sys.exit('The guide has changed. Run python3 build.py')
else:
    target.write_text(script, encoding='utf-8')

# Changing an asset changes its link. Readers with earlier cached editions
# can then load the new release without clearing their browser storage.
def version(match):
    attribute, path = match.groups()
    tag = hashlib.sha256((base / path).read_bytes()).hexdigest()[:12]
    return f'{attribute}="{path}?v={tag}"'

for page in sorted(base.glob('*.html')):
    old = page.read_text(encoding='utf-8')
    new = re.sub(r'(href|src)="([a-z]+\.(?:css|js|txt|svg))(?:\?v=\w+)?"', version, old)
    if old != new:
        if '--check' in sys.argv:
            sys.exit('Stale asset versions. Run python3 build.py')
        page.write_text(new, encoding='utf-8')
