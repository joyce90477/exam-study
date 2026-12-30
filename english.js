/* English-only extension. No services, no changes to the existing SRS. */
(function(root){
'use strict';
const E=typeof module!=='undefined'?require('./engine.js'):root.Engine;
const LEGACY=new Set(["GE-G01", "GE-G02", "GE-G03", "GE-G04", "GE-G05", "GE-G06", "GE-G07", "GE-G08", "GE-G09", "GE-G10", "GE-G11", "GE-G12", "GE-M11", "GE-M12", "GE-M13", "GE-M14", "GE-M15", "GE-C01", "GE-C02", "GE-C03", "GE-C04", "GE-C05", "GE-R01", "GE-R02", "GE-R03", "GE-R04", "GE-R05", "GE-V001-EN", "GE-V001-ZH", "GE-V002-EN", "GE-V002-ZH", "GE-V003-EN", "GE-V003-ZH", "GE-V004-EN", "GE-V004-ZH", "GE-V005-EN", "GE-V005-ZH", "GE-V006-EN", "GE-V006-ZH", "GE-V007-EN", "GE-V007-ZH", "GE-V008-EN", "GE-V008-ZH", "GE-V009-EN", "GE-V009-ZH", "GE-V010-EN", "GE-V010-ZH", "GE-V011-EN", "GE-V011-ZH", "GE-V012-EN", "GE-V012-ZH", "GE-V013-EN", "GE-V013-ZH", "GE-V014-EN", "GE-V014-ZH", "GE-V015-EN", "GE-V015-ZH", "GE-V016-EN", "GE-V016-ZH", "GE-V017-EN", "GE-V017-ZH", "GE-V018-EN", "GE-V018-ZH", "GE-V019-EN", "GE-V019-ZH", "GE-V020-EN", "GE-V020-ZH", "GE-V021-EN", "GE-V021-ZH", "GE-V022-EN", "GE-V022-ZH", "GE-V023-EN", "GE-V023-ZH", "GE-V024-EN", "GE-V024-ZH", "GE-V025-EN", "GE-V025-ZH", "GE-V026-EN", "GE-V026-ZH", "GE-V027-EN", "GE-V027-ZH", "GE-V028-EN", "GE-V028-ZH", "GE-V029-EN", "GE-V029-ZH", "GE-V030-EN", "GE-V030-ZH", "GE-V031-EN", "GE-V031-ZH", "GE-V032-EN", "GE-V032-ZH", "GE-V033-EN", "GE-V033-ZH", "GE-V034-EN", "GE-V034-ZH", "GE-V035-EN", "GE-V035-ZH", "GE-V036-EN", "GE-V036-ZH", "GE-V037-EN", "GE-V037-ZH", "GE-V038-EN", "GE-V038-ZH", "GE-V039-EN", "GE-V039-ZH", "GE-V040-EN", "GE-V040-ZH", "GE-V041-EN", "GE-V041-ZH", "GE-V042-EN", "GE-V042-ZH", "GE-V043-EN", "GE-V043-ZH", "GE-V044-EN", "GE-V044-ZH", "GE-V045-EN", "GE-V045-ZH", "GE-V046-EN", "GE-V046-ZH", "GE-V047-EN", "GE-V047-ZH", "GE-V048-EN", "GE-V048-ZH", "GE-V049-EN", "GE-V049-ZH", "GE-V050-EN", "GE-V050-ZH", "GE-V051-EN", "GE-V051-ZH", "GE-V052-EN", "GE-V052-ZH", "GE-V053-EN", "GE-V053-ZH", "GE-V054-EN", "GE-V054-ZH", "GE-V055-EN", "GE-V055-ZH", "GE-V056-EN", "GE-V056-ZH", "GE-V057-EN", "GE-V057-ZH", "GE-V058-EN", "GE-V058-ZH", "GE-V059-EN", "GE-V059-ZH", "GE-V060-EN", "GE-V060-ZH", "GE-V061-EN", "GE-V061-ZH", "GE-V062-EN", "GE-V062-ZH", "GE-V063-EN", "GE-V063-ZH", "GE-V064-EN", "GE-V064-ZH", "GE-V065-EN", "GE-V065-ZH", "GE-V066-EN", "GE-V066-ZH", "GE-V067-EN", "GE-V067-ZH", "GE-V068-EN", "GE-V068-ZH", "GE-V069-EN", "GE-V069-ZH", "GE-V070-EN", "GE-V070-ZH", "GE-V071-EN", "GE-V071-ZH", "GE-V072-EN", "GE-V072-ZH", "GE-V073-EN", "GE-V073-ZH", "GE-V074-EN", "GE-V074-ZH", "GE-V075-EN", "GE-V075-ZH", "GE-V076-EN", "GE-V076-ZH", "GE-V077-EN", "GE-V077-ZH", "GE-V078-EN", "GE-V078-ZH", "GE-V079-EN", "GE-V079-ZH", "GE-V080-EN", "GE-V080-ZH", "GE-V081-EN", "GE-V081-ZH", "GE-V082-EN", "GE-V082-ZH", "GE-V083-EN", "GE-V083-ZH", "GE-V084-EN", "GE-V084-ZH", "GE-V085-EN", "GE-V085-ZH", "GE-V086-EN", "GE-V086-ZH", "GE-V087-EN", "GE-V087-ZH", "GE-V088-EN", "GE-V088-ZH", "GE-V089-EN", "GE-V089-ZH", "GE-V090-EN", "GE-V090-ZH", "GE-V091-EN", "GE-V091-ZH", "GE-V092-EN", "GE-V092-ZH", "GE-V093-EN", "GE-V093-ZH", "GE-V094-EN", "GE-V094-ZH", "GE-V095-EN", "GE-V095-ZH", "GE-V096-EN", "GE-V096-ZH", "GE-V097-EN", "GE-V097-ZH", "GE-V098-EN", "GE-V098-ZH", "GE-V099-EN", "GE-V099-ZH", "GE-V100-EN", "GE-V100-ZH", "GE-G02-A-the", "GE-G02-A-a", "GE-G05-A-however", "GE-G05-A-because"]);
const subject='英文';
const version='2.0.0';
const advanced=c=>c?.subject===subject&&c.englishAdvanced===2&&typeof c.id==='string'&&c.id.startsWith('EN2-');
const enabled=s=>!!s.englishVersion||s.cards.some(advanced);
const legacy=(c,s)=>enabled(s)&&c?.subject===subject&&LEGACY.has(c.id);
const active=s=>s.cards.filter(c=>!legacy(c,s));
const pool=s=>s.cards.filter(advanced);
function validatePatch(doc){
 if(!doc||doc.englishVersion!==version||!Array.isArray(doc.cards)||!doc.cards.length)throw Error('Invalid English v2 update.');
 const ids=new Set,questions=new Set;
 return doc.cards.map(x=>{
  const c=E.validCard(x);
  if(!advanced(c)||!Array.isArray(c.options)||c.options.length!==4||new Set(c.options).size!==4)throw Error('Only original English v2 four-option questions are accepted.');
  if(ids.has(c.id)||questions.has(E.norm(c.question)))throw Error('Duplicate English v2 card.');
  ids.add(c.id);questions.add(E.norm(c.question));return c
 })
}
function previewPatch(s,doc){
 const incoming=validatePatch(doc), existing=new Map(s.cards.map(c=>[c.id,c])), deleted=new Set(s.deleted||[]), seen=new Set(s.cards.filter(c=>c.subject===subject).map(c=>E.norm(c.question)));
 for(const c of incoming)if(existing.has(c.id)&&!advanced(existing.get(c.id)))throw Error('An English update ID conflicts with an existing card; no data was changed.');
 const add=incoming.filter(c=>!existing.has(c.id)&&!deleted.has(c.id)&&!seen.has(E.norm(c.question)));
 return {add,skipped:incoming.length-add.length,version:doc.englishVersion}
}
function applyPatch(s,doc){
 const p=previewPatch(s,doc);
 if(p.add.length)s.cards=[...s.cards,...p.add];
 s.englishVersion=p.version;
 return p
}
function migrate(s,builtin){
 // The complete build contains both the original deck and the extension. Existing
 // non-English cards, old English cards, logs, IDs, settings, and plans never change here.
 if(builtin?.englishVersion===version&&s.englishVersion!==version){
  const rows=(builtin.cards||[]).filter(advanced);
  if(rows.length)applyPatch(s,{englishVersion:version,cards:rows});
 }
 if(!s.englishVersion&&s.cards.some(advanced))s.englishVersion=version;
 return s
}
function balance(cards,limit,random=Math.random){
 const types=['Vocabulary','Vocabulary in context','Usage','Error identification','Cloze','Reading'], groups=types.map(t=>E.shuffle(cards.filter(c=>c.type===t),random));
 const order=[0,1,2,3,0,4,5,0,2,5,4,1], out=[];
 while(out.length<limit&&groups.some(g=>g.length)){for(const n of order){if(groups[n].length)out.push(groups[n].shift());if(out.length>=limit)break}}
 return out
}
function queue(s,day,opts={},random=Math.random){
 let rows=pool(s).filter(c=>(!opts.chapter||c.chapter===opts.chapter));
 const limit=Math.min(60,Math.max(1,Number(opts.limit)||12));
 const p=s.progress||{};
 if(opts.mode==='weak')return rows.filter(c=>p[c.id]?.weak).sort((a,b)=>(E.due(p[b.id],day)?1:0)-(E.due(p[a.id],day)?1:0)||(p[b.id]?.lapses||0)-(p[a.id]?.lapses||0)).slice(0,limit);
 if(opts.mode==='reading'||opts.mode==='cloze'){
  const type=opts.mode==='reading'?'Reading':'Cloze';rows=rows.filter(c=>c.type===type);
  const map=new Map;for(const c of rows){if(!map.has(c.passageGroup))map.set(c.passageGroup,[]);map.get(c.passageGroup).push(c)}
  const groups=[...map.values()].sort((a,b)=>{const score=g=>g.reduce((sum,c)=>sum+(!p[c.id]?.reviews?2:E.due(p[c.id],day)?3:p[c.id]?.weak?1:0),0);return score(b)-score(a)});
  return groups.flatMap(g=>g.sort((a,b)=>a.position-b.position)).slice(0,limit)
 }
 if(opts.mode==='mixed')return balance(rows,limit,random);
 // Diagnostic: due before unseen, weakest due first. Correctly recalled non-due
 // items do not reappear. Exclude archived material and preserve SRS due dates.
 const due=rows.filter(c=>E.due(p[c.id],day)).sort((a,b)=>(p[b.id].weak?1:0)-(p[a.id].weak?1:0)||(p[b.id].lapses||0)-(p[a.id].lapses||0)||p[a.id].due.localeCompare(p[b.id].due));
 const fresh=rows.filter(c=>!p[c.id]?.reviews);
 return [...due,...balance(fresh,Math.max(0,limit-due.length),random)].slice(0,limit)
}
function grade(choice,correct,guessed){if(!Number.isInteger(choice))throw Error('Choose an answer first.');return choice===correct?(guessed?1:3):0}
function skillStats(s,day){const categories=[...new Set(pool(s).map(c=>c.chapter))];return categories.map(chapter=>{const rows=pool(s).filter(c=>c.chapter===chapter),p=s.progress;return {chapter,...E.stats(rows,p,day)}})}
const api={version,advanced,enabled,legacy,active,pool,validatePatch,previewPatch,applyPatch,migrate,queue,grade,skillStats};
if(typeof module!=='undefined')module.exports=api;else root.English=api;
})(typeof window==='undefined'?globalThis:window);
