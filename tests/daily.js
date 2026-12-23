// The runner passes repo JSON as a string parsed separately from executable code.
(() => {
  let count=0;
  function check(ok, name) {
    if (!ok) throw Error(name);
    count++;
  }
  const latest=editions.latest, first=editions['2026-12-22'];
  check(Daily.valid(first),'first edition');
  check(JSON.stringify(latest)===JSON.stringify(editions[latest.date]),'latest and archive');
  let previous=null;
  for (const d of Object.keys(editions).filter(key=>key!=='latest').sort()) {
    const issue=editions[d];
    check(Daily.valid(issue) && issue.date===d && issue.previous===(previous?.date||null),'issue chain '+d);
    if (previous && previous.test.status==='open') {
      for (const key of ['claim','rule','opened','due']) check(previous.test[key]===issue.test[key],'preserve '+key);
    }
    previous=issue;
  }
  check(previous.date===latest.date,'latest is newest');
  check(Daily.fresh(first,{date:'2026-12-23',hour:15}),'preceding evening');
  check(!Daily.fresh(first,{date:'2026-12-23',hour:16}),'after close');
  check(!Daily.fresh(first,{date:'2026-12-21',hour:23}),'future data');
  check(!Daily.fresh({...first,kind:'delayed'},{date:first.date,hour:22}),'incomplete edition');
  check(!Daily.valid({...first,session:'2026-12-23'}),'future close');
  check(!Daily.valid({...first,facts:['bad [9]','missing']}),'missing attribution');
  check(!Daily.valid({...first,facts:['bad [9]','valid [1]']}),'out of range source');
  check(!Daily.valid({...first,sources:[['text','javascript:bad'],first.sources[0]]}),'bad URL');
  check(!Daily.valid({...first,test:{...first.test,status:'supported'}}),'early verdict');
  check(!Daily.valid({...first,topic:'constructor'}),'inherited topic');
  check(!Daily.isDay('2026-02-29') && !Daily.isDay('../foo'),'invalid date');
  check(Daily.eastern(new Date('2026-12-23T01:30:00Z')).date==='2026-12-22','winter ET');
  check(Daily.eastern(new Date('2026-07-02T04:30:00Z')).date==='2026-07-02','summer ET');
  check(Topics.select('NVDA earnings','stock')==='chips','chip company');
  check(Topics.select('CPI surprise','market')==='rates','inflation');
  check(Topics.select('SCHD dividend','stock')==='funds','funds');
  check(Topics.select('','current','breadth')==='breadth','default letter');
  const noIssue=Daily.enrich(guideText,null,'');
  check(noIssue===guideText,'offline fallback');
  const record=Daily.enrich(guideText,first,'breadth',true);
  check(record.includes(first.sources[0][1]) && record.includes(first.test.rule) && record.includes(Topics.topics.breadth.question),'complete prompt');
  check(!Daily.enrich(guideText,{...first,kind:'delayed'},'rates').includes('DATED PUBLIC RESEARCH'),'skip delayed');
  const personal={title:'Retail',text:'My private note',time:'2026-12-22T14:00:00.000Z',due:''};
  const carry=Records.resume(record,[personal],'Retail');
  check(carry.includes(first.headline) && carry.includes(personal.text) && !record.includes(personal.text),'local assembly');
  const out=typeof print==='function' ? print : console.log;
  out(count+' daily research checks passed');
})();
