'use strict';

// Membership is a view over the original entries, not a second vocabulary copy.
function isMastered(w){return memoryScore(w)>=3&&!w.masteredExcluded}
function masteredMark(w){return isMastered(w)?`<span class="masteredMark" role="img" aria-label="已收录到我的熟词本" title="已收录到我的熟词本">${icon('check')}</span>`:''}
function masteredBook(search='',at=1){
 const words=state.groups.flatMap(g=>g.words.filter(isMastered).map(w=>({w,g}))),query=search.trim().toLowerCase();
 const found=words.filter(({w})=>(w.word+' '+w.meaning).toLowerCase().includes(query)).sort((a,b)=>a.w.word.localeCompare(b.w.word,'en'));
 const pages=Math.max(1,Math.ceil(found.length/30));at=Math.max(1,Math.min(pages,at));
 modal('我的熟词本',`<div class="masteredIntro"><span class="masteredEmblem">${icon('check')}</span><div><b>${words.length}个熟词条</b><p>熟记净次数达到III，自动收录；原词仍留在学习。</p></div></div><div class="masteredSearch">${icon('search')}<input id="masteredQuery" type="search" value="${esc(search)}" placeholder="搜索英文或中文释义" aria-label="搜索熟词"></div><p class="subtle">移出后熟记次数降为II，并取消熟词标记；再次熟记到III时自动收录，原词与笔记保留。</p><div class="masteredWords">${found.slice((at-1)*30,at*30).map(({w,g})=>`<div class="masteredRow" data-mastered="${w.id}"><div class="masteredTerm"><b>${masteredMark(w)}${esc(w.word)}</b>${w.ipa?`<small>/${esc(w.ipa)}/</small>`:''}<div class="masteredMeaning">${glossHtml(w)}</div><button class="masteredSource" data-source="${bookKey(g)}">${esc(groupName(g))} · 熟记${roman(memoryScore(w))} ${icon('right')}</button></div><button class="sound" data-hear="${w.id}" aria-label="朗读${esc(w.word)}">${icon('sound')}</button><button class="masteredRemove" data-unmaster="${w.id}" aria-label="移出熟词本${esc(w.word)}" title="移出熟词本">${icon('leaveShelf')}</button></div>`).join('')||`<div class="empty">${query?'没有找到匹配的熟词':'熟词会在这里慢慢积累'}<p>${query?'试试其他英文或释义。':'在学习点击熟记，累计达到III次即可。'}</p></div>`}</div>${pages>1?`<div class="masteredPager"><button class="soft" id="masteredPrev" ${at===1?'disabled':''}>上一页</button><span>${at} / ${pages}</span><button class="soft" id="masteredNext" ${at===pages?'disabled':''}>下一页</button></div>`:''}`,'FAMILIAR WORDS / MY COLLECTION');
 const field=$('#masteredQuery');const refresh=()=>{const text=field.value;masteredBook(text,1);$('#masteredQuery').focus({preventScroll:true})};
 field.oninput=e=>{if(!e.isComposing)refresh()};field.oncompositionend=refresh;
 d.querySelectorAll('[data-hear]').forEach(b=>b.onclick=()=>speak(byId(b.dataset.hear).word));
 d.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{goPortal('study');selectKey(b.dataset.source)});
 d.querySelectorAll('[data-unmaster]').forEach(b=>b.onclick=()=>{
  const w=byId(b.dataset.unmaster);if(!w)return;
  confirmAction('移出熟词本？',`「${w.word}」仍保留在原词组中，笔记与故事保留。熟记次数将降为II，并取消熟词标记；再次熟记即可重新收录。`,'移出熟词本',()=>{
   const next=structuredCopy(state),target=next.groups.flatMap(g=>g.words).find(x=>x.id===w.id);if(!target)return;
   target.score=2;delete target.masteredExcluded;
   if(save(next)){render();masteredBook(search,at);toast('已移出熟词本，原词仍保留')}
  });
  const cancel=d.querySelector('.actionbar [data-act=close]');if(cancel){cancel.removeAttribute('data-act');cancel.onclick=()=>masteredBook(search,at)}
 });
 if($('#masteredPrev'))$('#masteredPrev').onclick=()=>masteredBook(search,at-1);
 if($('#masteredNext'))$('#masteredNext').onclick=()=>masteredBook(search,at+1);
}

function collectionPicker(){
 const entry=(key,nested=false)=>{const x=item(key);return `<button class="collectionPick ${nested?'nestedPick':''} ${selectedKey()===key?'picked':''}" data-pick="${key}" aria-current="${selectedKey()===key?'true':'false'}">${coverArt(key,x)}<span><b>${esc(labelOf(key))}</b><small>${collectionProgress(key)}</small></span>${icon(selectedKey()===key?'check':'right')}</button>`};
 modal('所有词组',`<p class="subtle">${state.groups.length}本词组 · ${state.layout.shelves.length}个书架，点击即可切换。</p><div class="collectionPicker">${state.layout.root.map(key=>entry(key)+(isShelf(key)?`<div class="pickChildren">${item(key).books.map(k=>entry(k,true)).join('')}</div>`:'')).join('')}</div>`,'COLLECTIONS / SWITCH');
 d.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{close();selectKey(b.dataset.pick)});
}

let readingAudio=null;
function stopReadingAudio(){
 if(!readingAudio)return;
 const old=readingAudio;readingAudio=null;old.epoch++;old.utterance=null;
 if(window.speechSynthesis){speechSynthesis.cancel();if(speechSynthesis.paused)speechSynthesis.resume()}
}
// Local clue stories have exact offline translations. Backfill old saved versions
// only when all English paragraphs match; never replace a custom story or its text.
function clueTranslations(terms){
 const w=terms.map(t=>'“'+t.word+'”');
 return [
  `闭馆时，林发现图书馆里最古老的地图册缺了一页。有人拿走了她家乡那座岛的地图，原处留着一张便条：“没有人偷走它。我把它藏在雨淋不到的地方。从 ${w[0]} 开始。”在这个词下面，一个孩子用铅笔写下了 ${w[1]} 和 ${w[2]}。林认出了那笔迹，那是她祖母的字。`,
  `这三个词是书桌后面几个抽屉的标签。第一个抽屉里有一把挂着 ${w[3]} 标签的黄铜钥匙；第二个里面有一张标着 ${w[4]} 的照片；最后一个里面是一张写着 ${w[5]} 的纸条。林把照片翻过来，边缘有三处浅浅的印记——${w[6]}、${w[7]} 和 ${w[8]}。那不是书架编号，而是一本旧借阅登记簿里的名字。`,
  `三个读者曾在同一个暴风雨之夜借阅过这本地图册。他们的签名旁分别写着 ${w[9]}、${w[10]} 和 ${w[11]}。林把这些标记读了出来。一位管理员停下扫地，说：“那是我们的秘密俱乐部。我选了 ${w[12]}。你祖母选了 ${w[13]}。隔壁的小男孩坚持选 ${w[14]}。”他笑了笑，随后指向地毯下面的一扇地板门。`,
  `楼下曾经积水，水位高到窗户。一只木箱放在洪水水位线之上，箱锁有三个转轮。林按照钥匙上刻着的配对线索，把 ${w[15]} 和 ${w[16]} 对在一起，然后把 ${w[17]} 和 ${w[18]} 对齐。最后一个转轮上有 ${w[19]} 和 ${w[20]}。当它们都朝上时，箱盖弹开了，但里面没有地图。`,
  `箱子里整齐地放着六封信。标着 ${w[21]}、${w[22]} 和 ${w[23]} 的信封装着三张照片的左半边；另外三个信封——${w[24]}、${w[25]} 和 ${w[26]}——装着右半边。拼起来的照片上，三个浑身湿透的孩子抱着卷起的地图走上楼梯，经过时钟，进入干燥的阅览室。`,
  `林跑上楼，在时钟后面找到一根标着 ${w[27]} 的细筒。地图就在里面，完全干燥。孩子们在地图背面用蓝色写下 ${w[28]}，用金色写下 ${w[29]}，那是他们最后两个暗号。林把地图放进保护套，这次她把藏放地点记在了登记簿上。她也留下了那些便条，也许将来另一个孩子会愿意绕点远路，寻找谜底。`
 ];
}
function restoreStoryTranslations(g){
 const story=g.story;if(!story||!Array.isArray(story.terms)||story.terms.length!==30)return story;
 const local=clueStory(story.terms);
 if(JSON.stringify(story.paras)!==JSON.stringify(local.paras))return story;
 const zh=story.paras.map((_,i)=>typeof story.zh?.[i]==='string'&&story.zh[i].trim()?story.zh[i]:local.zh[i]);
 if(JSON.stringify(zh)===JSON.stringify(story.zh))return story;
 const repaired={...story,zh},stored=state.groups.find(x=>x.id===g.id);
 if(stored&&JSON.stringify(stored.story)===JSON.stringify(story)){const next=structuredCopy(state);next.groups.find(x=>x.id===g.id).story=repaired;save(next)}
 return repaired;
}
// Use one reader for daily articles and saved stories. Only English paragraphs are spoken.
function readingTermMarkup(text,terms){
 const lookup=new Map();for(const t of terms)for(const form of [t.word,...(Array.isArray(t.forms)?t.forms:[])])if(typeof form==='string'&&form)lookup.set(form.toLowerCase(),t.word);
 const names=[...lookup.keys()].sort((a,b)=>b.length-a.length);
 if(!names.length)return esc(text);
 const re=new RegExp('(?<![a-zA-Z])('+names.map(w=>w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|')+')(?![a-zA-Z])','gi');
 let at=0,html='';for(const m of text.matchAll(re)){const word=lookup.get(m[0].toLowerCase());html+=esc(text.slice(at,m.index))+`<button type="button" class="readingTerm" data-readword="${esc(word)}" aria-label="查看${esc(word)}">${esc(m[0])}</button>`;at=m.index+m[0].length}
 return html+esc(text.slice(at));
}
function wireReadingTerms(terms,reopen,allowEdit=true){
 d.querySelectorAll('[data-readword]').forEach(btn=>btn.onclick=()=>{
  const term=terms.find(t=>t.word.toLowerCase()===btn.dataset.readword.toLowerCase());if(!term)return;
  const scroll=d.scrollTop,a=readingAudio,resume=a?{index:a.index,fraction:a.fraction,status:a.status,translated:a.translated}:null;
  const back=()=>{reopen();if(resume&&readingAudio){readingAudio.index=Math.min(resume.index,readingAudio.segments.length-1);readingAudio.fraction=resume.fraction||0;readingAudio.status=resume.status==='playing'?'paused':resume.status;readingAudio.translated=resume.translated;readingAudio.paint()}requestAnimationFrame(()=>{d.scrollTop=scroll})};
  readingTermDetails(term,back,allowEdit);
 });
}
async function readingTermDetails(term,back,allowEdit=true){
 const existing=duplicateEntries(term.word)[0]?.word;
 let detail=existing||{word:term.word,meaning:term.meaning||'',ipa:'',senses:dictionarySenses(term.meaning||'')};
 modal('词汇详情',`<div class="readingTermDetail"><div class="readingTermHeading"><h3 lang="en">${esc(term.word)}</h3><button class="sound" id="hearReadingTerm" aria-label="朗读${esc(term.word)}" title="朗读">${icon('sound')}</button>${allowEdit?`<button class="readingTermEdit" id="addReadingTerm" aria-label="录入生词" title="录入生词">${icon('plus')}</button>`:''}</div><div id="readingTermIpa" class="ipa"></div><div id="readingTermGloss"></div><p class="subtle" id="readingTermStatus">${existing?esc(duplicateNotice(duplicateEntries(term.word))):''}</p></div>`,'WORDS IN CONTEXT',back);
 const version=dialogVer,paint=()=>{if(version!==dialogVer||!d.open)return;$('#readingTermIpa').textContent=detail.ipa?'/'+detail.ipa+'/':'';$('#readingTermGloss').innerHTML=glossHtml(detail)};paint();
 $('#hearReadingTerm').onclick=()=>speak(term.word,false);
 if(allowEdit)$('#addReadingTerm').onclick=()=>{
  const draft=detail;editor(null,{back:()=>readingTermDetails(term,back,allowEdit)});$('#en').value=term.word;$('#en').dispatchEvent(new Event('input',{bubbles:true}));$('#ipa').value=draft.ipa||'';$('#forms').value=draft.forms||'';putSenses(wordSenses(draft));
 };
 if(existing)return;
 try{const r=await fetch('/api/lookup?word='+encodeURIComponent(term.word));if(!r.ok)throw Error();const data=await r.json();if(version!==dialogVer||!d.open)return;
  if(data.found){detail={...detail,ipa:data.ipa,forms:data.forms,senses:dictionarySenses(data.gloss)};paint()}
  else $('#readingTermStatus').textContent='词典暂未收录，可在录入时补充释义。';
 }catch{if(version===dialogVer&&d.open)$('#readingTermStatus').textContent='暂未加载词典，可先查看文中释义或自行补充。'}
}
function attachReadingAudio(text,markup=esc){
 // Preserve abbreviations/decimals with the browser's sentence segmenter when available.
 const segmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('en',{granularity:'sentence'}):null;
 const blocks=text.split('\n\n').map(part=>(segmenter?[...segmenter.segment(part)].map(s=>s.segment):part.match(/[^.!?]+(?:[.!?]+[”’"]*|$)/g)||[part]).map(s=>s.trim()).filter(Boolean));const segments=blocks.flat();
 const paragraphs=[...d.querySelectorAll('[data-reading-paragraph]')];let index=0;paragraphs.forEach((p,i)=>{p.innerHTML=(blocks[i]||[]).map(s=>`<span data-sentence="${index++}">${markup(s)}</span>`).join(' ')});
 const translations=[...d.querySelectorAll('[data-reading-translation]')];
 const bar=document.createElement('div');bar.className='readingAudio';
 bar.innerHTML=`<progress id="readingProgress" value="0" max="${Math.max(1,segments.length)}" aria-label="英文朗读进度"></progress><div class="readingAudioControls"><button id="readingBack" aria-label="后退一句" title="后退一句">${icon('left')}</button><button id="readingToggle" aria-label="开始朗读" title="开始朗读"><span aria-hidden="true">▶</span></button><button id="readingForward" aria-label="前进一句" title="前进一句">${icon('right')}</button></div><div class="readingAudioTranslation"><button id="readingRestart" aria-label="从头重新开始朗读" title="重新开始">${icon('restart')}</button><button id="readingTranslate" aria-label="中文释义" title="${translations.length?'中文释义':'这篇故事暂无中文译文'}" aria-pressed="false" ${translations.length?'':'disabled'}>${icon('translate')}</button></div>`;
 d.append(bar);
 const a={segments,index:0,fraction:0,status:'idle',translated:false,epoch:0,utterance:null,bar};readingAudio=a;
 const current=()=>readingAudio===a&&d.open&&bar.isConnected;
 const paint=()=>{
  if(!current())return;const playing=a.status==='playing',done=a.status==='done';
  $('#readingToggle').innerHTML=playing?'<span aria-hidden="true">Ⅱ</span>':'<span aria-hidden="true">▶</span>';
  const label=playing?'暂停朗读':done?'重新朗读':a.status==='idle'?'开始朗读':'继续朗读';
  $('#readingToggle').setAttribute('aria-label',label);$('#readingToggle').title=label;
  $('#readingBack').disabled=a.index===0;$('#readingForward').disabled=a.index>=segments.length-1;$('#readingToggle').disabled=!segments.length;$('#readingRestart').disabled=!segments.length;
  const progress=bar.querySelector('#readingProgress');progress.value=done?segments.length:a.index+a.fraction;progress.setAttribute('aria-valuetext',done?'朗读完毕':`第${a.index+1}句，共${segments.length}句`);
  $('#readingTranslate').setAttribute('aria-pressed',String(a.translated));translations.forEach(el=>el.hidden=!a.translated);
  d.querySelectorAll('[data-sentence]').forEach((el,i)=>el.classList.toggle('readingCurrent',i===a.index&&['playing','paused'].includes(a.status)));
 };
 const run=(interrupt=true)=>{
  if(!current()||!segments.length)return;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){a.status='error';bar.hidden=false;paint();toast('此设备暂不支持英文朗读');return}
  const epoch=++a.epoch;if(interrupt)speechSynthesis.cancel();if(speechSynthesis.paused)speechSynthesis.resume();
  const u=new SpeechSynthesisUtterance(segments[a.index]);a.utterance=u;configureSpeech(u);
  a.status='playing';a.fraction=0;paint();
  u.onboundary=e=>{if(!current()||epoch!==a.epoch||a.status!=='playing')return;a.fraction=Math.max(a.fraction,Math.min(.99,(e.charIndex||0)/Math.max(1,segments[a.index].length)));bar.querySelector('#readingProgress').value=a.index+a.fraction};
  u.onend=()=>{if(!current()||epoch!==a.epoch)return;const paused=a.status==='paused';a.utterance=null;a.fraction=0;if(a.index<segments.length-1){a.index++;if(paused)paint();else run(false)}else{a.status='done';paint()}};
  u.onerror=e=>{if(!current()||epoch!==a.epoch||['interrupted','canceled'].includes(e.error))return;a.status='error';a.utterance=null;paint();toast('朗读暂不可用，请换个音色后重试')};
  try{speechSynthesis.speak(u)}catch{a.status='error';a.utterance=null;paint();toast('未能开始朗读，请重试')}
 };
 const toggle=()=>{
  if(!current())return;
  if(a.status==='playing'){speechSynthesis.pause();a.status='paused';paint()}
  else if(a.status==='paused'&&a.utterance){speechSynthesis.resume();a.status='playing';paint()}
  else{if(a.status==='done')a.index=0;run()}
 };
 const jump=step=>{
  if(!current())return;const index=Math.max(0,Math.min(segments.length-1,a.index+step));if(index===a.index)return;
  const paused=a.status==='paused'||a.status==='idle';a.index=index;a.fraction=0;
  if(paused){a.epoch++;a.utterance=null;window.speechSynthesis?.cancel();paint()}else run();
 };
 $('#readingToggle').onclick=toggle;$('#readingBack').onclick=()=>jump(-1);$('#readingForward').onclick=()=>jump(1);
 $('#readingRestart').onclick=()=>{if(!current())return;a.index=0;a.fraction=0;run();d.scrollTop=0};
 $('#readingTranslate').onclick=()=>{a.translated=!a.translated;paint()};
 a.paint=paint;paint();
}
document.addEventListener('close',()=>{if(!document.querySelector('#dialog')?.open)stopReadingAudio()},true);
window.addEventListener('pagehide',stopReadingAudio);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&readingAudio?.status==='playing')document.getElementById('readingToggle')?.click()});
