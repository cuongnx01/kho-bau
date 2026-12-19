// Tách lời và nhạc nền bằng mô hình UVR MDX-Net (Voc_FT) chạy trong trình duyệt.
importScripts('tts/ort.wasm.min.js');
ort.env.wasm.wasmPaths=new URL('tts/',self.location.href).href;
ort.env.wasm.numThreads=1;
const NF=7680,HOP=1024,DIMF=3072,DIMT=256,H=NF/2+1;
const CHUNK=HOP*(DIMT-1),TRIM=NF/2,GEN=CHUNK-2*TRIM;
// ---- FFT (Bluestein cho N=7680, bên trong là FFT cơ số 2 cỡ 16384)
const M=16384;
function fft2(re,im,inv){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j^=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let len=2;len<=n;len<<=1){
    const ang=(inv?2:-2)*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;
    // bảng xoay tính sẵn theo từng cỡ để nhanh hơn
    let tw=TW[len];if(!tw){tw=TW[len]=new Float64Array(len);for(let k=0;k<h;k++){tw[2*k]=Math.cos(-2*Math.PI*k/len);tw[2*k+1]=Math.sin(-2*Math.PI*k/len)}}
    for(let i=0;i<n;i+=len){
      for(let k=0;k<h;k++){
        const cr=tw[2*k],ci=inv?-tw[2*k+1]:tw[2*k+1];
        const a=i+k,b=a+h;
        const xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
        re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;
      }
    }
  }
  if(inv){for(let i=0;i<n;i++){re[i]/=n;im[i]/=n}}
}
const TW={};
const wr=new Float64Array(NF),wi=new Float64Array(NF);
for(let k=0;k<NF;k++){const a=Math.PI*((k*k)%(2*NF))/NF;wr[k]=Math.cos(a);wi[k]=-Math.sin(a)}
const Bre=new Float64Array(M),Bim=new Float64Array(M);
for(let k=0;k<NF;k++){Bre[k]=wr[k];Bim[k]=-wi[k];if(k>0){Bre[M-k]=wr[k];Bim[M-k]=-wi[k]}}
fft2(Bre,Bim,false);
const Are=new Float64Array(M),Aim=new Float64Array(M);
function dft(re,im,inv){ // re, im độ dài NF, ghi đè kết quả
  if(inv){for(let i=0;i<NF;i++)im[i]=-im[i]}
  Are.fill(0);Aim.fill(0);
  for(let k=0;k<NF;k++){Are[k]=re[k]*wr[k]-im[k]*wi[k];Aim[k]=re[k]*wi[k]+im[k]*wr[k]}
  fft2(Are,Aim,false);
  for(let i=0;i<M;i++){const r=Are[i]*Bre[i]-Aim[i]*Bim[i],q=Are[i]*Bim[i]+Aim[i]*Bre[i];Are[i]=r;Aim[i]=q}
  fft2(Are,Aim,true);
  for(let k=0;k<NF;k++){re[k]=Are[k]*wr[k]-Aim[k]*wi[k];im[k]=Are[k]*wi[k]+Aim[k]*wr[k]}
  if(inv){for(let i=0;i<NF;i++){re[i]/=NF;im[i]=-im[i]/NF}}
}
const WIN=new Float64Array(NF);for(let i=0;i<NF;i++)WIN[i]=0.5-0.5*Math.cos(2*Math.PI*i/NF);
const ENV=new Float64Array(CHUNK+NF);
for(let t=0;t<DIMT;t++)for(let i=0;i<NF;i++)ENV[t*HOP+i]+=WIN[i]*WIN[i];
// ---- STFT một đoạn CHUNK mẫu (L,R) -> tensor [4,DIMF,DIMT]
const zr=new Float64Array(NF),zi=new Float64Array(NF);
function refl(x,i){const n=x.length;if(i<0)i=-i;if(i>=n)i=2*(n-1)-i;return x[i]}
function stft(L,R,out){
  for(let t=0;t<DIMT;t++){
    const s=t*HOP-TRIM;
    for(let i=0;i<NF;i++){zr[i]=refl(L,s+i)*WIN[i];zi[i]=refl(R,s+i)*WIN[i]}
    dft(zr,zi,false);
    for(let k=0;k<DIMF;k++){
      const k2=k?NF-k:0;
      const ar=zr[k],ai=zi[k],br=zr[k2],bi=zi[k2];
      const lr=(ar+br)/2,li=(ai-bi)/2,rr=(ai+bi)/2,ri=-(ar-br)/2;
      const o=k*DIMT+t;
      out[o]=lr;out[DIMF*DIMT+o]=li;out[2*DIMF*DIMT+o]=rr;out[3*DIMF*DIMT+o]=ri;
    }
  }
}
function istft(spec,oL,oR){
  const tl=new Float64Array(CHUNK+NF),tr=new Float64Array(CHUNK+NF);
  for(let t=0;t<DIMT;t++){
    zr.fill(0);zi.fill(0);
    for(let k=0;k<DIMF;k++){
      const o=k*DIMT+t;
      const lr=spec[o],li=spec[DIMF*DIMT+o],rr=spec[2*DIMF*DIMT+o],ri=spec[3*DIMF*DIMT+o];
      // Z[k]=YL[k]+i*YR[k]; Z[N-k]=conj(YL[k])+i*conj(YR[k])
      zr[k]+=lr-ri;zi[k]+=li+rr;
      if(k>0){zr[NF-k]+=lr+ri;zi[NF-k]+=-li+rr}
    }
    dft(zr,zi,true);
    const s=t*HOP;
    for(let i=0;i<NF;i++){tl[s+i]+=zr[i]*WIN[i];tr[s+i]+=zi[i]*WIN[i]}
  }
  for(let i=0;i<CHUNK;i++){const e=ENV[TRIM+i]||1e-8;oL[i]=tl[TRIM+i]/e;oR[i]=tr[TRIM+i]/e}
}
let sess=null;
onmessage=async e=>{
  const m=e.data;
  try{
    if(m.t==='init'){
      sess=await ort.InferenceSession.create(m.model,{executionProviders:['wasm'],graphOptimizationLevel:'all'});
      postMessage({t:'ready'});
    }else if(m.t==='run'){
      const L=m.L,R=m.R,n=L.length,comp=m.comp;
      const pad=GEN-(n%GEN||GEN);
      const total=n+pad,steps=Math.ceil(total/GEN);
      const vL=new Float32Array(n),vR=new Float32Array(n);
      const inp=new Float32Array(4*DIMF*DIMT),cl=new Float64Array(CHUNK),cr=new Float64Array(CHUNK),ol=new Float64Array(CHUNK),or_=new Float64Array(CHUNK);
      const name=sess.inputNames[0];
      for(let s=0;s<steps;s++){
        const st=s*GEN-TRIM; // vị trí đầu đoạn trong tín hiệu gốc
        for(let i=0;i<CHUNK;i++){const p=st+i;cl[i]=(p>=0&&p<n)?L[p]:0;cr[i]=(p>=0&&p<n)?R[p]:0}
        stft(cl,cr,inp);
        for(let c=0;c<4;c++)for(let k=0;k<3;k++)inp.fill(0,(c*DIMF+k)*DIMT,(c*DIMF+k+1)*DIMT);
        const res=await sess.run({[name]:new ort.Tensor('float32',inp,[1,4,DIMF,DIMT])});
        const out=res[sess.outputNames[0]].data;
        istft(out,ol,or_);
        for(let i=0;i<GEN;i++){const p=s*GEN+i;if(p<n){vL[p]=ol[TRIM+i];vR[p]=or_[TRIM+i]}}
        postMessage({t:'prog',done:s+1,of:steps});
      }
      const iL=new Float32Array(n),iR=new Float32Array(n);
      for(let i=0;i<n;i++){iL[i]=L[i]-vL[i]*comp;iR[i]=R[i]-vR[i]*comp}
      postMessage({t:'done',vL,vR,iL,iR},[vL.buffer,vR.buffer,iL.buffer,iR.buffer]);
    }
  }catch(err){postMessage({t:'err',e:String((err&&err.message)||err)})}
};
