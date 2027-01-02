/* Xử lý âm thanh cho mục Nhân bản giọng: đổi tần số, lọc ồn (STFT), đặc trưng giọng (fbank kiểu Kaldi).
   Viết lại theo VieNeu-TTS v3 Turbo (Apache 2.0). */
(function(root){
// FFT phức cho độ dài bất kỳ có thừa số nhỏ (1680, 512).
function planFFT(N){
  const f=[];let m=N;for(const p of [4,2,3,5,7])while(m%p===0){f.push(p);m/=p}
  if(m!==1)throw new Error('độ dài FFT '+N);
  const c=new Float64Array(N),s=new Float64Array(N);for(let i=0;i<N;i++){c[i]=Math.cos(2*Math.PI*i/N);s[i]=-Math.sin(2*Math.PI*i/N)}
  const tr=new Float64Array(8),ti=new Float64Array(8);
  function go(re,im,o,st,R,I,w,n,k){
    if(n===1){R[w]=re[o];I[w]=im?im[o]:0;return}
    const p=f[k],q=n/p,step=N/n;
    for(let r=0;r<p;r++)go(re,im,o+r*st,st*p,R,I,w+r*q,q,k+1);
    for(let j=0;j<q;j++){
      for(let r=0;r<p;r++){const a=R[w+r*q+j],b=I[w+r*q+j],t=r*j*step;tr[r]=a*c[t]-b*s[t];ti[r]=a*s[t]+b*c[t]}
      for(let u=0;u<p;u++){let a=0,b=0;for(let r=0;r<p;r++){const t=(r*u*(N/p))%N;a+=tr[r]*c[t]-ti[r]*s[t];b+=tr[r]*s[t]+ti[r]*c[t]}R[w+u*q+j]=a;I[w+u*q+j]=b}
    }
  }
  return (re,im,R,I)=>go(re,im,0,1,R,I,0,N,0);
}
function resample(x,a,b){
  if(a===b)return x;
  const r=b/a,n=Math.round(x.length*r),fc=Math.min(1,r)*.97,half=Math.ceil(32/fc),out=new Float32Array(n),M=half*256,tab=new Float32Array(M+2);
  for(let i=0;i<=M;i++){const t=i/256,u=t/half,pt=Math.PI*t*fc;tab[i]=(t?Math.sin(pt)/pt:1)*fc*(.42+.5*Math.cos(Math.PI*u)+.08*Math.cos(2*Math.PI*u))}
  for(let i=0;i<n;i++){const p=i/r,k0=Math.max(0,Math.ceil(p-half)),k1=Math.min(x.length-1,Math.floor(p+half));let s=0;
    for(let k=k0;k<=k1;k++){const d=Math.abs(p-k)*256,j=d|0;s+=x[k]*(tab[j]+(tab[j+1]-tab[j])*(d-j))}out[i]=s}
  return out;
}
const fft512=planFFT(512);let mel=null;
function melBank(){
  const m=f=>1127*Math.log(1+f/700),lo=m(20),hi=m(8000),d=(hi-lo)/81,B=[];
  for(let b=0;b<80;b++){const l=lo+b*d,c=l+d,r=c+d,w=[];let first=-1;
    for(let i=0;i<256;i++){const v=m(i*16000/512);if(v>l&&v<r){if(first<0)first=i;w.push(v<=c?(v-l)/(c-l):(r-v)/(r-c))}}
    B.push([first,w])}
  return B;
}
function fbank(x){ // x: 16 kHz
  mel||=melBank();const n=x.length<400?0:1+Math.floor((x.length-400)/160);if(!n)throw new Error('đoạn âm thanh ngắn quá');
  const win=new Float64Array(400);for(let i=0;i<400;i++)win[i]=Math.pow(.5-.5*Math.cos(2*Math.PI*i/399),.85);
  const out=new Float32Array(n*80),y=new Float64Array(512),R=new Float64Array(512),I=new Float64Array(512),mean=new Float64Array(80);
  for(let t=0;t<n;t++){
    let m=0;for(let i=0;i<400;i++)m+=x[t*160+i];m/=400;
    for(let i=0;i<400;i++)y[i]=x[t*160+i]-m;
    for(let i=399;i>0;i--)y[i]-=.97*y[i-1];y[0]-=.97*y[0];
    for(let i=0;i<400;i++)y[i]*=win[i];
    fft512(y,null,R,I);
    for(let b=0;b<80;b++){const [f,w]=mel[b];let s=0;for(let i=0;i<w.length;i++)s+=w[i]*(R[f+i]*R[f+i]+I[f+i]*I[f+i]);const v=Math.log(Math.max(s,1.1920929e-7));out[t*80+b]=v;mean[b]+=v}
  }
  for(let b=0;b<80;b++)mean[b]/=n;for(let t=0;t<n;t++)for(let b=0;b<80;b++)out[t*80+b]-=mean[b];
  return {data:out,frames:n};
}
const N=1680,HOP=420,BIN=841,fftN=planFFT(N),HW=new Float64Array(N);for(let i=0;i<N;i++)HW[i]=.5-.5*Math.cos(2*Math.PI*i/N);
// run: (mag,cos,sin,T) -> [mag,cos,sin]; x ở 44,1 kHz
async function denoise(x,run){
  let pk=1e-7;for(const v of x)pk=Math.max(pk,Math.abs(v));
  const L=x.length+441,w=new Float64Array(L);for(let i=0;i<x.length;i++)w[i]=x[i]/(pk*(1+1e-7));
  const pad=N/2,P=new Float64Array(L+N);P.set(w,pad);for(let i=0;i<pad;i++){P[pad-1-i]=w[i+1];P[pad+L+i]=w[L-2-i]}
  const T=Math.floor(L/HOP),mag=new Float32Array(BIN*T),co=new Float32Array(BIN*T),si=new Float32Array(BIN*T),y=new Float64Array(N),R=new Float64Array(N),I=new Float64Array(N);
  for(let t=0;t<T;t++){for(let i=0;i<N;i++)y[i]=P[t*HOP+i]*HW[i];fftN(y,null,R,I);
    for(let k=0;k<BIN;k++){const a=Math.hypot(R[k],I[k]),j=k*T+t;mag[j]=a;co[j]=a?R[k]/a:1;si[j]=a?I[k]/a:0}}
  const [m,c,s]=await run(mag,co,si,T),len=N+HOP*T,o=new Float64Array(len),ws=new Float64Array(len);
  for(let t=0;t<=T;t++){const q=Math.min(t,T-1);
    for(let k=0;k<BIN;k++){const j=k*T+q,a=m[j]*c[j],b=(k===0||k===N/2)?0:m[j]*s[j];R[k]=a;I[k]=-b;if(k&&k<N/2){R[N-k]=a;I[N-k]=b}}
    const A=R.slice(),B=I.slice();fftN(A,B,R,I); // liên hợp rồi FFT xuôi = FFT ngược
    for(let i=0;i<N;i++){o[t*HOP+i]+=R[i]/N*HW[i];ws[t*HOP+i]+=HW[i]*HW[i]}}
  const out=new Float32Array(x.length);for(let i=0;i<out.length;i++){const j=i+pad;out[i]=j<len-pad?o[j]/Math.max(ws[j],1e-11)*pk:0}
  return out;
}
const cos=(a,b)=>{let s=0,x=0,y=0;for(let i=0;i<a.length;i++){s+=a[i]*b[i];x+=a[i]*a[i];y+=b[i]*b[i]}return s/Math.sqrt(x*y||1)};
// Chọn các đoạn 4-8 giây nói rõ, bắt đầu và kết thúc ở chỗ nghỉ.
function segments(x,sr){
  const H=Math.round(sr*.02),n=Math.floor(x.length/H),db=new Float32Array(n),clip=new Uint8Array(n);
  for(let i=0;i<n;i++){let s=0,c=0;for(let k=i*H;k<(i+1)*H;k++){s+=x[k]*x[k];if(Math.abs(x[k])>.985)c++}db[i]=10*Math.log10(s/H+1e-10);clip[i]=c>2?1:0}
  const so=Float32Array.from(db).sort(),hi=so[Math.floor(n*.9)]||-100,lo=so[Math.floor(n*.1)]||-100,th=Math.max(hi-28,Math.min(lo+8,hi-14)),on=i=>db[i]>th;
  const voice=Array.from(db,(v,i)=>on(i)?1:0),speech=voice.reduce((a,b)=>a+b,0)*.02,clipped=clip.reduce((a,b)=>a+b,0)/Math.max(1,n);
  // ranh giới: giữa các quãng nghỉ từ 0,16 giây
  const cuts=[0];let q=0;for(let i=0;i<=n;i++){if(i<n&&!voice[i])q++;else{if(q>=8)cuts.push(Math.round(i-q/2));q=0}}cuts.push(n);
  const C=[...new Set(cuts)].sort((a,b)=>a-b),all=[],score=(a,b)=>{let v=0,c=0,e=0,run=0,long=0;for(let i=a;i<b;i++){v+=voice[i];c+=clip[i];if(voice[i])e+=db[i];run=voice[i]?0:run+1;if(run===35)long++}
    const len=(b-a)*.02;return v/(b-a)*2+Math.min(len,7.5)/7.5-c/(b-a)*8-long*.25+(v?Math.max(-1,(e/v-hi)/20):-5)};
  for(let i=0;i<C.length;i++)for(let j=i+1;j<C.length;j++){const len=(C[j]-C[i])*.02;if(len>8)break;if(len>=4)all.push([C[i],C[j]])}
  if(!all.length){const w=Math.min(n,390);for(let a=0;a+w<=n;a+=100)all.push([a,a+w]);if(!all.length&&n)all.push([0,n])}
  const L=all.map(([a,b])=>({a:a*.02,b:b*.02,s:score(a,b)})).sort((p,r)=>r.s-p.s),pick=[];
  for(const g of L){if(pick.every(p=>g.b<=p.a+.5||g.a>=p.b-.5))pick.push(g);if(pick.length>=6)break}
  return {list:pick,speech,clipped,level:hi,noise:lo,range:hi-lo};
}
root.AM={planFFT,resample,fbank,denoise,cos,segments};
})(typeof self!=='undefined'?self:globalThis);
