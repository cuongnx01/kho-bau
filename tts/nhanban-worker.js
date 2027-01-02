'use strict';
// Lấy chất giọng từ một đoạn ghi âm, chạy ngay trong máy. VieNeu-TTS v3 Turbo và MOSS-Audio-Tokenizer-Nano (Apache 2.0).
importScripts('ort.wasm.min.js','nb/am.js');
const base=new URL('./',self.location.href).href;
ort.env.wasm.wasmPaths=base;ort.env.wasm.numThreads=1;
const SIZE={chat:14808564,loc:21465489,ma:23145627},STORE='giong-nb-1',TOTAL=SIZE.chat+SIZE.loc+SIZE.ma,got={};
const bao=()=>{let g=0;for(const k in got)g+=got[k];postMessage({loading:Math.min(99,Math.round(g/TOTAL*100))})};
async function bytes(k){
  const key='https://giong.cache/nb-'+k+'-'+SIZE[k];let c=null;
  try{c=await caches.open(STORE);const r=await c.match(key);if(r){const u=new Uint8Array(await r.arrayBuffer());if(u.length===SIZE[k]){got[k]=u.length;return u}}}catch(e){}
  for(let lan=1;;lan++){
    try{
      const r=await fetch(base+'nb/'+k+'.onnx');if(!r.ok)throw new Error('HTTP '+r.status);
      const u=new Uint8Array(SIZE[k]),rd=r.body.getReader();let n=0;
      for(;;){const {done,value}=await rd.read();if(done)break;if(n+value.length>u.length)throw new Error('sai cỡ file');u.set(value,n);n+=value.length;got[k]=n;bao()}
      if(n!==u.length)throw new Error('tải thiếu');
      if(c)await c.put(key,new Response(u)).catch(()=>{});return u;
    }catch(e){if(lan>=4)throw new Error('mạng bị đứt khi tải bộ lấy giọng, ông bấm lại nhé');await new Promise(r=>setTimeout(r,lan*1500))}
  }
}
const SR=44100;
const ses={},NHE=/[?&]nhe=1/.test(self.location.search); // điện thoại: dùng ít bộ nhớ

const open=k=>ses[k]||=bytes(k).then(b=>ort.InferenceSession.create(b,{executionProviders:['wasm'],graphOptimizationLevel:'all',enableCpuMemArena:!NHE,enableMemPattern:!NHE})).catch(e=>{delete ses[k];throw e});
async function close(k){if(ses[k]){const s=await ses[k];delete ses[k];await s.release()}}
const F=(d,s)=>new ort.Tensor('float32',d,s);
async function embed(x,sr){
  const s=await open('chat'),f=AM.fbank(AM.resample(x,sr,16000));
  const o=await s.run({input:F(f.data,[1,f.frames,80])});return Float32Array.from(o.output.data);
}
async function clean(x){
  const s=await open('loc'),run=y=>AM.denoise(y,async(m,c,i,T)=>{const o=await s.run({mag:F(m,[1,841,T]),cos:F(c,[1,841,T]),sin:F(i,[1,841,T])});return [o.sep_mag.data,o.sep_cos.data,o.sep_sin.data]});
  if(!NHE||x.length<3.5*SR)return run(x);
  // lọc từng khúc 3 giây, gối lên nhau 0,5 giây rồi trộn mượt
  const B=Math.round(2.5*SR),G=Math.round(.5*SR),out=new Float32Array(x.length);
  for(let a=0;a<x.length;a+=B){const z=Math.min(x.length,a+B+G);if(z-a<=G&&a)break;const y=await run(x.slice(a,z));for(let i=0;i<y.length;i++){const k=a&&i<G?i/G:1;out[a+i]=out[a+i]*(1-k)+y[i]*k}}
  return out;
}
async function codes(x,sr){
  const s=await open('ma'),w=AM.resample(x,sr,48000),n=Math.ceil(w.length/3840),L=n*3840,st=new Float32Array(2*L);st.set(w);st.set(w,L);
  const o=await s.run({waveform:F(st,[1,2,L]),input_lengths:new ort.Tensor('int32',Int32Array.of(L),[1])}),d=o.audio_codes.data,out=[];
  for(let t=0;t<n;t++)out.push(Array.from(d.subarray(t*16,t*16+16),Number));return out;
}
const mean=L=>{const m=new Float32Array(192);for(const e of L){let z=0;for(const v of e)z+=v*v;z=Math.sqrt(z);for(let i=0;i<192;i++)m[i]+=e[i]/z/L.length}return m};
async function lam(d){
  if(d.t==='tai'){await open('chat');await open('loc');return {}}
  if(d.t==='xem'){const r=AM.segments(d.x,SR);return r}
  if(d.t==='lay'){ // d.x: cả bài ghi âm, d.segs: các đoạn [a,b] giây, đoạn đầu là đoạn ưu tiên
    const list=[];
    for(let i=0;i<d.segs.length;i++){const [a,b]=d.segs[i];postMessage({status:'Đang nghe đoạn mẫu '+(i+1)+' / '+d.segs.length+'…'});
      let w=d.x.slice(Math.round(a*SR),Math.round(Math.min(b,a+8)*SR));if(d.loc)w=await clean(w);list.push({a,b,w,e:await embed(w,SR)})}
    if(d.nhe)await close('loc');
    const m=mean(list.map(g=>g.e));for(const g of list)g.g=AM.cos(g.e,m);
    const khac=list.length>1?Math.min(...list.map(g=>{const o=mean(list.filter(h=>h!==g).map(h=>h.e));return AM.cos(g.e,o)})):1;
    const order=d.chon?list:[...list].sort((p,q)=>q.g-p.g),out=[],do_=v=>Math.sqrt(v.reduce((t,u)=>t+u*u,0)),tb=m.map(v=>v*do_(order[0].e)/do_(m));
    // Chất giọng trung bình của cả bài thường giống hơn; kèm bản lấy riêng từng đoạn để ông so bằng tai
    const kieu=list.length>1?[[0,tb],[0,order[0].e],[1,tb]]:[[0,order[0].e]],ma=[];
    for(const [i,e] of kieu.slice(0,d.lay||1)){const g=order[i];postMessage({status:'Đang lấy chất giọng…'});ma[i]||=await codes(g.w,SR);out.push({a:g.a,b:g.b,w:g.w,e:Array.from(e,v=>+v.toFixed(6)),c:ma[i]})}
    if(d.nhe)await close('ma');
    return {list:out,chuan:Array.from(m),khac};
  }
  if(d.t==='loc')return {w:await clean(d.x)};
  if(d.t==='chat'){return {e:Array.from(await embed(d.x,SR),v=>+v.toFixed(6))}}
  if(d.t==='ma')return {c:await codes(d.x,SR)};
  if(d.t==='do')return {diem:AM.cos(await embed(d.x,SR),d.chuan)};
}
let hang=Promise.resolve();
self.onmessage=e=>{const d=e.data;hang=hang.then(()=>lam(d)).then(r=>postMessage({id:d.id,ok:r}),err=>postMessage({id:d.id,error:String(err&&err.message||err)}))};
