'use strict';
const WELCOME_KEY='wordnest.welcome.v1',BACKUP_META_KEY='wordnest.backup.last',VIEW_KEY='wordnest.view.v1';
let localTabStale=false,studyReady=false,studyRestoring=false,lastStudy=null,studyRestoreToken=0,studySaveTimer=0;
function showWelcome(){
 if(d.open)close(true);stopAuto();document.body.classList.add('welcomeView');$('#welcome').hidden=false;
 window.scrollTo(0,0);$('#beginWordbook').focus({preventScroll:true});
}
function finishWelcome(){
 try{localStorage.setItem(WELCOME_KEY,'done')}catch{toast('设备暂时无法记住开始状态，本次仍可浏览')}
 document.body.classList.remove('welcomeView');$('#welcome').hidden=true;goPortal('landing');
}
function initializeLocal(){
 $('#beginWordbook').onclick=finishWelcome;
 const input=$('#backupfile');input.onchange=async e=>{const file=e.target.files[0];input.value='';if(file)await previewBackupImport(file)};
 try{const p=JSON.parse(localStorage.getItem(VIEW_KEY)||'null');if(p){lastStudy=p;applyPreferences(p);render()}}catch{}
 studyReady=true;if(appScreen==='study'&&!library&&!dailyView)restoreStudyPosition();
 try{if(localStorage.getItem(WELCOME_KEY)!=='done')showWelcome()}catch{showWelcome()}
}
function studying(){return appScreen==='study'&&!library&&!dailyView&&!document.body.classList.contains('welcomeView')}
function currentStudyPreferences(){return {mode,group,shelfView,ordering,order:order.slice(),page}}
function studyPreferences(){return studying()?{...currentStudyPreferences(),position:lastStudy?.position}:lastStudy||currentStudyPreferences()}
function saveStudyPreferences(){
 if(!studyReady||studyRestoring||localTabStale||storageBad)return;
 if(studying()){
  const next=currentStudyPreferences();
  if(!d.open){
   const y=Math.max(0,window.scrollY),row=y>20?[...document.querySelectorAll('#study .row[data-row]')].find(r=>r.getBoundingClientRect().bottom>96):null;
   next.position={key:selectedKey(),y,anchor:row?Number(row.dataset.row):null,offset:row?row.getBoundingClientRect().top:0};
  }else if(lastStudy?.position?.key===selectedKey())next.position=lastStudy.position;
  lastStudy=next;
 }
 if(lastStudy)try{localStorage.setItem(VIEW_KEY,JSON.stringify(lastStudy))}catch{}
}
function studyRendered(){
 if(!studyReady||studyRestoring)return;
 clearTimeout(studySaveTimer);studySaveTimer=setTimeout(saveStudyPreferences,120);
}
function restoreStudyPosition(){
 const token=++studyRestoreToken,p=lastStudy?.position;studyRestoring=true;
 const restore=()=>{
  if(token!==studyRestoreToken||!studying())return;
  const valid=p&&p.key===selectedKey(),anchor=valid&&Number.isSafeInteger(p.anchor)?document.querySelector(`#study .row[data-row="${p.anchor}"]`):null;
  const y=anchor?window.scrollY+anchor.getBoundingClientRect().top-(Number.isFinite(p.offset)?p.offset:0):valid&&Number.isFinite(p.y)?p.y:0;
  window.scrollTo({top:Math.max(0,y),behavior:'instant'});
 };
 requestAnimationFrame(()=>{
  restore();let timeout;
  // Font metrics can move an anchor on a cold start. Re-anchor once fonts settle,
  // unless the user has already touched/scrolled/navigated elsewhere.
  Promise.race([document.fonts?.ready||Promise.resolve(),new Promise(resolve=>timeout=setTimeout(resolve,1200))]).then(()=>{
   clearTimeout(timeout);requestAnimationFrame(()=>{if(token!==studyRestoreToken)return;restore();studyRestoring=false;saveStudyPreferences()});
  });
 });
}
function cancelStudyRestore(){if(studyRestoring){studyRestoreToken++;studyRestoring=false}}
for(const event of ['pointerdown','wheel','keydown'])window.addEventListener(event,cancelStudyRestore,{capture:true,passive:true});
function resumeStudy(){
 if(lastStudy)applyPreferences(lastStudy);render();restoreStudyPosition();
}
window.addEventListener('scroll',()=>{if(studying()&&!studyRestoring&&!d.open){clearTimeout(studySaveTimer);studySaveTimer=setTimeout(saveStudyPreferences,100)}},{passive:true});
function backupPackage(){return {format:'cijian-backup',version:1,exportedAt:new Date().toISOString(),notebook:structuredCopy(state),preferences:{...studyPreferences(),...devicePrefs}}}
function downloadData(data,label){
 const blob=new Blob([typeof data==='string'?data:JSON.stringify(data,null,2)],{type:'application/json;charset=utf-8'});if(window.saveAndroidFile)return saveAndroidFile(blob,'词间数据-'+label+'-'+localDay()+'.json');
 const a=document.createElement('a'),url=URL.createObjectURL(blob);
 a.href=url;a.download='词间数据-'+label+'-'+localDay()+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function lastFullExportMarkup(){
 let saved;try{saved=localStorage.getItem(BACKUP_META_KEY)}catch{return '无法读取本机导出记录'}
 const stamp=Date.parse(saved||'');if(!Number.isFinite(stamp))return '本机暂无完整导出记录';
 const date=new Date(stamp);return `<time datetime="${date.toISOString()}">${date.toLocaleString('zh-CN',{year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}</time>`;
}
function refreshExportStamp(){const el=d.querySelector('.backupStamp');if(el)el.innerHTML=lastFullExportMarkup()}
async function downloadFullBackup(label){
 const data=backupPackage();await downloadData(data,label);
 try{localStorage.setItem(BACKUP_META_KEY,data.exportedAt)}catch{const el=d.querySelector('.backupStamp');if(el)el.textContent='已发起下载，本次时间未能保存';return}
 refreshExportStamp();
}
async function exportLocalData(){
 if(storageBad){const raw=localStorage.getItem(KEY);if(raw){await downloadData(raw,'原始数据待修复');toast('已导出原始数据，请保留文件以便恢复');return true}toast('当前没有可导出的有效数据');return false}
 await downloadFullBackup('完整备份');
 if(appScreen==='profile'&&!d.open)render();toast('已发起下载，请确认文件已保存到设备');return true;
}
function confirmClearData(){
 modal('清除词间数据？',`<section class="clearDataWarning"><div class="clearDataSeal">${icon('trash')}</div><h3>A fresh start.</h3><p>将清空本机的全部单词、词组、书架、笔记、故事、熟词记录、学习统计和复习进度，并重置词本设置。</p><p class="subtle">此操作无法撤销，只能通过之前导出的备份恢复。已导出的文件不会删除。</p><p class="subtle">「保存数据」只下载完整备份，不会清除。请确认文件已保存到设备后，再点击「确认清除」。右上角可关闭取消。</p><p id="clearDataStatus" role="status" aria-live="polite"></p><div class="clearDataActions"><button class="soft" id="saveBeforeClear">${icon('download')} 保存数据</button><button class="clearDataConfirm" id="confirmClearData">${icon('trash')} 确认清除</button></div></section>`,'YOUR DATA / HANDLE WITH CARE');
 $('#saveBeforeClear').onclick=async()=>{
  try{const started=await exportLocalData();$('#clearDataStatus').textContent=started?'已发起备份下载，请确认文件已保存。当前数据尚未清除。':'当前没有可导出的有效数据，请先检查词本。'}
  catch{$('#clearDataStatus').textContent='备份下载未能发起，当前数据未改动。请重试或关闭后检查浏览器下载设置。'}
 };
 $('#confirmClearData').onclick=()=>{
  // Replace the notebook in one guarded write. Keep one atomic write and preserve unrelated local storage.
  const empty=seed();reviewEnsure(empty);
  if(!save(empty)){$('#clearDataStatus').textContent='未能清除，原数据仍保留。请检查存储空间；若另一页有更新，请刷新后重试。';return}
  reviewStopAuto();stopAuto();stopReadingAudio();if(window.speechSynthesis)speechSynthesis.cancel();
  lastStudy=null;studyRestoreToken++;studyRestoring=false;group=0;shelfView=openShelf='';bookClip=null;foldedShelves.clear();mode='dual';resetView();
  let ancillaryFailed=false;
  for(const key of [WELCOME_KEY,VIEW_KEY,BACKUP_META_KEY,DEVICE_PREF_KEY])try{localStorage.removeItem(key)}catch{ancillaryFailed=true}
  devicePrefs=cleanDevicePrefs(null);paintAppearance();studyReady=false;goPortal('landing');showWelcome();studyReady=true;
  toast(ancillaryFailed?'词本已清空；部分界面缓存未能清理，请刷新检查':'词间数据已清除，可以重新开始');
 };
 // Initial keyboard focus stays on the safe choice, never the destructive one.
 $('#saveBeforeClear').focus({preventScroll:true});
}
function decodeBackup(raw){
 try{
  const parsed=JSON.parse(raw),wrapped=parsed?.format==='cijian-backup';
  if(wrapped&&parsed.version!==1)throw Error('version');
  const notebook=wrapped?parsed.notebook:parsed;if(!valid(notebook))throw Error('notebook');
  // Validate extra imported fields before they are used by lists, stories and controls.
  if(notebook.knownSerial!==undefined&&(!Number.isSafeInteger(notebook.knownSerial)||notebook.knownSerial<0))throw Error('serial');
  for(const x of [...notebook.groups,...(notebook.layout?.shelves||[])]){
   if(x.name!==undefined&&typeof x.name!=='string')throw Error('name');
   if(x.design!==undefined&&typeof x.design!=='string')throw Error('design');
   if(x.tint!==undefined&&(!Number.isInteger(x.tint)||x.tint<0||x.tint>=covers.length))throw Error('tint');
  }
  if(notebook.practice){if(typeof notebook.practice!=='object'||!['en','zh',undefined].includes(notebook.practice.direction)||!['boolean','undefined'].includes(typeof notebook.practice.auto))throw Error('practice')}
  for(const g of notebook.groups){
   if(g.story?.zh!==undefined&&(!Array.isArray(g.story.zh)||!g.story.zh.every(x=>typeof x==='string')))throw Error('translation');
   for(const w of g.words){for(const k of ['ipa','pos','forms','phrases','note','photo','art','englishDefinition'])if(w[k]!==undefined&&typeof w[k]!=='string')throw Error('text');for(const k of ['score','familiar'])if(w[k]!==undefined&&!(k==='familiar'&&typeof w[k]==='boolean')&&(!Number.isSafeInteger(w[k])||w[k]<0))throw Error('score')}
  }
  return {notebook,preferences:wrapped?parsed.preferences:null,exportedAt:wrapped?parsed.exportedAt:null};
 }catch{throw Error('这不是有效的词间数据文件，或文件版本暂不支持。当前词本未改动。')}
}
function applyPreferences(p){
 if(!p||typeof p!=='object')return;
 if(['dual','eng','memory','match'].includes(p.mode))mode=p.mode;
 if(state.groups.some(g=>g.id===p.group))group=p.group;
 shelfView='';if(typeof p.shelfView==='string'&&isShelf(p.shelfView)&&item(p.shelfView))shelfView=p.shelfView;
 openShelf=shelfView||parentOf('g'+group)?.id||'';
 ordering='initial';order=[];page=1;if(p.ordering==='shuffle'&&Array.isArray(p.order)){ordering='shuffle';order=p.order.filter(Number.isSafeInteger)}
 if(Number.isSafeInteger(p.page)&&p.page>0)page=p.page;
}
async function previewBackupImport(file){
 try{
  if(file.size>32*1024*1024)throw Error('文件超过32 MB，请检查是否选择了正确的词间数据文件。');
  const incoming=decodeBackup(await file.text()),snapshot=incoming.notebook,words=snapshot.groups.flatMap(g=>g.words),shelves=snapshot.layout?.shelves.length||0,stories=snapshot.groups.filter(g=>g.story).length;
  modal('导入词间数据',`<p class="subtle">${esc(file.name)}</p><div class="importSummary"><div><b>${words.length}</b><span>单词</span></div><div><b>${snapshot.groups.length}</b><span>词组</span></div><div><b>${shelves}</b><span>书架</span></div><div><b>${stories}</b><span>故事</span></div></div><p>导入后会恢复这份备份的全部词本数据，并替换当前设备的词本。</p><p class="subtle">图片、笔记、熟记次数、今日计划、复习排期与闯关进度都会一起恢复。每日统计仍按当天日期显示。</p><label class="backupBefore"><input id="backupBeforeImport" type="checkbox" checked> 导入前先下载当前词本备份</label><p class="error" id="importError" role="alert"></p><div class="actionbar"><button class="soft" data-act="close">取消</button><button class="primary" id="confirmImport">确认导入</button></div>`,'YOUR WORDS / WELCOME BACK');
  $('#confirmImport').onclick=async()=>{
   if(localTabStale){$('#importError').textContent='另一个页面更新了词本，请先导出本页，再刷新后导入。';return}
   try{
    if($('#backupBeforeImport').checked){if(storageBad){const raw=localStorage.getItem(KEY);if(raw)await downloadData(raw,'导入前原始数据')}else await downloadFullBackup('导入前备份')}
    arrange(snapshot);localStorage.setItem(KEY,JSON.stringify(snapshot));state=snapshot;storageBad=false;initializeReview();
    group=state.groups[0]?.id||0;shelfView=openShelf='';bookClip=null;resetView();lastStudy=incoming.preferences||null;applyPreferences(incoming.preferences);if(incoming.preferences && typeof incoming.preferences==='object' && ('display' in incoming.preferences || 'accent' in incoming.preferences))storeDevicePrefs(incoming.preferences);saveStudyPreferences();
    close();document.body.classList.remove('welcomeView');$('#welcome').hidden=true;
    try{localStorage.setItem(WELCOME_KEY,'done')}catch{}
    // Keep the restored study preferences, while returning to the transfer overview.
    dailyView=false;library=false;appScreen='profile';history.pushState(null,'','#profile');render();window.scrollTo(0,0);toast('词间数据已恢复');
   }catch(e){$('#importError').textContent=e.name==='QuotaExceededError'?'保存失败：存储空间不足，原有词本仍保留。':'未完成保存或备份已取消，原有词本仍保留。'}
  };
 }catch(e){modal('暂时无法导入',`<p class="error" role="alert">${esc(e.message)}</p><div class="actionbar"><button class="primary" data-act="close">知道了</button></div>`,'IMPORT / CHECK FILE')}
}
function localAction(action){switch(action){case 'export':exportLocalData().catch(e=>toast(e.message));break;case 'clearData':confirmClearData();break;case 'import':$('#backupfile').click();break;case 'welcome':showWelcome();break;case 'localHelp':modal('关于本地保存','<p>词间把词本保存在当前设备。换设备前，在“我的 → 数据管理”导出词间数据，把JSON文件传到新设备，再导入即可。</p><p>卸载、清除应用数据或丢失设备前，需要先把备份文件保存到应用之外。没有备份时，无法找回已清除的数据。</p><p class="subtle">手机版与网页版各自在本地保存，不会自动同步。请定期将完整备份另存一份。</p>','YOUR WORDS / YOUR KEEP');break;default:return false}return true}
window.addEventListener('storage',e=>{
 if(e.key===BACKUP_META_KEY){refreshExportStamp();return}
 if(e.key!==KEY)return;
 // Only a read-only dashboard may adopt external changes. Never replace an editor or paused stale tab.
 if(!localTabStale&&!storageBad&&(dailyView||appScreen==='landing')&&(!d.open||detailKind)){
  try{const latest=JSON.parse(localStorage.getItem(KEY));if(valid(latest)){arrange(latest);state=latest;refreshDailyDisplay();return}}catch{}
 }
 localTabStale=true;toast('另一页已更新词本，请先导出本页或刷新后继续');
});
window.addEventListener('pagehide',saveStudyPreferences);
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveStudyPreferences()});

