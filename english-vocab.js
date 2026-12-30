/* Pure English vocabulary notebook. Separate from main question SRS. */
(function(root){
 'use strict';
 const E=typeof module!=='undefined'?require('./engine.js'):root.Engine;
 const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
 const reasonKeys=['vocabulary','reading','grammar','careless','other','unknown'];
 const reasonLabels={vocabulary:'字彙不足',reading:'閱讀理解／推論',grammar:'文法／用法',careless:'粗心／選錯',other:'其他',unknown:'尚未判斷'};
 function ensure(s){
  if(s.englishVocabulary==null)s.englishVocabulary={schema:1,entries:{},logs:[]};
  const v=s.englishVocabulary;
  if(v.schema!==1||!v.entries||typeof v.entries!=='object'||Array.isArray(v.entries)||!Array.isArray(v.logs))throw Error('英文單字弱點庫格式不正確；為保護資料，未重置。');
  for(const [k,r] of Object.entries(v.entries)){
   if(!/^EV-[a-f0-9]{16}$/.test(k)||!r||r.id!==k||!['word','meaning','similar','example','kind','added'].every(x=>typeof r[x]==='string')||!Array.isArray(r.contexts)||!r.progress||typeof r.progress!=='object'||typeof r.progress.due!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(r.progress.due))throw Error('英文單字弱點紀錄格式不正確；未重置。');
  }
  return v;
 }
 function optionNote(c,i,data){
  const n=data&&own(data,c?.id)?data[c.id]:null, value=n?.[i];
  // Edited or custom questions never receive stale annotations by position.
  return value&&value.option===c.options?.[i]?value:null
 }
 function mark(s,c,i,data,day){
  const n=optionNote(c,i,data);
  if(!n)throw Error('此選項尚無已編寫的字彙解析。');
  const v=ensure(s),existing=own(v.entries,n.id)?v.entries[n.id]:null;
  const context={cardId:c.id,optionIndex:i,option:n.option,translation:n.translation,question:c.prompt||c.question};
  if(existing){
   if(!existing.contexts.some(x=>x.cardId===c.id&&x.optionIndex===i&&x.option===n.option))existing.contexts.push(context);
   if(existing.lastFlag!==day||!existing.progress.weak){
    // Encountering and explicitly marking an unfamiliar target again resets its
    // weak status and due date, not its historical review count or source contexts.
    existing.progress={...existing.progress,weak:true,streak:0,due:day,interval:0};
    existing.lastFlag=day;
   }
   return existing;
  }
  const e={id:n.id,word:n.word,meaning:n.meaning,similar:n.similar,example:n.example,kind:n.kind,added:day,lastFlag:day,contexts:[context],progress:{weak:true,due:day,interval:0,reviews:0,streak:0}};
  v.entries[n.id]=e;return e;
 }
 function list(s){return Object.values(ensure(s).entries)}
 function counts(s,day){const a=list(s);return {total:a.length,due:a.filter(x=>x.progress.due<=day).length,weak:a.filter(x=>x.progress.weak).length,mastered:a.filter(x=>E.mastered(x.progress)).length}}
 function queue(s,day,mode='due',limit=10){
  const a=list(s).filter(x=>mode==='all'||mode==='weak'&&x.progress.weak||mode==='due'&&x.progress.due<=day);
  return a.sort((a,b)=>(a.progress.due<=day?-1:0)-(b.progress.due<=day?-1:0)||a.progress.due.localeCompare(b.progress.due)||(b.progress.lapses||0)-(a.progress.lapses||0)||a.word.localeCompare(b.word)).slice(0,Math.max(1,Number(limit)||10));
 }
 function rate(s,id,grade,day,seconds=0){
  const v=ensure(s),e=own(v.entries,id)?v.entries[id]:null;
  if(!e)throw Error('無此字彙紀錄');
  e.progress=E.record(e.progress,grade,day,seconds);v.logs.push({id,day,grade,seconds});return e;
 }
 function reasonCounts(logs){
  let r=Object.fromEntries(reasonKeys.map(x=>[x,0]));
  for(const l of logs){
   if(String(l.mode||'').startsWith('english-')&&l.grade<2){
    const reason=reasonKeys.includes(l.englishReason)?l.englishReason:'unknown';r[reason]++;
   }
  }
  return r;
 }
 function reasonHint(c){return c.type==='Reading'?'reading':c.type==='Usage'||c.type==='Error identification'?'grammar':c.type==='Vocabulary'||c.type==='Vocabulary in context'?'vocabulary':null}
 const api={ensure,optionNote,mark,list,counts,queue,rate,reasonCounts,reasonHint,reasonKeys,reasonLabels};
 if(typeof module!=='undefined')module.exports=api;else root.EnglishVocab=api;
})(typeof window==='undefined'?globalThis:window);
