'use strict';
// The daily ledger stores vocabulary snapshots, not clicks. Old notebooks need no migration.
let dailyView=location.hash==='#daily',detailKind=null,dayTimer=0,shownDay='';
const metrics={added:{label:'今日录入词汇',en:'COLLECTED',icon:'pen',color:'#efa77f',pastel:'#f6e4d6',note:'今天亲手录入的新词'},learned:{label:'今日学习词汇',en:'STUDIED',icon:'sound',color:'#8ebce3',pastel:'#e6ebf3',note:'同一词今天完成至少两种学习模式，并点过至少一次「熟记」'},remembered:{label:'今日记住词汇',en:'RECALLED',icon:'check',color:'#8cc8a5',pastel:'#e7eede',note:'今天点过「熟记」的词'}};
const localDay=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
function dailyLedger(s){const date=localDay();if(s.daily?.date!==date)s.daily={date,added:[],learned:[],remembered:[]};return s.daily}
function logWord(s,kind,w){dailyLedger(s);const list=s.daily[kind]??=[];if(list.some(x=>x.word.toLowerCase()===w.word.toLowerCase()))return false;list.push({word:w.word,meaning:w.meaning||'',at:Date.now()});return true}
function dailyValid(s){if(!s.daily)return true;return typeof s.daily.date==='string'&&(s.daily.studySteps===undefined||(Array.isArray(s.daily.studySteps)&&s.daily.studySteps.every(x=>x&&typeof x.word==='string'&&Number.isInteger(x.mask)&&x.mask>0&&x.mask<16)))&&(s.daily.reviewAnswers===undefined||(Number.isSafeInteger(s.daily.reviewAnswers?.total)&&Number.isSafeInteger(s.daily.reviewAnswers.correct)&&s.daily.reviewAnswers.total>=s.daily.reviewAnswers.correct&&s.daily.reviewAnswers.correct>=0))&&[...Object.keys(metrics),...['reviewed','reviewDifficult'].filter(k=>s.daily[k]!==undefined)].every(k=>Array.isArray(s.daily[k])&&s.daily[k].every(x=>x&&typeof x.word==='string'&&typeof x.meaning==='string'&&Number.isFinite(x.at)))}
// Each bit is one distinct way of studying this vocabulary on this local date.
const studyBits={dual:1,eng:2,memory:4,match:8};
const STUDY_MODE_MIN=2;
const studyWordKey=w=>w.word.toLowerCase();
const studyModeCount=mask=>Object.values(studyBits).filter(bit=>mask&bit).length;
function studyEvidence(ledger){
 const masks=new Map(),remembered=new Set((ledger?.remembered||[]).map(studyWordKey));
 for(const step of ledger?.studySteps||[]){const key=studyWordKey(step);masks.set(key,(masks.get(key)||0)|step.mask)}
 return {masks,remembered};
}
function qualifyDailyStudy(s,w){
 const ledger=dailyLedger(s),key=studyWordKey(w);
 if(!ledger.remembered.some(x=>studyWordKey(x)===key))return;
 const mask=(ledger.studySteps||[]).reduce((bits,x)=>studyWordKey(x)===key?bits|x.mask:bits,0);
 if(studyModeCount(mask)<STUDY_MODE_MIN)return;
 logWord(s,'learned',w);reviewEnroll(s,w,ledger.date,'learned');
}
function markStudyStep(s,w,mode){
 const bit=studyBits[mode];if(!bit)return false;
 const steps=dailyLedger(s).studySteps??=[],key=w.word.toLowerCase();let entry=steps.find(x=>x.word===key);
 if(!entry){entry={word:key,mask:0};steps.push(entry)}if(entry.mask&bit)return false;
 entry.mask|=bit;s.lastStudyDay=localDay();
 qualifyDailyStudy(s,w);
 return true;
}
function recordStudyStep(w,mode){if(!w)return false;const n=structuredCopy(state);return !markStudyStep(n,w,mode)||save(n)}
function heardWord(text,mode){const w=all().find(x=>x.word.toLowerCase()===text.toLowerCase());if(!w)return;const next=structuredCopy(state),step=markStudyStep(next,w,mode),firstToday=next.lastStudyDay!==localDay();if(step||firstToday){next.lastStudyDay=localDay();save(next)}}
// A separate date tracks silent study without inventing listening statistics.
function studiedToday(){return state.lastStudyDay===localDay()||dayList('learned').length>0||dayList('remembered').length>0}
function dayList(kind){return state.daily?.date===localDay()?(state.daily[kind]||[]):[]}
// Short original bilingual lines: four distinct pages per day, 20-day rotation.
const quoteDeck=[
 [
  "One word at a time.",
  "一次学一个词。"
 ],
 [
  "Small steps count.",
  "小小的进步也算数。"
 ],
 [
  "Keep your curiosity.",
  "保持你的好奇心。"
 ],
 [
  "Grow at your own pace.",
  "按自己的节奏成长。"
 ],
 [
  "A fresh page awaits.",
  "新的一页等着你。"
 ],
 [
  "Begin with a word.",
  "从一个词开始。"
 ],
 [
  "Read a little more.",
  "再多读一点。"
 ],
 [
  "Let learning bloom.",
  "让学习慢慢开花。"
 ],
 [
  "Make today a start.",
  "就从今天开始。"
 ],
 [
  "Your effort matters.",
  "你的努力有意义。"
 ],
 [
  "Keep turning pages.",
  "继续翻开下一页。"
 ],
 [
  "Learn, then try again.",
  "学一学，再试一次。"
 ],
 [
  "Find joy in words.",
  "在词语中发现乐趣。"
 ],
 [
  "Stay gently curious.",
  "温柔地保持好奇。"
 ],
 [
  "Every word is a seed.",
  "每个词都是一粒种子。"
 ],
 [
  "Trust your small steps.",
  "相信每一个小步。"
 ],
 [
  "Open a new chapter.",
  "翻开新的篇章。"
 ],
 [
  "Let words take root.",
  "让单词慢慢扎根。"
 ],
 [
  "You can begin again.",
  "你随时可以重新开始。"
 ],
 [
  "A little is enough.",
  "学一点，也很好。"
 ],
 [
  "Read with wonder.",
  "带着好奇去阅读。"
 ],
 [
  "Keep a steady rhythm.",
  "保持自己的节奏。"
 ],
 [
  "Make space to grow.",
  "留一点成长的空间。"
 ],
 [
  "Meet a word again.",
  "再与一个词相遇。"
 ],
 [
  "Progress takes practice.",
  "进步来自练习。"
 ],
 [
  "Choose a small goal.",
  "选一个小小的目标。"
 ],
 [
  "Be kind to your pace.",
  "善待自己的学习节奏。"
 ],
 [
  "Your next word awaits.",
  "下一个词正等着你。"
 ],
 [
  "Listen, learn, repeat.",
  "听一听，学一学，再复习。"
 ],
 [
  "Enjoy the next page.",
  "享受下一页的发现。"
 ],
 [
  "Let patience lead.",
  "让耐心带你前行。"
 ],
 [
  "Build a quiet habit.",
  "养成一个安静的习惯。"
 ],
 [
  "There is time to learn.",
  "慢慢来，有时间学习。"
 ],
 [
  "Try one more time.",
  "再尝试一次。"
 ],
 [
  "Keep your words close.",
  "常与学过的词见面。"
 ],
 [
  "A word opens a door.",
  "一个词打开一扇门。"
 ],
 [
  "Notice your progress.",
  "看见自己的进步。"
 ],
 [
  "Stay open to wonder.",
  "为惊喜保留好奇。"
 ],
 [
  "Grow with each page.",
  "随着每一页慢慢成长。"
 ],
 [
  "Start where you are.",
  "就从此刻开始。"
 ],
 [
  "Read. Rest. Return.",
  "阅读，休息，再回来。"
 ],
 [
  "Plant a word today.",
  "今天种下一个新词。"
 ],
 [
  "Let practice be gentle.",
  "让练习轻松一点。"
 ],
 [
  "You are still growing.",
  "你一直在成长。"
 ],
 [
  "Find your own rhythm.",
  "找到自己的节奏。"
 ],
 [
  "Words bring us closer.",
  "词语让我们更亲近。"
 ],
 [
  "Learning is a journey.",
  "学习是一段旅程。"
 ],
 [
  "One page, one discovery.",
  "一页书，一个新发现。"
 ],
 [
  "Be proud of trying.",
  "为自己的尝试自豪。"
 ],
 [
  "Welcome a new word.",
  "欢迎一个新词到来。"
 ],
 [
  "Come back with care.",
  "带着耐心再次复习。"
 ],
 [
  "Take a learning break.",
  "留一小会儿给学习。"
 ],
 [
  "See how far you came.",
  "看看自己已走了多远。"
 ],
 [
  "Keep a little promise.",
  "兑现一个小小的承诺。"
 ],
 [
  "Make room for wonder.",
  "为好奇留一点空间。"
 ],
 [
  "Words grow with you.",
  "词语与你一同成长。"
 ],
 [
  "A slow step is a step.",
  "慢慢走，也是在前进。"
 ],
 [
  "Learn for yourself.",
  "为自己而学习。"
 ],
 [
  "Carry a word with you.",
  "带着一个词走进生活。"
 ],
 [
  "Follow your curiosity.",
  "跟随你的好奇心。"
 ],
 [
  "Turn doubt into a try.",
  "把犹豫变成一次尝试。"
 ],
 [
  "Choose to keep learning.",
  "选择继续学习。"
 ],
 [
  "Give memory a moment.",
  "给记忆一点时间。"
 ],
 [
  "Return to what you know.",
  "重温已经学过的词。"
 ],
 [
  "Enjoy small discoveries.",
  "享受小小的发现。"
 ],
 [
  "Read beyond the familiar.",
  "读一点尚不熟悉的内容。"
 ],
 [
  "Your words, your world.",
  "你的词语，你的世界。"
 ],
 [
  "Make a little progress.",
  "向前进步一点点。"
 ],
 [
  "Keep the spark alive.",
  "留住学习的热情。"
 ],
 [
  "Practice opens doors.",
  "练习打开新的门。"
 ],
 [
  "Let a word inspire you.",
  "让一个词给你灵感。"
 ],
 [
  "Discover at your pace.",
  "按自己的节奏去发现。"
 ],
 [
  "Today is a new page.",
  "今天是新的一页。"
 ],
 [
  "Learn with a light heart.",
  "带着轻松的心去学习。"
 ],
 [
  "Gather words, not worry.",
  "收集词语，不积攒焦虑。"
 ],
 [
  "Small habits help us grow.",
  "小习惯让我们成长。"
 ],
 [
  "Stay with the journey.",
  "继续这段学习旅程。"
 ],
 [
  "One more word is a win.",
  "多学一个词就是收获。"
 ],
 [
  "Begin small, grow steadily.",
  "从小处开始，稳稳成长。"
 ],
 [
  "Let words become friends.",
  "让单词成为朋友。"
 ]
];
function quoteFor(screen,now){
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);
 const offset=Math.max(0,['landing','study','index','profile'].indexOf(screen));
 const slot=(day*4+offset)*137;
 return quoteDeck[((slot%quoteDeck.length)+quoteDeck.length)%quoteDeck.length];
}
function updateDailyQuote(now){
 const box=document.getElementById('dailyQuote');if(!box)return;
 const screen=dailyView?'landing':appScreen,key=localDay(now)+'/'+screen;if(box.dataset.day===key)return;
 const [en,zh]=quoteFor(screen,now);
 box.firstElementChild.textContent=en;box.lastElementChild.textContent=zh;box.dataset.day=key;
}
function midnightWatch(){clearTimeout(dayTimer);const now=new Date(),tomorrow=new Date(now);updateDailyQuote(now);tomorrow.setHours(24,0,0,30);if((dailyView||appScreen==='landing')&&shownDay!==localDay(now)){if(detailKind&&d.open)close();render()}dayTimer=setTimeout(midnightWatch,Math.max(100,tomorrow-now))}
// The top and the visible front wall share the same elliptical projection.
function dailyPie(items,counts,total,pcts){
 const cx=128,cy=74,rx=67,ry=40,depth=16,tau=Math.PI*2;
 const point=(a,scale=1,drop=0)=>[cx+rx*scale*Math.cos(a),cy+ry*scale*Math.sin(a)+drop];
 const arc=(a,b,drop=0,reverse=false)=>`A${rx} ${ry} 0 ${b-a>Math.PI?1:0} ${reverse?0:1} ${point(reverse?a:b,1,drop)}`;
 let walls='',tops='',leaders='',start=-Math.PI/2;const labels=[];
 const slices=total?counts.map((n,i)=>({n,color:items[i][1].color,i})):[{n:1,color:'#dddccd'}];
 for(const {n,color,i} of slices){
  if(!n)continue;
  const end=start+tau*n/(total||1),mid=(start+end)/2;
  // With a twelve-o'clock origin the visible half runs from 0 through PI.
  const lo=Math.max(start,0),hi=Math.min(end,Math.PI);
  if(hi>lo){const d=`M${point(lo)} ${arc(lo,hi)} L${point(hi,1,depth)} ${arc(lo,hi,depth,true)} Z`;walls+=`<path d="${d}" fill="${color}"/><path d="${d}" fill="url(#pieShade)"/>`}
  tops+=!total||n===total?`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}"/>`:`<path d="M${cx} ${cy} L${point(start)} ${arc(start,end)} Z" fill="${color}" stroke="#faf8ee" stroke-width=".8"/>`;
  if(total){const side=Math.cos(mid)<-.001?-1:1;labels.push({side,anchor:point(mid,.78),y:cy+Math.sin(mid)*57,text:pcts[i]})}start=end;
 }
 for(const side of [-1,1]){
  const group=labels.filter(l=>l.side===side).sort((a,b)=>a.y-b.y);
  group.forEach((l,i)=>{l.y=Math.max(l.y,i?group[i-1].y+22:14)});
  for(let i=group.length-1;i>=0;i--)group[i].y=Math.min(group[i].y,i===group.length-1?139:group[i+1].y-22);
  for(const l of group){const elbow=cx+side*78,end=cx+side*91;leaders+=`<path d="M${l.anchor} L${elbow} ${l.y} H${end}"/><circle cx="${l.anchor[0]}" cy="${l.anchor[1]}" r="2"/><text x="${side>0?254:2}" y="${l.y-5}" text-anchor="${side>0?'end':'start'}">${l.text}</text>`}
 }
 return `<svg class="dailyPie" viewBox="0 0 256 150" role="img" aria-label="${total?items.map(([,m],i)=>m.label+' '+pcts[i]).join('，'):'今日暂无词汇活动'}"><defs><linearGradient id="pieShade" x2="0" y2="1"><stop stop-color="#302b24" stop-opacity=".11"/><stop offset="1" stop-color="#302b24" stop-opacity=".29"/></linearGradient></defs>${walls}${tops}<g class="pieLabels">${leaders}</g>${total?'':'<text class="pieEmpty" x="128" y="80" text-anchor="middle">暂无记录</text>'}</svg>`
}
function dailyMarkup(withHeading=true){
 shownDay=localDay();const items=[['added',metrics.added],['learned',metrics.learned],['reviewed',{label:'今日复习词汇',en:'REVIEWED',icon:'review',color:'#8cc8a5',pastel:'#e7eede'}]],counts=items.map(([k])=>k==='reviewed'?reviewAnalysisData().words.size:dayList(k).length),total=counts.reduce((a,b)=>a+b,0);
 const pcts=counts.map(n=>{const pct=total?n*100/total:0;return pct>0&&pct<.1?'&lt;0.1%':+pct.toFixed(1)+'%'});
 const heading=`<div class="dailyHead"><div class="eyebrow"><span class="dash"></span> WORDNEST / DAILY INSIGHTS</div><h1>Daily Review<span>.</span></h1><p>每日分析 <span> / </span> ${shownDay.replaceAll('-','.')}</p></div>`;return `${withHeading?heading:''}<div class="dayOverview">${dailyPie(items,counts,total,pcts)}<div class="legend"><h2>今日词汇活动</h2>${items.map(([k,m],i)=>`<button data-act="dailyDetail" data-value="${k}"><i style="background:${m.color}"></i>${m.label}<b>${pcts[i]}</b></button>`).join('')}<small>三项合计 · ${total}</small></div></div><div class="dayCards">${items.map(([k,m],i)=>`<button data-act="dailyDetail" data-value="${k}" style="--wash:${m.pastel};--accent:${m.color}"><i>${icon(m.icon)}</i><small>${m.en}</small><b>${m.label}</b><strong>${counts[i]}<em>词</em></strong><span>查看词汇 ${icon('right')}</span></button>`).join('')}</div>`
}
function renderDaily(){$('#study').innerHTML=dailyMarkup()}
function refreshDailyDisplay(){
 const card=$('#daily-review');if(card)card.innerHTML=reviewHomeCard();
 const home=document.querySelector('#homeDailyMetrics');
 if(home)home.innerHTML=dailyMarkup(false);else if(dailyView)renderDaily();
 if(d.open&&detailKind){const top=d.scrollTop,opened=d.querySelector(".studyPending")?.open,focused=document.activeElement?.matches(".studyPending summary");dailyDetail(detailKind,opened);if(focused)d.querySelector(".studyPending summary")?.focus({preventScroll:true});d.scrollTop=top}
 const label=document.querySelector('.bookmarkStudy');if(label){const text=studiedToday()?'继续学习':'开始学习';label.setAttribute('aria-label',text);label.querySelector('span').textContent=text}
}
const stepLabels={dual:'双语听词音',eng:'英义听句子',memory:'记忆看释义或听音',match:'词义匹配作答'};
function pendingStudyMarkup(learned,opened){
 const recorded=new Set(learned.map(studyWordKey)),{masks,remembered}=studyEvidence(state.daily?.date===localDay()?state.daily:null);
 const rows=[];
 for(const w of all()){
  const key=studyWordKey(w),mask=masks.get(key)||0,marked=remembered.has(key);
  if(recorded.has(key)||(!mask&&!marked))continue;
  const done=[],next=[];
  for(const [mode,bit] of Object.entries(studyBits))(mask&bit?done:next).push(stepLabels[mode]);
  const remaining=Math.max(0,STUDY_MODE_MIN-done.length);
  const missing=[remaining?`再完成${remaining}种模式，可选：${next.join('、')}`:'',marked?'':'今天点一次「熟记」'].filter(Boolean);
  if(!missing.length)continue;
  rows.push(`<li><div class="stepHeading"><b lang="en">${esc(w.word)}</b><span>${Math.min(done.length,STUDY_MODE_MIN)}/${STUDY_MODE_MIN}模式</span></div><p>${done.length?'已完成：'+done.join('、'):'尚未完成学习模式'}<br>${marked?'今天已点熟记':'今天未点熟记'}</p><small>还需：${missing.join('；')}</small></li>`);
 }
 return `<details class="studyPending"${opened?' open':''}><summary>进行中 <span>${rows.length}词</span></summary>${rows.length?`<ul>${rows.join('')}</ul>`:'<p>暂无进行中的词。完成一种学习模式或点一次「熟记」后，就能在这里看到进度。</p>'}</details>`;
}
function dailyDetail(k,opened=false){
 if(k==='reviewed'){reviewAnalysis();return}if(!metrics[k])return;
 const list=dayList(k),isStudy=k==='learned';
 const records=list.length?list.slice().reverse().map(x=>`<div class="dailyItem"><div><b>${esc(x.word)}</b><small>${esc(x.meaning||'待补充释义')}</small></div><time>${new Date(x.at).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false})}</time></div>`).join(''):`<div class="empty">${isStudy?'今天还没有符合学习条件的词。':'今天还没有这项记录。'}</div>`;
 modal(metrics[k].label,`<p class="hint">${metrics[k].note} · ${isStudy?'已达标':''}${list.length}个不同单词</p>${isStudy?pendingStudyMarkup(list,opened):''}${records}`,localDay()+' / '+metrics[k].en);detailKind=k;
}
function memoryScore(w){return Number.isSafeInteger(w.score)?Math.max(0,w.score):w.familiar?1:0}
function roman(n){if(!n||n>3999)return String(n);let s='';for(const [v,t] of [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']])while(n>=v){s+=t;n-=v}return s}
function recallWord(id,remember){const next=structuredCopy(state),w=next.groups.flatMap(g=>g.words).find(x=>x.id===+id);if(!w)return;next.lastStudyDay=localDay();w.score=Math.max(0,memoryScore(w)+(remember?1:-1));if(w.score<3)delete w.masteredExcluded;if(remember){logWord(next,'remembered',w);next.knownSerial=next.groups.reduce((n,g)=>g.words.reduce((m,x)=>Math.max(m,x.familiar||0),n),next.knownSerial||0)+1;w.familiar=next.knownSerial;qualifyDailyStudy(next,w)}else if(!w.score)delete w.familiar;if(save(next)){revealed.delete(w.id);if(d.open)close();render()}}
function newShelfKey(l){let i=1;while(l.shelves.some(sh=>sh.id==='s'+i||sh.name==='Shelf '+pad(i)))i++;l.serial=Math.max(l.serial,i);return 's'+i}
function shelfSort(k){
 const sh=item(k);if(!sh)return;
 let organizerScroll=0;
 const renderOrganizer=()=>{
  const current=item(k);if(!current)return;
  modal('架内整理',`<p class="subtle">点书名打开，拖动左侧手柄排序。点右侧箭头可移出书架。</p><div class="organizeBooks" data-shelf="${k}">${current.books.map((book,i)=>`<div class="organizeBook" data-book="${book}" draggable="false"><button class="dragGrip" type="button" aria-label="调整${esc(labelOf(book))}的顺序，使用上下方向键">⠿</button>${coverArt(book,item(book))}<button class="organizeOpen" data-openbook="${book}"><b>${esc(labelOf(book))}</b><small>${collectionProgress(book)}</small></button><button class="removeBook" data-removebook="${book}" type="button" title="移出书架" aria-label="将${esc(labelOf(book))}移出书架">${icon('leaveShelf')}</button></div>`).join('')||'<div class="empty">书架里还没有词组</div>'}</div><button class="organizeAdd" id="organizeAdd"><span>＋</span> 新建或添加词组</button><div class="actionbar"><button class="primary" data-act="close">完成</button></div>`,'SHELF / ORGANIZE');
  $('.organizeBooks').scrollTop=organizerScroll;
  const refreshOrder=()=>{organizerScroll=$('.organizeBooks').scrollTop;render();renderOrganizer()};
  d.querySelectorAll('[data-openbook]').forEach(btn=>btn.onclick=()=>{const book=btn.dataset.openbook;close();selectKey(book)});
  $('#organizeAdd').onclick=()=>organizeAdd(k,renderOrganizer);
  d.querySelectorAll('[data-removebook]').forEach(btn=>btn.onclick=()=>{const book=btn.dataset.removebook;confirmAction('移出这个词组？',`「${labelOf(book)}」将从书架移出，单词与故事都会保留。`,'移出书架',()=>{const next=structuredCopy(state),shelf=item(k,next);shelf.books=shelf.books.filter(x=>x!==book);next.layout.root.splice(next.layout.root.indexOf(k)+1,0,book);if(save(next)){selectKey(k);renderOrganizer()}})});
  let drag=null,startX=0,startY=0;
  d.querySelectorAll('.organizeBook').forEach(row=>{
   row.onpointerdown=e=>{if(e.button!==0||e.target.closest('button:not(.dragGrip)'))return;startX=e.clientX;startY=e.clientY;drag={row,book:row.dataset.book,moved:false};row.setPointerCapture?.(e.pointerId)};
   row.onpointermove=e=>{if(!drag||drag.row!==row)return;const dx=e.clientX-startX,dy=e.clientY-startY;if(!drag.moved&&Math.hypot(dx,dy)>9){drag.moved=true;row.classList.add('dragging')}if(drag.moved){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.organizeBook');d.querySelectorAll('.organizeBook').forEach(x=>x.classList.remove('dropTarget'));if(target&&target!==row)target.classList.add('dropTarget')}};
   const finishDrag=e=>{if(e.type==='pointerup'&&drag?.row===row&&drag.moved){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.organizeBook');if(target&&target!==row){const next=structuredCopy(state),books=item(k,next).books,from=books.indexOf(row.dataset.book),to=books.indexOf(target.dataset.book);moveCollection(next,row.dataset.book,books[to],to>from);if(save(next))refreshOrder()}}setTimeout(()=>{row.classList.remove('dragging');d.querySelectorAll('.dropTarget').forEach(x=>x.classList.remove('dropTarget'));},0);drag=null};
   row.querySelector('.dragGrip').onkeydown=e=>{
    if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();
    const next=structuredCopy(state),books=item(k,next).books,from=books.indexOf(row.dataset.book),to=from+(e.key==='ArrowUp'?-1:1);
    if(to<0||to>=books.length)return;moveCollection(next,row.dataset.book,books[to],to>from);
    if(save(next)){refreshOrder();d.querySelector(`[data-book="${row.dataset.book}"] .dragGrip`)?.focus({preventScroll:true})}
   };
   row.onpointerup=finishDrag;row.onpointercancel=finishDrag;row.oncontextmenu=e=>e.preventDefault();
  });
 };
 renderOrganizer();
}
function organizeAdd(k,back){const sh=item(k);if(!sh)return;const available=state.layout.root.filter(x=>!isShelf(x)).filter(x=>!item(sh.id).books.includes(x));modal('新建或添加词组',`<p class="subtle">选择尚未加入任何书架的词组，添加后会排在书架末尾。</p>${available.length?`<div class="availableBooks">${available.map(book=>`<label><input type="checkbox" value="${book}"><span>${esc(labelOf(book))}</span><small>${item(book).words.length}词</small></label>`).join('')}</div>`:'<div class="empty">没有可添加的词组。</div>'}<div class="actionbar"><button class="soft" id="organizeCancel">返回</button><button class="primary" id="addSelectedBooks" ${available.length?'':'disabled'}>添加所选</button></div><hr class="rule"><button class="organizeAdd" id="createInShelf">＋ 新建词组并加入此书架</button>`,'SHELF / ADD BOOKS');$('#organizeCancel').onclick=back;$('#createInShelf').onclick=()=>createGroup(k);$('#addSelectedBooks').onclick=()=>{const selected=[...d.querySelectorAll('.availableBooks input:checked')].map(x=>x.value);if(!selected.length){back();return}const next=structuredCopy(state),shelf=item(k,next);for(const book of selected){const index=next.layout.root.indexOf(book);if(index>=0)next.layout.root.splice(index,1);shelf.books.push(book)}if(save(next)){selectKey(k);back()}}}
let quiz=null,advanceTimer=0;
function mix(xs){xs=xs.slice();for(let i=xs.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]]}return xs}
const exampleOptions=()=>demoGroups.flatMap(text=>text.split('\n').map(line=>{const [word,,pos,meaning]=line.split('|');return {word,pos,meaning}}));
function tokens(w){return new Set(wordSenses(w).flatMap(x=>x.meaning.split(/[、；，,;\n]/)).map(x=>x.trim().replace(/^(?:[a-z]+\.)\s*/i,'')).filter(Boolean))}
// Informal practice bands for curated words, not dictionary/CEFR ratings.
const practiceBands=[
 ['garden path window map market basket bridge letter candle quiet return sun ticket station island village memory create', 'pocket:口袋 umbrella:雨伞 mirror:镜子 kitchen:厨房 towel:毛巾 bottle:瓶子'],
 ['wander glimpse meadow whisper dawn mist willow brook pebble ripple shelter lantern curious ancient blossom breeze sunlight shadow journal wonder journey platform luggage compass coast harbor harvest orchard valley stream cabin promise ferry sunset arrive inspire explore rhythm focus patient spark bloom', 'footprint:脚印 courtyard:庭院 parcel:包裹 balcony:阳台'],
 ['serendipity ephemeral tranquil fragrance cherish merchant horizon embrace homeward preliminary', 'resilience:韧性 solitude:独处 reverie:遐想 lucid:清晰易懂的 elusive:难以捉摸的']
].map(([keys,entries])=>{const words=entries.split(' ').map(e=>{const [word,meaning]=e.split(':');return {word,meaning,pos:['lucid','elusive'].includes(word)?'adj.':'n.'}});return {keys:new Set([...keys.split(' '),...words.map(x=>x.word)]),words}});
function quizOptions(w){
 const seenWords=new Set(),seenGloss=new Set(),opts=[];
 function add(x){const gloss=tokens(x),key=x.word.trim().toLowerCase();if(!key||!gloss.size||seenWords.has(key)||[...gloss].some(v=>seenGloss.has(v)))return false;opts.push({word:x.word,meaning:x.meaning,pos:x.pos||'',senses:wordSenses(x).map(s=>({pos:s.pos,meaning:s.meaning}))});seenWords.add(key);gloss.forEach(v=>seenGloss.add(v));return true}
 add(w);const local=source(),localIds=new Set(local.map(x=>x.id)),notebook=all(),owned=new Set(notebook.map(x=>x.word.trim().toLowerCase()));
 const band=practiceBands.find(b=>b.keys.has(w.word.trim().toLowerCase()));
 const pools=[local,notebook.filter(x=>!localIds.has(x.id)),band?band.words.filter(x=>!owned.has(x.word)):[]].map(mix).filter(p=>p.length);
 while(opts.length<4&&pools.length){const i=Math.floor(Math.random()*pools.length);add(pools[i].pop());if(!pools[i].length)pools.splice(i,1)}
 if(opts.length<4){for(const x of mix([...exampleOptions(),...practiceBands.flatMap(b=>b.words)])){if(!owned.has(x.word))add(x);if(opts.length===4)break}}
 return mix(opts)
}
// Persist the senses with new choices. Recover labels for old saved choices without changing their answers.
function quizGlossText(w){
 let target=w;
 if(!w.pos&&!w.senses?.length){target=[...all(),...exampleOptions(),...practiceBands.flatMap(b=>b.words)].find(x=>x.word.toLowerCase()===w.word.toLowerCase()&&x.meaning===w.meaning)||w}
 // The first dictionary/saved sense is the default core sense; never mutate the full entry.
 const sense=wordSenses(target).find(s=>s.meaning?.trim());if(!sense)return '';
 const p=(sense.pos||'').trim(),m=sense.meaning.split(/[；;、，,\n]/).map(x=>x.trim()).find(Boolean)||sense.meaning.trim();
 return p&&!m.toLowerCase().startsWith(p.toLowerCase())?`${p} ${m}`:m;
}
function stopAuto(){clearTimeout(advanceTimer)}
function resetQuiz(){stopAuto();quiz=null}
function maybeAdvance(){stopAuto();if(!quiz?.right||quiz.wrong.size||!state.practice?.auto||mode!=='match'||library||dailyView||d.open)return;const session=quiz,at=quiz.at;advanceTimer=setTimeout(()=>{if(quiz===session&&quiz.at===at&&mode==='match'&&!library&&!dailyView&&!d.open)nextQuestion()},560)}
function nextQuestion(){if(!quiz?.right)return;stopAuto();quiz.at++;quiz.opts=null;quiz.right=false;quiz.wrong=new Set();render()}
function matchPick(i){if(!quiz||quiz.right||quiz.wrong.has(i)||!quiz.opts?.[i])return;const target=byId(quiz.ids[quiz.at]);if(!recordStudyStep(target,'match'))return;if(quiz.opts[i].word===target?.word){quiz.right=true;if(!quiz.wrong.size)quiz.first++;render();maybeAdvance()}else{quiz.wrong.add(i);render()}}
function renderMatch(){const words=ordered(),ids=words.map(w=>w.id),key=selectedKey()+'|'+ids.join(',')+'|'+(state.practice?.direction||'en');if(!quiz||quiz.key!==key){resetQuiz();quiz={key,ids,at:0,first:0,wrong:new Set(),opts:null,right:false}}const a=quiz,w=byId(a.ids[a.at]),cn=state.practice?.direction==='zh';const config=`<div class="matchPrefs"><select id="matchDirection" aria-label="匹配方向"><option value="en" ${cn?'':'selected'}>英文 → 中文</option><option value="zh" ${cn?'selected':''}>中文 → 英文</option></select><label><input id="matchAuto" type="checkbox" ${state.practice?.auto?'checked':''}> 答对自动下一题</label></div>`;let content;if(!w)content=`<div class="quizDone"><div class="eyebrow">${a.ids.length?'ROUND COMPLETE':'WORD MATCH'}</div><h2>${a.ids.length?'本轮已完成':'还没有可练习的词'}</h2><p>${a.ids.length?`共${a.ids.length}题，首次答对${a.first}题。`:'先录入一个有中文释义的词，就能开始。'}</p>${a.ids.length?'<button data-act="quizRestart" class="primary">再练一轮</button>':''}</div>`;else if(!w.meaning.trim()){content=`<div class="quizDone"><p>第${a.at+1} / ${ids.length}题</p><h2>${esc(w.word)}</h2><p>这个词还没有释义。补充后即可继续本题。</p><button class="primary" data-act="edit" data-id="${w.id}">补充释义</button></div>`}else{if(!a.opts||a.meaning!==w.meaning){a.opts=quizOptions(w);a.meaning=w.meaning}content=`<section class="quizCard"><div class="quizCount"><span>WORD MATCH</span><b>${a.at+1} / ${ids.length}</b></div><progress value="${a.at+(a.right?1:0)}" max="${ids.length}"></progress><h2 class="${cn?'zhPrompt':''}">${esc(cn?quizGlossText(w):w.word)}</h2><div class="quizOptions">${a.opts.map((o,i)=>{const good=a.right&&o.word===w.word,bad=a.wrong.has(i);return `<button data-act="matchPick" data-value="${i}" ${a.right||bad?'disabled':''} class="${good?'good':bad?'bad':''}"><i>${'ABCD'[i]}</i><span lang="${!a.right&&cn?'en':'zh-CN'}">${a.right?`<b lang="en">${esc(o.word)}</b><small lang="zh-CN">${esc(quizGlossText(o))}</small>`:esc(cn?o.word:quizGlossText(o))}</span>${good?'✓':bad?'×':''}</button>`}).join('')}</div><div class="quizBottom"><span class="quizOrnament" aria-hidden="true"><svg viewBox="0 0 66 30" fill="none"><circle cx="6" cy="18" r="2" fill="#d6dbb9"/><rect x="15" y="4" width="21" height="21" rx="6" transform="rotate(-12 25 15)" fill="#e4ead5" stroke="#a6b38e"/><rect x="31" y="6" width="21" height="21" rx="6" transform="rotate(8 41 16)" fill="#fcf4dd" stroke="#c9bb92"/><path d="m36 16 3 3 6-6" stroke="#929f76" stroke-width="2" stroke-linecap="round"/><circle cx="60" cy="9" r="1.5" fill="#d9cba3"/></svg></span><button class="primary" data-act="quizNext" ${a.right?'':'disabled'}>next ${icon('right')}</button></div></section>`}$('#matchPanel').innerHTML=config+content;$('#matchDirection').onchange=e=>{const next=structuredCopy(state);next.practice={...next.practice,direction:e.target.value};if(save(next)){resetQuiz();render()}};$('#matchAuto').onchange=e=>{const next=structuredCopy(state);next.practice={...next.practice,auto:e.target.checked};if(save(next))maybeAdvance()}}
