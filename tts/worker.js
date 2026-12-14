'use strict';
// Đọc chữ tiếng Việt ngay trong trình duyệt: Piper VAIS1000 (CC BY 4.0).
importScripts('ort.wasm.min.js','piper_phonemize.js','lame.min.js');
const base=new URL('./',self.location.href).href;
ort.env.wasm.wasmPaths=base; ort.env.wasm.numThreads=1;
const SR=22050;
let ready,got=0;
const FILES={'model.gz.b64.txt':18505000,'piper_phonemize.gz.b64.txt':612888,'piper_phonemize.wasm':635212};
const TOTAL=Object.values(FILES).reduce((a,b)=>a+b,0);
// Tải một lần, lần sau lấy từ bộ nhớ của trình duyệt nếu được phép.
async function get(n){
  let cache=null,r=null;
  try{cache=await caches.open('giong-doc-v2');r=await cache.match(base+n)}catch(e){}
  if(!r){r=await fetch(base+n);if(!r.ok)throw new Error('Không tải được '+n);if(cache)cache.put(base+n,r.clone()).catch(()=>{})}
  const chunks=[],rd=r.body.getReader();
  for(;;){const {done,value}=await rd.read();if(done)break;chunks.push(value);got+=value.length;
    postMessage({loading:Math.min(99,Math.round(got/TOTAL*100))})}
  return new Blob(chunks).arrayBuffer();
}
// Hai tệp lớn được lưu dạng chữ (gzip + base64) nên phải giải nén trước khi dùng.
async function unpack(...names){
  let t='';for(const n of names)t+=new TextDecoder().decode(await get(n));const bin=Uint8Array.from(atob(t),c=>c.charCodeAt(0));
  return new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function load(){
  got=0;
  const [model,wasm,data]=await Promise.all([unpack('model.gz.b64.txt'),get('piper_phonemize.wasm'),unpack('piper_phonemize.gz.b64.txt')]);
  const session=await ort.InferenceSession.create(model);
  postMessage({loaded:true});
  return {wasm,data,session};
}
const engine=()=>ready||=load().catch(err=>{ready=null;throw err});
async function phonemes(t,text){
  let line='';
  const m=await createPiperPhonemize({print:s=>{line=s},printErr:()=>{},wasmBinary:t.wasm,getPreloadedPackage:()=>t.data,locateFile:n=>base+n});
  m.callMain(['-l','vi','--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
  return JSON.parse(line).phoneme_ids;
}
function split(text){
  const out=[];
  for(const s of text.replace(/\r/g,'').split(/(?<=[.!?…;:])\s+|\n+/)){
    let cur='';
    for(const w of s.split(/\s+/)){ if((cur+' '+w).length>220&&cur){out.push(cur);cur=w}else cur=cur?cur+' '+w:w }
    if(/[\p{L}\p{N}]/u.test(cur))out.push(cur);
  }
  return out;
}
// Đổi cao độ: lấy mẫu lại theo hệ số k (đã bù độ dài khi đọc).
function shift(a,k){
  if(k===1)return a;
  const out=new Float32Array(Math.floor(a.length/k));
  for(let i=0;i<out.length;i++){const p=i*k,j=Math.floor(p);out[i]=a[j]+((a[j+1]??a[j])-a[j])*(p-j)}
  return out;
}
self.onmessage=async e=>{
  const {text,speed,pitch}=e.data;
  if(e.data.preload){engine().catch(err=>postMessage({error:String(err&&err.message||err),preload:true}));return}
  try{
    const t=await engine();
    const session=t.session, rate=SR;
    const parts=split(text), enc=new lamejs.Mp3Encoder(1,rate,96), mp3=[];
    const add=f=>{const i16=Int16Array.from(f,v=>Math.max(-1,Math.min(1,v))*32767);const b=enc.encodeBuffer(i16);if(b.length)mp3.push(b)};
    for(let i=0;i<parts.length;i++){
      postMessage({status:'Đang đọc đoạn '+(i+1)+' / '+parts.length+'…'});
      let ids=await phonemes(t,parts[i]);
      const feed={
        input:new ort.Tensor('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),
        input_lengths:new ort.Tensor('int64',BigInt64Array.of(BigInt(ids.length)),[1]),
        scales:new ort.Tensor('float32',Float32Array.of(0.667,pitch/speed,0.8),[3])};
      const r=await session.run(feed);
      add(shift(r.output.data,pitch));
      add(new Float32Array(Math.round(rate*0.25/speed)));
    }
    const end=enc.flush();if(end.length)mp3.push(end);
    postMessage({blob:new Blob(mp3,{type:'audio/mpeg'})});
  }catch(err){postMessage({error:String(err&&err.message||err)})}
};
