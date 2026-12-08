// Installed only in the packaged Android page; the desktop site keeps browser speech/downloads.
(()=>{
 const device=window.CijianDevice;let next=0,active=null,paused=false;
 const synth=new EventTarget();Object.assign(synth,{
  getVoices(){try{return JSON.parse(device.voices()).map(v=>typeof v==='string'?{lang:v,name:v}:v)}catch{return []}},
  speak(u){if(active)this.cancel();paused=false;active={id:String(++next),u};device.read(u.text,u.lang||'en-US',active.id,u.rate||.7,u.voice?.name||'')},
  cancel(){active=null;paused=false;device.stop()},
  pause(){if(active){paused=true;active.id='';device.stop()}},
  resume(){if(paused&&active){paused=false;active.id=String(++next);const u=active.u;device.read(u.text,u.lang||'en-US',active.id,u.rate||.7,u.voice?.name||'')}}
 });Object.defineProperty(synth,'paused',{get:()=>paused});
 Object.defineProperty(window,'speechSynthesis',{value:synth,configurable:true});Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(text){this.text=text}},configurable:true});
 window.cijianVoicesReady=()=>synth.dispatchEvent(new Event('voiceschanged'));
 window.cijianSpeechEvent=(id,type)=>{if(!active||id!==active.id)return;const u=active.u;if(type!=='start')active=null;u['on'+type]?.({error:'voice-unavailable'})};
 const saves=new Map();window.cijianSaved=(id,ok)=>{const cb=saves.get(id);saves.delete(id);cb?.(ok)};
 window.saveAndroidFile=async(blob,name)=>{const id=String(++next);if(!device.beginFile(id))throw Error('请先完成上一次文件保存');try{const data=new Uint8Array(await blob.arrayBuffer());for(let i=0;i<data.length;i+=32768){if(!device.chunk(id,btoa(String.fromCharCode(...data.subarray(i,i+32768)))))throw Error('文件暂存失败')}const result=new Promise(resolve=>saves.set(id,resolve));device.chooseFile(id,name,blob.type.split(';')[0]);if(!await result)throw Error('未保存文件，当前词本未改动');}catch(e){device.abortFile(id);throw e}};
})();
