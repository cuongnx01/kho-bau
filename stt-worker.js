// Chạy mô hình Whisper (transformers.js) trong nền để trang không bị đơ.
import {pipeline,env} from './lib/tf/transformers.min.js';
/* Thư viện nằm ngay trong Kho báu nên không phụ thuộc trang khác; trong tool trên Win thì mô hình cũng lấy từ máy. */
env.allowLocalModels=false;
env.backends.onnx.wasm.wasmPaths=new URL('lib/tf/',self.location.href).href;
env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.min(8,Math.max(2,Math.ceil((navigator.hardwareConcurrency||4)*.6))):1;
const laTool=fetch('/__ping').then(r=>r.ok&&r.json()).then(d=>{if(d&&d.ok){env.remoteHost=self.location.origin+'/__hf/';env.useBrowserCache=false}}).catch(()=>{});
let asr=null;
onmessage=async e=>{
  const m=e.data;
  if(m.t==='load'){
    try{
      await laTool;asr=await pipeline('automatic-speech-recognition',m.model,{device:m.device,dtype:m.dtype,progress_callback:p=>postMessage({t:'prog',p})});
      postMessage({t:'ready'});
    }catch(err){postMessage({t:'err',e:String((err&&err.message)||err)})}
  }else if(m.t==='run'){
    try{
      const o={task:'transcribe',return_timestamps:true};
      if(m.lang)o.language=m.lang;
      const out=await asr(m.audio,o);
      postMessage({t:'done',id:m.id,out});
    }catch(err){postMessage({t:'err',id:m.id,e:String((err&&err.message)||err)})}
  }
};
