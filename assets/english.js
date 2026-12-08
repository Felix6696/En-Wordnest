'use strict';
// Separate English definitions: never replace Chinese senses, notes, quiz answers or review records.
const englishDictionary=new Map(),englishShards=new Map();
let englishPaint=0;
function englishPos(pos){return ({s:'adj',a:'adj',r:'adv',ad:'adv',vi:'v',vt:'v'})[pos]||pos}
function englishSentences(word,raw,senses=[]){
 const wanted=new Set(senses.flatMap(s=>(s.pos||'').toLowerCase().match(/[a-z]+/g)||[]).map(englishPos));
 const lines=String(raw||'').split(/\n|\\n/).map(s=>s.trim()).filter(Boolean).map(line=>{
  const m=line.match(/^(n|v|vi|vt|adj|adv|a|s|r|ad|pron|prep|conj|interj|int|num|art|aux|det)\.?\s+(.+)$/i);return {pos:m?englishPos(m[1].toLowerCase()):'',text:m?m[2]:line};
 }).filter(s=>/[a-z]/i.test(s.text));
 const matched=lines.filter(s=>wanted.has(s.pos)),chosen=matched.length?matched:lines,seen=new Set();
 return chosen.filter(s=>{const k=s.pos||s.text;if(seen.has(k))return false;seen.add(k);return true})
  .map(s=>`${s.pos?s.pos+'. ':''}“${word}” means ${s.text.replace(/[.!?]+$/,'')}.`).join('\n');
}
async function englishLookup(word){
 const key=word.trim().toLowerCase();if(!key)return {definition:''};
 if(englishDictionary.has(key))return englishDictionary.get(key);
 const pending=(async()=>{
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
   const prefix=/^[a-z]{2}/.test(key)?key.slice(0,2):'other';
   if(!englishShards.has(prefix))englishShards.set(prefix,(async()=>{const r=await fetch('/assets/english-'+prefix+'.json',{signal:controller.signal});if(r.status===404)return {};if(!r.ok)throw Error();const data=await r.json();if(!data||typeof data!=='object'||Array.isArray(data))throw Error();return data})().catch(e=>{englishShards.delete(prefix);throw e}));
   const data=await englishShards.get(prefix);return {definition:typeof data[key]==='string'?data[key]:''};
  }
  catch{return {error:true,definition:''}}
  finally{clearTimeout(timer)}
 })();englishDictionary.set(key,pending);return pending;
}
// A view over the saved text: never rewrite a user's custom definitions.
function englishGeneratedEntries(w){
 const entries=[];
 for(let line of String(w.englishDefinition||'').split(/\n|\\n/).map(x=>x.trim()).filter(Boolean)){
  // Older generated entries could leave undotted dictionary POS inside the sentence.
  // Correct only this recognized template for display, leaving persisted custom text untouched.
  const prefix=`“${w.word}” means `;
  if(line.startsWith(prefix)){
   const raw=line.slice(prefix.length),tag=raw.match(/^(n|v|s|a|r)\s+/);
   if(tag)line=englishPos(tag[1])+'. '+prefix+raw.slice(tag[0].length);
  }
  const m=line.match(/^(n|v|vi|vt|adj|adv|a|s|r|ad|pron|prep|conj|interj|int|num|art|aux|det)\.\s*/i);
  const pos=m?englishPos(m[1].toLowerCase()):'';
  let text=m?line.slice(m[0].length):line;
  // Strip only the generated wrapper for this exact headword, not occurrences in custom prose.
  for(const prefix of [`“${w.word}” means `,`"${w.word}" means `,`‘${w.word}’ means `,`'${w.word}' means `]){
   if(text.toLowerCase().startsWith(prefix.toLowerCase())){text=text.slice(prefix.length).trim();break}
  }
  const previous=entries.find(x=>x.pos===pos);
  if(previous)previous.text+=' '+text;else entries.push({pos,text});
 }
 // Match the order of the Chinese POS, while keeping unlabelled custom text intact.
 const order=wordSenses(w).map(s=>englishPos((s.pos||'').replace(/\./g,'').trim().toLowerCase()));
 return entries.sort((a,b)=>(order.includes(a.pos)?order.indexOf(a.pos):99)-(order.includes(b.pos)?order.indexOf(b.pos):99));
}
function englishCustomValid(w){return w.customEnglish===undefined||(Array.isArray(w.customEnglish)&&w.customEnglish.length<=50&&w.customEnglish.every(x=>x&&typeof x.text==='string'&&x.text.trim()&&x.text.length<=2000&&typeof x.zh==='string'&&x.zh.trim()&&x.zh.length<=2000&&typeof x.show==='boolean'))}
function englishEntries(w){return [...(w.customEnglish||[]).filter(e=>e.show),...englishGeneratedEntries(w)]}
function englishChinese(w,entry){
 const senses=wordSenses(w),matched=entry.pos?senses.filter(s=>(s.pos.toLowerCase().match(/[a-z]+/g)||[]).map(englishPos).includes(entry.pos)):senses;
 return matched.map(s=>`${s.pos} ${s.meaning}`).join('；')||'此词性暂无中文释义，可在编辑中补充。';
}
function translationIcon(){return '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h11M8 3v2M11 5c0 5-3 8-7 10M5 8c1 3 3 5 6 7M13 21l4-10 4 10M14.5 17h5"/></svg>'}
function englishEntryMarkup(w,entry,index,detail=false){
 return `<div class="englishEntry" data-english-id="${w.id}" data-entry="${index}"><div class="englishEntryText">${detail?`<p lang="en">${esc(entry.text)}</p>`:`<button class="englishExpand" data-act="englishDetails" data-id="${w.id}" aria-label="查看全部释义"><p lang="en">${esc(entry.text)}</p></button>`}<div class="englishTranslation englishSentenceTranslation" lang="zh-CN" aria-live="polite" hidden></div><div class="englishTranslation englishWordMeaning" lang="zh-CN" hidden>${esc(englishChinese(w,entry))}</div></div><div class="englishActions"><button class="definitionSound" data-act="englishSpeak" data-id="${w.id}" data-entry="${index}" aria-label="朗读此条英文释义" title="朗读英义">${icon('sound')}</button><button class="definitionSound" data-act="englishTranslate" aria-label="翻译这句英文" title="句子翻译（无本地译文时仅联网翻译本句）" aria-expanded="false">${translationIcon()}</button><button class="definitionSound" data-act="englishMeaning" aria-label="显示单词词性和中文意思" title="单词释义" aria-expanded="false">${icon('dictionary')}</button></div></div>`;
}
function englishRowGloss(w){
 const entry=englishEntries(w)[0],text=w.englishDefinition;
 return `<div class="englishGloss" data-english="${w.id}">${entry?englishEntryMarkup(w,entry,0):`<span class="englishStatus">${text===undefined?'正在匹配英义…':'暂无英义'}</span><button class="englishEdit" data-act="editEnglish" data-id="${w.id}">补充英义</button>`}</div>`;
}
function englishDetails(id){const w=byId(id);if(!w)return;modal('全部释义',`<div class="englishDetails">${englishEntries(w).map((entry,i)=>englishEntryMarkup(w,entry,i,true)).join('')}</div><div class="actionbar"><button class="soft" data-act="editEnglish" data-id="${w.id}">${icon('pen')} 编辑英义</button></div>`,'ENGLISH / DEFINITIONS')}
function englishTranslate(button){const row=button.closest('.englishEntry'),sentence=button.dataset.act==='englishTranslate',text=row.querySelector(sentence?'.englishSentenceTranslation':'.englishWordMeaning');text.hidden=!text.hidden;button.setAttribute('aria-expanded',String(!text.hidden));if(sentence&&!text.hidden)englishTranslationShow(row)}
async function hydrateEnglishRows(){
 const paint=++englishPaint;
 const rows=[...document.querySelectorAll('.englishRow[data-row]')];
 const pending=rows.map(el=>byId(el.dataset.row)).filter(w=>w&&w.englishDefinition===undefined);
 if(!pending.length)return;
 // Limit local requests even for a shelf containing hundreds of words.
 let at=0;const results=new Map();
 await Promise.all(Array.from({length:Math.min(4,pending.length)},async()=>{
  while(at<pending.length){const w=pending[at++];results.set(w.word.toLowerCase(),await englishLookup(w.word))}
 }));
 if(paint!==englishPaint||appScreen!=='study'||mode!=='eng'||library||dailyView)return;
 const next=structuredCopy(state);let changed=false;
 for(const old of pending){
  const live=next.groups.flatMap(g=>g.words).find(w=>w.id===old.id&&w.word===old.word);
  if(!live||live.englishDefinition!==undefined)continue;
  const result=results.get(live.word.toLowerCase()),text=englishSentences(live.word,result?.definition,wordSenses(live));
  if(text){live.englishDefinition=text;changed=true}
 }
 const saved=!changed||save(next);
 // Patch only definition cells, keeping swipe position, focus and scrolling untouched.
 for(const old of pending){
  const live=byId(old.id),cell=document.querySelector(`[data-english="${old.id}"]`);
  if(!cell||!live||live.word!==old.word)continue;
  if(live.englishDefinition!==undefined||englishEntries(live).length){cell.outerHTML=englishRowGloss(live);continue}
  const result=results.get(live.word.toLowerCase());
  cell.innerHTML=`<span class="englishStatus">${!saved?'英义未能保存':result?.error?'词典暂不可用':'暂无词典英义'}</span><button class="englishEdit" data-act="editEnglish" data-id="${live.id}">手动补充</button>${result?.error||!saved?`<button class="englishEdit" data-act="englishRetry" data-id="${live.id}">重试</button>`:''}`;
 }
}
function englishEditor(w){
 if(!w)return;
 modal('编辑英义',`<form id="englishOnly"><section class="englishEditor autoDefinitions"><div class="senseHead"><h3>自动英义</h3><button id="generateEnglish" type="button">${icon('review')} 重新生成</button></div><div id="generatedLines"></div><div class="englishEditorFoot"><small id="englishStatus" role="status"></small><button id="hearEnglishDraft" type="button" class="definitionSound" aria-label="试听自动英义">${icon('sound')}</button></div></section><section class="customDefinitions"><div class="senseHead"><h3>自定义英义</h3><button type="button" id="addEnglish">＋ 添加句子</button></div><p class="subtle">勾选的句子优先显示；取消勾选仍会保留。</p><div id="customLines"></div></section><div id="englishError" class="error" role="alert"></div><div class="actionbar"><button class="soft" type="button" data-act="close">取消</button><button class="primary" id="saveEnglish">保存修改</button></div></form>`,'ENGLISH / '+esc(w.word));
 const form=$('#englishOnly'),lines=$('#customLines'),add=$('#addEnglish'),error=$('#englishError'),status=$('#englishStatus');let generated=w.englishDefinition,changed=false,request=0;
 const paint=()=>{const entries=englishGeneratedEntries({...w,englishDefinition:generated});$('#generatedLines').innerHTML=entries.map(e=>`<p lang="en">${esc(e.text)}</p>`).join('');$('#hearEnglishDraft').disabled=!entries.length;return entries.length};
 async function generate(){const token=++request;status.textContent='正在匹配本地词典…';const result=await englishLookup(w.word);if(!d.open||!form.isConnected||request!==token)return;const value=englishSentences(w.word,result?.definition,wordSenses(w));if(value){generated=value;changed=true}paint();status.textContent=value?'已生成，保存后生效。':result?.error?'词典暂不可用，可以稍后重试。':'词典暂无英义，可在下方添加。'}
 function addLine(entry={text:'',zh:'',show:true}){
  const row=document.createElement('div');row.className='customLine';row.innerHTML=`<label>英义句子<textarea class="customEn" lang="en" rows="2" maxlength="2000" required placeholder="Write a definition in English.">${esc(entry.text)}</textarea></label><label>中文翻译<textarea class="customZh" rows="2" maxlength="2000" required placeholder="写下这句话的中文意思">${esc(entry.zh)}</textarea></label><div class="customLineFoot"><label><input type="checkbox" ${entry.show?'checked':''}> 在英义中显示</label><button type="button" class="removeLine" aria-label="删除这条自定义英义">${icon('trash')}</button></div>`;
  lines.append(row);row.querySelector('.removeLine').onclick=()=>{row.remove();add.disabled=false};add.disabled=lines.children.length>=50;return row
 }
 (w.customEnglish||[]).forEach(addLine);add.onclick=()=>addLine().querySelector('textarea').focus();
 const count=paint();if(!count&&generated===undefined)generate();else status.textContent=count?'来自词本的英文释义':'词典暂无英义，可在下方添加。';
 $('#generateEnglish').onclick=()=>{englishDictionary.delete(w.word.toLowerCase());generate()};$('#hearEnglishDraft').onclick=()=>speak(englishGeneratedEntries({...w,englishDefinition:generated}).map(x=>x.text).join(' '),false);
 form.onsubmit=e=>{e.preventDefault();const customEnglish=[...lines.children].map(row=>({text:row.querySelector('.customEn').value.trim(),zh:row.querySelector('.customZh').value.trim(),show:row.querySelector('input').checked}));if(!englishCustomValid({customEnglish})){error.textContent='请填写每条英义句子及其中文翻译。';return}const next=structuredCopy(state),live=next.groups.flatMap(g=>g.words).find(x=>x.id===w.id&&x.word===w.word);if(!live){error.textContent='词条已不存在。';return}if(changed)live.englishDefinition=generated;if(customEnglish.length)live.customEnglish=customEnglish;else delete live.customEnglish;if(!save(next)){error.textContent='未能保存，请先备份并检查本地存储。';return}close();render();toast('已保存英义')};
}
function englishSpeak(id,index=0){const w=byId(id),entry=w&&englishEntries(w)[index];if(entry)speak(entry.text,w.word,'eng')}

