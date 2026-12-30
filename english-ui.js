/* Dedicated English diagnostic workflow. Existing flashcard / quiz modes stay unchanged. */
let enSession=null,enSummary=null,enFilter={mode:'diagnostic',chapter:'',limit:12};
function enCard(){return enSession&&state.cards.find(c=>c.id===enSession.ids[enSession.index])}
function enModeName(m){return {diagnostic:'Diagnostic practice',weak:'Targeted weak spots',mixed:'Mixed challenge',reading:'Reading passages',cloze:'Cloze passages'}[m]||m}
function renderEnglish(){
 if(enVocabScreen)return enVocabRender();
 if(enSession)return enSessionRender();
 if(enSummary)return enSummaryRender();
 const rows=English.pool(state),old=state.cards.filter(c=>English.legacy(c,state)),st=E.stats(rows,state.progress,today()),categories=English.skillStats(state,today());
 const relevant=state.logs.filter(l=>String(l.mode).startsWith('english-')),last=relevant.slice(-20);
 const oldP=E.stats(old,state.progress,today());
 return '<div class="english-zone">'+header('English · Advanced','TOEIC 840｜高考語境與篇章推論。英文理解優先，不背中文文法術語。')+
 (!rows.length?'<div class="panel"><h2>English v2 題庫尚未匯入</h2><p>保留原有資料；請匯入 English v2 JSON，再開始進階診斷。未匯入前，原英文題仍在一般練習中。</p>'+button('匯入英文進階題庫','import-deck','primary')+'</div>':
 '<div class="grid4">'+cardStat('Advanced items',rows.length,'原創進階題')+cardStat('Due today',st.due,'到期優先')+cardStat('Weak spots',st.weak,'含猜對與答錯')+cardStat('Practiced',st.practiced,'已作答，不等於掌握')+'</div>'+
 '<div class="section grid2"><div class="panel"><h2>Diagnostic practice</h2><p>先練到期與未學題，已熟悉且未到期的題目自動略過。</p><form id="englishForm"><div class="filters">'+field('Mode','<select name="enMode" aria-label="Mode">'+options(['diagnostic','weak','mixed','reading','cloze'],enFilter.mode,null,x=>x,enModeName)+'</select>')+field('Focus','<select name="enChapter" aria-label="Focus">'+options(categories.map(x=>x.chapter),enFilter.chapter,'All topics')+'</select>')+field('Questions','<select name="enLimit" aria-label="Questions">'+options(['5','10','12','15','20','25','30'],String(enFilter.limit),null)+'</select>')+'</div><div class="banner">即時英文解析。猜對也記為待補強；正確且有把握才會快速拉長間隔。閱讀與克漏字模式連續呈現同一篇章，可自選 5 的倍數。</div><button class="primary" type="submit">Start practice →</button></form></div>'+
 '<div class="panel"><h2>Targeted review</h2><p>錯題與猜對的項目優先重練，跨日連續成功後移出盲點。</p><div class="row">'+button('Review weak spots · '+st.weak,'en-weak','primary',st.weak?'':'disabled')+button('5-question diagnosis','en-quick','outline')+'</div><div class="section"><h3>近期表現</h3><p>'+(last.length?('最近 '+last.length+' 題：有把握答對 '+last.filter(l=>l.grade===3).length+' 題；答錯或不確定 '+last.filter(l=>l.grade<2).length+' 題。'):'先完成幾題，即可形成個人弱點。')+'</p></div></div></div>'+
 enVocabDashboard()+
 '<div class="section panel"><div class="section-head"><h2>Skill profile</h2><span class="small">已練 / 題數 · 待補強</span></div>'+categories.map(c=>'<div class="list-item en-skill"><div><strong>'+esc(c.chapter)+'</strong>'+progressBar(c)+'</div><div class="small">'+c.practiced+' / '+c.total+'　'+c.weak+' weak</div>'+button('Practice','en-topic','outline','data-chapter="'+attr(c.chapter)+'"')+'</div>').join('')+'</div>')+
 '<div class="section panel"><div class="section-head"><h2>Legacy English archive</h2>'+badge(old.length+' 張封存')+'</div><p>原英文卡片及 ID、學習紀錄、收藏皆保留；不再加入新版每日複習或診斷。封存卡已練 '+oldP.practiced+' 張、原盲點 '+oldP.weak+' 張。</p><div class="row">'+button('查看封存題目','en-archive','outline')+button('匯出封存英文題庫','en-export-old','secondary',old.length?'':'disabled')+'</div></div></div>'
}
function enStart(mode,chapter='',limit=12){
 if(mode==='reading'||mode==='cloze'){limit=Math.max(5,Math.floor(Number(limit)/5)*5);chapter='';}
 const q=English.queue(state,today(),{mode,chapter,limit});
 if(!q.length){notify(mode==='weak'?'目前沒有符合條件的英文盲點。':mode==='diagnostic'?'這個範圍沒有到期或未學題，可改用 Mixed challenge。':'沒有符合條件的英文進階題。');return}
 enVocabScreen=null;enVocabSession=null;enVocabResult=null;enFilter={mode,chapter,limit:Number(limit)};enSummary=null;enSession={ids:q.map(c=>c.id),index:0,mode,answers:[],choice:null,guessed:false,feedback:null,start:Date.now()};view='english';render();window.scrollTo(0,0);
}
function enSessionRender(){
 const c=enCard(),s=enSession;if(!c){enFinish();return enSummaryRender()}
 const f=s.feedback,p=getP(c);const heading=c.passage?'<div class="en-passage" lang="en"><h3>'+esc(c.topic)+'</h3><p>'+esc(c.passage)+'</p></div><h2 class="en-prompt" lang="en">'+esc(c.prompt)+'</h2>':'<h2 class="en-prompt" lang="en">'+esc(c.question)+'</h2>';
 return '<div class="english-zone study-shell"><div class="study-header"><div class="row">'+button('← End practice','en-end','outline')+badge(enModeName(s.mode))+'</div><div class="small">'+(s.index+1)+' / '+s.ids.length+'</div></div><div class="progress"><span style="width:'+pct(s.index+(f?1:0),s.ids.length)+'%"></span></div>'+
 '<div class="study-card"><div class="row space-between"><div class="chip-row">'+badge(c.type)+badge(c.chapter)+'</div><div class="row">'+button(p.favorite?'★':'☆','en-favorite','outline','aria-label="Favorite"')+button(p.important?'Important ✓':'Important','en-important','outline')+'</div></div>'+heading+
 '<form id="enAnswerForm"><div role="radiogroup" aria-label="Choose the best answer" lang="en">'+c.options.map((o,i)=>'<label class="option en-option '+(f?(i===c.correct?'en-correct':i===f.choice?'en-incorrect':''):'')+'"><input type="radio" name="enChoice" value="'+i+'" '+(s.choice===i?'checked':'')+(f?' disabled':' required')+'><span><strong>'+String.fromCharCode(65+i)+'.</strong> '+esc(o)+'</span></label>').join('')+'</div>'+
 (!f?'<label class="checkrow en-guess"><input type="checkbox" name="enGuessed" '+(s.guessed?'checked':'')+'> Not sure / guessed</label><button type="submit" class="primary big-toggle">Check answer →</button>':'')+'</form>'+
 (f?'<div class="answer en-feedback" lang="en"><strong>'+(f.correct?(f.guessed?'Correct, but uncertain — targeted review':'Correct — confident recall'):'Not quite — targeted review')+'</strong><div><b>Best answer:</b> '+esc(String.fromCharCode(65+c.correct)+'. '+c.options[c.correct])+'</div><p>'+esc(c.answer)+'</p><small>Next review: '+esc(getP(c).due||'')+'</small></div>'+cardSource(c)+enReasonPanel(c)+enVocabAnnotations(c)+button(s.index+1>=s.ids.length?'View results →':'Next question →','en-next','primary big-toggle'):'')+'</div><p class="small en-note">答錯或不確定的題目將自動進入原有錯題與間隔複習紀錄。</p></div>'
}
function enCheck(form){
 const s=enSession,c=enCard();if(!s||!c||s.feedback)return;
 const d=new FormData(form);if(d.get('enChoice')===null){notify('Choose an answer first.');return}
 const choice=Number(d.get('enChoice')),guessed=d.has('enGuessed'),correct=choice===c.correct,g=English.grade(choice,c.correct,guessed);
 const seconds=Math.min(600,Math.max(1,Math.round((Date.now()-s.start)/1000)));
 s.choice=choice;s.guessed=guessed;s.feedback={id:c.id,correct,guessed,choice,grade:g,chapter:c.chapter,seconds,reason:'unknown',logIndex:state.logs.length};
 // Existing record and log pipeline, with extra outcome metadata for English only.
 logGrade(c,g,seconds,'english-'+s.mode,guessed?'Not sure / guessed':'',choice,{englishCorrect:correct,englishGuessed:guessed,...(g<2?{englishReason:'unknown'}:{})});
 s.answers.push(s.feedback);render();$('.en-feedback')?.scrollIntoView({block:'nearest'});
}
function enNext(){
 if(!enSession?.feedback)return;
 const s=enSession;s.index++;s.choice=null;s.guessed=false;s.feedback=null;s.start=Date.now();
 if(s.index>=s.ids.length)enFinish();render();window.scrollTo(0,0)
}
function enFinish(){if(enSession){enSummary={answers:enSession.answers.slice(),mode:enSession.mode};enSession=null}}
function enSummaryRender(){
 const a=enSummary?.answers||[],right=a.filter(x=>x.correct).length,confident=a.filter(x=>x.grade===3).length,uncertain=a.filter(x=>x.correct&&x.guessed).length,wrong=a.length-right;
 return '<div class="english-zone">'+header('Practice results','Scores describe this set only. All submitted answers have been saved.')+'<div class="grid4">'+cardStat('Answered',a.length,'本次作答')+cardStat('Accuracy',a.length?Math.round(right/a.length*100):0,'% 正確率（含猜對）')+cardStat('Confident',confident,'有把握正確')+cardStat('Needs work',wrong+uncertain,'答錯 '+wrong+' · 猜對 '+uncertain)+'</div><div class="section panel"><h2>Review priorities</h2>'+
 (a.filter(r=>r.grade<2).length?a.filter(r=>r.grade<2).map(r=>{let c=state.cards.find(c=>c.id===r.id);return c?'<details class="en-review"><summary>'+esc(c.prompt||c.question.slice(0,130))+'　'+badge(r.correct?'Guessed':'Incorrect','warn')+'</summary><div lang="en"><p>'+esc(c.passage||'')+'</p><p><b>Best answer:</b> '+esc(c.options[c.correct])+'</p><p>'+esc(c.answer)+'</p></div></details>':''}).join(''):!a.length?'<p>No answers submitted in this session.</p>':'<p>No uncertain or incorrect answers in this set. Your next diagnostic session will focus on due and new items.</p>')+
 '<div class="row section">'+button('Review weak spots','en-weak','primary',a.some(x=>x.grade<2)?'':'disabled')+button('Vocabulary notebook','en-vocab-list','outline')+button('Back to English','en-home','outline')+'</div></div></div>'
}
