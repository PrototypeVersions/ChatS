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
const include = byId('include'), topic = byId('topic');
let latest = null, displayed = null, chosen = null, loading = false;
const showDate = d => new Date(d+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'America/New_York'});
for (const [key, info] of Object.entries(Topics.topics)) topic.add(new Option(info.name,key));
function updateAttachment() {
  const usable = Daily.fresh(latest);
  include.disabled = !usable;
  include.checked = usable && chosen !== false;
  byId('what').textContent = usable ? 'Include the '+showDate(latest.date)+' letter and sources' :
    latest ? 'Last edition '+showDate(latest.date)+' · older research kept separate' :
    loading ? 'Checking for the latest letter…' : 'Guide ready · daily letter unavailable';
  byId('readIssue').hidden = !latest;
  byId('readIssue').textContent=usable?'Read it here ↓':'Read archive ↓';
}
function chosenTopic() {
  return topic.value==='none' ? '' : topic.value==='auto' ?
    Topics.select(question.value,mode.value,include.checked ? latest?.topic : '') : topic.value;
}
function messageForReader() {
  const packet = Daily.enrich(guideText, include.checked ? latest : null, chosenTopic());
  return Letter.compose(packet,mode.value,question.value,depth.checked);
}
function display(item) {
  displayed = item;
  const current = latest && latest.date===item.date && Daily.fresh(item);
  const kind = {close:'US close',weekend:'Weekend',holiday:'Market holiday',delayed:'Delayed'}[item.kind];
  byId('issueDate').textContent = (current ? '' : 'Archive · ')+showDate(item.date)+' · '+kind+
    (item.date!==item.session?' · Last close '+showDate(item.session):'');
  const t=item.test;
  const values = {headline:item.headline,lead:item.lead,reason:item.reason,rival:item.rival,
    watch:item.next,review:item.review,hypothesis:t.claim,rule:t.rule,
    dates:t.status+' · '+showDate(t.opened)+' to '+showDate(t.due)};
  for (const [id,s] of Object.entries(values)) byId(id).textContent=s;
  byId('facts').replaceChildren(...item.facts.map(f=>{
    const li=document.createElement('li'); li.textContent=f; return li;
  }));
  byId('refs').replaceChildren(...item.sources.map(([name,url])=>{
    const li=document.createElement('li'), a=document.createElement('a');
    a.href=url; a.textContent=name; a.target='_blank'; a.rel='noreferrer noopener'; li.append(a); return li;
  }));
  byId('earlier').hidden=!item.previous;
  byId('newest').hidden=item.date===latest?.date;
  byId('report').hidden=false;
  byId('caseStatus').textContent='';
  byId('loading').textContent=current ? '' : 'Historical edition. The main copy button uses only a recent letter.';
}
async function loadLatest() {
  if (loading) return;
  loading=true;
  try {
    const item=await Daily.get();
    const follow=!displayed || displayed.date===latest?.date;
    latest=item;
    if (follow) display(item);
  } catch {
    if (!latest) byId('loading').textContent='The daily letter could not load. The full guide still works. Refresh later to try again.';
    else if (!Daily.fresh(latest) && displayed===latest) display(latest);
  } finally {
    loading=false;
    updateAttachment();
    syncPreview();
  }
}
byId('earlier').onclick=async ()=>{
  if (!displayed?.previous) return;
  byId('earlier').disabled=true;
  try {
    const earlier=await Daily.get(displayed.previous);
    display(earlier);
    byId('letter').scrollIntoView();
  } catch { byId('caseStatus').textContent='Earlier edition could not load. Open All editions below.'; }
  finally { byId('earlier').disabled=false; }
};
byId('newest').onclick=()=>{display(latest);byId('letter').scrollIntoView();};
byId('investigate').onclick=async ()=>{
  if (!displayed) return;
  const packet=Daily.enrich(guideText,displayed,displayed.topic,true);
  const request='Investigate the '+displayed.date+' letter. Which assumption matters most? Check it against an independent source. Compare what could be known at the time with what has happened since. If its test is due, score the original rule before making any revisions. Teach me the most useful discovery.';
  await copyCase(Letter.compose(packet,'current',request,true),byId('caseStatus'));
};
function syncPreview() {
  const id=chosenTopic();
  const info=Topics.topics[id];
  byId('topicInfo').textContent=info ? info.name+' · '+info.question : 'Use the general research method.';
  promptBox.value=messageForReader() || guideText;
}
include.onchange=()=>{chosen=include.checked;refresh();};
topic.onchange=()=>refresh();
document.addEventListener('visibilitychange',()=>{
  if (document.visibilityState==='visible') {
    updateAttachment();
    if (latest && !Daily.fresh(latest) && displayed===latest) display(latest);
    loadLatest();
  }
});
function preview(open) {
  byId('manual').hidden = !open;
  byId('view').setAttribute('aria-expanded', String(open));
  byId('view').textContent = open ? 'Hide preview' : 'Preview';
}
function refresh() {
  const e = Letter.editions[mode.value];
  const needsTopic = ['stock','news','compare'].includes(mode.value);
  byId('title').textContent = mode.value === 'current' ? 'My question' : e.title;
  byId('hint').textContent = mode.value === 'current' ? 'Leave this blank to continue the conversation you’re in.' : e.hint;
  question.placeholder = e.placeholder;
  question.required = needsTopic;
  byId('copy').querySelector('span').textContent = mode.value !== 'current' || question.value.trim() || depth.checked ? 'Copy tailored guide' : 'Copy full guide';
  syncPreview();
  statusLine.textContent = '';
  byId('after').hidden = true;
}
async function copy(download=false) {
  updateAttachment();
  const message = messageForReader();
  if (!message) {
    byId('custom').open = true;
    question.focus();
    question.setCustomValidity(Letter.editions[mode.value].placeholder + '.');
    question.reportValidity();
    question.setCustomValidity('');
    return;
  }
  promptBox.value = message;
  if (download) {
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([message],{type:'text/plain;charset=utf-8'}));
    a.download='The-Market-Letter.txt';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    statusLine.textContent='Attach the saved file in ChatGPT and say “Apply this to our conversation.”';
    statusLine.scrollIntoView({block:'nearest'});
    return;
  }
  try {
    await navigator.clipboard.writeText(message);
    statusLine.textContent = message.includes('DATED PUBLIC RESEARCH') ? 'Guide and letter copied. Paste into ChatGPT and send.' : 'Guide copied. Paste into ChatGPT and send.';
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
byId('copy').onclick = byId('customCopy').onclick = () => copy();
byId('download').onclick=()=>copy(true);
loadLatest();
updateAttachment();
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
async function copyCase(message, status) {
  try {
    await navigator.clipboard.writeText(message);
    status.textContent='Copied. Paste into ChatGPT to investigate this case.';
  } catch {
    status.textContent='Copy the selected text, then paste into ChatGPT.';
    const area=document.createElement('textarea');
    area.readOnly=true;
    area.value=message;
    area.setAttribute('aria-label','Guide and research question');
    status.append(area);
    area.focus();
    area.select();
  }
}
document.querySelectorAll('[data-case]').forEach(button => {
  button.onclick = () => {
    const which=button.dataset.case;
    const packet=Daily.enrich(guideText,null,which==='cpi'?'rates':'valuation');
    return copyCase(Letter.compose(packet,'current',examples[which],true),button.nextElementSibling);
  };
});
