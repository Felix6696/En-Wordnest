'use strict';
let indexRailFrame=0,indexBubbleTimer=0,indexRailReady=false;
function paintIndexLetter(letter){
 const rail=document.querySelector('.indexRail');if(!rail)return;
 indexLetter=letter;
 rail.querySelectorAll('button').forEach(b=>{const on=b.dataset.value===letter;b.classList.toggle('picked',on);b.setAttribute('aria-pressed',String(on));if(on)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')});
}
function trackIndexLetter(){
 cancelAnimationFrame(indexRailFrame);indexRailFrame=requestAnimationFrame(()=>{
  if(!indexRailReady||!library||appScreen!=='index')return;
  const rail=document.querySelector('.indexRail');if(rail){
   const mobile=matchMedia('(max-width:710px)').matches;
   const bottom=Math.min(innerHeight-12,document.querySelector('.bottomNav')?.getBoundingClientRect().top-18||innerHeight-112);
   if(mobile){
    // Viewport anchored: the card's padding must not inset the phone alphabet rail.
    const start=document.querySelector('.indexBrowser').getBoundingClientRect().top+15;
    rail.style.top=Math.max(12,start)+'px';
    rail.style.visibility=bottom-Math.max(12,start)<26?'hidden':'';
   }else {rail.style.removeProperty('top');rail.style.removeProperty('visibility')}
   const available=bottom-Math.max(12,rail.getBoundingClientRect().top);
   rail.style.height=Math.max(26,Math.min(510,available))+'px';
  }
  const headings=[...document.querySelectorAll('.idxRows [data-initial]')];if(!headings.length){paintIndexLetter('');return}
  let current=headings[0];for(const h of headings){if(h.getBoundingClientRect().top<=55)current=h;else break}
  const last=headings.at(-1),bottom=document.documentElement.scrollHeight-innerHeight;
  if(scrollY>=bottom-3&&last.getBoundingClientRect().top<innerHeight-100)current=last;
  paintIndexLetter(current.dataset.initial);
 });
}
function jumpIndexLetter(letter){
 const target=document.getElementById('index-letter-'+(letter==='#'?'other':letter));if(!target)return;
 window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top-18,behavior:'instant'});
 paintIndexLetter(letter);
 const bubble=document.querySelector('.indexLetterBubble');if(bubble){bubble.textContent=letter;bubble.classList.add('visible');clearTimeout(indexBubbleTimer);indexBubbleTimer=setTimeout(()=>bubble.classList.remove('visible'),650)}
}
function bindIndexRail(){
 const rail=document.querySelector('.indexRail');if(!rail)return;
 indexRailReady=true;
 let pointer=null,last='',dragRect=null;
 const slide=(x,y)=>{const r=dragRect||rail.getBoundingClientRect(),buttons=[...rail.querySelectorAll('button')],i=Math.max(0,Math.min(buttons.length-1,Math.floor((y-r.top)/r.height*buttons.length))),b=buttons[i];if(b&&!b.disabled&&last!==b.dataset.value){last=b.dataset.value;jumpIndexLetter(last)}};
 rail.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;e.preventDefault();pointer=e.pointerId;last='';dragRect=rail.getBoundingClientRect();rail.setPointerCapture(pointer);slide(e.clientX,e.clientY)};
 rail.onpointermove=e=>{if(e.pointerId===pointer){e.preventDefault();slide(e.clientX,e.clientY)}};
 rail.onpointerup=rail.onpointercancel=e=>{if(e.pointerId!==pointer)return;if(rail.hasPointerCapture(pointer))rail.releasePointerCapture(pointer);pointer=null;dragRect=null};
 rail.onkeydown=e=>{if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;e.preventDefault();const buttons=[...rail.querySelectorAll('button:not(:disabled)')];if(!buttons.length)return;const at=buttons.indexOf(document.activeElement),next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.max(0,Math.min(buttons.length-1,at+(e.key==='ArrowDown'?1:-1)));buttons[next].focus({preventScroll:true});jumpIndexLetter(buttons[next].dataset.value)};
 trackIndexLetter();
}
window.addEventListener('scroll',trackIndexLetter,{passive:true});
window.addEventListener('resize',trackIndexLetter,{passive:true});
