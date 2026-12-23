"""Check every displayed direction against daily closes supplied in a FRED CSV."""
import csv
import json
from collections import Counter
from datetime import date
from decimal import Decimal
from pathlib import Path
import sys

source = (Path(__file__).parents[1] / 'docs' / 'study.js').read_text()
rows = json.loads(source.split('const rows = ', 1)[1].split(';', 1)[0])
if len(rows) != 36:
    sys.exit('Expected Jan 2022 through Dec 2024')
for i, (release, previous, current, today, tomorrow) in enumerate(rows):
    dt = date.fromisoformat(release)
    if (dt.year, dt.month) != (2022 + i//12, i%12 + 1) or dt.weekday() >= 5:
        sys.exit(f'Date or order error on {release}')
    if previous != (rows[i-1][2] if i else 6.8) or {today, tomorrow} - {-1, 1, 0}:
        sys.exit(f'Bad baseline or direction on {release}')

if len(sys.argv) == 2:
    prices = {}
    with open(sys.argv[1], encoding='utf-8-sig', newline='') as handle:
        reader = csv.DictReader(handle)
        for record in reader:
            d = record.get('observation_date') or record['DATE']
            if not '2022' <= d < '2025' or record['SP500'].strip() in ('', '.'):
                continue
            price = Decimal(record['SP500'])
            if d in prices or not price.is_finite() or price <= 0:
                sys.exit(f'Invalid price or duplicate at {d}')
            prices[d] = price
    dates = sorted(prices)
    if [sum(d.startswith(y) for d in dates) for y in ['2022','2023','2024']] != [251,250,252]:
        sys.exit('Need all daily closes in 2022, 2023 and 2024')
    for d, _, _, today, tomorrow in rows:
        i = dates.index(d)
        a, b, c = [prices[day] for day in dates[i-1:i+2]]
        sign = lambda x: (x > 0) - (x < 0)
        if (sign(b-a), sign(c-b)) != (today, tomorrow):
            sys.exit(f'Price direction failed at {d}')
    print('36 release and 36 subsequent session directions match supplied closes.')
else:
    print('Checking included data only. Supply a local FRED CSV to check closes.')

for year in ['', '2022', '2023', '2024']:
    sample = [r for r in rows if r[0].startswith(year)]
    for name, group in [('slower', [r for r in sample if r[2]<r[1]]),
                        ('faster', [r for r in sample if r[2]>r[1]]),
                        ('same', [r for r in sample if r[2]==r[1]]),
                        ('all', sample)]:
        freq = Counter((r[3]>0, r[4]>0) for r in group)
        both = freq[True, True]
        print(year or 'Full', name, 'reports', len(group), 'up on release', both+freq[True,False],
              'up next day', both+freq[False,True], 'up both days', both)
