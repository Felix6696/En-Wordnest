'use strict';
// Document exports are deliberately separate from the complete JSON backup.
// All generation and the bundled Chinese font stay on this device.
const exportLoads=new Map();
function exportScript(path,globalName){
 if(window[globalName])return Promise.resolve();
 if(!exportLoads.has(path))exportLoads.set(path,new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src=path;
  script.onload=()=>window[globalName]?resolve():reject(Error('导出组件未能加载，请刷新后重试。'));
  script.onerror=()=>{script.remove();exportLoads.delete(path);reject(Error('导出组件暂不可用，请在预览连接正常时重试。'))};document.head.append(script);
 }));
 return exportLoads.get(path);
}
function documentSenses(w){
 let senses=w.senses?.length?w.senses:null;
 if(!senses){const lines=(w.meaning||'').split(/\r?\n/);senses=lines.map((line,i)=>{const m=line.match(/^\s*([a-z]{1,10}\.(?:\s*[/&]\s*[a-z]{1,10}\.)*)\s*(.*)$/i);return m?{pos:m[1],meaning:m[2]}:{pos:i===0?w.pos||'':'',meaning:line}})}
 return senses.map(s=>({pos:String(s.pos||'').trim(),meaning:String(s.meaning||'').trim()})).filter(s=>s.pos||s.meaning);
}
function exportBooksSnapshot(ids){
 const allowed=new Set(ids),keys=state.layout.root.flatMap(k=>isShelf(k)?item(k).books:[k]);
 return keys.filter(k=>allowed.has(k)).map(k=>({name:labelOf(k),words:item(k).words.map(w=>({word:w.word,ipa:String(w.ipa||'').trim(),senses:documentSenses(w)}))}));
}
function senseText(s){return [s.pos,s.meaning].filter(Boolean).join('').replace(/\s*\r?\n\s*/g,'；')}
function definitionText(w){return w.senses.length?w.senses.map(senseText).join('；'):'（暂无释义）'}
function phoneticText(w){const s=String(w.ipa||'').trim();return !s?'':/^(\/.*\/|\[.*\])$/s.test(s)?s:'/'+s+'/'}
function bookExport(){
 const initial=new Set(shelfView?item(shelfView).books:['g'+group]);
 const row=k=>`<label class="exportBook"><input type="checkbox" data-exportbook="${k}" ${initial.has(k)?'checked':''}>${coverArt(k,item(k))}<span><b>${esc(labelOf(k))}</b><small>${item(k).words.length}个词</small></span></label>`;
 modal('词本导出',`<p class="subtle">仅导出英文单词、音标、已保存的全部词性和中文释义。支持多选，按词组顺序排版。</p><div class="exportSelectionHead"><b>选择词本</b><div><button id="exportAll" type="button">全选</button><button id="exportNone" type="button">清空选择</button></div></div><div class="exportBookList">${state.layout.root.map(k=>isShelf(k)?`<section class="exportShelf"><label class="exportShelfLabel"><input type="checkbox" data-exportshelf="${k}">${icon('stack')}<b>${esc(labelOf(k))}</b><small>整架选择</small></label><div>${item(k).books.map(row).join('')||'<p class="subtle">空书架</p>'}</div></section>`:row(k)).join('')}</div><fieldset class="exportFormats"><legend>文件格式</legend>${[['docx','Word','.docx'],['pdf','PDF','.pdf'],['md','Markdown','.md']].map(([value,label,ext],i)=>`<label><input type="radio" name="exportFormat" value="${value}" ${i===0?'checked':''}><span><b>${label}</b><small>${ext}</small></span></label>`).join('')}</fieldset><div class="exportSample"><span class="eyebrow">LAYOUT PREVIEW</span><div class="exportSampleLine"><strong>preliminary</strong><span>n.初步做法；adj.初步的</span></div><span class="exportSampleIpa">/prɪˈlɪmɪnəri/</span></div><p class="subtle">英文与词性、释义同行，音标放在英文下方；多词性用分号连接，长释义自动换行。Word / PDF自动换页。此文件用于阅读、打印，不用于恢复应用数据。</p><div class="exportStatus" role="status" aria-live="polite"></div><div class="actionbar"><span id="exportCount"></span><button class="primary" id="exportDocument">${icon('download')} 导出词本</button></div>`,'MY WORDBOOK / EXPORT');
 const modalNode=d.querySelector('.modal'),status=modalNode.querySelector('.exportStatus'),button=$('#exportDocument');
 const selected=()=>[...modalNode.querySelectorAll('[data-exportbook]:checked')].map(b=>b.dataset.exportbook);
 const update=()=>{
  const ids=selected(),count=ids.reduce((n,k)=>n+item(k).words.length,0);$('#exportCount').textContent=`${ids.length}本 · ${count}词`;button.disabled=!count;
  modalNode.querySelectorAll('[data-exportshelf]').forEach(box=>{const children=item(box.dataset.exportshelf).books,n=children.filter(k=>ids.includes(k)).length;box.checked=!!children.length&&n===children.length;box.indeterminate=n>0&&n<children.length;box.disabled=!children.length});
  if(!count)status.textContent=ids.length?'所选词本没有单词，请选择其他词本。':'请选择至少一本有单词的词本。';else status.textContent='';
 };
 modalNode.querySelectorAll('[data-exportbook]').forEach(b=>b.onchange=update);
 modalNode.querySelectorAll('[data-exportshelf]').forEach(b=>b.onchange=()=>{const keys=item(b.dataset.exportshelf).books;modalNode.querySelectorAll('[data-exportbook]').forEach(x=>{if(keys.includes(x.dataset.exportbook))x.checked=b.checked});update()});
 $('#exportAll').onclick=()=>{modalNode.querySelectorAll('[data-exportbook]').forEach(b=>b.checked=true);update()};$('#exportNone').onclick=()=>{modalNode.querySelectorAll('[data-exportbook]').forEach(b=>b.checked=false);update()};
 button.onclick=async()=>{
  const books=exportBooksSnapshot(selected()),format=modalNode.querySelector('[name=exportFormat]:checked').value;if(!books.some(g=>g.words.length))return;
  const controls=[...modalNode.querySelectorAll('input,button:not([data-act=close])')];controls.forEach(b=>b.disabled=true);status.classList.remove('error');status.textContent='正在生成文件，请稍候…';
  try{
   const bytes=await buildWordDocument(books,format);
   if(!modalNode.isConnected||!d.open)return;
   const name=books.length===1?books[0].name:'所选词本',safe=name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'_').slice(0,60)||'词本';
   const type={docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pdf:'application/pdf',md:'text/markdown;charset=utf-8'}[format];
   if(window.saveAndroidFile){await saveAndroidFile(new Blob([bytes],{type}),'词间-'+safe+'-'+localDay()+'.'+format);status.textContent='词本文件已保存。';toast('词本文件已保存');return}
   const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=url;a.download='词间-'+safe+'-'+localDay()+'.'+format;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
   status.textContent='已发起下载，请确认文件已保存。';toast('词本文件已生成');
  }catch(e){if(modalNode.isConnected){status.classList.add('error');status.textContent=e.message||'文件生成失败，请重试。'}}
  finally{if(modalNode.isConnected){controls.forEach(b=>b.disabled=false);const message=status.textContent;update();status.textContent=message}}
 };
 update();
}
async function buildWordDocument(books,format){
 if(!books.some(g=>g.words.length))throw Error('所选词本没有单词。');
 if(format==='md')return buildWordMarkdown(books);
 if(format==='docx'){await exportScript('/assets/fflate.min.js','fflate');return buildWordDocx(books)}
 if(format==='pdf'){await Promise.all([exportScript('/assets/pdf-lib.min.js','PDFLib'),exportScript('/assets/pdf-fontkit.min.js','fontkit')]);return buildWordPdf(books)}
 throw Error('暂不支持该格式。');
}
function buildWordMarkdown(books){
 const escape=s=>String(s).replace(/&/g,'&amp;').replace(/[\\`*_{}\[\]<>#+.!|~-]/g,'\\$&');
 // Preserve the original four spaces, plus two full-width Chinese character spaces.
 return books.map(g=>`# ${escape(g.name)}\n\n`+g.words.map(w=>`**${escape(w.word)}**\u00a0\u00a0\u00a0\u00a0\u3000\u3000${escape(definitionText(w))}`+(phoneticText(w)?`  \n${escape(phoneticText(w))}`:'')+'\n').join('\n')).join('\n');
}
function buildWordDocx(books){
 const xml=s=>String(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,'').replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
 const text=s=>String(s).split(/\r?\n/).map(x=>`<w:t xml:space="preserve">${xml(x)}</w:t>`).join('<w:br/>');
 const paragraph=(s,style,keep=false)=>`<w:p><w:pPr><w:pStyle w:val="${style}"/>${keep?'<w:keepNext/>':''}</w:pPr><w:r>${text(s)}</w:r></w:p>`;
 const body=books.map(g=>paragraph(g.name,'Heading1',true)+g.words.map(w=>{
  const ipa=phoneticText(w);
  return `<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:before="160" w:after="40"/>${ipa?'<w:keepNext/>':''}</w:pPr><w:r><w:rPr><w:b/><w:sz w:val="24"/></w:rPr>${text(w.word)}</w:r><w:r>${text('    \u3000\u3000'+definitionText(w))}</w:r></w:p>`+
   (ipa?`<w:p><w:pPr><w:pStyle w:val="Normal"/><w:spacing w:after="100"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="20"/><w:color w:val="62675B"/></w:rPr>${text(ipa)}</w:r></w:p>`:'');
 }).join('')).join('');
 const head='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 const files={
  '[Content_Types].xml':head+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
  '_rels/.rels':head+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
  'word/_rels/document.xml.rels':head+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
  'word/document.xml':head+`<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720"/></w:sectPr></w:body></w:document>`,
  'word/styles.xml':head+'<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:eastAsia="Microsoft YaHei"/><w:sz w:val="22"/><w:lang w:val="en-US" w:eastAsia="zh-CN"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="264" w:lineRule="auto"/><w:widowControl/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:sz w:val="30"/><w:color w:val="000000"/></w:rPr></w:style><w:style w:type="paragraph" w:styleId="Word"><w:name w:val="Word"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/></w:pPr><w:rPr><w:b/><w:sz w:val="24"/></w:rPr></w:style></w:styles>'
 };
 return fflate.zipSync(Object.fromEntries(Object.entries(files).map(([k,v])=>[k,fflate.strToU8(v)])),{level:6});
}
let exportFontBytes=null,exportIpaFontBytes=null;
async function buildWordPdf(books){
 if(!exportFontBytes){const r=await fetch('/assets/noto-sans-sc-regular.ttf');if(!r.ok)throw Error('中文字体未加载成功，请重试。');exportFontBytes=new Uint8Array(await r.arrayBuffer())}
 if(!exportIpaFontBytes){const r=await fetch('/assets/dejavu-sans.ttf');if(!r.ok)throw Error('音标字体未加载成功，请重试。');exportIpaFontBytes=new Uint8Array(await r.arrayBuffer())}
 const {PDFDocument,StandardFonts,rgb}=PDFLib,doc=await PDFDocument.create();doc.registerFontkit(fontkit);
 // Keep full glyph tables: subset fonts lost visible glyphs in cross-reader checks.
 const font=await doc.embedFont(exportFontBytes,{subset:false}),ipaFont=await doc.embedFont(exportIpaFontBytes,{subset:false}),bold=await doc.embedFont(StandardFonts.TimesRomanBold),chars=new Set(font.getCharacterSet()),ipaChars=new Set(ipaFont.getCharacterSet());
 const allText=books.flatMap(g=>[g.name,...g.words.flatMap(w=>[w.word,phoneticText(w),definitionText(w)])]).join('');
 const missing=[...new Set([...allText].filter(c=>!/[\r\n\t]/.test(c)&&!chars.has(c.codePointAt(0))&&!ipaChars.has(c.codePointAt(0))))];
 if(missing.length)throw Error('PDF字体暂不支持这些字符：'+missing.slice(0,8).join(' ')+'。可先选择Word或Markdown导出。');
 const width=612,height=792,margin=72,lineWidth=width-2*margin;let page=null,y=0;
 const newPage=()=>{page=doc.addPage([width,height]);y=height-margin};newPage();
 const chooseFont=(c,preferred)=>preferred===bold&&/^[\x20-\x7e]$/.test(c)?bold:preferred===ipaFont&&ipaChars.has(c.codePointAt(0))?ipaFont:chars.has(c.codePointAt(0))?font:ipaFont;
 // Wrap styled runs together so the English word and the first sense share a baseline.
 const layout=runs=>{
  const lines=[];let line=[],used=0;
  const flush=()=>{if(line.length)lines.push(line);line=[];used=0};
  for(const run of runs){
   for(const token of String(run.text).replace(/\t/g,'    ').match(/\r?\n|[A-Za-z0-9'’\-]+|[^\S\r\n]+|[^\s]/gu)||[]){
    if(/\r?\n/.test(token)){flush();continue}
    const pieces=[...token].map(c=>{const face=chooseFont(c,run.face);return {text:c,face,size:run.size,width:face.widthOfTextAtSize(c,run.size)}}),length=pieces.reduce((n,p)=>n+p.width,0);
    if(used+length>lineWidth&&line.length)flush();
    if(!used&&/^\s+$/.test(token))continue;
    for(const p of pieces){if(used+p.width>lineWidth&&line.length)flush();line.push(p);used+=p.width}
   }
  }flush();return lines;
 };
 const lineHeight=line=>Math.max(...line.map(p=>p.size))*1.5;
 const drawLines=(lines,gap=0)=>{
  for(const line of lines){const size=Math.max(...line.map(p=>p.size)),height=lineHeight(line);if(y-height<margin)newPage();let x=margin;
   // Coalesce adjacent glyphs: keep the file compact and selectable as normal text.
   const runs=[];for(const p of line){const last=runs.at(-1);if(last&&last.face===p.face&&last.size===p.size){last.text+=p.text;last.width+=p.width}else runs.push({...p})}
   for(const r of runs){page.drawText(r.text,{x,y:y-size,size:r.size,font:r.face,color:rgb(.12,.14,.12)});x+=r.width}y-=height;
  }y-=gap;
 };
 for(const g of books){
  if(y<margin+90)newPage();if(y<height-margin)y-=12;drawLines(layout([{text:g.name,size:15,face:bold}]),8);
  for(const w of g.words){
   const wordLines=layout([{text:w.word,size:12,face:bold},{text:'    \u3000\u3000'+definitionText(w),size:11,face:font}]);
   const ipaLines=layout([{text:phoneticText(w),size:10,face:ipaFont}]);
   const block=[...wordLines,...ipaLines].reduce((n,line)=>n+lineHeight(line),0)+11;
   // Keep ordinary word blocks intact; very long user definitions may flow across pages.
   if(y-margin<Math.min(block,height-2*margin-40)&&y<height-margin-30)newPage();
   drawLines(wordLines,ipaLines.length?2:0);drawLines(ipaLines,9);
  }
 }
 doc.setTitle('词间词本');doc.setCreator('词间');doc.setProducer('词间 本地导出');
 return doc.save();
}
