/* Chia âm thanh thành các đoạn dưới 30 giây để chép lời, luôn cắt ở chỗ lặng nhất nên không mất chữ ở chỗ nối. */
function KBCat(pcm,sr){
  const F=Math.round(sr*.02),MAX=29.5*sr,MIN=15*sr,K=15,out=[];let a=0;
  while(pcm.length-a>30*sr){
    const from=a+MIN,n=Math.floor((MAX-MIN)/F),e=new Float64Array(n);
    for(let i=0;i<n;i++){let s=0;const o=from+i*F;for(let j=0;j<F;j+=2){const v=pcm[o+j]||0;s+=v*v}e[i]=s}
    let best=Infinity,at=n-1,sum=0;
    for(let i=0;i<n;i++){sum+=e[i];if(i>=K)sum-=e[i-K];if(i>=K-1){const v=sum*(1+.25*(n-i)/n);if(v<best){best=v;at=i-(K>>1)}}}
    const cut=from+at*F;out.push([a,cut]);a=cut;
  }
  out.push([a,pcm.length]);return out;
}
