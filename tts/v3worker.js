'use strict';
// Giọng V3 đọc ngay trong trình duyệt: VieNeu-TTS v3 Turbo (Apache 2.0), sea-g2p (Apache 2.0).
importScripts('ort.wasm.min.js','lame.min.js','v3/v3core.js');
const base=new URL('./',self.location.href).href;
ort.env.wasm.wasmPaths=base; ort.env.wasm.numThreads=1;
let ready;
// Mạng chập chờn (nhất là trên điện thoại) thì tự tải lại, tối đa 5 lần.
async function tai(url,as,opt){
  for(let lan=1;;lan++){
    try{const r=await fetch(url,opt);if(!r.ok)throw new Error('HTTP '+r.status);return await r[as]()}
    catch(e){if(lan>=5)throw new Error('mạng bị đứt khi tải bộ đọc ('+url.split('/').pop()+'). Ông bấm lại, phần đã tải được giữ lại');await new Promise(r=>setTimeout(r,lan*1500))}
  }
}
const phone=/iPhone|iPad|Android/i.test(self.navigator.userAgent);
const STORE='giong-v3-2';
async function load(){
  const man=await tai(base+'v3/files.json','json');
  const total=Object.values(man).reduce((a,v)=>a+v[1],0);let got=0,cache=null;
  try{cache=await caches.open(STORE);caches.delete('giong-v3-1')}catch(e){}
  // Lưu bản đã giải nén (khoá không phụ thuộc phiên bản trang) để lần sau khỏi tải và giải nén lại.
  const id=k=>'https://giong.cache/'+k+'-'+man[k][1];
  const step=n=>{got+=n;postMessage({loading:Math.min(99,Math.round(got/total*100))})};
  // Tải tối đa 6 phần cùng lúc (điện thoại 2 phần cho đỡ đứt và đỡ tốn bộ nhớ).
  let running=0;const waiting=[];
  async function part(n){
    if(running>=(phone?1:6))await new Promise(r=>waiting.push(r));else running++;
    try{
      const key='https://giong.cache/part-'+n;let u=null;
      try{const r=cache&&await cache.match(key);if(r)u=new Uint8Array(await r.arrayBuffer())}catch(e){}
      if(!u){
        const bin=atob(await tai(base+'v3/'+n,'text'));u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
        if(cache)await cache.put(key,new Response(u)).catch(()=>{});
      }
      step(Math.round(u.length/3*4));return u;
    }finally{const next=waiting.shift();if(next)next();else running--}
  }
  const saved={};
  for(const k of Object.keys(man)){try{const r=cache&&await cache.match(id(k));if(r)saved[k]=r}catch(e){}}
  const pending={};
  for(const k of Object.keys(man))if(!saved[k]){pending[k]=Promise.all(man[k][0].map(part));pending[k].catch(()=>{})}
  const f={};
  for(const k of Object.keys(man)){
    if(saved[k]){f[k]=new Uint8Array(await saved[k].arrayBuffer());step(man[k][1]);continue}
    const parts=await pending[k];delete pending[k];
    f[k]=new Uint8Array(await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
    if(cache){await cache.put(id(k),new Response(f[k])).catch(()=>{});for(const n of man[k][0])cache.delete('https://giong.cache/part-'+n).catch(()=>{})}
  }
  const get=(n,as,o)=>tai(base+'v3/'+n,as,o);
  f.tok=await get('tok.json','json');f.meta=await get('meta.json','json');
  const voices=await get('voices.json','json',{cache:'no-cache'});
  const wasm=await WebAssembly.compile(await get('g2p.wasm','arrayBuffer'));
  try{f.dot=await get('dot.wasm','arrayBuffer')}catch(e){}
  const g2p=V3.makeG2P(wasm,f.g2pdict);delete f.g2pdict;
  f.decoder=await remoteDecoder(f);
  if(f.decoder){delete f.codec;delete f.codecData}
  if(/[?&]nhe=1/.test(self.location.search))f.nhe=true; // điện thoại: dùng ít bộ nhớ
  const model=await V3.load(ort,f,g2p);
  postMessage({loaded:true});
  return {g2p,model,voices};
}
// Phần xuất âm thanh chạy ở luồng riêng cho nhanh; máy ít luồng hoặc lỗi thì chạy chung như cũ.
async function remoteDecoder(f){
  if(phone||typeof Worker!=='function'||(self.navigator.hardwareConcurrency||1)<2)return null;
  try{
    const w=new Worker(base+'v3/dec.js');
    let ok,no;const wait=()=>new Promise((a,b)=>{ok=a;no=b});
    w.onmessage=e=>{if(e.data.error)no(new Error(e.data.error));else ok(e.data)};
    w.onerror=e=>no(new Error(e.message||'lỗi luồng phụ'));
    const ready=wait();
    w.postMessage({init:{codec:f.codec,codecData:f.codecData,meta:f.meta}});
    await ready;
    return {open(){
      const done=wait();done.catch(()=>{});w.postMessage({open:true});
      return {push:frames=>w.postMessage({frames}),end:()=>{w.postMessage({end:true});return done.then(d=>d.audio)}};
    }};
  }catch(e){return null}
}
const engine=()=>ready||=load().catch(err=>{ready=null;throw err});
// Đổi tốc độ mà giữ nguyên cao độ (ghép chồng các khung giống nhau nhất).
function stretch(x,speed){
  if(speed===1||x.length<4096)return x;
  const N=2048,H=1024,S=480,out=new Float32Array(Math.ceil(x.length/speed)+N),win=new Float32Array(N);
  for(let i=0;i<N;i++)win[i]=0.5-0.5*Math.cos(2*Math.PI*i/N);
  let prev=0,o=0;
  for(let i=0;i<N&&i<x.length;i++)out[i]=x[i]*(i<H?1:win[i]);
  for(let k=1;;k++){
    o=k*H;const ideal=Math.round(o*speed),want=prev+H;
    if(ideal+S+N>=x.length||want+N>=x.length)break;
    let best=0,score=-Infinity;
    for(let d=-Math.min(S,ideal);d<=S;d+=4){let c=0;for(let i=0;i<H;i+=4)c+=x[ideal+d+i]*x[want+i];if(c>score){score=c;best=d}}
    prev=ideal+best;
    for(let i=0;i<N;i++)out[o+i]+=x[prev+i]*win[i];
  }
  return out.subarray(0,Math.min(out.length,o+N));
}
// Máy khoẻ thì mở thêm bộ đọc phụ để đọc nhiều đoạn cùng lúc (mỗi bộ tốn khoảng 1,2GB RAM).
const cores=self.navigator.hardwareConcurrency||1, ram=self.navigator.deviceMemory||0;
const EXTRA=ram>=8&&cores>=8?(cores>=12?2:1):0;
let helpers=null;
function helper(){
  const h={w:new Worker(base+'v3worker.js'),dead:false,pending:null};
  h.ready=new Promise((ok,no)=>{
    const die=m=>{h.dead=true;h.w.terminate();const err=new Error(m);no(err);if(h.pending){h.pending.no(err);h.pending=null}};
    h.w.onerror=e=>die(e.message||'lỗi bộ đọc phụ');
    h.w.onmessage=e=>{const d=e.data;
      if(d.loaded)ok();
      else if(d.error)die(d.error);
      else if(d.audio&&h.pending){h.pending.ok(d.audio);h.pending=null}};
  });
  h.ready.catch(()=>{});
  h.run=(ph,v)=>new Promise((ok,no)=>{h.pending={ok,no};h.w.postMessage({job:{ph,v,helper:true}})});
  h.w.postMessage({preload:true,helper:true});
  return h;
}
// Chia đoạn cho bộ đọc chính và các bộ phụ; bộ phụ hỏng thì đoạn đó trả lại hàng đợi.
function readAll(t,v,parts,report){
  const out=new Array(parts.length),queue=parts.map((p,i)=>i);let done=0,over=false;
  if(parts.length>1&&EXTRA){helpers=(helpers||[]).filter(h=>!h.dead);while(helpers.length<Math.min(EXTRA,parts.length-1))helpers.push(helper())}
  const team=(helpers||[]).filter(h=>!h.dead);
  return new Promise((resolve,reject)=>{
    const finish=(i,audio)=>{out[i]=audio;done++;report(done,1+team.filter(h=>!h.dead&&h.up).length);if(done===parts.length){over=true;resolve(out)}};
    let localBusy=false;
    async function local(){
      if(localBusy)return;localBusy=true;
      while(queue.length&&!over){const i=queue.shift();finish(i,await t.model.chunk(t.g2p(parts[i].text),v,n=>report(done,1+team.filter(h=>!h.dead&&h.up).length,n)))}
      localBusy=false;
    }
    async function remote(h){
      try{await h.ready}catch(e){return}
      h.up=true;
      while(queue.length&&!over){
        const i=queue.shift();
        try{finish(i,await h.run(t.g2p(parts[i].text),v))}
        catch(e){queue.unshift(i);local().catch(reject);return}
      }
    }
    local().catch(reject);
    team.forEach(h=>remote(h).catch(reject));
  });
}
self.onmessage=async e=>{
  if(e.data.preload){engine().catch(err=>postMessage({error:String(err&&err.message||err),preload:true}));return}
  if(e.data.job){
    try{const t=await engine(),audio=await t.model.chunk(e.data.job.ph,e.data.job.v);postMessage({audio},[audio.buffer])}
    catch(err){postMessage({error:String(err&&err.message||err)})}
    return;
  }
  const {text,speed,voice,custom}=e.data; // custom: giọng ông tự nhân bản {e,c}
  try{
    const t=await engine(),v=custom||t.voices[voice];
    if(!v)throw new Error('Không có giọng '+voice);
    const parts=V3.chunks(text);
    if(!parts.length)throw new Error('Chưa có chữ để đọc');
    const enc=new lamejs.Mp3Encoder(1,V3.SR,128),mp3=[];
    const add=f=>{const i16=new Int16Array(f.length);for(let i=0;i<f.length;i++)i16[i]=Math.max(-1,Math.min(1,f[i]))*32767;
      for(let i=0;i<i16.length;i+=11520){const b=enc.encodeBuffer(i16.subarray(i,i+11520));if(b.length)mp3.push(b)}};
    const start=Date.now();postMessage({status:'Đang đọc đoạn 1 / '+parts.length+'…'});
    const audios=await readAll(t,v,parts,(done,team,n)=>{
      if(done===parts.length)return;
      if(n!=null&&n%25!==24)return;
      const left=done?Math.ceil((Date.now()-start)/done*(parts.length-done)/1000):null;
      postMessage({status:'Đã đọc xong '+done+' / '+parts.length+' đoạn'+(team>1?' · '+team+' bộ đọc song song':'')+(left?' · còn khoảng '+(left>90?Math.round(left/60)+' phút':left+' giây'):'')+(n!=null?' · đoạn hiện tại '+Math.round((n+1)/12.5)+' giây âm thanh':'')+'…'});
    });
    for(let i=0;i<parts.length;i++){
      if(i)add(new Float32Array(Math.round(V3.SR*parts[i].gap/speed)));
      add(stretch(audios[i],speed));audios[i]=null;
    }
    const end=enc.flush();if(end.length)mp3.push(end);
    postMessage({blob:new Blob(mp3,{type:'audio/mpeg'})});
  }catch(err){ready=null;postMessage({error:String(err&&err.message||err)})}
};
