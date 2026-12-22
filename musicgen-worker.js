// Tạo nhạc nền bằng MusicGen (transformers.js) chạy trong nền, không gửi gì ra ngoài.
import {AutoTokenizer,MusicgenForConditionalGeneration,env} from './lib/tf/transformers.min.js';
/* Thư viện nằm ngay trong Kho báu nên không phụ thuộc trang khác; trong tool trên Win thì mô hình cũng lấy từ máy. */
env.allowLocalModels=false;
env.backends.onnx.wasm.wasmPaths=new URL('lib/tf/',self.location.href).href;
env.backends.onnx.wasm.numThreads=self.crossOriginIsolated?Math.min(8,Math.max(2,Math.ceil((navigator.hardwareConcurrency||4)*.6))):1;
const laTool=fetch('/__ping').then(r=>r.ok&&r.json()).then(d=>{if(d&&d.ok){env.remoteHost=self.location.origin+'/__hf/';env.useBrowserCache=false}}).catch(()=>{});
const ID='Xenova/musicgen-small';
let tok=null,model=null;
onmessage=async e=>{
  const m=e.data;
  try{
    if(m.t==='load'){
      await laTool;const progress_callback=p=>postMessage({t:'prog',p});
      tok=await AutoTokenizer.from_pretrained(ID,{progress_callback});
      model=await MusicgenForConditionalGeneration.from_pretrained(ID,{dtype:{text_encoder:'q8',decoder_model_merged:'q8',encodec_decode:'fp32'},progress_callback});
      postMessage({t:'ready'});
    }else if(m.t==='gen'){
      const inputs=tok(m.prompt);
      const out=await model.generate({...inputs,max_new_tokens:m.tokens,do_sample:true,guidance_scale:3});
      const sr=model.config.audio_encoder.sampling_rate;
      const data=new Float32Array(out.data);
      postMessage({t:'done',id:m.id,sr,data},[data.buffer]);
    }
  }catch(err){postMessage({t:'err',e:String((err&&err.message)||err)})}
};
