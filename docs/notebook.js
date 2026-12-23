'use strict';
const el = id => document.getElementById(id);
let notes = [], stored = null, locked = false, active = '';
const drafts = new Map();
const stamp = n => new Date(n.time).toLocaleString();
function dateLabel(n) {
  if (!n.due) return '';
  return (n.due <= Records.day(new Date()) ? ' · Review due ' : ' · Check ') + n.due;
}
function latest(title) { return notes.filter(n => n.title === title).slice(-1)[0]; }
function projects() { return [...new Set(notes.map(n => n.title).reverse())]; }
function persist(updated) {
  if (locked) throw Error('Storage unavailable. Copy your note to a file before leaving.');
  const data = Records.encode(updated);
  try {
    if (localStorage.getItem(Records.key) !== stored) throw Error('changed');
    localStorage.setItem(Records.key, data);
  } catch (err) {
    if (err.message === 'changed') throw Error('Another tab changed the notebook. Copy any drafts, then reload before saving.');
    throw Error('Cannot save to this browser. Download a backup and copy the draft separately.');
  }
  notes = updated;
  stored = data;
}
function resetTransfer() {
  el('feedback').textContent = el('transfer').value = '';
  el('transfer').hidden = true;
  el('other').hidden = el('task').value !== 'connect';
}
function render(title) {
  active = title;
  const selected = notes.filter(n => n.title === active).reverse();
  const list = projects();
  el('project').replaceChildren(new Option('New investigation',''));
  el('second').replaceChildren();
  for (const item of list) {
    el('project').add(new Option(item + dateLabel(latest(item)), item));
    if (item !== active) el('second').add(new Option(item,item));
  }
  el('project').value = active;
  el('resume').hidden = el('remove').hidden = !active;
  el('naming').hidden = Boolean(active);
  el('formTitle').textContent = active ? 'Add a new note' : 'Save a research note';
  el('title').value = drafts.get(active)?.name || '';
  el('note').value = drafts.get(active)?.body || '';
  el('due').value = drafts.get(active)?.due || '';
  el('all').checked = false;
  el('task').value = 'update';
  el('notice').textContent = '';
  el('old').replaceChildren();
  el('latest').textContent = '';
  resetTransfer();
  if (!active) return;
  const [head, ...earlier] = selected;
  el('name').textContent = active;
  el('stamp').textContent = 'Note ' + selected.length + ' · ' + stamp(head) + dateLabel(head);
  el('latest').textContent = head.text;
  el('history').hidden = earlier.length === 0;
  el('history').open = false;
  for (const note of earlier) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = stamp(note) + dateLabel(note);
    const content = document.createElement('div');
    content.textContent = note.text;
    details.append(summary, content);
    el('old').append(details);
  }
}
function switchProject(target) {
  drafts.set(active,{name:el('title').value,body:el('note').value,due:el('due').value});
  render(target);
}
el('project').onchange = () => switchProject(el('project').value);
el('new').onclick = () => { switchProject(''); el('title').focus(); };
el('save').onclick = () => {
  const title = active || el('title').value.trim();
  const text = el('note').value.trim();
  if (!title || !text) {
    el('notice').textContent = !title ? 'Name this investigation first.' : 'Paste or write a note first.';
    el(!title ? 'title' : 'note').focus();
    return;
  }
  try {
    if (!active && projects().includes(title)) throw Error('That name is already in use. Choose the existing investigation above or use a different name.');
    const n = Records.clean({title, text, due:el('due').value, time:new Date().toISOString()});
    persist(Records.merge(notes,[n]));
    drafts.delete(active);
    render(title);
    el('notice').textContent = 'Saved on this device.';
    el('resume').scrollIntoView({block:'start'});
  } catch (err) { el('notice').textContent = err.message; }
};
el('task').onchange = el('second').onchange = el('all').onchange = resetTransfer;
let latestIssue=null;
Daily.get().then(item=>{
  latestIssue=item;
  const usable=Daily.fresh(item);
  el('includeIssue').disabled=!usable;
  el('includeIssue').checked=usable;
  el('noteIssue').textContent=usable?'Include the '+item.date+' market letter':'Daily letter out of date · excluded';
}).catch(()=>{el('noteIssue').textContent='Daily letter unavailable · your notes still work';});
el('carry').onclick = async () => {
  resetTransfer();
  let content;
  try {
    const id=Topics.select(active,'current','');
    const guide=Daily.enrich(guideText,el('includeIssue').checked ? latestIssue : null,id);
    content = Records.resume(guide, notes, active, el('task').value, el('second').value, el('all').checked);
  } catch (err) { el('feedback').textContent = err.message; return; }
  try {
    await navigator.clipboard.writeText(content);
    el('feedback').textContent = 'Copied. Paste into ChatGPT and send to continue.';
  } catch {
    el('transfer').hidden = false;
    el('transfer').value = content;
    el('transfer').focus();
    el('transfer').select();
    el('feedback').textContent = 'Copy the selected text and paste it into ChatGPT.';
  }
};
el('remove').onclick = () => {
  if (!active || !confirm('Delete all saved notes for “' + active + '” from this browser? This cannot be undone.')) return;
  try {
    const title = active;
    persist(notes.filter(n => n.title !== title));
    drafts.delete(title);
    render(projects()[0] || '');
    el('backStatus').textContent = 'Investigation deleted.';
  } catch (err) { el('backStatus').textContent = err.message; }
};
el('export').onclick = () => {
  if (!notes.length) { el('backStatus').textContent = 'No saved notes to back up yet.'; return; }
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([Records.encode(notes)], {type:'application/json'}));
  link.download = 'Market-Letter-' + Records.day(new Date()) + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  el('backStatus').textContent = 'Backup includes ' + notes.length + ' saved note(s). Store the file privately.';
};
el('import').onclick = () => el('file').click();
el('file').onchange = async () => {
  const file = el('file').files[0];
  if (!file) return;
  try {
    if (file.size > 12000000) throw Error('Backup too large.');
    let added;
    try { added = Records.decode(await file.text()); }
    catch { throw Error('Invalid Market Letter backup. No notes changed.'); }
    const merged = Records.merge(notes,added);
    const count = merged.length - notes.length;
    if (!count) { el('backStatus').textContent = 'No new notes in this backup.'; return; }
    if (!confirm('Merge ' + count + ' new note(s)? Identical titles will share an investigation. Existing entries will be kept.')) return;
    persist(merged);
    switchProject(active || projects()[0] || '');
    el('backStatus').textContent = 'Imported ' + count + ' new note(s).';
  } catch (err) { el('backStatus').textContent = err.message; }
  finally { el('file').value = ''; }
};
try {
  stored = localStorage.getItem(Records.key);
  if (stored !== null) notes = Records.merge([], Records.decode(stored));
} catch {
  locked = true;
  el('backStatus').textContent = 'Site storage is blocked or unreadable. No saved data was changed.';
}
render(projects()[0] || '');
window.addEventListener('beforeunload', e => {
  if (el('note').value.trim() || [...drafts.values()].some(d => d.body.trim())) {
    e.preventDefault();
    e.returnValue = true;
  }
});
