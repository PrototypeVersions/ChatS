'use strict';
const byId = id => document.getElementById(id);
const date = new Date();
byId('date').textContent = date.toLocaleDateString('en-US', {
  weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'America/New_York'
});
function dedication() {
  if (location.hash === '#mom') {
    byId('gift').hidden = false;
    byId('print').hidden = false;
  }
}
dedication();
window.addEventListener('hashchange', dedication);
byId('help').onclick = () => byId('guide').showModal();
byId('close').onclick = () => byId('guide').close();
byId('guide').onclick = e => { if (e.target === byId('guide')) byId('guide').close(); };

const question = byId('question'), mode = byId('mode'), promptBox = byId('prompt');
const statusLine = byId('status'), depth = byId('depth');
function preview(open) {
  byId('manual').hidden = !open;
  byId('view').setAttribute('aria-expanded', String(open));
  byId('view').textContent = open ? 'Hide guide' : 'Read guide';
}
function refresh() {
  const e = Letter.editions[mode.value];
  const needsTopic = ['stock','news','compare'].includes(mode.value);
  byId('title').textContent = mode.value === 'current' ? 'My question' : e.title;
  byId('hint').textContent = mode.value === 'current' ? 'Leave this blank to continue the conversation you’re in.' : e.hint;
  question.placeholder = e.placeholder;
  question.required = needsTopic;
  byId('copy').querySelector('span').textContent = mode.value !== 'current' || question.value.trim() || depth.checked ? 'Copy tailored guide' : 'Copy full guide';
  promptBox.value = Letter.compose(guideText, mode.value, question.value, depth.checked) || guideText;
  statusLine.textContent = '';
  byId('after').hidden = true;
}
async function copy() {
  const message = Letter.compose(guideText, mode.value, question.value, depth.checked);
  if (!message) {
    byId('custom').open = true;
    question.focus();
    question.setCustomValidity(Letter.editions[mode.value].placeholder + '.');
    question.reportValidity();
    question.setCustomValidity('');
    return;
  }
  promptBox.value = message;
  try {
    await navigator.clipboard.writeText(message);
    statusLine.textContent = 'Copied. Paste into ChatGPT and send.';
    byId('after').hidden = false;
  } catch {
    preview(true);
    promptBox.focus();
    promptBox.select();
    statusLine.textContent = 'Copy the selected text below, then paste it into ChatGPT.';
  }
  statusLine.scrollIntoView({block:'nearest'});
}
question.oninput = mode.onchange = depth.onchange = refresh;
byId('view').onclick = () => preview(byId('manual').hidden);
byId('copy').onclick = byId('customCopy').onclick = copy;
refresh();
preview(false);

function showStudy() {
  const column = Number(byId('window').value), year = byId('year').value;
  const {sample, counts} = Study.summary(year, column);
  const labels = ['Inflation slowed', 'Inflation sped up', 'No change', 'All reports'];
  byId('results').replaceChildren();
  counts.forEach(([up, n], i) => {
    if (!n) return;
    const row = document.createElement('div');
    row.className = 'row';
    const label = document.createElement('span');
    label.textContent = labels[i];
    const meter = document.createElement('progress');
    meter.max = n;
    meter.value = up;
    meter.setAttribute('aria-hidden','true');
    const value = document.createElement('b');
    value.textContent = up + ' of ' + n;
    row.append(label, meter, value);
    byId('results').append(row);
  });
  const slower = sample.filter(r => r[1] > r[2]);
  const both = slower.filter(r => r[3] > 0 && r[4] > 0).length;
  const [up,n] = counts[0];
  byId('reading').textContent = column === 3 ?
    'In ' + (year || '2022–2024') + ', stocks still fell on ' + (n-up) + ' of the ' + n + ' days when inflation slowed. Switch to the next trading day to test what happened after the close.' :
    'After inflation slowed, the index rose on ' + up + ' of ' + n + ' following days. It rose on both days in ' + both + ' cases. A first-day gain and a follow-through are different questions.';
  byId('events').replaceChildren();
  const direction = n => n > 0 ? 'Up' : n < 0 ? 'Down' : 'Flat';
  for (const [d,b,a,now,next] of sample) {
    const tr = document.createElement('tr');
    const anchor = document.createElement('a');
    anchor.textContent = d;
    const [yyyy, mm, dd] = d.split('-');
    anchor.href = 'https://www.bls.gov/news.release/archives/cpi_' + mm + dd + yyyy + '.htm';
    tr.insertCell().append(anchor);
    for (const text of [b.toFixed(1)+'%', a.toFixed(1)+'%', direction(now), direction(next)]) tr.insertCell().textContent = text;
    byId('events').append(tr);
  }
}
byId('year').onchange = byId('window').onchange = showStudy;
showStudy();

const examples = {
  cpi: 'Investigate why slower inflation can accompany a sell-off. Start with the September 13, 2022 US CPI release, distinguish prior readings from pre-release forecasts and check bond yields. Find a second case testing the rival explanation. Then check the latest available report. Can annual headline surprises tell us more than the change from last month? Define a fair test before counting. Distinguish an explanation from a tradable signal. Finish with a portable research note.',
  earnings: 'On August 28, 2024 Nvidia reported record sales. Examine the following trading day and the November 20 results. What did the later figures actually rule out? Now use the latest verified filing and share price to estimate what earnings growth might justify that price at two different ending multiples. Label assumptions and show how the conclusion could fail. Teach me how to repeat the calculation. Finish with a portable research note.'
};
document.querySelectorAll('[data-case]').forEach(button => {
  button.onclick = async () => {
    const status = button.nextElementSibling;
    const message = Letter.compose(guideText,'current',examples[button.dataset.case],true);
    try {
      await navigator.clipboard.writeText(message);
      status.textContent = 'Copied. Paste into ChatGPT to investigate this case.';
    } catch {
      status.textContent = 'Copy the selected text, then paste into ChatGPT.';
      const area = document.createElement('textarea');
      area.readOnly = true;
      area.value = message;
      area.setAttribute('aria-label','Guide and research question');
      status.append(area);
      area.focus();
      area.select();
    }
  };
});
