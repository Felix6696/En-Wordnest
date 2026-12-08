'use strict';
// Keep native values/form APIs, but never open the phone's full-screen picker.
// The same lightweight, keyboard-accessible list is used in every app view.
(()=>{
 let active=null,serial=0;
 const records=new WeakMap();
 function dismiss(focus=false){
  if(!active)return;
  const {menu,button}=active;active=null;menu.remove();
  button.setAttribute('aria-expanded','false');button.removeAttribute('aria-activedescendant');
  if(focus&&button.isConnected)button.focus({preventScroll:true});
 }
 function sync(select){
  const r=records.get(select);if(!r)return;
  const text=select.selectedOptions[0]?.textContent||'请选择';
  if(r.text.textContent!==text)r.text.textContent=text;
  r.button.disabled=select.disabled;
  const label=select.getAttribute('aria-label')||[...select.labels].map(x=>x.textContent.trim()).join(' ')||'选择';
  r.button.setAttribute('aria-label',label+'：'+text);
 }
 function open(select){
  const r=records.get(select);if(!r||select.disabled)return;
  if(active?.select===select){dismiss();return}dismiss();sync(select);
  const menu=document.createElement('div');menu.className='choiceMenu';menu.id=r.button.getAttribute('aria-controls');menu.setAttribute('role','listbox');
  menu.setAttribute('aria-label',select.getAttribute('aria-label')||[...select.labels].map(l=>l.textContent.trim()).join(' ')||'选择');
  const options=[...select.options].map((o,i)=>{
   const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.id=menu.id+'-'+i;b.setAttribute('role','option');
   b.textContent=o.textContent;b.disabled=o.disabled||o.parentElement.disabled===true;b.hidden=o.hidden;
   b.setAttribute('aria-selected',i===select.selectedIndex);b.onclick=()=>choose(i);menu.append(b);return b;
  });
  const host=select.closest('dialog')||document.body;host.append(menu);
  active={select,button:r.button,menu,options,index:select.selectedIndex};
  r.button.setAttribute('aria-expanded','true');r.button.focus({preventScroll:true});
  position();
  highlight(options.findIndex((b,i)=>i===select.selectedIndex&&!b.disabled&&!b.hidden));
 }
 function position(){
  if(!active)return;
  const {button,menu,select}=active,host=select.closest('dialog')||document.body;
  const rect=button.getBoundingClientRect(),hr=host===document.body?{top:0,bottom:innerHeight,left:0,right:innerWidth}:host.getBoundingClientRect();
  const leftBound=Math.max(8,hr.left+8),rightBound=Math.min(innerWidth-8,hr.right-8),topBound=Math.max(8,hr.top+8),bottomBound=Math.min(innerHeight-8,hr.bottom-8);
  if(rect.bottom<topBound||rect.top>bottomBound){dismiss();return}
  const width=Math.min(Math.max(rect.width,156),rightBound-leftBound),below=bottomBound-rect.bottom-5,above=rect.top-topBound-5;
  const up=below<Math.min(menu.scrollHeight,180)&&above>below;
  menu.style.width=width+'px';menu.style.maxHeight=Math.max(44,Math.min(260,up?above:below))+'px';
  menu.style.left=Math.max(leftBound,Math.min(rect.left,rightBound-width))+'px';
  menu.style.top=(up?rect.top-5-menu.getBoundingClientRect().height:rect.bottom+5)+'px';
 }
 function highlight(index){
  if(!active)return;
  const {options,button,menu}=active;if(!Number.isInteger(index)||index<0)index=options.findIndex(b=>!b.disabled&&!b.hidden);if(index<0)return;
  active.index=index;options.forEach((b,i)=>b.classList.toggle('highlight',i===index));
  button.setAttribute('aria-activedescendant',options[index].id);
  const b=options[index];if(b.offsetTop<menu.scrollTop)menu.scrollTop=b.offsetTop;else if(b.offsetTop+b.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=b.offsetTop+b.offsetHeight-menu.clientHeight;
 }
 function choose(index){
  if(!active||active.options[index]?.disabled||active.options[index]?.hidden)return;
  const {select}=active,id=select.id,value=select.options[index]?.value;if(value===undefined)return;
  const changed=select.selectedIndex!==index;select.selectedIndex=index;sync(select);dismiss(true);
  if(changed){select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}))}
  // Match direction re-renders its view. Restore keyboard focus to the replacement.
  queueMicrotask(()=>{enhance();const next=id&&document.getElementById(id);if(next&&records.has(next))records.get(next).button.focus({preventScroll:true})});
 }
 function enhance(){
  if(active&&(!active.select.isConnected||active.select.closest('dialog')&&!active.select.closest('dialog').open))dismiss();
  document.querySelectorAll('select').forEach(select=>{
   if(records.has(select)){sync(select);return}
   const wrapper=document.createElement('div');wrapper.className='choiceField';
   const button=document.createElement('button');button.type='button';button.className='choiceButton';button.dataset.select=select.id;
   button.setAttribute('role','combobox');button.setAttribute('aria-haspopup','listbox');button.setAttribute('aria-expanded','false');button.setAttribute('aria-controls','choices-'+(++serial));
   const text=document.createElement('span'),arrow=document.createElement('i');arrow.className='choiceArrow';arrow.setAttribute('aria-hidden','true');button.append(text,arrow);
   select.before(wrapper);wrapper.append(select,button);select.classList.add('nativeChoice');select.tabIndex=-1;select.setAttribute('aria-hidden','true');
   records.set(select,{button,text,wrapper});sync(select);
   // Dictionary lookups set .value directly, without firing change.
   for(const name of ['value','selectedIndex']){const descriptor=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,name);Object.defineProperty(select,name,{configurable:true,get(){return descriptor.get.call(this)},set(v){descriptor.set.call(this,v);sync(this)}})}
   select.addEventListener('change',()=>sync(select));button.onclick=()=>open(select);
   let typed='',timer=0;
   button.onkeydown=e=>{
    if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
     e.preventDefault();if(active?.select!==select){open(select);return}
     const available=active.options.map((b,i)=>!b.disabled&&!b.hidden?i:-1).filter(i=>i>=0),at=available.indexOf(active.index);
     highlight(e.key==='Home'?available[0]:e.key==='End'?available.at(-1):available[(at+(e.key==='ArrowDown'?1:-1)+available.length)%available.length]);
    }else if((e.key==='Enter'||e.key===' ')&&active?.select===select){e.preventDefault();choose(active.index)}
    else if(e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&e.key!==' '){
     e.preventDefault();if(active?.select!==select)open(select);typed+=e.key.toLowerCase();clearTimeout(timer);timer=setTimeout(()=>typed='',700);
     highlight(active.options.findIndex(b=>!b.disabled&&!b.hidden&&b.textContent.toLowerCase().startsWith(typed)));
    }
   };
  });
 }
 document.addEventListener('pointerdown',e=>{if(active&&!active.menu.contains(e.target)&&!active.button.contains(e.target))dismiss()},true);
 document.addEventListener('keydown',e=>{if(!active)return;if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismiss(true)}else if(e.key==='Tab')dismiss()},true);
 document.addEventListener('focusin',e=>{if(active&&!active.menu.contains(e.target)&&e.target!==active.button)dismiss()});
 document.addEventListener('click',e=>{const label=e.target.closest('label[for]'),select=label&&document.getElementById(label.htmlFor);if(select&&records.has(select)){e.preventDefault();records.get(select).button.focus()}},true);
 // Scroll-to-focus can arrive after the opening click on phones. Re-anchor rather
 // than closing instantly; scrolling the menu itself must not move its anchor.
 document.addEventListener('scroll',e=>{if(active&&!active.menu.contains(e.target))position()},true);
 window.addEventListener('resize',position);
 document.addEventListener('close',()=>dismiss(),true);
 // Attribute mutations only on native fields; never observe our own ARIA updates.
 const observer=new MutationObserver(changes=>{if(changes.some(m=>m.type==='childList'||m.target.matches('select,option,optgroup')))enhance()});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','selected','label','hidden']});
 enhance();
})();
