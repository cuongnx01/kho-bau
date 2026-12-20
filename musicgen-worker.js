// Tạo nhạc nền bằng MusicGen (transformers.js) chạy trong nền, không gửi gì ra ngoài.
import {AutoTokenizer,MusicgenForConditionalGeneration,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.6';
env.allowLocalModels=false;
const ID='Xenova/musicgen-small';
let tok=null,model=null;
onmessage=async e=>{
  const m=e.data;
  try{
    if(m.t==='load'){
      const progress_callback=p=>postMessage({t:'prog',p});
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
