'use strict';
// Apply the saved appearance before the first paint, including the welcome screen.
const DEVICE_PREF_KEY='wordnest.appearance-voice.v1';
const displayModes={light:'浅色模式',dark:'深色模式',eye:'护眼模式'};
const accents={'en-US':'美式发音','en-GB':'英式发音'};
function cleanDevicePrefs(p){return {display:typeof p?.display==='string' && Object.hasOwn(displayModes,p.display)?p.display:'light',accent:typeof p?.accent==='string' && Object.hasOwn(accents,p.accent)?p.accent:'en-US',rate:typeof p?.rate==='number'&&Number.isFinite(p.rate)?Math.max(.5,Math.min(1.2,p.rate)):(window.CijianDevice ? .7 : .85),voice:typeof p?.voice==='string'?p.voice.slice(0,240):''}}
function readDevicePrefs(){try{return cleanDevicePrefs(JSON.parse(localStorage.getItem(DEVICE_PREF_KEY)))}catch{return cleanDevicePrefs(null)}}
let devicePrefs=readDevicePrefs();
function paintAppearance(){const theme=devicePrefs.display;document.documentElement.dataset.palette=theme;document.querySelector('meta[name="theme-color"]').content={dark:'#191e1b',eye:'#eee6d2',light:'#f7f7f0'}[theme];window.CijianDevice?.appearance?.(document.querySelector('meta[name="theme-color"]').content)}
function storeDevicePrefs(next){devicePrefs=cleanDevicePrefs(next);paintAppearance();try{localStorage.setItem(DEVICE_PREF_KEY,JSON.stringify(devicePrefs))}catch{toast('本次设置已生效，但此设备未能保存偏好')}}
paintAppearance();
window.addEventListener('storage',e=>{if(e.key===DEVICE_PREF_KEY||e.key===null){devicePrefs=readDevicePrefs();paintAppearance();document.querySelectorAll('[data-device-pref]').forEach(input=>input.value=devicePrefs[input.dataset.devicePref]);refreshDisplayCycle();refreshPreferenceSummaries();refreshVoiceHint();refreshVoiceChoices()}});
function accentVoices(){const tag=devicePrefs.accent.toLowerCase();return (window.speechSynthesis?.getVoices?.()||[]).filter(v=>{const lang=v.lang.toLowerCase().replaceAll('_','-');return lang===tag||lang.startsWith(tag+'-')})}
function accentVoice(){
 const voices=accentVoices(),selected=voices.find(v=>v.name===devicePrefs.voice);if(selected)return selected;
 // Quality labels are hints, not a guarantee. Never override a chosen voice or accent.
 const available=navigator.onLine===false?voices.filter(v=>v.localService!==false):voices;
 const quality=v=>(/natural|neural|premium|enhanced/i.test(v.name||'')?4:0)+(v.default?1:0);
 return available.slice().sort((a,b)=>quality(b)-quality(a))[0];
}
function configureSpeech(u){u.lang=devicePrefs.accent;u.rate=devicePrefs.rate;u.pitch=1;u.volume=1;u.text=u.text.replace(/\u00ad/g,'').replace(/\s+/g,' ').trim();const voice=accentVoice();if(voice)u.voice=voice;return u}
function refreshPreferenceSummaries(){
 for(const [field,names] of [['display',displayModes],['accent',accents]]){const el=document.querySelector('[data-pref-summary="'+field+'"]');if(el)el.textContent=names[devicePrefs[field]]}
}
function showPreferences(){
 const entry=(action,glyph,label,detail)=>`<button class="prefNotebook" data-act="${action}">${icon(glyph)}<span>${label}<small>${detail}</small></span>${icon('right')}</button>`;
 modal('设置',`<section class="prefPanel prefMenu">${entry('settings','book','词本设置','词本导出、开始空白词本')}${entry('displayPrefs','display','显示设置','<span data-pref-summary="display"></span>')}${entry('voicePrefs','sound','发音设置','<span data-pref-summary="accent"></span>')}</section>`,'MY WORDNEST / SETTINGS');refreshPreferenceSummaries();
}
const speechAvailable=()=>typeof window.speechSynthesis?.speak==='function'&&typeof window.SpeechSynthesisUtterance==='function';
function refreshVoiceHint(){
 const button=document.querySelector('.prefSample');if(button){button.disabled=!speechAvailable();button.title=button.disabled?'当前浏览器未提供英文朗读':'试听当前音色'}
}
function refreshVoiceChoices(){
 const select=document.getElementById('speechVoice');if(!select)return;
 select.innerHTML='<option value="">自动选择可用音色</option>'+accentVoices().filter(v=>v.name).map(v=>`<option value="${esc(v.name)}">${esc(v.name)}${v.localService===false?' · 联网':''}</option>`).join('');
 select.value=accentVoices().some(v=>v.name===devicePrefs.voice)?devicePrefs.voice:'';select.dispatchEvent(new CustomEvent('change',{detail:{voiceRefresh:true}}));
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>{refreshVoiceHint();refreshVoiceChoices()});
function preferencePage(field){
 const display=field==='display',title=display?'显示设置':'发音设置';
 modal(title,`<section class="prefPanel">${display?`<div class="displayTuning"><label for="displayMode">模式</label><div class="displayModeRow"><select id="displayMode" data-device-pref="display">${Object.entries(displayModes).map(([value,label])=>`<option value="${value}" ${value===devicePrefs.display?'selected':''}>${label}</option>`).join('')}</select><button type="button" id="displayCycle" class="displayCycle"></button></div></div>`:`<div class="speechTuning"><label for="speechAccent">发音</label><select id="speechAccent" data-device-pref="accent">${Object.entries(accents).map(([value,label])=>`<option value="${value}" ${value===devicePrefs.accent?'selected':''}>${label}</option>`).join('')}</select><label for="speechVoice">音色</label><select id="speechVoice"></select><label for="speechRate">朗读速度 <output id="speechRateValue">${devicePrefs.rate.toFixed(2)}×</output></label><input id="speechRate" type="range" min="0.5" max="1.2" step="0.05" value="${devicePrefs.rate}"><div class="speechRateLabels"><span>慢一些</span><span>快一些</span></div></div><div><button class="soft prefSample" data-act="sampleVoice">${icon('sound')} 试听</button><small class="prefSampleStatus" role="status"></small></div>`}</section>`,'MY WORDNEST / '+(display?'DISPLAY':'VOICE'),showPreferences);
 refreshDisplayCycle();refreshVoiceHint();refreshVoiceChoices();
 if(display){
  $('#displayMode').onchange=e=>{storeDevicePrefs({...devicePrefs,display:e.target.value});refreshDisplayCycle()};
  $('#displayCycle').onclick=()=>{const modes=Object.keys(displayModes),next=modes[(modes.indexOf(devicePrefs.display)+1)%modes.length];storeDevicePrefs({...devicePrefs,display:next});refreshDisplayCycle()};
 }else{
  $('#speechAccent').onchange=e=>{stopVoiceSample();storeDevicePrefs({...devicePrefs,accent:e.target.value,voice:''});refreshVoiceHint();refreshVoiceChoices()};
  $('#speechVoice').onchange=e=>{if(e.detail?.voiceRefresh)return;stopVoiceSample();storeDevicePrefs({...devicePrefs,voice:e.target.value});refreshVoiceHint()};
  $('#speechRate').oninput=e=>{stopVoiceSample();storeDevicePrefs({...devicePrefs,rate:Number(e.target.value)});$('#speechRateValue').textContent=devicePrefs.rate.toFixed(2)+'×'};
 }
}
function refreshDisplayCycle(){
 const button=document.getElementById('displayCycle');if(!button)return;
 const value=devicePrefs.display,modes=Object.keys(displayModes),next=modes[(modes.indexOf(value)+1)%modes.length];
 button.dataset.choice=value;button.innerHTML=icon({light:'sun',dark:'moon',eye:'leaf'}[value]);
 const select=document.getElementById('displayMode');if(select)select.value=value;
 button.setAttribute('aria-label',displayModes[value]+'，点击切换为'+displayModes[next]);button.title='点击切换显示模式';
}

let voiceSample=null;
function stopVoiceSample(){if(!voiceSample)return;const {timer,status}=voiceSample;voiceSample=null;clearTimeout(timer);status.textContent='';window.speechSynthesis?.cancel()}
function previewVoice(){
 const status=d.querySelector('.prefSampleStatus');if(!status||!speechAvailable())return;
 stopVoiceSample();const fail='未能开始朗读。请检查系统英语语音，或换用手机自带浏览器再试。';
 try{const u=configureSpeech(new SpeechSynthesisUtterance('After class, I walked through the park.'));const sample={u,status,timer:0};voiceSample=sample;status.textContent='正在请求朗读…';
 const finish=msg=>{if(voiceSample!==sample)return;clearTimeout(sample.timer);voiceSample=null;status.textContent=msg};
 sample.timer=setTimeout(()=>{if(voiceSample===sample){finish(fail);speechSynthesis.cancel()}},6000);
 u.onstart=()=>{if(voiceSample===sample){clearTimeout(sample.timer);status.textContent='正在试听…'}};u.onend=()=>finish('');u.onerror=()=>finish(fail);
 if(speechSynthesis.paused)speechSynthesis.resume();speechSynthesis.speak(u);
 }catch{stopVoiceSample();status.textContent=fail}
}
