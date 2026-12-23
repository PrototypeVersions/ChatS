"""Keep the full offline clipboard payload identical to the plain-text guide."""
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
