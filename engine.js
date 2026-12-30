/* Pure learning engine. Local-day dates, stable IDs, no remote services. */
(function(root){
const DAY=86400000;
function day(v=new Date()){const d=v instanceof Date?v:new Date(v);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function addDays(s,n){let [y,m,d]=s.split('-').map(Number);let x=new Date(y,m-1,d,12);x.setDate(x.getDate()+n);return day(x)}
function diff(a,b){return Math.round((Date.parse(a+'T00:00:00Z')-Date.parse(b+'T00:00:00Z'))/DAY)}
const norm=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu,'');
function record(p={},grade,today,seconds=0){
 if(![0,1,2,3].includes(grade))throw Error('無效評分');
 const distinct=p.lastDay!==today, good=grade>=2, lapse=grade<=1;
 let streak=lapse?0:(distinct?(p.streak||0)+1:Math.max(1,p.streak||0));
 let interval;
 if(grade===0)interval=1;
 else if(grade===1)interval=1;
 else if(!distinct) interval=Math.max(1,p.interval||1);
 else if(p.due&&p.due>today&&p.lastGrade>=2)interval=Math.max(1,diff(p.due,today)); // early review never inflates interval
 else if(grade===2)interval=[1,3,7,14,30,60,90][Math.min(6,streak-1)];
 else interval=[3,7,14,30,60,90,120][Math.min(6,streak-1)];
 const goodDays=[...new Set([...(p.goodDays||[]),...(good?[today]:[])])].slice(-60);
 const hadWeak=(p.weak||false)||lapse;const weak=hadWeak&&(lapse||streak<2);
 return {...p,seen:true,seenAt:p.seenAt||today,reviews:(p.reviews||0)+1,lapses:(p.lapses||0)+(lapse?1:0),forgotten:(p.forgotten||0)+(grade===0?1:0),lastGrade:grade,lastDay:today,due:addDays(today,interval),interval,streak,goodDays,weak,seconds:(p.seconds||0)+Math.max(0,seconds)};
}
function mastered(p){return !!(p&&p.reviews&&p.lastGrade>=2&&p.interval>=7&&(p.goodDays||[]).length>=2&&p.streak>=2)}
function due(p,today){return !!(p?.reviews&&p.due<=today)}
function stats(cards,progress,today){let s={total:cards.length,seen:0,practiced:0,mastered:0,due:0,weak:0,reviews:0,new:0};for(const c of cards){let p=progress[c.id]||{};s.seen+=!!p.seen;s.practiced+=!!p.reviews;s.mastered+=mastered(p);s.due+=due(p,today);s.weak+=!!p.weak;s.reviews+=p.reviews||0;s.new+=!p.reviews}return s}
function shuffle(a,rand=Math.random){let b=a.slice();for(let i=b.length-1;i>0;i--){let j=Math.floor(rand()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b}
function queue(cards,p,today,opts={},newRemaining=20,unlocked=()=>true){
 let a=cards.filter(c=>(!opts.subject||c.subject===opts.subject)&&(!opts.chapter||c.chapter===opts.chapter)&&(!opts.priority||c.priority===opts.priority)&&(!opts.type||c.type===opts.type)&&unlocked(c));
 if(opts.mode==='weak')a=a.filter(c=>p[c.id]?.weak);else if(opts.mode==='favorites')a=a.filter(c=>p[c.id]?.favorite||p[c.id]?.important);else if(opts.mode==='new')a=a.filter(c=>!p[c.id]?.reviews);else if(opts.mode==='due')a=a.filter(c=>due(p[c.id],today));else if(opts.mode==='daily'){
  const old=a.filter(c=>due(p[c.id],today)).sort((a,b)=>(p[a.id].due||'').localeCompare(p[b.id].due||'')||(p[b.id].lapses||0)-(p[a.id].lapses||0));
  let fresh=a.filter(c=>!p[c.id]?.reviews);
  if(opts.order==='random')fresh=shuffle(fresh);else fresh.sort((a,b)=>a.priority.localeCompare(b.priority));
  return [...old,...fresh.slice(0,Math.max(0,newRemaining))].slice(0,opts.limit||Infinity)
 }
 if(opts.mode==='new')a=a.slice(0,Math.max(0,newRemaining));
 if(opts.order==='random')a=shuffle(a);else if(opts.mode==='weak')a.sort((a,b)=>(p[b.id]?.lapses||0)-(p[a.id]?.lapses||0));
 return a.slice(0,opts.limit||Infinity)
}
const subjects=['行政法','社會學','社會工作','社會福利政策與法規','中華民國憲法','法學緒論','英文','國文'];
function makePlan(cards,start='2026-12-30',days=38,phase='第一輪'){
 let groups=subjects.map(s=>[...new Set(cards.filter(c=>c.subject===s).map(c=>c.chapter))].map(chapter=>({subject:s,chapter})));
 const order=[0,1,3,0,2,1,3,4,5,6,0,2,3,1,6,4,5,7];let stream=[],index=0;
 while(groups.some(a=>a.length)){let g=groups[order[index++%order.length]];if(g.length)stream.push(g.shift())}
 return stream.map((x,i)=>({id:'P-'+phase+'-'+i+'-'+x.subject,start,phase,date:addDays(start,Math.min(days-1,Math.floor(i*days/stream.length))),...x,read:false,recall:false}));
}
function parseCSV(raw){
 let rows=[],row=[],field='',quoted=false,s=raw.replace(/^\uFEFF/,'');
 for(let i=0;i<s.length;i++){let c=s[i];if(quoted){if(c==='"'){if(s[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c}else if(c==='"'&&field==='')quoted=true;else if(c===','){row.push(field);field=''}else if(c==='\n'){row.push(field.replace(/\r$/,''));rows.push(row);row=[];field=''}else field+=c}
 if(quoted)throw Error('CSV 引號未閉合');if(field||row.length){row.push(field.replace(/\r$/,''));rows.push(row)}
 const headers=rows.shift()?.map(s=>s.trim())||[];return rows.filter(a=>a.some(Boolean)).map(a=>Object.fromEntries(headers.map((h,i)=>[h,a[i]??''])));
}
function validCard(x){
 if(!x||typeof x!=='object'||Array.isArray(x))throw Error('卡片格式錯誤');
 if(typeof x.question!=='string'||!x.question.trim()||typeof x.answer!=='string'||!x.answer.trim())throw Error('每張卡須有 question 和 answer');
 if(!subjects.includes(x.subject))throw Error('無效科目：'+x.subject);
 if(typeof x.chapter!=='string'||!x.chapter.trim())throw Error('缺少章節');
 if(x.id&&(!/^[\p{L}\p{N}_.·・-]{1,160}$/u.test(x.id)||['__proto__','prototype','constructor'].includes(x.id)))throw Error('無效 ID');
 if(x.options!==undefined&&(!Array.isArray(x.options)||x.options.length<2||x.options.some(a=>typeof a!=='string')||!Number.isInteger(x.correct)||x.correct<0||x.correct>=x.options.length))throw Error('選項或正解索引錯誤');
 return {...x,question:x.question.trim(),answer:x.answer.trim(),chapter:x.chapter.trim(),priority:['A','B','C'].includes(x.priority)?x.priority:'B',type:typeof x.type==='string'&&x.type?x.type:'名詞／要點回憶',source:typeof x.source==='string'?x.source:'自行匯入'}
}
function mergeDeck(existing,incoming,idFactory){
 const map=new Map(existing.map(c=>[c.id,c]));let duplicates=0,added=0,updated=0;let newIds=new Set;
 for(let raw of incoming){let x=validCard(raw);if(x.id&&newIds.has(x.id))throw Error('匯入檔中重複 ID：'+x.id);if(x.id)newIds.add(x.id);const same=[...map.values()].find(c=>c.id!==x.id&&c.subject===x.subject&&norm(c.question)===norm(x.question));if(same){duplicates++;continue}if(x.id&&map.has(x.id))updated++;else{added++;x.id=x.id||idFactory()}map.set(x.id,x)}
 return {cards:[...map.values()],added,updated,duplicates}
}
const api={day,addDays,diff,norm,record,mastered,due,stats,queue,shuffle,subjects,makePlan,parseCSV,validCard,mergeDeck};
if(typeof module!=='undefined')module.exports=api;else root.Engine=api;
})(typeof window==='undefined'?globalThis:window);
