'use strict';
const $=id=>document.getElementById(id),SR=44100,phone=/iPhone|iPad|Android/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Mac/.test(navigator.platform));
let x=null,info=null,kq=null,chon=0,chay=0,urls=[];
const U=b=>{const u=URL.createObjectURL(b);urls.push(u);return u};
let noi='st';const say=(t,c)=>{$(noi).textContent=t;$(noi).className=c||''};
const giay=s=>s>=60?Math.floor(s/60)+' phút '+Math.round(s%60)+' giây':(Math.round(s*10)/10).toLocaleString('vi')+' giây';
const pr=v=>{$('pr').hidden=v==null;if(v!=null)$('pr').value=v};

/* ---------- hai bộ máy: lấy chất giọng và đọc chữ ---------- */
let nb=null,nbW=new Map(),so=0,doc=null,docW=null;
function goi(m,tr){
  if(!nb){nb=new Worker('tts/nhanban-worker.js?v=2'+(phone?'&nhe=1':''));
    nb.onerror=e=>{const er=new Error(e.message||'trình duyệt chặn bộ lấy giọng');for(const w of nbW.values())w.no(er);nbW.clear();nb=null};
    nb.onmessage=e=>{const d=e.data;if(d.loading!=null){if(chay){say('Đang tải bộ lấy giọng: '+d.loading+'% (chỉ lần đầu, khoảng 60 MB)');pr(d.loading)}return}if(d.status){if(chay)say(d.status);return}
      const w=nbW.get(d.id);nbW.delete(d.id);if(w)d.error?w.no(new Error(d.error)):w.ok(d.ok)}}
  return new Promise((ok,no)=>{const id=++so;nbW.set(id,{ok,no});nb.postMessage({...m,id},tr||[])});
}
function docChu(text,custom,nhan,speed){
  if(!doc){doc=new Worker('tts/v3worker.js'+(phone?'?nhe=1':''));
    doc.onerror=e=>{const w=docW;docW=null;doc=null;if(w)w.no(new Error(e.message||'trình duyệt chặn bộ đọc'))};
    doc.onmessage=e=>{const d=e.data;if(!docW)return;
      if(d.loading!=null){say('Đang tải bộ đọc: '+d.loading+'% (chỉ lần đầu)');pr(d.loading)}
      if(d.loaded)say(docW.nhan);if(d.status&&noi==='stDoc')say(d.status);
      if(d.error){const w=docW;docW=null;w.no(new Error(d.error))}
      if(d.blob){const w=docW;docW=null;w.ok(d.blob)}}}
  if(phone)tatNb();
  say(nhan);
  return new Promise((ok,no)=>{docW={ok,no,nhan};doc.postMessage({text,speed:speed||1,custom})});
}
const tatNb=()=>{if(nb){nb.terminate();nb=null}},tatDoc=()=>{if(doc){doc.terminate();doc=null}},nghi=()=>new Promise(r=>setTimeout(r,400));
// Điện thoại ít bộ nhớ: mở từng AI một, xong cái nào tắt hẳn cái đó rồi mới mở cái sau
async function layNhe(segs,loc){
  const buoc=async m=>{const r=await goi(m);tatNb();await nghi();return r};tatDoc();await nghi();
  const [a,b]=segs[0];let w=x.slice(Math.round(a*SR),Math.round(Math.min(b,a+8)*SR));
  if(loc){say('Bước 1/4: đang lọc ồn…');w=(await buoc({t:'loc',x:w})).w}
  say('Bước 2/4: đang lấy chất giọng…');const e=(await buoc({t:'chat',x:w})).e;
  say('Bước 3/4: đang lấy cách nói…');const c=(await buoc({t:'ma',x:w})).c;
  return {list:[{a,b,w,e,c}],chuan:e,khac:1};
}
function tat(){if(nb){nb.terminate();nb=null}if(doc){doc.terminate();doc=null}const er=new Error('dừng');for(const w of nbW.values())w.no(er);nbW.clear();if(docW){const w=docW;docW=null;w.no(er)}}

/* ---------- tự giữ việc đang làm: tải lại trang hay tắt máy vẫn còn ---------- */
let kho=null,chuaXong=true;
const moKho=()=>kho||=new Promise((ok,no)=>{const r=indexedDB.open('kb-nhan-ban-do',1);r.onupgradeneeded=()=>r.result.createObjectStore('do');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).catch(e=>{kho=null;throw e});
const giu=async o=>{try{const d=await moKho(),t=d.transaction('do','readwrite'),s=t.objectStore('do');for(const k in o)o[k]==null?s.delete(k):s.put(o[k],k);await new Promise((ok,no)=>{t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)})}catch(e){}};
const O=['cau','chu','ten','reg','sex','td','from','len'],K=['auto','loc','ok'];
const giuO=()=>{if(chuaXong)return;const v={chon,gd:$('gd').value};for(const i of O)v[i]=$(i).value;for(const i of K)v[i]=$(i).checked;return giu({o:v})};
const giuKq=()=>giu({kq:kq&&{chuan:kq.chuan,con:kq.con,list:kq.list.map(({url,...g})=>g)}});
let henO=0;document.addEventListener('input',()=>{clearTimeout(henO);henO=setTimeout(giuO,300)});document.addEventListener('change',()=>giuO());document.addEventListener('visibilitychange',()=>{if(document.hidden)giuO()});addEventListener('pagehide',()=>giuO());
addEventListener('beforeunload',e=>{if(chay||mr){e.preventDefault();e.returnValue=''}});
async function moLai(){
  let r={};try{const d=await moKho(),s=d.transaction('do').objectStore('do');await Promise.all(['goc','kq','o','doc','dang'].map(k=>new Promise((ok,no)=>{const q=s.get(k);q.onsuccess=()=>{r[k]=q.result;ok()};q.onerror=()=>no(q.error)})))}catch(e){r={}}
  await GR.load();
  try{
    if(!x&&!luot&&r.goc){
      const i16=new Int16Array(await r.goc.wav.slice(44).arrayBuffer());if(luot)return;
      x=new Float32Array(i16.length);for(let i=0;i<x.length;i++)x[i]=i16[i]/32767;
      info=r.goc.info;$('goc').src=U(r.goc.wav);canhBao(r.goc.nx,r.goc.lop);$('from').max=Math.max(0,x.length/SR-3).toFixed(1);$('src').hidden=$('buoc2').hidden=false;
      if(r.kq){kq=r.kq;kq.con||=[];while(kq.list.length>1&&!kq.list[kq.list.length-1].mau)kq.con.unshift(kq.list.pop());for(const g of kq.list)if(g.mau)g.url=U(g.mau);chon=Math.min(r.o&&r.o.chon||0,kq.list.length-1);$('goc2').src=U(kq.list[chon].goc);hien();$('kq').hidden=$('buoc3').hidden=false}
      $('conLai').hidden=false;
    }
    if(r.o&&!luot){for(const i of O)if(r.o[i]!=null)$(i).value=r.o[i];for(const i of K)$(i).checked=!!r.o[i];$('tay').hidden=$('auto').checked}
    dsDoc(r.o&&r.o.gd||'moi');$('td').oninput();$('chu').oninput();if(x)nhanSo();
    if(r.dang&&!luot){giu({dang:null});if(r.dang==='lay'&&$('loc').checked){$('loc').checked=false;say('Máy bị hết bộ nhớ giữa chừng nên trang tự tải lại. Cháu đã tắt "Lọc bớt tiếng ồn" cho nhẹ. Ông đóng bớt các tab và app khác rồi bấm nhân bản lại nhé.','canh')}
      else say(r.kq?'Máy bị hết bộ nhớ giữa chừng nên trang tự tải lại, nhưng giọng đã nhân bản xong và vẫn còn. Ông đóng bớt tab và app khác rồi gõ chữ cho giọng đọc, hoặc bấm Lưu.':'Máy bị hết bộ nhớ giữa chừng nên trang tự tải lại. Ông đóng bớt tab và app khác rồi bấm nhân bản lại nhé.','canh')}
    if(r.doc&&!luot){docBlob=r.doc.b;$('docRa').src=U(docBlob);$('docRa').hidden=$('docTai').hidden=false;$('stDoc').textContent='Bài đọc lần trước: '+r.doc.t}
  }finally{chuaXong=false}
}
$('lamMoi').onclick=async()=>{const b=$('lamMoi');if(!b.dataset.hoi){b.dataset.hoi=1;b.textContent='Bấm lần nữa để xóa (giọng đã lưu vẫn còn)';setTimeout(()=>{delete b.dataset.hoi;b.textContent='Xóa, làm giọng mới'},4000);return}
  chuaXong=true;clearTimeout(henO);await giu({dang:null,goc:null,kq:null,o:null,doc:null});location.reload()};

/* ---------- bước 1: nhận giọng mẫu ---------- */
let ac=null;
async function giaiMa(buf){ac||=new (window.AudioContext||window.webkitAudioContext)({sampleRate:SR});const b=await ac.decodeAudioData(buf);
  const n=Math.min(b.length,Math.round(b.sampleRate*600)),o=new Float32Array(n);for(let c=0;c<b.numberOfChannels;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)o[i]+=d[i]/b.numberOfChannels}
  return {x:b.sampleRate===SR?o:AMr(o,b.sampleRate),cat:b.length>n}}
const AMr=(a,sr)=>{const r=sr/SR,n=Math.floor(a.length/r),o=new Float32Array(n);for(let i=0;i<n;i++){const p=i*r,k=p|0;o[i]=a[k]+((a[k+1]||0)-a[k])*(p-k)}return o};
function wav(d){const n=d.length,b=new DataView(new ArrayBuffer(44+n*2)),s=(o,t)=>{for(let i=0;i<t.length;i++)b.setUint8(o+i,t.charCodeAt(i))};
  s(0,'RIFF');b.setUint32(4,36+n*2,true);s(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,SR,true);b.setUint32(28,SR*2,true);b.setUint16(32,2,true);b.setUint16(34,16,true);s(36,'data');b.setUint32(40,n*2,true);
  for(let i=0;i<n;i++)b.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]))*32767,true);return new Blob([b],{type:'audio/wav'})}
const canhBao=(t,c)=>{$('nx').textContent=t;$('nx').className=c||''};
let luot=0;
async function nhan(blob){
  const l=++luot;x=null;info=null;boKq();$('src').hidden=true;$('buoc2').hidden=true;$('recTime').textContent='';
  $('src').hidden=false;canhBao('Đang đọc file…');$('goc').removeAttribute('src');ve();
  try{
    if(blob.size>400e6)throw new Error('file nặng quá, ông cắt lấy khoảng 1 phút có giọng cần lấy');
    let r;try{r=await giaiMa(await blob.arrayBuffer())}catch(e){throw new Error('không đọc được tiếng trong file này. Ông đổi sang mp3 ở mục Chuyển đổi tệp rồi thử lại')}
    if(l!==luot)return;
    const i=await goi({t:'xem',x:r.x});if(l!==luot)return;
    if(!i.list.length||i.level<-65)throw new Error('file này gần như không có tiếng');
    if(i.speech<3||r.x.length/SR<3)throw new Error('mới có '+giay(Math.min(i.speech,r.x.length/SR))+' tiếng nói, cần ít nhất 4 giây');
    x=r.x;info=i;$('goc').src=U(wav(x));
    const d=x.length/SR,t=[];
    if(i.range<22)t.push('Có tiếng ồn hoặc nhạc nền khá to, giọng ra sẽ kém giống.');
    if(i.clipped>.02)t.push('Chỗ nói to bị rè, ông thu lại xa mic hơn một chút thì tốt hơn.');
    if(i.level<-38)t.push('Giọng hơi nhỏ, ông nói gần mic hơn thì tốt hơn.');
    if(i.speech<10)t.push('Đoạn này hơi ngắn, khoảng 30 giây trở lên sẽ dễ chọn được bản giống hơn.');
    canhBao('Dài '+giay(d)+(r.cat?' (chỉ dùng 10 phút đầu)':'')+', có khoảng '+giay(i.speech)+' tiếng nói. '+(t.length?'⚠️ '+t.join(' '):'✅ Giọng mẫu tốt.'),t.length?'canh':'');
    $('from').max=Math.max(0,d-3).toFixed(1);$('from').value=i.list[0].a.toFixed(1);$('len').value=Math.min(8,Math.max(3,Math.round((i.list[0].b-i.list[0].a)*2)/2));nhanSo();
    $('buoc2').hidden=false;$('ten').value='';giu({goc:{wav:wav(x),info,nx:$('nx').textContent,lop:$('nx').className},kq:null});giuO();
  }catch(e){if(l===luot){$('buoc2').hidden=true;canhBao('Chưa dùng được: '+e.message+'.','loi')}}
}
$('file').onchange=()=>{const f=$('file').files[0];if(f){if(mr)mr.stop();nhan(f)}};
function ve(){const c=$('wave'),g=c.getContext('2d'),W=c.width,H=c.height;g.clearRect(0,0,W,H);if(!x)return;
  const d=x.length/SR,seg=$('auto').checked?info.list.slice(0,1).map(s=>[s.a,s.b]):[[+$('from').value,+$('from').value+ +$('len').value]];
  let pk=.01;for(let i=0;i<x.length;i+=5)pk=Math.max(pk,Math.abs(x[i]));
  g.fillStyle='#1f4a47';for(const [a,b] of seg)g.fillRect(a/d*W,0,Math.max(3,(Math.min(b,d)-a)/d*W),H);
  for(let i=0;i<W;i+=3){const a=Math.floor(i/W*x.length),b=Math.floor((i+3)/W*x.length),s=Math.max(1,(b-a)/60|0);let m=0;for(let k=a;k<b;k+=s)m=Math.max(m,Math.abs(x[k]));const h=Math.max(2,m/pk*(H-12)),t=i/W*d;g.fillStyle=seg.some(q=>t>=q[0]&&t<=q[1])?'#9ee6d3':'#5b6f96';g.fillRect(i,(H-h)/2,2,h)}}
function nhanSo(){$('fromT').textContent=giay(+$('from').value);$('lenT').textContent=giay(+$('len').value);ve()}
$('from').oninput=$('len').oninput=nhanSo;
$('auto').onchange=()=>{$('tay').hidden=$('auto').checked;ve()};
$('wave').onclick=e=>{if(!x)return;const r=$('wave').getBoundingClientRect();$('auto').checked=false;$('tay').hidden=false;$('from').value=(e.clientX-r.left)/r.width*x.length/SR;nhanSo()};
let hen=0;$('ngheDoan').onclick=()=>{const a=$('goc');clearTimeout(hen);a.currentTime=+$('from').value;a.play().catch(()=>{});hen=setTimeout(()=>a.pause(),+$('len').value*1000)};

/* ---------- thu âm ---------- */
let mr=null;
const MIC={audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:true}};
const phien=t=>{try{if(navigator.audioSession)navigator.audioSession.type=t}catch(e){}};
// Đo tiếng vào micro. iPhone hay trả về micro câm ở lần mở đầu, ngay sau khi ông bấm Cho phép.
function doMic(s,ac2){const n=ac2.createMediaStreamSource(s),an=ac2.createAnalyser(),u=new Float32Array(1024);an.fftSize=1024;n.connect(an);
  return {muc:()=>{an.getFloatTimeDomainData(u);let m=0;for(const v of u)m=Math.max(m,Math.abs(v));return m},tat:()=>n.disconnect()}}
const cho=t=>new Promise(r=>setTimeout(r,t));
async function moMic(ac2){
  for(let lan=1;;lan++){
    const s=await navigator.mediaDevices.getUserMedia(MIC),d=doMic(s,ac2);if(ac2.state!=='running')await Promise.race([ac2.resume().catch(()=>{}),cho(500)]);
    let co=false;for(let i=0;i<20&&!co;i++){await cho(100);co=d.muc()>1e-5}
    if(co||lan>=3)return {s,d,co};
    d.tat();s.getTracks().forEach(t=>t.stop());await cho(300);
  }
}
$('rec').onclick=async()=>{
  if(mr){mr.stop();return}
  if(!navigator.mediaDevices||!window.MediaRecorder){$('recBox').hidden=false;$('recTime').textContent='Trình duyệt này không thu âm được. Ông thu bằng điện thoại rồi chọn file nhé.';return}
  for(const q of document.querySelectorAll('audio'))q.pause();
  $('rec').disabled=true;$('recBox').hidden=false;$('recTime').textContent='Đang mở micro, ông khoan nói đã…';
  phien('play-and-record');const ac2=new (window.AudioContext||window.webkitAudioContext)();ac2.resume().catch(()=>{});
  const xong=()=>{ac2.close().catch(()=>{});phien('auto')};let m;
  try{m=await moMic(ac2)}
  catch(e){xong();$('recTime').textContent=e.name==='NotFoundError'?'Máy này chưa có micro. Ông cắm mic, hoặc thu bằng điện thoại rồi chọn file.':e.name==='NotAllowedError'?'Trình duyệt chưa được phép dùng micro. '+(phone?'Ông vào Cài đặt của iPhone, mục Safari, phần Micrô, chọn Cho phép rồi tải lại trang.':'Ông bấm biểu tượng ổ khóa cạnh địa chỉ trang, cho phép Micro rồi bấm lại.'):'Chưa mở được micro ('+e.name+'). Ông tắt cuộc gọi hay app đang dùng micro rồi bấm lại.';$('rec').disabled=false;return}
  const s=m.s;
  if(!m.co){m.d.tat();s.getTracks().forEach(t=>t.stop());xong();$('rec').disabled=false;$('recTime').textContent='Micro đang không có tiếng vào. Ông kiểm tra tai nghe, cuộc gọi hay app khác đang dùng micro rồi bấm lại.';return}
  $('rec').disabled=false;$('file').value='';
  let r;try{r=mr=new MediaRecorder(s,{audioBitsPerSecond:192000})}catch(e){r=mr=new MediaRecorder(s)}
  const ch=[];let t0=Date.now(),to=0;
  const hen=setInterval(()=>{const t=Math.floor((Date.now()-t0)/1000),v=m.d.muc();to=Math.max(v,to*.97);
    $('recMuc').value=Math.min(100,Math.sqrt(v)*130);
    $('recTime').textContent='🔴 Ông nói đi, đang thu: '+t+' giây'+(t>=4&&to<.01?' ⚠️ Chưa nghe thấy tiếng, ông nói to hơn hoặc đưa gần mic':t<15?' (nói thêm nữa nhé)':t<30?' (được rồi, nói thêm càng tốt)':' (đủ rồi, ông dừng lúc nào cũng được)');if(t>=120&&r.state==='recording')r.stop()},120);
  r.ondataavailable=e=>{if(e.data.size)ch.push(e.data)};
  r.onstop=()=>{clearInterval(hen);m.d.tat();s.getTracks().forEach(t=>t.stop());xong();mr=null;$('recMuc').hidden=true;$('rec').textContent='🎙️ Thu lại';$('rec').classList.remove('ghi');
    const f=new Blob(ch,{type:r.mimeType||'audio/mp4'});if(!f.size){$('recTime').textContent='Lần thu này không có tiếng. Ông bấm thu lại nhé.';return}nhan(f)};
  r.start(1000);$('recMuc').hidden=false;$('rec').textContent='⏹ Dừng thu';$('rec').classList.add('ghi');
};

/* ---------- giữ đúng vùng miền: đẩy chất giọng về phía trung bình của miền đã chọn (đo từ giọng người thật 3 miền) ---------- */
let bangMien=null;
const layMien=()=>bangMien||=fetch('tts/nb/mien.json').then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{bangMien=null;throw new Error('mạng bị đứt khi tải bảng giọng miền, ông bấm lại nhé')});
async function giuMien(e,region,sex,t){
  const M=await layMien(),R={'Bắc':'N','Nam':'S','Trung':'C'}[region],g=sex==='Nữ'?0:1;if(!R||!t)return e;
  const k=['N','S','C'].filter(x=>x!==R),z=Math.hypot(...e),m=e.map((v,i)=>v/z+t*(M[R][g][i]-(M[k[0]][g][i]+M[k[1]][g][i])/2)),y=Math.hypot(...m);
  return m.map(v=>+(v/y*z).toFixed(6));
}
const MUC=[['giọng gốc, giữ đúng miền',1],['giữ nguyên giọng gốc',0],['giữ miền mạnh hơn',1.6]],MUC_TOT=1;

/* ---------- bước 2: nhân bản ---------- */
function boKq(){kq=null;dsDoc();$('kq').hidden=true;$('buoc3').hidden=true;$('ban').textContent='';$('stLuu').textContent='';say('')}
const ban=v=>{for(const i of ['go','them','lai','luu','file','rec','doc','gd'])$(i).disabled=v;$('stop').hidden=!v||noi!=='st';$('docDung').hidden=!v||noi==='st';if(!v)pr(null)};
const muc=q=>(d=>d>=.8?'Rất giống':d>=.68?'Khá giống':d>=.5?'Hơi giống':'Chưa giống')(Math.round(q*100)/100);
const cham=async b=>{if(phone){tatDoc();await nghi()}const r=await giaiMa(await b.arrayBuffer());return (await goi({t:'do',x:r.x,chuan:kq.chuan})).diem};
// Đọc thử một bản rồi chấm điểm; có tiếng là cất lại ngay, chấm lỗi thì vẫn giữ bản đó
async function docBan(i,cau,nhan){
  const g=kq.list[i];g.mau=await docChu(cau,{e:g.e,c:g.c},nhan);g.url=U(g.mau);g.diem=null;hien(i);await giuKq();
  say('Đang chấm điểm độ giống…');pr(90);try{g.diem=await cham(g.mau)}catch(e){if(e.message==='dừng')throw e}if(phone)tatNb();hien(i);await giuKq();
}
function hien(rieng){ // rieng: chỉ vẽ lại một bản, để bản đang nghe không bị ngắt
  const B=$('ban');if(rieng==null)B.textContent='';
  kq.list.forEach((g,i)=>{if(rieng!=null&&i!==rieng)return;const d=document.createElement('div');d.className='the'+(i===chon?' chon':'');
    d.innerHTML='<div class="dau"><label><input type="radio" name="ban"><span></span></label><span class="diem"></span></div><audio controls preload="metadata"></audio>';
    d.querySelector('label span').textContent='Bản '+(i+1)+': '+g.ten;
    d.querySelector('.diem').textContent=g.diem==null?'':muc(g.diem)+' · '+Math.max(0,Math.round(g.diem*100))+'/100';
    const r=d.querySelector('input');r.checked=i===chon;r.onchange=()=>{chon=i;dsDoc('moi');[...B.children].forEach((c,k)=>c.classList.toggle('chon',k===i))};
    if(g.url)d.querySelector('audio').src=g.url;else{const t=document.createElement('p');t.className='small';t.textContent=chay?'Đang chờ đọc thử…':'Chưa có câu nghe thử. Ông bấm "Đọc lại câu thử" ở dưới, hoặc gõ chữ cho giọng đọc.';d.querySelector('audio').replaceWith(t)}B.children[i]?B.children[i].replaceWith(d):B.append(d)});
  let tot=-1,dem=0;kq.list.forEach((g,i)=>{if(g.diem!=null){dem++;if(tot<0||g.diem>kq.list[tot].diem)tot=i}});
  kq.list.forEach((g,i)=>{B.children[i].querySelector('.diem').textContent=g.diem==null?(chay&&g.mau?'đang chấm điểm…':''):(dem>1&&i===tot?'⭐ giống gốc nhất · ':'')+muc(g.diem)+' · '+Math.max(0,Math.round(g.diem*100))+'/100'});
  const c=(kq.con||[]).length;$('them').hidden=!c;$('them').textContent='🔄 Chưa ưng, tạo bản '+(kq.list.length+1);
}
// Chỉ cho một tiếng phát mỗi lúc để so cho dễ
document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target)a.pause()},true);
$('go').onclick=async()=>{
  if(!x)return;
  if(!$('ok').checked){say('Ông đánh dấu vào ô xác nhận giọng ở trên rồi bấm lại nhé.','canh');$('ok').focus();return}
  if(!$('reg').value){say('Ông chọn giọng mẫu là miền nào đã nhé.','canh');$('reg').focus();return}
  const region=$('reg').value,sex=$('sex').value,cau=$('cau').value.trim();if(!/[\p{L}\p{N}]/u.test(cau)){say('Ông gõ câu đọc thử đã.','canh');return}
  const my=++chay;boKq();ban(true);say('Đang chuẩn bị…');
  try{
    const auto=$('auto').checked,f=+$('from').value,segs=auto?info.list.map(s=>[s.a,s.b]):[[f,Math.min(x.length/SR,f+ +$('len').value)]];
    if(segs[0][1]-segs[0][0]<2.5)throw new Error('đoạn chọn ngắn quá, ông kéo lại');
    await giu({dang:'lay'});
    const r=phone?await layNhe(segs,$('loc').checked):await goi({t:'lay',x,segs,loc:$('loc').checked,chon:true,lay:2}),goc=r.list[1]&&!phone?r.list[1]:r.list[0];
    const L=[];for(const [ten,t] of MUC)L.push({...goc,e0:goc.e,e:await giuMien(goc.e,region,sex,t),ten,region,sex,goc:wav(goc.w)});
    kq={list:L.slice(0,1),con:L.slice(1),chuan:r.chuan};chon=0;await giuKq();await giuO();await giu({dang:'doc'});
    $('goc2').src=U(kq.list[0].goc);$('kq').hidden=$('buoc3').hidden=false;hien();dsDoc('moi');
    await docBan(0,cau,phone?'Bước 4/4: đang đọc thử…':'Đang đọc thử…');
    say(r.khac<.45?'Xong, nhưng giọng mẫu hình như có nhiều người nói hoặc lẫn nhạc. Nếu nghe không giống, ông bỏ dấu "Tự chọn đoạn" rồi kéo tới chỗ chỉ có giọng cần lấy.':'✅ Xong bản 1. Ông nghe và so, ưng thì gõ chữ ở ngay phần dưới cho giọng này đọc, chưa ưng thì tạo bản 2.',r.khac<.45?'canh':'');
  }catch(e){if(!kq||!kq.list.some(g=>g.mau))boKq();say(e.message==='dừng'?'Đã dừng.':'Chưa làm được: '+e.message+'.',e.message==='dừng'?'':'loi')}
  finally{giu({dang:null});if(my===chay){chay=0;ban(false);if(kq)for(let i=0;i<kq.list.length;i++)if(!kq.list[i].mau||kq.list[i].diem==null)hien(i)}}
};
$('stop').onclick=tat;
$('them').onclick=async()=>{
  const cau=$('cau').value.trim();if(!/[\p{L}\p{N}]/u.test(cau)){say('Ông gõ câu đọc thử đã.','canh');return}
  const i=kq.list.length;kq.list.push(kq.con.shift());chay=1;ban(true);pr(30);await giu({dang:'doc'});
  try{await docBan(i,cau,'Đang tạo bản '+(i+1)+'…');chon=i;dsDoc('moi');giuO();
    [...$('ban').children].forEach((c,k)=>{c.classList.toggle('chon',k===i);c.querySelector('input').checked=k===i});
    say('✅ Xong bản '+(i+1)+'. '+(kq.con.length?'Ông nghe và so, bấm chọn bản nào thì giọng đọc và nút Lưu dùng bản đó.':'Đã đủ 3 bản. Nếu vẫn chưa ưng, ông thu lại giọng mẫu dài hơn, nói rõ hơn rồi nhân bản lại.'))}
  catch(e){if(!kq.list[i].mau){kq.con.unshift(kq.list.pop());$('ban').children[i]&&$('ban').children[i].remove()}say(e.message==='dừng'?'Đã dừng.':'Chưa tạo được: '+e.message+'.',e.message==='dừng'?'':'loi')}
  finally{giu({dang:null});chay=0;ban(false);hien(kq.list.length-1);giuKq()}
};
$('lai').onclick=async()=>{
  const cau=$('cau').value.trim();if(!/[\p{L}\p{N}]/u.test(cau)){say('Ông gõ câu đọc thử đã.','canh');return}
  const g=kq.list[chon];chay=1;ban(true);pr(0);
  await giu({dang:'doc'});
  try{await docBan(chon,cau,'Đang đọc lại bản '+(chon+1)+'…');say('✅ Đã đọc lại bản '+(chon+1)+'.');$('ban').children[chon].querySelector('audio').play().catch(()=>{})}
  catch(e){say(e.message==='dừng'?'Đã dừng.':'Chưa đọc được: '+e.message+'.','')}
  finally{giu({dang:null});chay=0;ban(false);hien(chon)}
};

/* ---------- nhập chữ cho giọng đọc ---------- */
let docBlob=null;
function dsDoc(v){
  const s=$('gd'),cu=v||s.value;s.textContent='';
  if(kq)s.append(new Option('🧬 Vừa nhân bản'+(kq.list.length>1?' · bản '+(chon+1):''),'moi'));
  for(const g of GR.list())s.append(new Option(g.name,g.id));
  if([...s.options].some(o=>o.value===cu))s.value=cu;
  $('buocDoc').hidden=!s.options.length;$('b5').textContent=(kq?'3. ':'')+'Nhập chữ cho giọng đọc';
}
$('td').oninput=()=>$('tdT').textContent=(+$('td').value).toLocaleString('vi')+'x';
$('chu').oninput=()=>{const n=$('chu').value.trim().length;$('dem').textContent=n?n.toLocaleString('vi')+' chữ cái, đọc ra khoảng '+giay(Math.max(1,Math.round(n/15/+$('td').value))):''};$('td').onchange=$('chu').oninput;
$('doc').onclick=async()=>{
  const t=$('chu').value.trim();noi='stDoc';
  if(!/[\p{L}\p{N}]/u.test(t)){say('Ông gõ chữ vào ô trên đã nhé.','canh');$('chu').focus();noi='st';return}
  const id=$('gd').value,g=id==='moi'?kq.list[chon]:GR.list().find(x=>x.id===id),ten_=$('gd').selectedOptions[0].text;
  chay=1;ban(true);$('docRa').pause();$('docRa').hidden=$('docTai').hidden=true;
  try{await giu({dang:'doc'});docBlob=await docChu(t,{e:g.e,c:g.c},'Đang đọc…',+$('td').value);$('docRa').src=U(docBlob);$('docRa').hidden=$('docTai').hidden=false;say('✅ Đọc xong bằng giọng: '+ten_+'.');giu({doc:{b:docBlob,t:ten_}});$('docRa').play().catch(()=>{})}
  catch(e){say(e.message==='dừng'?'Đã dừng.':'Chưa đọc được: '+e.message+'.',e.message==='dừng'?'':'loi')}
  finally{giu({dang:null});chay=0;ban(false);noi='st'}
};
$('docDung').onclick=tat;
$('docTai').onclick=()=>taive(docBlob,'giong-doc.mp3');

/* ---------- bước 4: lưu, và danh sách đã lưu ---------- */
$('luu').onclick=async()=>{
  const name=$('ten').value.trim();if(!name){$('stLuu').textContent='Ông đặt tên cho giọng đã.';$('ten').focus();return}
  if(GR.list().some(g=>g.name===name)){$('stLuu').textContent='Đã có giọng tên này rồi, ông đặt tên khác nhé.';$('ten').focus();return}
  const g=kq.list[chon];$('luu').disabled=true;
  try{const r=await GR.luu({name,sex:g.sex,region:g.region,e0:g.e===g.e0?null:g.e0,e:g.e,c:g.c,diem:g.diem,mau:g.mau,goc:g.goc});ds();$('ten').value='';
    $('stLuu').textContent='✅ Đã lưu "'+name+'". Giọng này giờ có ở Kho giọng, Chữ thành giọng nói, Chuyển giọng và Làm phim. ';const a=document.createElement('a');a.href='chu-thanh-giong.html?giong='+r.id;a.textContent='Dùng ngay';$('stLuu').append(a)}
  catch(e){$('stLuu').textContent='Máy không cho lưu ('+(e.message||e.name)+'). Nếu đang mở cửa sổ ẩn danh, ông mở cửa sổ thường rồi làm lại.'}
  finally{$('luu').disabled=false}
};
const ten=s=>s.normalize('NFC').replace(/[^\p{L}\p{N} _-]/gu,'').trim()||'giong';
const taive=(b,n)=>{const a=document.createElement('a');a.href=U(b);a.download=n;a.click()};
function ds(){dsDoc();
  const L=GR.list(),D=$('ds');D.textContent='';$('xuatHet').hidden=L.length<2;
  if(!L.length){const p=document.createElement('p');p.className='small';p.textContent='Chưa có giọng nào. Ông làm theo 3 bước ở trên nhé.';D.append(p)}
  for(const g of L){const d=document.createElement('div');d.className='the';
    d.innerHTML='<div class="dau"><h3></h3><span class="small"></span></div><audio controls preload="none"></audio><button type="button">✍️ Nhập chữ để đọc</button><a class="nut phu">Mở ở Chữ thành giọng nói</a><button type="button" class="phu">Đổi tên</button><button type="button" class="phu">⬇️ Xuất file</button><button type="button" class="phu">Xóa</button><button type="button" class="phu"></button>';
    d.querySelector('h3').textContent=g.name;d.querySelector('span').textContent=[g.sex,g.region,g.diem!=null?Math.round(g.diem*100)+'/100':''].filter(Boolean).join(' · ');
    const a=d.querySelector('audio');if(g.mau)a.src=GR.mau('rieng:'+g.id);else a.hidden=true;
    d.querySelector('a').href='chu-thanh-giong.html?giong='+g.id;const [b0,b1,b2,b3,b4]=d.querySelectorAll('button');b0.onclick=()=>{if(!$('gd').disabled)$('gd').value=g.id;$('buocDoc').scrollIntoView({behavior:'smooth',block:'center'});$('chu').focus({preventScroll:true})};
    b1.onclick=async()=>{const h=d.querySelector('h3'),i=document.createElement('input');if(h.hidden)return;i.type='text';i.maxLength=60;i.value=g.name;i.setAttribute('aria-label','Tên mới');h.hidden=true;h.after(i);i.focus();i.select();let xong=false;
      const luu=async ok=>{if(xong)return;xong=true;const n=i.value.trim();if(ok&&n&&n!==g.name){if(GR.list().some(y=>y.name===n))$('stDs').textContent='Đã có giọng tên "'+n+'" rồi.';else{await GR.luu({...g,name:n});$('stDs').textContent='Đã đổi tên.'}}ds()};
      i.onkeydown=e=>{if(e.key==='Enter')luu(true);if(e.key==='Escape')luu(false)};i.onblur=()=>luu(true)};
    b2.onclick=async()=>taive(await GR.xuat([g]),'Kho bau - '+ten(g.name)+'.json');
    b3.onclick=async()=>{if(b3.dataset.hoi){await GR.xoa(g.id);$('stDs').textContent='Đã xóa "'+g.name+'".';ds()}else{b3.dataset.hoi=1;b3.textContent='Bấm lần nữa để xóa hẳn';setTimeout(()=>{if(b3.isConnected){delete b3.dataset.hoi;b3.textContent='Xóa'}},4000)}};
    b4.textContent=g.e0?'🧭 Bỏ chỉnh miền':'🧭 Sửa cho đúng giọng miền '+(g.region||'Bắc');
    b4.onclick=async()=>{if(chay)return;const st=$('stDs');chay=1;noi='stDs';ban(true);
      try{const n={...g,region:g.region||'Bắc'};if(g.e0){n.e=g.e0;n.e0=null}else{n.e0=g.e;n.e=await giuMien(g.e,n.region,g.sex,MUC_TOT)}
        n.mau=await docChu('Chào cả nhà, đây là giọng đọc vừa được nhân bản. Mọi người nghe thử xem có giống không nhé!',{e:n.e,c:n.c},'Đang đọc lại "'+g.name+'"…');n.diem=null;GR.quen(g.id);await GR.luu(n);ds();st.textContent=n.e0?'✅ Đã sửa "'+g.name+'" theo giọng miền '+n.region+'. Ông nghe lại nhé.':'Đã trả "'+g.name+'" về như cũ.'}
      catch(e){st.textContent=e.message==='dừng'?'Đã dừng.':'Chưa sửa được: '+e.message+'.'}
      finally{chay=0;ban(false);noi='st'}};
    D.append(d)}
}
$('xuatHet').onclick=async()=>taive(await GR.xuat(GR.list()),'Giong nhan ban Kho bau.json');
$('nhapBtn').onclick=()=>$('nhap').click();
$('nhap').onchange=async()=>{const f=$('nhap').files[0];$('nhap').value='';if(!f)return;try{const n=await GR.nhap(f);$('stDs').textContent='✅ Đã nhập '+n+' giọng.';ds()}catch(e){$('stDs').textContent='Chưa nhập được: '+e.message+'.'}};
GR.load().then(ds).then(moLai);
