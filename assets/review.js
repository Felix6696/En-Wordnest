'use strict';
// Durable, local-date review scheduling. Vocabulary stays in its original book.
const REVIEW_INTERVALS=[1,3,7,14,30];
let reviewTimer=0,reviewPreview=null;
const REVIEW_PREVIEW_LABEL='PREVIEW / 示例预览 · 不计入学习记录';
const REVIEW_EXAMPLES=[
 {word:'bloom',ipa:'bluːm',pos:'v.',meaning:'开花；绽放'},
 {word:'gentle',ipa:'ˈdʒentl',pos:'adj.',meaning:'温柔的；轻柔的'},
 {word:'journey',ipa:'ˈdʒɜːrni',pos:'n.',meaning:'旅行；旅程'},
 {word:'wonder',ipa:'ˈwʌndər',pos:'n.',meaning:'惊奇；奇迹'}
];
function reviewSession(){return reviewPreview||state.review}
function reviewSessionWord(key){return reviewPreview?REVIEW_EXAMPLES.find(w=>reviewKey(w)===key):reviewWord(key)}
function reviewEndPreview(){if(!reviewPreview)return;reviewStopAuto();reviewPreview=null;if(window.speechSynthesis)speechSynthesis.cancel()}
function reviewPreviewOpen(stage=1){
 reviewStopAuto();const a=reviewNewBatch(REVIEW_EXAMPLES.slice(0,2).map(reviewKey));a.stage=stage;
 if(stage>=2){a.checked=a.keys.slice();a.queue=reviewQueue(a.keys)}
 if(stage===3){a.queue=[];a.done=a.total;a.recall=a.keys.slice()}
 reviewPreview={active:a,auto:false};reviewRender();
}
const reviewKey=w=>w.word.trim().toLowerCase();
function reviewDayAdd(day,n){const [y,m,d]=day.split('-').map(Number);return localDay(new Date(y,m-1,d+n,12))}
function reviewDateValid(x){if(typeof x!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;return reviewDayAdd(x,0)===x}
function reviewIntervalsValid(a){return Array.isArray(a)&&a.length>0&&a.length<=12&&a.every((n,i)=>Number.isInteger(n)&&n>0&&n<=365&&(!i||n>a[i-1]))}
function reviewValid(s){
 if(s.review===undefined)return true;
 const r=s.review,strings=a=>Array.isArray(a)&&a.every(x=>typeof x==='string'),unique=a=>strings(a)&&new Set(a).size===a.length,num=n=>Number.isSafeInteger(n)&&n>=0;
 if(!r||r.v!==1||!reviewIntervalsValid(r.intervals)||typeof r.auto!=='boolean'||!Array.isArray(r.records)||!Array.isArray(r.history))return false;
 const keys=new Set(),members=new Set();
 if(!r.records.every(x=>x&&typeof x.key==='string'&&x.key&&x.key===x.key.trim().toLowerCase()&&(x.manual===undefined||typeof x.manual==='boolean')&&!members.has(reviewMembership(x,x.key))&&members.add(reviewMembership(x,x.key))&&keys.add(x.key)&&Number.isSafeInteger(x.id)&&x.id>0&&reviewDateValid(x.first)&&reviewDateValid(x.due)&&reviewIntervalsValid(x.intervals)&&num(x.step)&&x.step<=x.intervals.length&&typeof x.complete==='boolean'&&(x.last===null||reviewDateValid(x.last))))return false;
 if(!r.history.every(h=>h&&reviewDateValid(h.date)&&unique(h.words)&&unique(h.difficult)&&h.difficult.every(k=>h.words.includes(k))&&num(h.firstCorrect)))return false;
 const a=r.active;if(a===null)return true;if(!a||typeof a.id!=='string'||!reviewDateValid(a.date)||!unique(a.keys)||!a.keys.length||(a.cohort!==undefined&&(!reviewDateValid(a.cohort)||typeof a.manual!=='boolean'||!a.keys.every(k=>members.has(reviewMembership({first:a.cohort,manual:a.manual},k)))))||!a.keys.every(k=>keys.has(k))||![1,2,3].includes(a.stage)||!unique(a.checked)||!a.checked.every(k=>a.keys.includes(k))||!unique(a.difficult)||!a.difficult.every(k=>a.keys.includes(k))||!unique(a.recall)||!a.recall.every(k=>a.keys.includes(k))||typeof a.revealed!=='boolean'||typeof a.right!=='boolean'||!num(a.done)||!num(a.firstCorrect)||!num(a.total)||a.total!==a.keys.length*2||a.done>a.total)return false;
 if(!Array.isArray(a.queue)||!a.queue.every(q=>q&&a.keys.includes(q.key)&&['en','zh'].includes(q.dir)&&(q.retry===undefined||typeof q.retry==='boolean'))||new Set(a.queue.map(q=>q.key+'|'+q.dir)).size!==a.queue.length||!Array.isArray(a.wrong)||new Set(a.wrong).size!==a.wrong.length||!a.wrong.every(i=>Number.isInteger(i)&&i>=0&&i<4))return false;
 if(a.opts!==null&&(!Array.isArray(a.opts)||a.opts.length!==4||!a.opts.every(o=>o&&typeof o.word==='string'&&typeof o.meaning==='string'&&o.meaning.trim()&&(o.pos===undefined||typeof o.pos==='string')&&(o.senses===undefined||(Array.isArray(o.senses)&&o.senses.every(v=>v&&typeof v.pos==='string'&&typeof v.meaning==='string'))))||new Set(a.opts.map(reviewKey)).size!==4))return false;
 if((a.right||a.wrong.length)&&(!a.opts||!a.queue.length))return false;
 if(a.opts&&(!a.queue.length||!a.opts.some(o=>reviewKey(o)===a.queue[0].key)))return false;
 if(a.stage>=2&&a.checked.length!==a.keys.length)return false;
 if(a.stage===3&&(a.queue.length||a.done!==a.total))return false;
 if(a.stage===1&&(a.queue.length||a.done||a.opts||a.right||a.wrong.length))return false;
 if(a.stage===2&&a.queue.length+a.done!==a.total)return false;
 return true;
}
function reviewEnsure(s){return s.review||(s.review={v:1,intervals:REVIEW_INTERVALS.slice(),auto:false,records:[],active:null,history:[]})}
function reviewWord(key,s=state){const r=s.review?.records.find(x=>x.key===key),ws=s.groups.flatMap(g=>g.words);return ws.find(w=>w.id===r?.id&&reviewKey(w)===key)||ws.find(w=>reviewKey(w)===key)}
// Lexical identity is shared, while each qualifying study date owns its own schedule.
const reviewMembership=(r,key)=>JSON.stringify([r.first,!!r.manual,key]);
const sameCohort=(a,b)=>a.first===b.first&&!!a.manual===!!b.manual;
function reviewEnroll(s,w,day=localDay(),source='existing'){
 const r=reviewEnsure(s),key=reviewKey(w);if(r.records.some(x=>x.key===key&&(source!=='learned'||(x.first===day&&!x.manual))))return false;
 r.records.push({key,...(source==='manual'?{manual:true}:{}),id:w.id,first:day,due:reviewDayAdd(day,REVIEW_INTERVALS[0]),step:0,intervals:REVIEW_INTERVALS.slice(),last:null,complete:false});return true;
}
function initializeReview(){
 if(storageBad||localTabStale)return;
 if(state.review){
  const fixed=a=>a.join()===REVIEW_INTERVALS.join();
  // Keep recorded history. Recover a missing batch from retained evidence only if both requirements were met.
  const ledger=state.daily,byWord=new Map(state.groups.flatMap(g=>g.words.map(w=>[reviewKey(w),w])));
  const existing=new Set(state.review.records.filter(x=>!x.manual&&x.first===ledger?.date).map(x=>x.key));
  const {masks,remembered}=studyEvidence(ledger);
  const missing=ledger?.date&&reviewDateValid(ledger.date)&&ledger.date<=localDay()?[...masks].filter(([key,mask])=>studyModeCount(mask)>=STUDY_MODE_MIN&&remembered.has(key)&&!existing.has(key)&&byWord.has(key)).map(([key])=>key):[];
  if(!missing.length&&fixed(state.review.intervals)&&state.review.records.every(x=>fixed(x.intervals)))return;
  const n=structuredCopy(state);n.review.intervals=REVIEW_INTERVALS.slice();
  for(const key of missing){const w=byWord.get(key);reviewEnroll(n,w,ledger.date,'learned');if(ledger.date===localDay())logWord(n,'learned',w)}
  for(const x of n.review.records){if(fixed(x.intervals))continue;x.intervals=REVIEW_INTERVALS.slice();
   if(x.complete){x.step=x.intervals.length;continue}
   // Keep completed work and tomorrow's remedial appointment; never postpone overdue work.
   const next=x.last?x.intervals.findIndex(i=>reviewDayAdd(x.first,i)>x.last):0;
   x.step=next<0?x.intervals.length-1:next;const target=reviewDayAdd(x.first,x.intervals[x.step]);if(target<x.due)x.due=target;
  }
  save(n);return;
 }
 const n=structuredCopy(state);reviewEnsure(n);
 // Recover only actual retained listening records, never infer history from word creation.
 for(const x of n.daily?.learned||[]){const date=localDay(new Date(x.at)),w=n.groups.flatMap(g=>g.words).find(w=>reviewKey(w)===x.word.trim().toLowerCase());if(w&&date===n.daily.date&&date<=localDay())reviewEnroll(n,w,date)}
 if(save(n))initializeReview();
}
function reviewPool(s=state){const keys=new Set(s.groups.flatMap(g=>g.words.map(reviewKey)));return (s.review?.records||[]).filter(r=>keys.has(r.key))}
function reviewDue(pool=reviewPool()){const today=localDay();return pool.filter(r=>!r.complete&&r.due<=today).sort((a,b)=>a.due.localeCompare(b.due)||a.key.localeCompare(b.key))}
function reviewOffer(s=state){
 const pool=reviewPool(s),due=reviewDue(pool),today=localDay();
 if(due.length){const first=due.find(x=>x.due===due[0].due&&x.first===reviewDayAdd(today,-1)&&!x.manual)||due[0];return {due,batch:due.filter(x=>sameCohort(x,first)),extra:false}}
 if(s.review?.history.some(h=>h.date===today))return {due,batch:[],extra:false};
 // On a gap day offer one optional round of previously learned words, least recently reviewed first.
 const eligible=pool.filter(x=>x.first<today&&x.last!==today).sort((a,b)=>(a.last||a.first).localeCompare(b.last||b.first)||a.key.localeCompare(b.key));
 const batch=eligible.filter(x=>sameCohort(x,eligible[0]));
 return {due,batch,extra:batch.length>0};
}
function reviewHomeCard(){
 const {due,batch,extra}=reviewOffer(),yesterday=reviewDayAdd(localDay(),-1),fresh=due.filter(r=>r.first===yesterday).length,a=state.review?.active,finished=(state.review?.history||[]).filter(x=>x.date===localDay()),count=new Set(finished.flatMap(h=>h.words)).size;
 const upcoming=(state.review?.records||[]).filter(r=>!r.complete&&r.due>localDay()&&reviewWord(r.key)).sort((a,b)=>a.due.localeCompare(b.due))[0];
 return `<section class="reviewHome" aria-labelledby="reviewTitle"><div class="sectionHeading"><h2 id="reviewTitle">每日复习</h2><button data-act="reviewSettings" aria-label="查看自动复习计划">${icon('review')} 计划</button></div><div class="reviewHomeCard"><button class="reviewPreviewButton" data-act="reviewPreview" aria-label="预览复习三关" title="预览复习三关">${icon('memory')}</button><div class="reviewHomeBody"><div class="reviewEmblem">${icon('book')}</div><div class="reviewHomeText"><div class="eyebrow">LET WORDS TAKE ROOT</div><h3>${a?'继续你的三关挑战':due.length?`这一批，重逢${batch.length}个词`:extra?`回顾${batch.length}个旧词`:count?'今天的复习已完成':'让记忆慢慢扎根'}</h3><p>${due.length?`昨日新学${fresh}词 · 以往到期${due.length-fresh}词`:extra?'今日没有到期词，可以温习更早学过的词。':upcoming?`下次复习：${upcoming.due.replaceAll('-','.')} · 今日完成${count}词`:'完成三种学习活动后，次日从这里开始复习。'}</p></div></div><div class="reviewHomeFooter"><small>${a?`已保存至第${a.stage}关 · ${a.keys.length}词`:batch.length?`${batch[0].first} ${batch[0].manual?'手动加入':'学习批次'} · 本批${batch.length}词`:count?`今日已完成${count}词`:'按学习日期分批复习'}</small><button class="reviewStartLink" data-act="reviewStart" ${a||batch.length?'':'disabled'}>${a?'继续复习':!state.review?.records.some(r=>reviewWord(r.key))?'请先学习':'开始复习'} ${icon('right')}</button></div></div></section>`;
}
function reviewCommit(change,paint=true){if(reviewPreview){change(reviewPreview);if(paint)reviewRender();return true}const n=structuredCopy(state);reviewEnsure(n);change(n.review,n);if(!save(n))return false;render();if(paint)reviewRender();return true}
function reviewStopAuto(){clearTimeout(reviewTimer)}
function reviewNewBatch(keys){return {liveStats:true,id:Date.now()+'-'+Math.random().toString(36).slice(2),date:localDay(),keys,stage:1,checked:[],queue:[],done:0,total:keys.length*2,opts:null,wrong:[],right:false,firstCorrect:0,recall:[],revealed:false,difficult:[]}}
function reviewClean(r,s){
 r.records=r.records.filter(x=>reviewWord(x.key,s));const a=r.active;if(!a)return;
 const keep=a.keys.filter(k=>reviewWord(k,s));if(keep.length===a.keys.length)return;
 if(!keep.length){r.active=null;return}
 // Retain the current stage and remaining work when an original word is deleted.
 const oldHead=a.queue[0];a.keys=keep;a.checked=a.checked.filter(k=>keep.includes(k));a.difficult=a.difficult.filter(k=>keep.includes(k));a.recall=a.recall.filter(k=>keep.includes(k));a.queue=a.queue.filter(q=>keep.includes(q.key));a.total=keep.length*2;
 a.done=a.stage===1?0:a.total-a.queue.length;a.firstCorrect=Math.min(a.firstCorrect,a.done);
 if(oldHead!==a.queue[0]){a.opts=null;a.wrong=[];a.right=false}if(a.stage===3)a.revealed=false;
}
function reviewStart(){
 reviewEndPreview();initializeReview();const n=structuredCopy(state),r=reviewEnsure(n);reviewClean(r,n);
 // A meaning edited while paused must not leave a stale correct answer on screen.
 if(r.active?.opts){const a=r.active,w=reviewWord(a.queue[0]?.key,n),answer=a.opts.find(o=>reviewKey(o)===a.queue[0]?.key);if(!w||answer?.meaning!==w.meaning){a.opts=null;a.right=false;a.wrong=[]}}
 if(!r.active){const {batch:due}=reviewOffer(n);
  if(!due.length){if(JSON.stringify(n)!==JSON.stringify(state)&&!save(n))return;render();reviewSettings();return}
  r.active=reviewNewBatch(due.map(x=>x.key));r.active.cohort=due[0].first;r.active.manual=!!due[0].manual;
 }
 if(!save(n))return;render();reviewRender();
}
function reviewSteps(a){return `<div class="reviewSteps" aria-label="当前第${a.stage}关">${[['Review','温习'],['Match','匹配'],['Recall','回忆']].map(([en,zh],i)=>`<div class="${i+1===a.stage?'current':i+1<a.stage?'passed':''}"><b>${i+1<a.stage?'✓':pad(i+1)}</b><span>${en}<small>${zh}</small></span>${i+1>a.stage?icon('lock'):''}</div>`).join('')}</div>`}
function reviewIpa(w){return w.ipa?`<span class="ipa">/${esc(w.ipa.replace(/^\/+|\/+$/g,''))}/</span>`:''}
function reviewRender(preserve=false){
 const a=reviewSession()?.active;if(!a)return;const scroll=preserve?d.scrollTop:0;
 let body='';
 if(a.stage===1){body=`<div class="reviewIntro"><h3>Meet them again.</h3><p>再遇见这些词。逐词温习后勾选，准备好再出发。</p></div><div class="reviewProgress"><span>已温习${a.checked.length} / ${a.keys.length}词</span><progress value="${a.checked.length}" max="${a.keys.length}"></progress></div><div class="reviewWordList">${a.keys.map((key,i)=>{const w=reviewSessionWord(key);if(!w)return '';return `<div class="reviewWord"><span class="reviewNumber">${pad(i+1)}</span><div><div class="reviewWordTop"><b lang="en">${esc(w.word)}</b><button class="sound" data-review="hear" data-key="${esc(key)}" aria-label="朗读${esc(w.word)}">${icon('sound')}</button></div>${reviewIpa(w)}<div class="reviewGloss">${glossHtml(w)}</div>${!w.meaning.trim()?`<button class="reviewTextButton" data-review="edit" data-key="${esc(key)}">补充释义</button>`:''}</div><label class="reviewCheck"><input type="checkbox" data-review-check="${esc(key)}" ${a.checked.includes(key)?'checked':''}><span>已温习</span></label></div>`}).join('')}</div><div class="reviewBottom"><button class="primary" data-review="stage2" ${a.checked.length===a.keys.length?'':'disabled'}>进入第二关 ${icon('right')}</button></div>`}
 if(a.stage===2){
  const q=a.queue[0],w=q&&reviewSessionWord(q.key);
  if(!q){body=`<div class="reviewMilestone"><div class="reviewSeal">${icon('check')}</div><h3>Connections made.</h3><p>两个方向都已答对，准备试试独立回忆。</p><button class="primary" data-review="stage3">进入第三关 ${icon('right')}</button></div>`}
  else if(!w?.meaning.trim()){body=`<div class="reviewMilestone"><h3>${esc(w?.word||q.key)}</h3><p>这个词缺少释义，补充后继续本题。进度已保留。</p><button class="primary" data-review="edit" data-key="${esc(q.key)}">补充释义</button></div>`}
  else{
   if(!a.opts&&reviewPreview)a.opts=mix(REVIEW_EXAMPLES.map(w=>({...w})));
   if(!a.opts){const n=structuredCopy(state);n.review.active.opts=quizOptions(w);if(n.review.active.opts.length!==4){toast('可用释义不足，请先补充词义');return}if(!save(n))return;return reviewRender(preserve)}
   body=`<div class="reviewMatchPrefs"><span class="reviewDirection">${q.dir==='en'?'En → Cn':'Cn → En'}</span><label><input id="reviewAuto" type="checkbox" ${reviewSession().auto?'checked':''}> 答对自动下一题</label></div><section class="quizCard reviewQuiz"><div class="quizCount"><span>MAKE A CONNECTION</span><b>已通过${a.done} / ${a.total}</b></div><progress value="${a.done}" max="${a.total}"></progress><div class="reviewQuestion"><h2 tabindex="0" class="${q.dir==='zh'?'zhPrompt':''}">${esc(q.dir==='en'?w.word:quizGlossText(w))}</h2><button class="reviewNext" data-review="next" ${a.right?'':'disabled'} aria-label="next · 下一题" title="next">${icon('right')}</button></div><div class="quizOptions">${a.opts.map((o,i)=>{const good=a.right&&reviewKey(o)===q.key,bad=a.wrong.includes(i);return `<button data-review="pick" data-value="${i}" ${a.right||bad?'disabled':''} class="${good?'good':bad?'bad':''}"><i>${'ABCD'[i]}</i><span lang="${!a.right&&q.dir==='zh'?'en':'zh-CN'}" tabindex="${a.right?'0':'-1'}">${a.right?`<b lang="en">${esc(o.word)}</b><small lang="zh-CN">${esc(quizGlossText(o))}</small>`:esc(q.dir==='en'?quizGlossText(o):o.word)}</span>${good?'✓':bad?'×':''}</button>`}).join('')}</div></section>`;

  }
 }
 if(a.stage===3){const key=a.recall[0],w=key&&reviewSessionWord(key);
  body=!w?`<div class="reviewMilestone"><div class="reviewSeal">${icon('check')}</div><h3>Rooted in memory.</h3><p>${reviewPreview?'三关示例已看完，不会保存到学习记录。':'这一批已完成回忆，保存本轮成果吧。'}</p><button class="primary" data-review="finish">${reviewPreview?'完成预览':'完成本轮'}</button></div>`:`<div class="reviewProgress"><span>已回忆${a.keys.length-a.recall.length} / ${a.keys.length}词</span><progress max="${a.keys.length}" value="${a.keys.length-a.recall.length}"></progress></div><div class="reviewRecall"><div class="eyebrow">RECALL BEFORE YOU REVEAL</div><h3 lang="en" tabindex="0">${esc(w.word)}</h3><p class="reviewRecallHint">先在心里想一想：它是什么意思？</p>${a.revealed?`<div class="reviewAnswer" tabindex="0" aria-label="音标与释义">${reviewIpa(w)}<button class="sound" data-review="hear" data-key="${esc(key)}" aria-label="朗读${esc(w.word)}">${icon('sound')}</button>${glossHtml(w)}</div><div class="reviewRating"><button class="soft" data-review="again">还不熟 · 再练</button><button class="primary" data-review="remember">记住了 ${icon('check')}</button></div>`:'<button class="primary" data-review="reveal">查看释义</button>'}</div>`;
 }
 modal(' ',`<div id="reviewPanel" data-stage="${a.stage}">${reviewSteps(a)}${body}<div class="reviewOrnament" aria-hidden="true"><span></span>${icon(['book','review','memory'][a.stage-1])}<span></span></div></div>`,reviewPreview?REVIEW_PREVIEW_LABEL:'DAILY REVIEW / 每日复习');
 const title=d.querySelector('.modalHead h2');if(title){title.setAttribute('aria-label','每日复习，三关挑战');title.innerHTML=`<span class="reviewHeaderArt" aria-hidden="true"><i>${icon('book')}</i><b></b><i>${icon('grid')}</i><b></b><i>${icon('memory')}</i></span>`}
 if(reviewPreview){
  const steps=d.querySelector('.reviewSteps');steps.setAttribute('aria-label','切换预览关卡');
  [...steps.children].forEach((el,i)=>{const b=document.createElement('button');b.type='button';b.className=el.className;b.innerHTML=el.innerHTML;b.querySelector('small').textContent+='预览';b.querySelector('.icon')?.remove();b.setAttribute('aria-label','预览第'+(i+1)+'关');b.setAttribute('aria-pressed',String(a.stage===i+1));b.onclick=()=>reviewPreviewOpen(i+1);el.replaceWith(b)})
 }
 d.scrollTop=scroll;
 d.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>reviewAction(b.dataset.review,b.dataset));
 d.querySelectorAll('[data-review-check]').forEach(b=>b.onchange=()=>{const key=b.dataset.reviewCheck,checked=b.checked;if(!reviewCommit((r,n)=>{if(checked)reviewLogTouch(n,key);r.active.checked=r.active.checked.filter(x=>x!==key);if(checked)r.active.checked.push(key)},false)){b.checked=!checked;return}reviewRender(true)});
 if($('#reviewAuto'))$('#reviewAuto').onchange=e=>{const value=e.target.checked;if(reviewCommit(r=>{r.auto=value},false))reviewAutoAdvance();else e.target.checked=!value};
}
function reviewQueue(keys){
 const first=mix(keys).map(key=>({key,dir:Math.random()<.5?'en':'zh'})),second=mix(first.map(q=>({key:q.key,dir:q.dir==='en'?'zh':'en'})));
 // Two shuffled passes guarantee both directions without adjacent duplicates (except a one-word batch).
 if(second.length>1&&second[0].key===first[first.length-1].key)[second[0],second[1]]=[second[1],second[0]];
 return [...first,...second];
}
function reviewAutoAdvance(){
 reviewStopAuto();const a=reviewSession()?.active;if(!a||a.stage!==2||!a.right||a.wrong.length||!reviewSession().auto||!d.open||!$('#reviewPanel'))return;
 const id=a.id,head=a.queue[0],version=dialogVer;
 reviewTimer=setTimeout(()=>{const now=reviewSession()?.active;if(!document.hidden&&d.open&&$('#reviewPanel')&&dialogVer===version&&now?.id===id&&now.queue[0]?.key===head.key&&now.queue[0]?.dir===head.dir)reviewAction('next')},650);
}
// Preview commits never receive a notebook, so examples cannot enter the daily ledger.
function reviewLogTouch(notebook,key,difficult=false){if(notebook){const w=reviewWord(key,notebook);if(w){logWord(notebook,'reviewed',w);if(difficult)logWord(notebook,'reviewDifficult',w)}}}
function reviewAction(action,data={}){
 const a=reviewSession()?.active;if(!a)return;
 if(action==='hear'){const w=reviewSessionWord(data.key);if(w)speak(w.word,!reviewPreview);return}
 if(action==='pause'){close();render();return}
 if(action==='edit'&&reviewPreview)return;
 if(action==='edit'){const w=reviewSessionWord(data.key);if(w){editor(w);const back=document.createElement('button');back.type='button';back.className='soft';back.textContent='返回复习';back.onclick=reviewStart;$('#entry').append(back)}return}
 if(action==='stage2'){if(a.stage!==1||a.checked.length!==a.keys.length)return;reviewCommit(r=>{r.active.stage=2;r.active.queue=reviewQueue(a.keys)});return}
 if(action==='pick'){
  const i=Number(data.value);if(a.stage!==2||a.right||a.wrong.includes(i)||!a.opts?.[i])return;
  const correct=reviewKey(a.opts[i])===a.queue[0].key;
  if(reviewCommit((r,n)=>{const s=r.active;reviewLogTouch(n,s.queue[0].key,!correct);
   if(n&&s.liveStats&&!s.queue[0].retry&&!s.wrong.length){const answers=n.daily.reviewAnswers??={total:0,correct:0};answers.total++;if(correct)answers.correct++}
   if(correct)s.right=true;else{s.wrong.push(i);if(!s.difficult.includes(s.queue[0].key))s.difficult.push(s.queue[0].key)}})&&correct)reviewAutoAdvance();return;
 }
 if(action==='next'){
  if(a.stage!==2||!a.right)return;reviewStopAuto();reviewCommit(r=>{const s=r.active,q=s.queue.shift();if(s.wrong.length){q.retry=true;s.queue.splice(Math.min(3,s.queue.length),0,q)}else{s.done++;if(!q.retry)s.firstCorrect++}s.opts=null;s.right=false;s.wrong=[]});return;
 }
 if(action==='stage3'){if(a.stage!==2||a.queue.length)return;reviewCommit(r=>{r.active.stage=3;r.active.recall=mix(a.keys);r.active.revealed=false});return}
 if(action==='reveal'){if(a.stage===3&&a.recall.length)reviewCommit(r=>{r.active.revealed=true});return}
 if(action==='remember'||action==='again'){
  if(a.stage!==3||!a.revealed||!a.recall.length)return;
  reviewCommit((r,n)=>{const s=r.active,key=s.recall.shift();reviewLogTouch(n,key,action==='again');if(action==='again'){s.recall.splice(Math.min(3,s.recall.length),0,key);if(!s.difficult.includes(key))s.difficult.push(key)}s.revealed=false});return;
 }
 if(action==='finish'&&a.stage===3&&!a.recall.length)reviewFinish();
}
function reviewFinish(){
 if(reviewPreview){if(reviewPreview.active.stage!==3||reviewPreview.active.recall.length)return;reviewEndPreview();modal('预览完成','<div class="reviewMilestone"><div class="reviewSeal">'+icon('check')+'</div><h3>Ready when you are.</h3><p>示例预览未写入词本、学习统计或复习计划。</p><button class="primary" data-act="close">返回首页</button></div>','PREVIEW / COMPLETE');return}
 const a=state.review?.active;if(!a||a.stage!==3||a.recall.length)return;const words=a.keys.slice(),difficult=a.difficult.slice(),date=localDay();
 if(!reviewCommit(r=>{
  for(const key of words){const x=r.records.find(x=>x.key===key&&(a.cohort===undefined||x.first===a.cohort&&!!x.manual===a.manual));if(!x)continue;x.last=date;
   if(difficult.includes(key)){if(x.complete){x.complete=false;x.step=x.intervals.length-1}x.due=reviewDayAdd(date,1);continue}
   if(x.complete)continue;
   // An extra early practice must not consume tomorrow's (or a later) checkpoint.
   if(date<x.due)continue;
   // Missed intervals are not piled up on the same day. Keep the next future checkpoint.
   while(x.step<x.intervals.length&&reviewDayAdd(x.first,x.intervals[x.step])<=date)x.step++;
   x.complete=x.step>=x.intervals.length;x.due=x.complete?date:reviewDayAdd(x.first,x.intervals[x.step]);
  }
  r.history.push({date,words,difficult,firstCorrect:a.firstCorrect,...(a.liveStats?{liveStats:true}:{})});r.active=null;
 },false))return;
 const next=(state.review.records.filter(r=>words.includes(r.key)&&!r.complete&&(a.cohort===undefined||r.first===a.cohort&&!!r.manual===a.manual)).map(r=>r.due).sort())[0];
 modal('把今天的努力，留给明天',`<div class="reviewMilestone"><div class="reviewSeal">${icon('check')}</div><div class="eyebrow">A LITTLE STRONGER</div><h3>One step closer.</h3><p>每一次重逢，都让记忆更清晰。</p><div class="reviewResults"><div><b>${words.length}</b><span>完成复习</span></div><div><b>${difficult.length}</b><span>明日巩固</span></div></div><p class="subtle">${next?`下一次复习：${next.replaceAll('-','.')}`:'本批词已完成本轮间隔复习计划。'}</p>${difficult.length?`<details class="reviewDifficult"><summary>需要再巩固的词</summary>${difficult.map(k=>{const w=reviewWord(k);return `<div><b>${esc(w?.word||k)}</b><small>${esc(w?.meaning||'')}</small></div>`}).join('')}</details>`:''}<div class="actionbar"><button class="soft" data-act="close">回到首页</button>${reviewDue().length?'<button class="primary" data-act="reviewStart">继续下一批</button>':''}</div></div>`,'DAILY REVIEW / COMPLETE');
 const back=d.querySelector('[data-act=close].soft');if(back){back.removeAttribute('data-act');back.onclick=()=>goPortal('landing')}
}
function reviewEnrollSelection(){
 const words=source();if(!words.length){toast('当前没有可加入的单词');return}
 modal('加入复习计划',`<p>把当前${shelfView?'书架':'词组'}的${words.length}个词标记为今天开始学习？</p><p class="subtle">适合静音学习。已加入的词不会重新计时，也不会增加点读或熟记次数。</p><div class="actionbar"><button class="soft" data-act="close">取消</button><button class="primary" id="reviewEnrollConfirm">加入计划</button></div>`,'SPACED REVIEW / START');
 $('#reviewEnrollConfirm').onclick=()=>{let count=0;if(reviewCommit((r,s)=>{for(const w of words)if(reviewEnroll(s,w,localDay(),'manual'))count++},false)){close();render();toast(count?`已加入${count}个词，首次复习从明天起按计划安排`:'这些词已经在复习计划中')}};
}
function reviewAnalysisData(){
 const today=localDay(),rounds=(state.review?.history||[]).filter(x=>x.date===today);
 // Older backups have completed rounds but no daily event ledger.
 const legacy=rounds.filter(h=>!h.liveStats),answers=state.daily?.date===today?state.daily.reviewAnswers:null;
 const words=new Set([...dayList('reviewed').map(reviewKey),...legacy.flatMap(h=>h.words)]),difficult=new Set([...dayList('reviewDifficult').map(reviewKey),...legacy.flatMap(h=>h.difficult)]);
 const questions=(answers?.total||0)+legacy.reduce((n,h)=>n+h.words.length*2,0),first=(answers?.correct||0)+legacy.reduce((n,h)=>n+h.firstCorrect,0);
 return {rounds,words,difficult,due:reviewDue().length,first,rate:questions?Math.min(100,Math.round(first/questions*100)):0};
}
function reviewAnalysisCard(){
 const x=reviewAnalysisData(),rate=x.rate;
 return `<section class="reviewAnalysis" aria-labelledby="reviewAnalysisTitle"><div class="reviewAnalysisHead"><div><div class="eyebrow">SPACED REVIEW</div><h3 id="reviewAnalysisTitle">复习分析</h3></div></div><div class="reviewAnalysisStats"><div><b>${x.due}</b><span>待复习</span></div><div><b>${x.words.size}</b><span>今日复习词</span></div><div><b>${x.difficult.size}</b><span>待巩固</span></div><div><b>${rate}<small>%</small></b><span>首次答对率</span></div></div><p>${x.rounds.length?`今天完成${x.rounds.length}轮`:x.due?`有${x.due}个词已到复习时间`:'勾选温习或作答后，复习词数即会更新。'}</p></section>`;
}
function reviewAnalysis(){
 const x=reviewAnalysisData(),daily=(state.review?.history||[]).slice().sort((a,b)=>b.date.localeCompare(a.date)),groups=new Map();
 for(const h of daily)for(const key of h.words){let v=groups.get(key)||{times:0,difficult:0};v.times++;if(h.difficult.includes(key))v.difficult++;groups.set(key,v)}
 const rows=[...groups].sort((a,b)=>a[0].localeCompare(b[0])).map(([key,v])=>{const w=reviewWord(key);return `<div class="reviewAnalysisRow"><b>${esc(w?.word||key)}</b><span>${esc(w?.meaning||'词条已删除')}</span><small>完成${v.times}次 · 待巩固${v.difficult}次</small></div>`}).join('');
 modal('今日复习词汇',`${reviewAnalysisCard()}<h3>今天复习过的词汇</h3><div class="reviewAnalysisRows">${[...x.words].map(key=>{const w=reviewWord(key);return `<div class="reviewAnalysisRow"><b>${esc(w?.word||key)}</b><span>${esc(w?quizGlossText(w):'原词已删除')}</span><small>${x.difficult.has(key)?'本日曾标记待巩固':'本日已复习'}</small></div>`}).join('')||'<p class="subtle">今天还没有复习过的词。</p>'}</div><p class="subtle">首次答对率按匹配关每题的第一次选择计算，重试不重复计数；回忆关为自我评估，不计入正确率。</p><h3>复习词汇记录</h3><div class="reviewAnalysisRows">${rows||'<div class="empty">完成三关挑战后，这里会出现逐词复习记录。</div>'}</div><details class="reviewRules"><summary>最近完成的复习轮次</summary>${daily.slice(0,20).map(h=>`<div class="reviewAnalysisRow"><b>${h.date}</b><span>${h.words.length}个词 · 首次答对${h.firstCorrect}/${h.words.length*2}</span><small>${h.difficult.length?`待巩固${h.difficult.map(k=>reviewWord(k)?.word||k).join('、')}`:'本轮没有标记待巩固的词'}</small></div>`).join('')||'<p class="subtle">暂无复习历史。</p>'}</details>`,'DAILY REVIEW / ANALYSIS');detailKind='reviewed';
}
function reviewSettings(){
 const pool=reviewPool(),{due,batch}=reviewOffer(),finished=pool.filter(x=>x.complete).length;
 modal('复习计划',`<div class="reviewIntro"><h3>Spaced review.</h3><p>艾宾浩斯间隔复习 · 自动安排</p></div><div class="reviewPlanStats"><span><b>${due.length}</b>到期</span><span><b>${pool.length-finished-due.length}</b>待到期</span><span><b>${finished}</b>完成周期</span></div><h3>每批学习之后</h3><div class="reviewMilestones">${REVIEW_INTERVALS.map(day=>`<span>第<b>${day}</b>天</span>`).join('')}</div><p class="subtle">同一天完成至少两种学习模式，并为该词点过至少一次「熟记」，才会自动加入当天的学习批次。手动加入的词另行分批。</p><details class="reviewRules" open><summary>昨天没学新词，今天复习什么？</summary><p>优先复习已到期或错过的词。同一学习日期的到期词一起闯关，不按数量拆分；不同日期的批次依次进行。没有到期词时，可温习一批以前学过的词。首次学习当天不提前出题。</p><p>旧词提前答对不会消耗原计划的复习次数；匹配答错或选择「还不熟」的词，完成三关后会在明天再次出现。中途退出可继续原来的进度。</p></details>${batch.length||state.review?.active?'<div class="actionbar"><button class="primary" data-act="reviewStart">进入三关挑战</button></div>':''}`,'SPACED REVIEW / YOUR PLAN');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)reviewStopAuto()});
