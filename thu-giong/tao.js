// Tạo giọng trước cho câu mẫu. node tao.js "Giọng" slug   (chọn bản có độ dài hợp lý nhất, cắt lặng hai đầu, MP3 24 kHz)
const {nap}=require('./doc.js'),fs=require('fs'),{spawnSync}=require('child_process');const [,,ten,slug]=process.argv,ra='ra/'+slug+'/';fs.mkdirSync(ra,{recursive:true});
const SR=48000;function cat(x){const n=480,e=[];for(let i=0;i+n<=x.length;i+=n){let s=0;for(let k=0;k<n;k++)s+=x[i+k]**2;e.push(Math.sqrt(s/n))}const mx=Math.max(...e),ng=mx*.02;let a=e.findIndex(v=>v>ng),b=e.length-1;while(b>a&&e[b]<ng)b--;a=Math.max(0,a-4);b=Math.min(e.length,b+9);let lang=0,run=0;for(let i=a;i<b;i++){run=e[i]<ng?run+1:0;lang=Math.max(lang,run)}return {y:x.slice(a*n,b*n),lang:lang/100,mx}}
(async()=>{const t=await nap(),ds=JSON.parse(fs.readFileSync('cau.json')),nk=[];let i=0;const t0=Date.now();
for(const [k,s] of ds){i++;if(i%4!==+process.env.PHAN)continue;const f=ra+k+'.mp3';if(fs.existsSync(f))continue;const am=s.split(/\s+/).length;let tot=null;
 for(let l=0;l<4;l++){const r=cat(await t.model.chunk(t.g2p(s),t.voices[ten])),d=r.y.length/SR,nhip=d/(am+ (s.match(/[,.;:]/g)||[]).length*.8),lech=Math.max(0,.17-nhip)*10+Math.max(0,nhip-.34)*6+Math.max(0,r.lang-.75)*2;if(!tot||lech<tot.lech)tot={...r,lech,d,nhip};if(lech<.05)break}
 nk.push([k,s,+tot.d.toFixed(2),+tot.nhip.toFixed(3),+tot.lech.toFixed(2)]);const b=Buffer.from(Float32Array.from(tot.y,v=>Math.max(-1,Math.min(1,v*.80/tot.mx/2.6))).buffer);
 const q=spawnSync('ffmpeg',['-v','error','-y','-f','f32le','-ar','48000','-ac','1','-i','-','-af','loudnorm=I=-18:TP=-2:LRA=11','-ar','24000','-b:a',process.env.BR||'48k','-write_xing','0','-id3v2_version','0',f],{input:b});if(q.status)console.log(String(q.stderr));
 if(i%40===0)console.log(slug,i,ds.length,Math.round((Date.now()-t0)/1000)+'s')}
fs.writeFileSync(ra+'nk-'+process.env.PHAN+'.json',JSON.stringify(nk));console.log('XONG',slug,'xấu',nk.filter(x=>x[4]>.3).map(x=>x.slice(1)))})();
