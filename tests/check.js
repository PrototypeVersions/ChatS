// Offline checks. Shared classic scripts in JSC, Node (via run.py) or a browser.
(() => {
  let passed = 0;
  function check(condition, label) {
    if (!condition) throw Error(label);
    passed++;
  }
  function rejects(fn, label) {
    try { fn(); } catch { check(true,label); return; }
    throw Error(label);
  }
  check(Letter.compose(guideText) === guideText, 'complete guide is the default');
  for (const key of Object.keys(Letter.editions)) {
    const text = Letter.compose(guideText, key, 'A&B vs. C + Δ', true);
    check(text.startsWith(guideText) && text.includes('A&B vs. C + Δ') && text.includes('deep dive'), key);
  }
  for (const key of ['stock', 'news', 'compare']) check(!Letter.compose(guideText, key, '  '), 'missing topic');
  check(guideText.includes('Save this') && guideText.includes('notebook.html'), 'save directions');
  const first = {time:'2025-01-01T09:00:00.000Z',due:'2025-03-01',title:'A',text:'Initial benchmark'};
  const last = {...first, time:'2025-03-05T09:00:00.000Z', text:'New finding'};
  const other = {...first,title:'B',text:'Second question'};
  const merged = Records.merge([last,other], [first, last]);
  check(merged.length === 3 && merged[2].text === last.text, 'merge is additive and idempotent');
  check(Records.encode(Records.decode(Records.encode(merged))) === Records.encode(merged), 'portable round trip');
  const simple = Records.resume(guideText,merged,'A');
  check(simple.startsWith(guideText) && simple.includes(last.text) && !simple.includes(first.text) && !simple.includes(other.text), 'only chosen latest travels');
  const full = Records.resume(guideText,merged,'A','connect','B',true);
  check(full.includes(first.text) && full.includes(last.text) && full.includes(other.text) && full.includes('shared mechanism'), 'connect and include history');
  rejects(()=>Records.resume(guideText,merged,'A','connect','A'), 'cannot compare with itself');
  rejects(()=>Records.decode('{"notes":[]}'), 'foreign backup');
  rejects(()=>Records.decode('not JSON'), 'bad file');
  rejects(()=>Records.merge([first],[{...first,due:'2025-02-30'}]), 'impossible date');
  rejects(()=>Records.merge([first],[{...last,text:'  '}]), 'empty body');
  check(Records.day(new Date(2025,0,8))==='2025-01-08', 'local review day');
  check(JSON.stringify(Study.summary().counts)==='[[15,22],[6,13],[0,1],[21,36]]', 'release study');
  check(JSON.stringify(Study.summary('',4).counts)==='[[15,22],[4,13],[0,1],[19,36]]', 'follow-up study');
  for (const year of ['2022','2023','2024']) check(Study.summary(year).sample.length===12, 'complete year');
  check(Study.summary().sample.filter(r=>r[2]<r[1] && r[3]>0 && r[4]>0).length===9,'intersection');
  const out = typeof print === 'function' ? print : console.log;
  out(passed + ' checks passed');
})();
