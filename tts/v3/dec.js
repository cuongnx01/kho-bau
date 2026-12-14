'use strict';
// Luồng phụ: đổi mã âm thanh thành tiếng trong lúc luồng chính sinh mã tiếp.
importScripts('../ort.wasm.min.js','v3core.js');
ort.env.wasm.wasmPaths=new URL('../',self.location.href).href; ort.env.wasm.numThreads=1;
let decoder,session,chain=Promise.resolve();
self.onmessage=e=>{const d=e.data;
  chain=chain.then(async()=>{
    if(d.init){decoder=await V3.makeDecoder(ort,d.init);postMessage({ready:true})}
    else if(d.open)session=decoder.open();
    else if(d.frames)session.push(d.frames);
    else if(d.end){const audio=await session.end();postMessage({audio},[audio.buffer])}
  }).catch(err=>postMessage({error:String(err&&err.message||err)}));
};
