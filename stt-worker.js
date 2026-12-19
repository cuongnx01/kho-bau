// Chạy mô hình Whisper (transformers.js) trong nền để trang không bị đơ.
import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6';
env.allowLocalModels=false;
let asr=null;
onmessage=async e=>{
  const m=e.data;
  if(m.t==='load'){
    try{
      asr=await pipeline('automatic-speech-recognition',m.model,{device:m.device,dtype:m.dtype,progress_callback:p=>postMessage({t:'prog',p})});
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
