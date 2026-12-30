/* Post-answer support and independent vocabulary reviews. No translations before submitting. */
let enVocabScreen=null,enVocabSession=null,enVocabResult=null;
const enOptionData=window.ENGLISH_OPTION_NOTES||{};
function enNote(c,i){return EnglishVocab.optionNote(c,i,enOptionData)}
function enVocabDashboard(){
 const counts=EnglishVocab.counts(state,today()),reasons=EnglishVocab.reasonCounts(state.logs);
 return '<div class="section grid2"><div class="panel en-vocab-panel"><div class="section-head"><h2>Vocabulary notebook</h2>'+badge('個人字彙庫')+'</div><p>只收錄你作答後標記的單字與片語，不改動原英文題目進度。</p><div class="en-vocab-metrics"><div><strong>'+counts.total+'</strong><small>已收錄</small></div><div><strong>'+counts.due+'</strong><small>今日到期</small></div><div><strong>'+counts.weak+'</strong><small>待補強</small></div><div><strong>'+counts.mastered+'</strong><small>已掌握</small></div></div><div class="row section">'+button('複習今日到期','en-vocab-due','primary',counts.due?'':'disabled')+button('單字弱點庫','en-vocab-list','outline')+'</div></div>'+
 '<div class="panel"><h2>Error diagnosis</h2><p>根據你答錯或不確定後自行標記的主要原因統計，不以題型自動判定。</p><div class="en-reason-metrics">'+EnglishVocab.reasonKeys.map(k=>'<div class="list-item row space-between"><span>'+esc(EnglishVocab.reasonLabels[k])+'</span><strong>'+reasons[k]+'</strong></div>').join('')+'</div></div></div>';
}
function enVocabAnnotations(c){
 const notes=c.options.map((o,i)=>enNote(c,i));
 return '<section class="en-option-notes"><div class="section-head"><h2>Vocabulary &amp; expressions</h2><span class="small">作答後字彙補充</span></div><p class="small">比較每個選項的語意。句子選項挑出一個核心字彙／片語；文法用法提供自然替代表達，不要求中文文法名稱。</p>'+
 c.options.map((o,i)=>{
  const n=notes[i],correct=i===c.correct,picked=i===enSession.feedback.choice;
  if(!n)return '<div class="en-option-detail"><strong>'+String.fromCharCode(65+i)+'. '+esc(o)+'</strong><p class="small">此選項是自訂或已修改的內容，尚無已編寫字彙解析。</p></div>';
  const entry=EnglishVocab.ensure(state).entries[n.id],marked=entry?.contexts?.some(x=>x.cardId===c.id&&x.optionIndex===i&&x.option===n.option)&&entry.lastFlag===today();
  return '<article class="en-option-detail '+(correct?'en-option-detail-correct':'')+'"><div class="row space-between en-option-title"><strong lang="en">'+String.fromCharCode(65+i)+'. '+esc(o)+'</strong>'+ (correct?badge('Correct answer'):picked?badge('Your answer','warn'):'')+'</div><p class="en-zh">'+esc(n.translation)+'</p>'+
  '<div class="en-target"><span class="small">Study target</span><strong lang="en">'+esc(n.word)+'</strong><span> '+esc(n.meaning)+'</span></div><div class="en-lex-line"><span class="small">Similar / related expressions</span><div lang="en">'+esc(n.similar)+'</div></div><div class="en-lex-line"><span class="small">Example</span><div lang="en">'+esc(n.example)+'</div></div>'+
  '<div class="row section">'+button(marked?'✓ 已加入字彙弱點庫':'不認識這個單字／片語','en-vocab-mark',marked?'outline':'secondary','data-option="'+i+'" '+(marked?'disabled':''))+'</div></article>';
 }).join('')+'</section>';
}
function enReasonPanel(c){
 const f=enSession.feedback;if(!f||f.grade>=2)return '';
 const hint=EnglishVocab.reasonHint(c),reason=f.reason||'unknown';
 return '<section class="en-reason-panel"><h2>Why was this difficult?</h2><p class="small">請選擇最主要的一項原因；字彙收藏不代表一定因字彙答錯。'+(hint?'本題類型：'+esc(EnglishVocab.reasonLabels[hint])+'，僅供參考。':'')+'</p><div class="row en-reasons">'+EnglishVocab.reasonKeys.map(k=>button(esc(EnglishVocab.reasonLabels[k]),'en-reason',k===reason?'primary':'outline','data-reason="'+k+'" aria-pressed="'+(k===reason)+'"')).join('')+'</div></section>';
}
function enSetReason(key){
 const f=enSession?.feedback;if(!f||f.grade>=2||!EnglishVocab.reasonKeys.includes(key))return;
 const log=state.logs[f.logIndex];if(!log||log.id!==f.id||!String(log.mode).startsWith('english-'))return;
 f.reason=key;log.englishReason=key;save();
 // Update only buttons to keep the current reading position.
 $$('.en-reasons [data-reason]').forEach(b=>{const selected=b.dataset.reason===key;b.classList.toggle('primary',selected);b.classList.toggle('outline',!selected);b.setAttribute('aria-pressed',String(selected))});
}
function enMarkOption(i,b){
 const c=enCard();if(!c||!enSession?.feedback)return;
 const n=enNote(c,i);if(!n)return;
 const e=EnglishVocab.mark(state,c,i,enOptionData,today());save();
 b.textContent='✓ 已加入字彙弱點庫';b.disabled=true;b.className='outline';
 notify(e.word+' 已加入，今日即可複習。');
}
function enVocabRender(){
 if(enVocabSession){
  const s=enVocabSession,e=EnglishVocab.ensure(state).entries[s.ids[s.index]];if(!e){enVocabSession=null;enVocabScreen='list';return enVocabRender()}
  const revealed=s.revealed;
  return '<div class="english-zone study-shell"><div class="study-header">'+button('← 結束單字複習','en-vocab-end','outline')+'<span class="small">'+(s.index+1)+' / '+s.ids.length+'</span></div><div class="progress"><span style="width:'+pct(s.index,s.ids.length)+'%"></span></div><div class="study-card en-vocab-study"><span class="badge">Recall the meaning</span><h2 lang="en">'+esc(e.word)+'</h2><p lang="en">'+esc(e.example)+'</p><p class="small">先在腦中回想意思，可以用英文理解，不需要翻成中文。</p>'+
  (!revealed?button('Reveal meaning','en-vocab-reveal','primary big-toggle'):'<div class="answer"><h3>'+esc(e.meaning)+'</h3><p lang="en"><strong>Similar / related expressions:</strong> '+esc(e.similar)+'</p><p lang="en"><strong>Example:</strong> '+esc(e.example)+'</p><details><summary>原題語境</summary>'+e.contexts.map(c=>'<div class="list-item"><p lang="en">'+esc(c.question)+'</p><p lang="en">'+esc(c.option)+'</p><p>'+esc(c.translation)+'</p></div>').join('')+'</details></div><div class="ratings">'+[0,1,2,3].map((g)=>button(['完全不熟','有點模糊','正確回憶','非常熟悉'][g],'en-vocab-grade','rating r'+g,'data-grade="'+g+'"')).join('')+'</div>')+'</div></div>';
 }
 if(enVocabResult){
  const r=enVocabResult;return '<div class="english-zone">'+header('Vocabulary review complete','本組字彙複習已獨立記錄，原題目評分不變。')+'<div class="grid2">'+cardStat('已複習',r.count,'已儲存的自評次數')+cardStat('答得出',r.good,'正確回憶／非常熟悉')+'</div><div class="row section">'+button('單字弱點庫','en-vocab-list','primary')+button('返回英文','en-vocab-home','outline')+'</div></div>';
 }
 const rows=EnglishVocab.list(state).sort((a,b)=>a.progress.due.localeCompare(b.progress.due)||a.word.localeCompare(b.word)),n=EnglishVocab.counts(state,today());
 return '<div class="english-zone">'+header('Vocabulary notebook','你的字彙弱點｜與英文原題間隔複習分開。',button('← 返回英文','en-vocab-home','outline'))+
 '<div class="grid4">'+cardStat('已收錄',n.total,'獨立字彙／片語')+cardStat('今日到期',n.due,'含逾期')+cardStat('待補強',n.weak,'跨日驗收')+cardStat('已掌握',n.mastered,'熟悉且跨日驗收')+'</div>'+
 '<div class="panel section"><div class="row">'+button('到期複習（最多10）','en-vocab-due','primary',n.due?'':'disabled')+button('不熟悉單字（最多10）','en-vocab-weak','secondary',n.weak?'':'disabled')+button('全部字彙（最多10）','en-vocab-all','outline',n.total?'':'disabled')+'</div><p class="small">標記後立即到期。答錯／模糊隔日複習；成功回憶依原有間隔規則安排，跨日連續成功才移出盲點。所有已收錄的字彙仍按到期日繼續複習。</p></div>'+
 '<div class="section panel"><h2>收錄字彙</h2>'+(rows.length?rows.map(e=>'<details class="en-vocab-entry"><summary><span lang="en">'+esc(e.word)+'</span> '+badge(e.progress.weak?'待補強':'已驗收')+' <span class="small">Next: '+esc(e.progress.due)+'</span></summary><div><p>'+esc(e.meaning)+'</p><p lang="en">'+esc(e.similar)+'</p><p lang="en">'+esc(e.example)+'</p><p class="small">來源 '+e.contexts.length+' 個選項 · 複習 '+(e.progress.reviews||0)+' 次</p>'+button('練這個字彙','en-vocab-one','outline','data-id="'+attr(e.id)+'"')+'</div></details>').join(''):'<p>還沒有標記過字彙。到英文診斷作答後，點選「不認識這個單字／片語」。</p>')+'</div></div>';
}
function enVocabStart(mode,id){
 const entries=id?[EnglishVocab.ensure(state).entries[id]].filter(Boolean):EnglishVocab.queue(state,today(),mode,10);
 if(!entries.length){notify('目前沒有符合條件的字彙。');return}
 enVocabScreen='list';enVocabResult=null;enVocabSession={ids:entries.map(x=>x.id),index:0,revealed:false,good:0,start:Date.now()};render();window.scrollTo(0,0);
}
function enVocabRate(g){
 const s=enVocabSession;if(!s||!s.revealed||![0,1,2,3].includes(g))return;
 EnglishVocab.rate(state,s.ids[s.index],g,today(),Math.min(600,Math.max(1,Math.round((Date.now()-s.start)/1000))));save();s.good+=g>=2;s.index++;
 if(s.index>=s.ids.length){enVocabResult={count:s.index,good:s.good};enVocabSession=null}else{s.revealed=false;s.start=Date.now()}
 render();window.scrollTo(0,0);
}
function enVocabAction(a,b){
 if(a==='en-vocab-mark'){enMarkOption(Number(b.dataset.option),b);return true}
 if(a==='en-reason'){enSetReason(b.dataset.reason);return true}
 if(a==='en-vocab-list'){enVocabScreen='list';enVocabResult=null;enVocabSession=null;render();window.scrollTo(0,0);return true}
 if(a==='en-vocab-home'){enSummary=null;enVocabScreen=null;enVocabResult=null;enVocabSession=null;render();window.scrollTo(0,0);return true}
 if(a==='en-vocab-due'||a==='en-vocab-weak'||a==='en-vocab-all'||a==='en-vocab-one'){enVocabStart(a.slice(9),a==='en-vocab-one'?b.dataset.id:null);return true}
 if(a==='en-vocab-reveal'){if(enVocabSession){enVocabSession.revealed=true;render()}return true}
 if(a==='en-vocab-grade'){enVocabRate(Number(b.dataset.grade));return true}
 if(a==='en-vocab-end'){if(enVocabSession){enVocabResult={count:enVocabSession.index,good:enVocabSession.good};enVocabSession=null;render()}return true}
 return false;
}
