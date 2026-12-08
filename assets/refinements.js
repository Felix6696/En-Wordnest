'use strict';

function dataManagement(){
 modal('数据管理',`<section class="localKeep"><span class="eyebrow">YOURS TO KEEP</span><h2>Your words, wherever you go.</h2><p>把每一次积累，带到下一台设备。</p><div class="transferButtons"><button data-act="export">${icon('download')}<b>导出词间数据</b><small>保存完整备份</small></button><button data-act="import">${icon('upload')}<b>导入词间数据</b><small>恢复完整词本</small></button><button data-act="clearData" class="clearDataEntry">${icon('trash')}<b>清除词间数据</b><small>清空本机记录</small></button></div><div class="fullExportNote"><b>本机上次发起完整导出</b><span class="backupStamp" role="status">${lastFullExportMarkup()}</span></div><p class="localReminder">这里只记录发起下载的时间，不能确认文件已保存。换设备、卸载或清除前，请到「下载」或「文件」中确认JSON备份已保存在应用之外。</p></section>`,'MY WORDNEST / DATA');
}

const posTypes=[
 ['n','n. 名词','#8fc8ad'],['v','v. 动词','#f1bc86'],['adj','adj. 形容词','#8ebfe2'],
 ['adv','adv. 副词','#baa5dc'],['pron','pron. 代词','#eea7ad'],['prep','prep. 介词','#80c9c4'],
 ['conj','conj. 连词','#d6cf81'],['num','num. 数词','#9caee0'],['art','art. 冠词','#efcf83'],
 ['det','det. 限定词','#e9ad92'],['aux','aux. 助动词','#91c3d2'],['int','int. 感叹词','#d3b6cd'],
 ['phrase','短语','#add39e'],['other','其他词性','#c6bdab'],['unknown','未标注','#d3d0c4']
];
function wordPosKeys(w){
 const aliases={n:'n',noun:'n',名词:'n',v:'v',vi:'v',vt:'v',verb:'v',动词:'v',a:'adj',adj:'adj',adjective:'adj',形容词:'adj',ad:'adv',adv:'adv',adverb:'adv',副词:'adv',pron:'pron',pronoun:'pron',代词:'pron',prep:'prep',preposition:'prep',介词:'prep',conj:'conj',conjunction:'conj',连词:'conj',num:'num',numeral:'num',数词:'num',art:'art',article:'art',冠词:'art',det:'det',determiner:'det',限定词:'det',aux:'aux',modal:'aux',助动词:'aux',int:'int',interj:'int',interjection:'int',感叹词:'int',phr:'phrase',phrase:'phrase',短语:'phrase'};
 const keys=new Set();
 for(const sense of wordSenses(w)){
  const value=(sense.pos||'').trim().toLowerCase();if(!value)continue;
  // Handles n./adj., vi. & vt., and legacy a./ad. without counting senses twice.
  const labels=value.match(/[a-z]+|[\u4e00-\u9fff]+/g)||[];
  for(const label of labels){if(['and','or'].includes(label))continue;keys.add(aliases[label]||'other')}
 }
 return keys.size?[...keys]:['unknown'];
}
function posSummary(words=all()){
 const counts=new Map(posTypes.map(([k])=>[k,0]));
 words.forEach(w=>wordPosKeys(w).forEach(k=>counts.set(k,counts.get(k)+1)));
 return posTypes.map(([key,label,color])=>({key,label,color,count:counts.get(key)})).filter(x=>x.count);
}
function totals(){
 const words=all(),entries=posSummary(words),total=entries.reduce((n,x)=>n+x.count,0);
 const pct=n=>{const v=total?n*100/total:0;return v>0&&v<.1?'&lt;0.1%':+v.toFixed(1)+'%'};
 // Keep leaders readable: at most six pie slices; the full legend retains every POS.
 const sorted=entries.slice().sort((a,b)=>b.count-a.count),slices=sorted.length>6?[...sorted.slice(0,5),{key:'rest',label:'其余词性',color:'#c8bed8',count:sorted.slice(5).reduce((n,x)=>n+x.count,0)}]:sorted;
 const items=slices.map(x=>[x.key,x]),counts=slices.map(x=>x.count);
 const numbers=[[words.length,'收录词汇'],[words.filter(w=>memoryScore(w)>0).length,'熟记词汇'],[state.groups.length,'词组'],[state.layout.shelves.length,'书架']];
 modal('全部统计',`<div class="profileStats totalStats">${numbers.map(([n,label])=>`<div><strong>${n}</strong><span>${label}</span></div>`).join('')}</div><section class="posSection"><div class="eyebrow">PARTS OF SPEECH</div><h3>词性分布</h3><div class="posOverview">${dailyPie(items,counts,total,counts.map(pct)).replace('id="pieShade"','id="posPieShade"').replaceAll('url(#pieShade)','url(#posPieShade)').replace('今日暂无词汇活动','暂无收录词汇')}<div class="posLegend">${entries.map(x=>`<div data-pos="${x.key}"><i style="background:${x.color}"></i><span>${x.label}</span><b>${x.count}</b><small>${pct(x.count)}</small></div>`).join('')||'<p class="subtle">录入单词后，词性统计会显示在这里。</p>'}</div></div><p class="subtle posNote">按收录词条统计：同一词条的同种词性只计一次，多词性分别计入。占比以词性标记总数${total}为分母，未标注单列；复制词条分别计数。${sorted.length>6?'图中“其余词性”合并展示，明细保留所有类别。':''}</p></section>`,'MY COLLECTION / INSIGHTS');
}

const foldedShelves=new Set();
function organizeCollections(){
 const row=(key)=>{const x=item(key);return `<div class="organizeBook" data-key="${key}"><button class="dragGrip" aria-label="拖动排序${esc(labelOf(key))}" title="拖动排序；键盘上下方向键调整">⠿</button>${coverArt(key,x)}<button class="organizeOpen" data-open="${key}"><b>${esc(labelOf(key))}</b><small>${collectionProgress(key)}</small></button>${isShelf(key)?`<button class="shelfFold" data-fold="${key}" aria-expanded="${!foldedShelves.has(key)}" aria-controls="organizer-${key}" aria-label="${foldedShelves.has(key)?'展开':'收起'} ${esc(labelOf(key))}"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 3 6 5-6 5z"/></svg></button>`:''}<button class="collectionEdit" data-editnode="${key}" aria-label="编辑${esc(labelOf(key))}" title="编辑">${icon('pen')}</button></div>`};
 const root=state.layout.root;
 modal('词组整理',`<p class="subtle">所有词组与书架 · ${state.groups.length}本词组。点击书名打开，右侧编辑；拖动手柄调整同层顺序。</p><div class="collectionOrganizer"><div class="organizeList" data-scope="root">${root.map(key=>`<div class="organizeUnit" data-unit="${key}">${row(key)}${isShelf(key)?`<div class="organizeList nestedBooks" id="organizer-${key}" data-scope="${key}" ${foldedShelves.has(key)?'hidden':''}>${item(key).books.map(book=>`<div class="organizeUnit" data-unit="${book}">${row(book)}</div>`).join('')||'<p class="subtle">此书架暂无词组</p>'}</div>`:''}</div>`).join('')}</div></div><div class="actionbar"><button class="soft" data-act="newgroup">${icon('plus')} 新建词组</button><button class="primary" data-act="close">完成</button></div>`,'COLLECTIONS / ORGANIZE');
 d.querySelectorAll('[data-open]').forEach(btn=>btn.onclick=()=>{close();selectKey(btn.dataset.open)});
 d.querySelectorAll('[data-editnode]').forEach(btn=>btn.onclick=()=>{nodeEditor(btn.dataset.editnode);const back=document.createElement('button');back.className='organizerBack';back.textContent='← 返回词组整理';back.onclick=organizeCollections;d.querySelector('.modalHead').before(back)});
 d.querySelectorAll('[data-fold]').forEach(btn=>btn.onclick=()=>{const key=btn.dataset.fold,fold=!foldedShelves.has(key);if(fold)foldedShelves.add(key);else foldedShelves.delete(key);d.querySelector('#organizer-'+key).hidden=fold;btn.setAttribute('aria-expanded',!fold);btn.setAttribute('aria-label',(fold?'展开':'收起')+labelOf(key))});
 const box=d.querySelector('.collectionOrganizer');let drag=null,raf=0,lastY=0;
 const clean=()=>{cancelAnimationFrame(raf);if(drag){drag.row.classList.remove('dragging');if(drag.grip.hasPointerCapture(drag.id))drag.grip.releasePointerCapture(drag.id)}box.querySelectorAll('.dropTarget').forEach(x=>x.classList.remove('dropTarget'));drag=null};
 const targetAt=(x,y)=>{const row=document.elementFromPoint(x,y)?.closest('.organizeBook');return row&&row.parentElement.parentElement===drag?.list&&row!==drag.row?row:null};
 const paintTarget=()=>{if(!drag)return;box.querySelectorAll('.dropTarget').forEach(x=>x.classList.remove('dropTarget'));drag.target=targetAt(drag.x,lastY);drag.target?.classList.add('dropTarget')};
 const scroll=()=>{if(!drag?.moved)return;const r=box.getBoundingClientRect();if(lastY<r.top+38)box.scrollTop-=9;else if(lastY>r.bottom-38)box.scrollTop+=9;paintTarget();raf=requestAnimationFrame(scroll)};
 function moveWithin(key,scope,to){const next=structuredCopy(state),list=scope==='root'?next.layout.root:item(scope,next).books,from=list.indexOf(key);if(from<0||to<0||to>=list.length||from===to)return false;moveCollection(next,key,list[to],to>from);if(!save(next))return false;render();return true}
 box.querySelectorAll('.dragGrip').forEach(grip=>{
  const row=grip.closest('.organizeBook'),list=row.parentElement.parentElement,key=row.dataset.key;
  grip.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;clean();e.preventDefault();drag={grip,row,list,key,id:e.pointerId,x:e.clientX,startY:e.clientY,moved:false,target:null};lastY=e.clientY;grip.setPointerCapture(e.pointerId)};
  grip.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;drag.x=e.clientX;lastY=e.clientY;if(!drag.moved&&Math.abs(lastY-drag.startY)>7){drag.moved=true;row.classList.add('dragging');scroll()}paintTarget()};
  grip.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;const target=targetAt(e.clientX,e.clientY),scope=list.dataset.scope,keys=scope==='root'?state.layout.root:item(scope).books,to=target?keys.indexOf(target.dataset.key):-1,moved=drag.moved;clean();if(moved&&to>=0&&moveWithin(key,scope,to)){const position=box.scrollTop;organizeCollections();d.querySelector('.collectionOrganizer').scrollTop=position;toast('顺序已更新')}};
  grip.onpointercancel=clean;grip.onlostpointercapture=()=>{if(drag)clean()};grip.oncontextmenu=e=>e.preventDefault();
  grip.onkeydown=e=>{if(!['ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const scope=list.dataset.scope,keys=scope==='root'?state.layout.root:item(scope).books,to=keys.indexOf(key)+(e.key==='ArrowUp'?-1:1);if(moveWithin(key,scope,to)){organizeCollections();d.querySelector(`[data-key="${key}"] .dragGrip`).focus()}};
 });
 d.addEventListener('close',clean,{once:true});
}
