'use strict';
(()=>{
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const S={media:[],main:[],texts:[],overs:[],audios:[],ratio:'16:9',res:720,sel:null,t:0,playing:false,pps:60};
const RAT={'16:9':[16,9],'9:16':[9,16],'1:1':[1,1],'4:5':[4,5]};
const KIND={main:'main',text:'texts',over:'overs',audio:'audios'};
function outSize(){const [a,b]=RAT[S.ratio],r=+S.res;let w,h;if(b>=a){w=r;h=Math.round(r*b/a)}else{h=r;w=Math.round(r*a/b)}return [w-w%2,h-h%2]}
const mid=id=>S.media.find(m=>m.id===id);
const say=(m,c)=>{const s=$('status');s.textContent=m;s.className='small '+(c||'')};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fmt=t=>{t=Math.max(0,t||0);const m=Math.floor(t/60),s=t-m*60;return m+':'+(s<10?'0':'')+s.toFixed(1)};
/*LEVELS*/
async function levels(m){ // mức to nhỏ mỗi 20 ms (dB)
  if(m._lv)return m._lv;if(m._lvx)return null;if(m.size>120*1048576){m._lvx=1;return null}const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();
  let buf;try{buf=await ac.decodeAudioData(await m.file.arrayBuffer())}catch(e){try{ac.close()}catch(_){}return null}
  try{ac.close()}catch(_){}
  const sr=buf.sampleRate,n=buf.length,win=Math.round(sr*.02),ch=[];for(let i=0;i<buf.numberOfChannels;i++)ch.push(buf.getChannelData(i));
  const out=[];for(let p=0;p+win<=n;p+=win){let sum=0;for(const d of ch){for(let i=p;i<p+win;i++)sum+=d[i]*d[i]}out.push(10*Math.log10(sum/(win*ch.length)+1e-12))}
  m._lv={step:.02,db:out};return m._lv}
const hexA=(h,a)=>{const n=parseInt(h.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`};

/* ---------- thời lượng, bố cục ---------- */
function cdur(c){const m=mid(c.mid);if(!m)return 0;return m.kind==='image'?c.dur:Math.max(.05,(c.out-c.in)/c.speed)}
const TR={none:'Cắt thẳng (không chuyển cảnh)',fade:'Mờ chéo',fadeblack:'Qua màn đen',slideleft:'Trượt sang trái',slideright:'Trượt sang phải',wipeleft:'Lau ngang',circleopen:'Mở tròn'};
function trLen(i){const c=S.main[i];if(i<=0||!c||!c.ttype||c.ttype==='none')return 0;return Math.max(0,Math.min(c.tdur||.6,cdur(S.main[i-1])*.5,cdur(c)*.5))}
function starts(){const r=[];let end=0;S.main.forEach((c,i)=>{const s=i===0?0:Math.max(0,end-trLen(i));r.push(s);end=s+cdur(c)});return r}
function total(){const st=starts(),n=S.main.length;return n?st[n-1]+cdur(S.main[n-1]):0}

function auDur(a){return Math.max(.05,a.out-a.in)}
function maxEnd(){let e=total();S.texts.forEach(x=>e=Math.max(e,x.start+x.dur));S.overs.forEach(x=>e=Math.max(e,x.start+x.dur));S.audios.forEach(x=>e=Math.max(e,x.start+auDur(x)));return e}
function activeClips(t){const st=starts(),n=S.main.length,out=[];S.main.forEach((c,i)=>{const d=cdur(c);if((t>=st[i]&&t<st[i]+d)||(i===n-1&&t>=st[i]&&t<=st[i]+d+1e-6))out.push({c,s:st[i],i,d})});return out}
function activeMain(t){const a=activeClips(t);return a.length?a[a.length-1]:null}
const find=(k,id)=>S[KIND[k]].find(x=>x.id===id);
const getSel=()=>S.sel?{kind:S.sel.kind,item:find(S.sel.kind,S.sel.id)}:null;

/* ---------- lịch sử hoàn tác ---------- */
const proj=()=>({main:S.main,texts:S.texts,overs:S.overs,audios:S.audios,ratio:S.ratio,res:S.res});
let hist=[],hpos=-1;
function commit(){const cur=JSON.stringify(proj());if(hist[hpos]===cur)return;hist=hist.slice(0,hpos+1);hist.push(cur);if(hist.length>60)hist.shift();hpos=hist.length-1;upUndo()}
function restore(js){const p=JSON.parse(js);S.main=p.main;S.texts=p.texts;S.overs=p.overs;S.audios=p.audios;S.ratio=p.ratio;S.res=p.res;$('ratio').value=S.ratio;$('res').value=String(S.res);const ok=x=>!!mid(x.mid);S.main=S.main.filter(ok);S.overs=S.overs.filter(ok);S.audios=S.audios.filter(ok);if(S.sel&&!find(S.sel.kind,S.sel.id))S.sel=null;S.t=Math.min(S.t,Math.max(0,total()));renderAll()}
function undo(){if(hpos>0){hpos--;restore(hist[hpos]);upUndo()}}
function redo(){if(hpos<hist.length-1){hpos++;restore(hist[hpos]);upUndo()}}
function upUndo(){$('undo').disabled=hpos<=0;$('redo').disabled=hpos>=hist.length-1}

/* ---------- hình thu nhỏ, sóng âm ---------- */
async function genThumbs(m){
 if(m.kind!=='video'||m.bad||!m.url||m.thumbs)return;
 try{const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=m.url;
  await new Promise(r=>{v.onloadeddata=r;v.onerror=r;setTimeout(r,6000)});
  if(!(v.videoWidth>0)||!(m.dur>0))return;
  const N=Math.max(4,Math.min(24,Math.ceil(m.dur/1.5))),th=[],c=document.createElement('canvas'),h=56,w=Math.max(30,Math.round(h*v.videoWidth/v.videoHeight));c.width=w;c.height=h;const x=c.getContext('2d');
  for(let i=0;i<N;i++){const t=Math.min(m.dur-.05,(i+.5)/N*m.dur);v.currentTime=t;await new Promise(r=>{const f=()=>{v.removeEventListener('seeked',f);r()};v.addEventListener('seeked',f);setTimeout(r,2500)});x.drawImage(v,0,0,w,h);th.push(c.toDataURL('image/jpeg',.6))}
  m.thumbs=th;m.thumbW=w;v.removeAttribute('src');v.load();renderBin();if(!drag)renderTL()}catch(e){}}
async function ensureWave(m){if(m.bad||m._lv||m.kind==='image')return;try{if(await levels(m)&&!drag)renderTL()}catch(e){}}
function prepMedia(m){if(m.kind==='image'||m.bad)return;genThumbs(m).then(()=>ensureWave(m))}
function drawWave(cvs,m,t0,t1,col){const lv=m._lv;if(!lv||!(t1>t0))return;const W=cvs.width,H=cvs.height,x=cvs.getContext('2d'),n=lv.db.length;x.clearRect(0,0,W,H);x.fillStyle=col;
 for(let px=0;px<W;px++){const a=Math.floor((t0+(t1-t0)*px/W)/lv.step),b=Math.max(a+1,Math.floor((t0+(t1-t0)*(px+1)/W)/lv.step));let mx=-120;for(let i=a;i<b&&i<n;i++)if(lv.db[i]>mx)mx=lv.db[i];const v=clamp((mx+55)/55,0,1),hh=Math.max(1,v*H);x.fillRect(px,(H-hh)/2,1,hh)}}

/* ---------- tệp ---------- */
function kindOf(f){const n=f.name;if(/^video\//.test(f.type)||/\.(mp4|mov|mkv|webm|m4v)$/i.test(n))return'video';if(/^audio\//.test(f.type)||/\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(n))return'audio';if(/^image\//.test(f.type)||/\.(jpe?g|png|webp|gif)$/i.test(n))return'image';return null}
function probeMedia(m){return new Promise(res=>{
 if(m.kind==='image'){const im=new Image();im.onload=()=>{m.w=im.naturalWidth;m.h=im.naturalHeight;m.el=im;res()};im.onerror=()=>{m.bad=true;res()};im.src=m.url;return}
 const el=document.createElement(m.kind==='video'?'video':'audio');el.preload='auto';el.playsInline=true;
 el.onloadedmetadata=()=>{m.dur=isFinite(el.duration)?el.duration:0;m.w=el.videoWidth||0;m.h=el.videoHeight||0;m.el=el;res()};
 el.onerror=()=>{m.bad=true;res()};el.src=m.url})}
async function addFiles(list){
 for(const f of list){const kind=kindOf(f);if(!kind){say('Không nhận ra loại tệp “'+f.name+'”. Dùng video, ảnh hoặc âm thanh nhé.','warn');continue}
  let m=S.media.find(x=>x.missing&&x.name===f.name);if(!m){m={id:uid(),name:f.name,kind};S.media.push(m)}
  Object.assign(m,{kind,file:f,size:f.size,url:URL.createObjectURL(f),missing:false,bad:false});await probeMedia(m);
  prepMedia(m);
  if(m.bad)say('Trình duyệt không đọc được “'+f.name+'” (có thể dùng chuẩn mã hóa lạ như H.265/AV1). Bấm nút “Chuyển sang MP4 H.264 để dùng” ở tệp đó trong danh sách bên trái nhé.','bad');
  else if(m.kind!=='image'&&!(m.dur>0))say('Tệp “'+f.name+'” không có độ dài rõ ràng, có thể không cắt chính xác.','warn')}
 renderBin();renderAll()}
function addToMain(m,idx){
 if(m.bad||m.missing)return;const base={id:uid(),mid:m.id,speed:1,vol:100,fadeIn:0,fadeOut:0,bright:0,contrast:0,sat:0,ttype:'none',tdur:.6};
 const c=m.kind==='image'?{...base,dur:3,in:0,out:3}:{...base,in:0,out:m.dur};
 if(idx==null||idx>=S.main.length)S.main.push(c);else S.main.splice(Math.max(0,idx),0,c);if(S.main[0])S.main[0].ttype='none';select('main',c.id);commit();renderAll();say('Đã thêm “'+m.name+'” vào dòng thời gian.','ok')}
function addOver(m,t0){
 const T0=t0==null?S.t:t0;const isV=m.kind==='video';const o=isV?{id:uid(),mid:m.id,start:T0,in:0,dur:Math.max(.5,Math.min(m.dur||5,Math.max(total()-T0,2))),x:.75,y:.75,w:.4,vol:100}:{id:uid(),mid:m.id,start:T0,dur:Math.max(1,Math.min(5,total()-T0||5)),x:.88,y:.12,w:.18};S.overs.push(o);select('over',o.id);commit();renderAll();say(isV?'Đã thêm video đè (hình trong hình) tại thanh đỏ. Kéo trên khung xem để đặt vị trí, kéo mép để đổi độ dài.':'Đã thêm ảnh đè tại vị trí hiện tại. Kéo mép để đổi độ dài, chỉnh vị trí ở khung bên phải.','ok')}
function addAudio(m,t0){
 const a={id:uid(),mid:m.id,start:t0==null?S.t:t0,in:0,out:m.dur,vol:100};S.audios.push(a);select('audio',a.id);commit();renderAll();say('Đã thêm âm thanh vào dòng thời gian.','ok')}
function renderBin(){
 window.__fillMusicList&&window.__fillMusicList();
 const L=$('binlist');if(!S.media.length){L.innerHTML='<p class="small" style="grid-column:1/-1">Chưa có tệp. Bấm nút trên để chọn (chọn được nhiều tệp một lúc).</p>';return}
 L.innerHTML='';
 for(const m of S.media){const d=document.createElement('div');d.className='mi';d.title=m.name;
  const ok=!m.missing&&!m.bad;if(ok){d.draggable=true;d.addEventListener('dragstart',e=>{e.dataTransfer.setData('text/plain','kbm:'+m.id);e.dataTransfer.effectAllowed='copy'})}
  let tb;if(m.kind==='image'&&m.url&&ok)tb=`<img src="${m.url}" alt="">`;else if(m.kind==='video'&&m.thumbs&&m.thumbs.length)tb=`<img src="${m.thumbs[0]}" alt="">`;else tb='<span class="ic">'+{video:'🎞️',image:'🖼️',audio:'🎵'}[m.kind]+'</span>';
  const info=m.missing?'<span class="miss">Thiếu tệp, nhập lại đúng tệp này</span>':m.bad?'<span class="badt">Không đọc được</span>':'';
  d.innerHTML=`<div class="tb">${tb}${m.dur&&m.kind!=='image'?`<span class="du">${fmt(m.dur).replace(/\.0$/,'')}</span>`:''}</div><div class="nm">${esc(m.name)}${info?'<br>'+info:''}</div><div class="bt"></div>`;
  const bt=d.querySelector('.bt');
  const B=(t,label,fn,cls)=>{const b=document.createElement('button');b.type='button';b.className='sm '+(cls||'sec');b.textContent=t;b.title=label;b.setAttribute('aria-label',label);b.onclick=ev=>{ev.stopPropagation();fn()};bt.appendChild(b)};
  if(ok){
   if(m.kind==='video'){B('＋','＋ Vào dòng thời gian',()=>addToMain(m));B('🎞️','＋ Video đè (hình trong hình)',()=>addOver(m))}
   if(m.kind==='image'){B('＋','＋ Làm cảnh',()=>addToMain(m));B('🖼️','＋ Ảnh đè (logo)',()=>addOver(m))}
   if(m.kind==='audio')B('＋','＋ Nhạc / giọng',()=>addAudio(m))}
  if(m.bad&&m.kind==='video'&&m.file)B('🔧','🔧 Chuyển sang MP4 H.264 để dùng',()=>convertMedia(m));
  B('✕','✕ Bỏ khỏi danh sách',()=>{const used=S.main.some(c=>c.mid===m.id)||S.overs.some(c=>c.mid===m.id)||S.audios.some(c=>c.mid===m.id);if(used&&!confirm('Tệp này đang dùng trên dòng thời gian. Bỏ đi thì các đoạn dùng nó cũng bị xóa. Bỏ nhé?'))return;
   S.main=S.main.filter(c=>c.mid!==m.id);S.overs=S.overs.filter(c=>c.mid!==m.id);S.audios=S.audios.filter(c=>c.mid!==m.id);S.media=S.media.filter(x=>x!==m);if(m.url)URL.revokeObjectURL(m.url);S.sel=null;commit();renderBin();renderAll()});
  d.ondblclick=()=>{if(!ok)return;m.kind==='audio'?addAudio(m):addToMain(m)};
  L.appendChild(d)}}

/* ---------- chữ ---------- */
const scratch=document.createElement('canvas').getContext('2d');
function textBox(it,H){const px=it.size/100*H;const font=`${it.bold?'700 ':'400 '}${px}px "Segoe UI","Noto Sans","Helvetica Neue",Arial,sans-serif`;scratch.font=font;
 const lines=String(it.text||' ').split('\n');const lh=px*1.25;let w=0;for(const l of lines)w=Math.max(w,scratch.measureText(l).width);
 const pad=px*.3+(it.outline?px*.08:0);return{px,font,lines,lh,pad,w:Math.ceil(w+pad*2),h:Math.ceil(lines.length*lh+pad*2)}}
function drawTextBox(g,it,H,ox,oy){const b=textBox(it,H);
 if(it.bg){g.fillStyle=hexA(it.bgColor,.7);g.beginPath();if(g.roundRect)g.roundRect(ox,oy,b.w,b.h,b.px*.2);else g.rect(ox,oy,b.w,b.h);g.fill()}
 g.font=b.font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
 b.lines.forEach((l,i)=>{const cx=ox+b.w/2,cy=oy+b.pad+b.lh*(i+.5);if(it.outline){g.lineWidth=b.px*.16;g.strokeStyle='#000';g.strokeText(l,cx,cy)}g.fillStyle=it.color;g.fillText(l,cx,cy)});return b}
function newText(sub){return{id:uid(),text:sub?'Phụ đề của ông':'Chữ mới',start:S.t,dur:3,x:.5,y:sub?.88:.5,size:sub?5:8,color:'#ffffff',bg:!!sub,bgColor:'#000000',outline:!sub,bold:true}}
function addText(sub){const t=newText(sub);S.texts.push(t);select('text',t.id);commit();renderAll();say('Đã thêm chữ. Sửa nội dung ở khung bên phải.','ok')}
function parseSrt(txt){const out=[];const blocks=txt.replace(/\r/g,'').replace(/^\uFEFF/,'').split(/\n\s*\n/);
 const tc=s=>{const m=/(\d+):(\d+):(\d+)[,.](\d+)/.exec(s);return m?(+m[1])*3600+(+m[2])*60+(+m[3])+(+('0.'+m[4])):null};
 for(const b of blocks){const ls=b.split('\n').filter(x=>x.trim()!=='');const i=ls.findIndex(l=>l.includes('-->'));if(i<0)continue;const [a,e]=ls[i].split('-->');const s=tc(a),en=tc(e);if(s==null||en==null||en<=s)continue;out.push({s,e:en,text:ls.slice(i+1).join('\n').replace(/<[^>]+>/g,'')})}return out}

/* ---------- chọn, tách, xóa ---------- */
function select(kind,id){S.sel=kind?{kind,id}:null;renderInsp();markSel()}
function split(){
 const T=S.t,sel=getSel();
 if(sel&&sel.item&&sel.kind!=='main'){const it=sel.item;
  if(sel.kind==='audio'){const rel=T-it.start;if(rel<=.1||rel>=auDur(it)-.1)return say('Đặt thanh đỏ vào giữa đoạn âm thanh rồi cắt nhé.','warn');
   const b={...it,id:uid(),start:T,in:it.in+rel};it.out=it.in+rel;S.audios.push(b);select('audio',b.id)}
  else{const arr=S[KIND[sel.kind]];const rel=T-it.start;if(rel<=.1||rel>=it.dur-.1)return say('Đặt thanh đỏ vào giữa đoạn rồi cắt nhé.','warn');const b={...it,id:uid(),start:T,dur:it.dur-rel};if(it.in!=null)b.in=it.in+rel;it.dur=rel;arr.push(b);select(sel.kind,b.id)}
  commit();renderAll();return say('Đã cắt đôi đoạn đang chọn.','ok')}
 const a=activeMain(T);if(!a)return say('Chưa có video trên dòng thời gian.','warn');const c=a.c,m=mid(c.mid),lt=T-a.s;
 if(lt<=.1||lt>=a.d-.1)return say('Đặt thanh đỏ vào giữa một đoạn video rồi cắt nhé.','warn');
 const c2={...c,id:uid(),fadeIn:0,ttype:'none'};
 if(m.kind==='image'){c2.dur=a.d-lt;c.dur=lt}else{const sp=c.in+lt*c.speed;c2.in=sp;c.out=sp}
 c2.fadeOut=c.fadeOut;c.fadeOut=0;S.main.splice(a.i+1,0,c2);select('main',c2.id);commit();renderAll();say('Đã cắt đôi tại '+fmt(T)+'.','ok')}
function del(){const s=getSel();if(!s||!s.item)return say('Bấm chọn một đoạn trên dòng thời gian trước nhé.','warn');
 const k=KIND[s.kind];S[k]=S[k].filter(x=>x.id!==s.item.id);S.sel=null;S.t=Math.min(S.t,total());commit();renderAll();say('Đã xóa. Bấm Hoàn tác nếu xóa nhầm.','ok')}

/* ---------- khung chỉnh bên phải ---------- */
const FIELDS={
 main:[['in','Bắt đầu cắt từ (giây trong video gốc)','num',{min:0,step:.1,v:'vid'}],['out','Kết thúc cắt ở (giây)','num',{min:.1,step:.1,v:'vid'}],['dur','Độ dài cảnh ảnh (giây)','num',{min:.3,max:600,step:.5,v:'img'}],['speed','Tốc độ (1 = bình thường)','num',{min:.25,max:4,step:.05}],['vol','Âm lượng (%) · xuất file được tới 200%','num',{min:0,max:200,step:5,v:'vid'}],['fadeIn','Mờ dần vào (giây)','num',{min:0,max:5,step:.1}],['fadeOut','Mờ dần ra (giây)','num',{min:0,max:5,step:.1}],['bright','Độ sáng (-100 đến 100)','num',{min:-100,max:100,step:5}],['contrast','Tương phản (-100 đến 100)','num',{min:-100,max:100,step:5}],['sat','Độ đậm màu (-100 đến 100)','num',{min:-100,max:100,step:5}],['px','Dời ngang (% khung)','num',{min:-200,max:200,step:1,mul:100}],['py','Dời dọc (% khung)','num',{min:-200,max:200,step:1,mul:100}],['sc','Thu phóng (%)','num',{min:5,max:400,step:1,mul:100}],['rot','Xoay (độ)','num',{min:-180,max:180,step:1}],['fill','Lấp đầy khung (cắt phần thừa thay vì để viền đen)','chk'],['ttype','Chuyển cảnh từ đoạn trước sang đoạn này','sel',{first:1}],['tdur','Thời gian chuyển cảnh (giây)','num',{min:.2,max:3,step:.1,first:1}]],
 text:[['text','Nội dung','area'],['start','Hiện từ giây','num',{min:0,step:.1}],['dur','Hiện trong (giây)','num',{min:.2,step:.1}],['x','Vị trí ngang (% , 50 = giữa)','num',{min:0,max:100,step:1,mul:100}],['y','Vị trí dọc (% , 0 = trên, 100 = dưới)','num',{min:0,max:100,step:1,mul:100}],['size','Cỡ chữ (% chiều cao khung)','num',{min:1,max:40,step:.5}],['rot','Xoay (độ)','num',{min:-180,max:180,step:1}],['color','Màu chữ','color'],['bold','In đậm','bool'],['outline','Viền đen quanh chữ','bool'],['bg','Nền sau chữ','bool'],['bgColor','Màu nền','color']],
 over:[['start','Hiện từ giây','num',{min:0,step:.1}],['dur','Hiện trong (giây)','num',{min:.2,step:.1}],['x','Vị trí ngang (%)','num',{min:0,max:100,step:1,mul:100}],['y','Vị trí dọc (%)','num',{min:0,max:100,step:1,mul:100}],['w','Chiều rộng (% khung)','num',{min:3,max:100,step:1,mul:100}],['rot','Xoay (độ)','num',{min:-180,max:180,step:1}],['vol','Âm lượng video (%)','num',{min:0,max:200,step:5,v:'ovv'}]],
 audio:[['start','Bắt đầu phát ở giây','num',{min:0,step:.1}],['in','Lấy từ giây','num',{min:0,step:.1}],['out','Đến giây','num',{min:.1,step:.1}],['vol','Âm lượng (%) · xuất file được tới 200%','num',{min:0,max:200,step:5}]]};
const GRP={
 main:{in:'Thời gian',out:'Thời gian',dur:'Thời gian',speed:'Thời gian',vol:'Âm thanh',fadeIn:'Mờ dần',fadeOut:'Mờ dần',bright:'Màu sắc',contrast:'Màu sắc',sat:'Màu sắc',fill:'Hình ảnh',px:'Vị trí và kích thước',py:'Vị trí và kích thước',sc:'Vị trí và kích thước',rot:'Vị trí và kích thước',ttype:'Chuyển cảnh',tdur:'Chuyển cảnh'},
 text:{text:'Nội dung',start:'Thời gian',dur:'Thời gian',x:'Vị trí',y:'Vị trí',rot:'Vị trí',size:'Kiểu chữ',color:'Kiểu chữ',bold:'Kiểu chữ',outline:'Kiểu chữ',bg:'Kiểu chữ',bgColor:'Kiểu chữ'},
 over:{vol:'Âm thanh',start:'Thời gian',dur:'Thời gian',x:'Vị trí',y:'Vị trí',w:'Vị trí',rot:'Vị trí'},
 audio:{start:'Thời gian',in:'Thời gian',out:'Thời gian',vol:'Âm lượng'}};
function renderInsp(){
 const box=$('inspin'),s=getSel();updTrn();if(!s||!s.item){box.className='small';box.innerHTML='Bấm vào một đoạn trên dòng thời gian để chỉnh.';return}
 box.className='';const it=s.item,k=s.kind,m=mid(it.mid);const isImg=k==='main'&&m&&m.kind==='image';
 const title={main:isImg?'Cảnh ảnh':'Đoạn video',text:'Chữ',over:(m&&m.kind==='video'?'Video đè':'Ảnh đè'),audio:'Âm thanh'}[k];
 let h=`<div style="margin-bottom:4px"><b>${title}</b>${m?' · <span class="small">'+esc(m.name)+'</span>':''}</div>`;
 const secs=new Map();
 for(const [key,lab,type,o] of FIELDS[k]){if(o&&o.v==='ovv'&&!(k==='over'&&m&&m.kind==='video'))continue;if(o&&o.v==='vid'&&isImg)continue;if(o&&o.v==='img'&&!isImg)continue;if(o&&o.first&&S.main.indexOf(it)===0)continue;if(k==='main'&&isImg&&['speed','vol'].includes(key))continue;
  const val=it[key];let x='';
  if(type==='num'){const mul=(o&&o.mul)||1;const nv=+(val*mul).toFixed(3);const attrs=`data-k="${key}" step="${o.step||1}" ${o.min!=null?`min="${o.min}"`:''} ${o.max!=null?`max="${o.max}"`:''} value="${nv}"`;
   const sl=o.min!=null&&o.max!=null&&(o.max-o.min)/(o.step||1)<=3000;
   x=`<label>${lab}<div class="f">${sl?`<input type="range" ${attrs}>`:''}<input type="number" ${attrs}></div></label>`}
  else if(type==='sel')x=`<label>${lab}<div class="f"><select data-k="${key}">${Object.entries(TR).map(([v,t])=>`<option value="${v}" ${v===(val||'none')?'selected':''}>${t}</option>`).join('')}</select></div></label>`;
  else if(type==='area')x=`<label>${lab}<div class="f"><textarea rows="3" data-k="${key}">${esc(val)}</textarea></div></label>`;
  else if(type==='color')x=`<label>${lab}<div class="f"><input type="color" data-k="${key}" value="${val}"></div></label>`;
  else x=`<label class="ck"><input type="checkbox" data-k="${key}" ${val?'checked':''}> ${lab}</label>`;
  const g=(GRP[k]||{})[key]||'Khác';secs.set(g,(secs.get(g)||'')+x)}
 for(const [g,x] of secs)h+=`<details open><summary>${g}</summary>${x}</details>`;
 if(k==='text')h+='<p class="small">Phụ đề: đặt vị trí dọc khoảng 88 và bật nền sau chữ cho dễ đọc.</p>';
 box.innerHTML=h;
 box.querySelectorAll('[data-k]').forEach(el=>{
  const key=el.dataset.k,def=FIELDS[k].find(f=>f[0]===key);
  const apply=()=>{let v;
   if(el.type==='checkbox')v=el.checked;else if(el.type==='number'||el.type==='range'){const o=def[3]||{},mul=o.mul||1;let n=parseFloat(el.value);if(!isFinite(n))return;n/=mul;
     let lo=o.min!=null?o.min:-1e9,hi=o.max!=null?o.max:1e9;
     if(k==='main'&&m&&m.kind==='video'){if(key==='in'){hi=it.out-.1}if(key==='out'){lo=it.in+.1;hi=m.dur||hi}if(key==='in')lo=0}
     if(k==='audio'){if(key==='in')hi=it.out-.1;if(key==='out'){lo=it.in+.1;hi=m.dur||hi}}
     n=clamp(n,lo,hi);v=n;const shown=+(n*mul).toFixed(3);if(el.type==='number')el.value=shown;el.closest('.f').querySelectorAll('input').forEach(o2=>{if(o2!==el)o2.value=shown})}
   else v=el.value;
   it[key]=v;if(key==='ttype')setTimeout(renderTL,0);refreshTL();draw()};
  if(el.tagName==='TEXTAREA'||el.type==='color'||el.tagName==='SELECT'||el.type==='range')el.addEventListener('input',apply);
  el.addEventListener('change',()=>{apply();commit();renderTL()})})}

/* ---------- dòng thời gian ---------- */
const rows={};document.querySelectorAll('.row').forEach(r=>rows[r.dataset.r]=r);
const els=new Map();
function itemGeom(kind,it,sMap){
 const pps=S.pps;
 if(kind==='main'){return{left:sMap.get(it.id)*pps,width:cdur(it)*pps}}
 if(kind==='audio')return{left:it.start*pps,width:auDur(it)*pps};
 return{left:it.start*pps,width:it.dur*pps}}
function layoutEls(){const st=starts(),sm=new Map();S.main.forEach((c,i)=>sm.set(c.id,st[i]));
 els.forEach((o,key)=>{const it=find(o.kind,o.id);if(!it)return;const g=itemGeom(o.kind,it,sm);o.el.style.left=g.left+'px';o.el.style.width=Math.max(8,g.width)+'px'});
 $('tlin').style.width=Math.max(500,(maxEnd()+8)*S.pps)+'px';placePh()}
function labelOf(kind,it){const m=mid(it.mid);if(kind==='main')return(m?m.name:'?')+' · '+fmt(cdur(it))+(it.speed!==1?' · x'+it.speed:'');if(kind==='text')return it.text.replace(/\n/g,' ');if(kind==='over')return(m&&m.kind==='video'?'🎞️ ':'🖼️ ')+(m?m.name:'?');return'🎵 '+(m?m.name:'?')}
function renderTL(){
 Object.values(rows).forEach(r=>r.innerHTML='');els.clear();
 const stM=starts();
 const add=(kind,it,rowKey)=>{const e=document.createElement('div');e.className='it k-'+kind;e.dataset.k=kind;e.dataset.id=it.id;e.title=labelOf(kind,it);const m=mid(it.mid);
  if(kind==='main'){e.innerHTML='<span class="h l" data-h="l"></span><span class="lb">'+esc(labelOf(kind,it))+'</span><span class="h r" data-h="r"></span>';
   const wpx=Math.max(8,cdur(it)*S.pps);
   if(m&&(m.kind==='image'||(m.thumbs&&m.thumbs.length))){const th=document.createElement('div');th.className='th';const hh=58,tw=m.kind==='image'?Math.round(hh*16/9):Math.max(30,Math.round(hh*(m.thumbW||100)/56));const nT=Math.min(60,Math.ceil(wpx/tw)+1);
    for(let i=0;i<nT;i++){const t=document.createElement('i');t.style.width=tw+'px';if(m.kind==='image')t.style.backgroundImage='url('+m.url+')';else{const frac=clamp(((i+.5)*tw/wpx),0,1),idx=Math.min(m.thumbs.length-1,Math.floor((it.in+(it.out-it.in)*frac)/m.dur*m.thumbs.length));t.style.backgroundImage='url('+m.thumbs[idx]+')'}th.appendChild(t)}
    e.appendChild(th)}
   if(m&&m._lv){const cw=document.createElement('canvas');cw.className='wv';cw.width=Math.min(3000,Math.ceil(wpx));cw.height=16;e.appendChild(cw);drawWave(cw,m,it.in,it.out,'#9fe8d8')}}
  else{e.innerHTML='<span class="h l" data-h="l"></span>'+esc(labelOf(kind,it))+'<span class="h r" data-h="r"></span>';
   if(kind==='audio'&&m&&m._lv){const wpx=Math.max(8,auDur(it)*S.pps);const cw=document.createElement('canvas');cw.className='wv';cw.width=Math.min(3000,Math.ceil(wpx));cw.height=30;e.appendChild(cw);drawWave(cw,m,it.in,it.out,'#a9d1ff')}}
  rows[rowKey].appendChild(e);els.set(kind+it.id,{el:e,kind,id:it.id})};
 S.main.forEach(c=>add('main',c,'main'));S.texts.forEach(c=>add('text',c,'text'));S.overs.forEach(c=>add('over',c,'over'));S.audios.forEach(c=>add('audio',c,'audio'));
 // xếp làn để các đoạn chồng nhau không đè lên nhau
 const lanesOf=(arr,endOf)=>{const ends=[],lane=new Map();[...arr].sort((a,b)=>a.start-b.start).forEach(x=>{let l=ends.findIndex(e=>e<=x.start+1e-6);if(l<0){l=ends.length;ends.push(0)}ends[l]=endOf(x);lane.set(x.id,l)});return{lane,n:Math.max(1,ends.length)}};
 for(const [rk,kind,arr,fn] of [['text','text',S.texts,x=>x.start+x.dur],['over','over',S.overs,x=>x.start+x.dur],['audio','audio',S.audios,x=>x.start+auDur(x)]]){
  const L=lanesOf(arr,fn);const hgt=Math.max(40,6+L.n*37);rows[rk].style.height=hgt+'px';document.querySelector('.labs [data-r='+rk+']').style.height=hgt+'px';
  arr.forEach(x=>{const o=els.get(kind+x.id);if(o)o.el.style.top=(3+L.lane.get(x.id)*37)+'px'})}
 // thước
 const R=$('ruler');R.innerHTML='';const steps=[.5,1,2,5,10,15,30,60,120,300];let step=steps.find(x=>x*S.pps>=70)||300;const end=maxEnd()+10;
 for(let t=0;t<=end;t+=step){const sp=document.createElement('span');sp.style.left=(t*S.pps)+'px';sp.textContent=fmt(t).replace(/\.0$/,'');R.appendChild(sp)}
 layoutEls();markSel()}
function refreshTL(){
 els.forEach(o=>{const it=find(o.kind,o.id);if(!it)return;const t=labelOf(o.kind,it);o.el.title=t;const hs=o.el.querySelectorAll('.h');o.el.firstChild.nextSibling&&0;const lb=o.el.querySelector('.lb');if(lb)lb.textContent=t;else o.el.childNodes.forEach(n=>{if(n.nodeType===3)n.textContent=t})});layoutEls();updTime()}
function markSel(){els.forEach(o=>o.el.classList.toggle('sel',!!S.sel&&S.sel.kind===o.kind&&S.sel.id===o.id))}
function placePh(){$('ph').style.left=(S.t*S.pps)+'px'}
function setT(t,fromPlay){S.t=clamp(t,0,Math.max(total(),0));placePh();updTime();if(!fromPlay){syncMedia();}
 if(S.playing){const sc=$('tlscroll'),x=S.t*S.pps;if(x>sc.scrollLeft+sc.clientWidth-30||x<sc.scrollLeft)sc.scrollLeft=Math.max(0,x-40)}}
function updTime(){const T=total();$('tm').textContent=fmt(S.t)+' / '+fmt(T);$('scrub').value=T>0?Math.round(S.t/T*1000):0}

let drag=null;
const tlin=$('tlin');
tlin.addEventListener('pointerdown',e=>{
 const itEl=e.target.closest('.it');
 if(!itEl){const rect=tlin.getBoundingClientRect();const mv=ev=>setT((ev.clientX-rect.left)/S.pps);if(S.playing)pause();mv(e);tlin.setPointerCapture(e.pointerId);const up=()=>{tlin.removeEventListener('pointermove',mv);tlin.removeEventListener('pointerup',up)};tlin.addEventListener('pointermove',mv);tlin.addEventListener('pointerup',up);return}
 const kind=itEl.dataset.k,id=itEl.dataset.id;select(kind,id);const it=find(kind,id);if(!it)return;
 drag={kind,id,orig:JSON.parse(JSON.stringify(it)),x0:e.clientX,mode:e.target.dataset.h||'move',el:itEl,dx:0};itEl.setPointerCapture(e.pointerId);e.preventDefault()});
tlin.addEventListener('pointermove',e=>{
 if(!drag)return;const{kind,id,orig,mode}=drag,it=find(kind,id);if(!it)return;const dt=(e.clientX-drag.x0)/S.pps;drag.dx=e.clientX-drag.x0;const m=mid(it.mid);
 if(kind==='text'||kind==='over'){
  if(mode==='move')it.start=Math.max(0,orig.start+dt);
  else if(mode==='l'){let lo=0;if(orig.in!=null)lo=Math.max(0,orig.start-orig.in);const ns=clamp(orig.start+dt,lo,orig.start+orig.dur-.2);it.start=ns;it.dur=orig.dur-(ns-orig.start);if(orig.in!=null)it.in=orig.in+(ns-orig.start)}
  else{let nd=Math.max(.2,orig.dur+dt);if(orig.in!=null&&m&&m.dur)nd=Math.min(nd,m.dur-orig.in);it.dur=nd}}
 else if(kind==='audio'){const L=m&&m.dur?m.dur:orig.out;
  if(mode==='move')it.start=Math.max(0,orig.start+dt);
  else if(mode==='l'){const ni=clamp(orig.in+dt,0,orig.out-.2);it.in=ni;it.start=Math.max(0,orig.start+(ni-orig.in))}
  else it.out=clamp(orig.out+dt,orig.in+.2,L)}
 else if(kind==='main'){
  if(m.kind==='image'){if(mode==='r')it.dur=Math.max(.3,orig.dur+dt);else if(mode==='l')it.dur=Math.max(.3,orig.dur-dt)}
  else{const sp=orig.speed;if(mode==='l')it.in=clamp(orig.in+dt*sp,0,orig.out-.2);else if(mode==='r')it.out=clamp(orig.out+dt*sp,orig.in+.2,m.dur||orig.out)}
  if(mode==='move')drag.el.style.transform=`translateX(${drag.dx}px)`}
 if(mode!=='move'||kind!=='main'){layoutEls()}
 updTime();syncMedia();renderInspValues()});
function endDrag(){
 if(!drag)return;const d=drag;drag=null;d.el.style.transform='';
 if(d.kind==='main'&&d.mode==='move'&&Math.abs(d.dx)>4){const st=starts();const idx=S.main.findIndex(c=>c.id===d.id);const cur=S.main[idx];const cs=st[idx]+cdur(cur)/2+d.dx/S.pps;
  const others=S.main.filter(c=>c.id!==d.id);let pos=0;{let acc=0;for(const c of others){const dd=cdur(c);if(acc+dd/2<cs)pos++;acc+=dd}}
  S.main=others;S.main.splice(pos,0,cur);if(S.main[0])S.main[0].ttype='none'}
 commit();renderAll()}
tlin.addEventListener('pointerup',endDrag);tlin.addEventListener('pointercancel',endDrag);
function renderInspValues(){const s=getSel();if(!s||!s.item)return;$('inspin').querySelectorAll('input[type=number],input[type=range]').forEach(el=>{const key=el.dataset.k,def=FIELDS[s.kind].find(f=>f[0]===key);if(!def||document.activeElement===el)return;const mul=(def[3]&&def[3].mul)||1;el.value=+(s.item[key]*mul).toFixed(3)})}

/* ---------- xem trước ---------- */
const auEls={},clipEls={};let ac=null;
function pause(){S.playing=false;$('play').textContent='▶';syncMedia()}
function play(){if(!S.main.length)return say('Thêm video hoặc ảnh vào dòng thời gian trước nhé.','warn');if(S.t>=total()-.05)S.t=0;S.playing=true;$('play').textContent='⏸';lastNow=performance.now();syncMedia()}
function setVol(e,v){try{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(!e._g){const s=ac.createMediaElementSource(e);e._g=ac.createGain();s.connect(e._g);e._g.connect(ac.destination)}e._g.gain.value=Math.max(0,v);if(ac.state==='suspended')ac.resume()}catch(_){e.volume=clamp(v,0,1)}}
const ovEls={};function ovEl(o){const m=mid(o.mid);if(!m||m.kind!=='video'||m.bad||!m.url)return null;let e=ovEls[o.id];if(!e||e._u!==m.url){e=document.createElement('video');e.preload='auto';e.playsInline=true;e.src=m.url;e._u=m.url;ovEls[o.id]=e}return e}
function clipEl(c){const m=mid(c.mid);if(!m||m.kind!=='video'||m.bad||!m.url)return null;let e=clipEls[c.id];if(!e||e._u!==m.url){e=document.createElement('video');e.preload='auto';e.playsInline=true;e.src=m.url;e._u=m.url;clipEls[c.id]=e}return e}
function syncMedia(){
 const t=S.t,act=activeClips(t),live=new Set();
 act.forEach((a,k)=>{const m=mid(a.c.mid);if(!m||m.kind!=='video')return;const e=clipEl(a.c);if(!e)return;live.add(a.c.id);
  let w=a.c.vol/100;if(act.length>1){const p=clamp((t-act[1].s)/Math.max(.01,trLen(act[1].i)),0,1);w*=(k===0?1-p:p)}
  setVol(e,w);e.playbackRate=a.c.speed;const pos=a.c.in+(t-a.s)*a.c.speed;
  if(S.playing){if(Math.abs(e.currentTime-pos)>.3)e.currentTime=pos;if(e.paused)e.play().catch(()=>{})}
  else{if(!e.paused)e.pause();if(Math.abs(e.currentTime-pos)>.04)e.currentTime=pos}});
 for(const id in clipEls){if(live.has(id))continue;const e=clipEls[id];if(!e.paused)e.pause();if(!S.main.some(c=>c.id===id)){e.removeAttribute('src');e.load();delete clipEls[id]}}
 for(const o of S.overs){const m=mid(o.mid);if(!m||m.kind!=='video')continue;const e=ovEl(o);if(!e)continue;const on=t>=o.start&&t<o.start+o.dur;if(!on){if(!e.paused)e.pause();continue}setVol(e,(o.vol==null?100:o.vol)/100);const pos=(o.in||0)+(t-o.start);
  if(S.playing){if(Math.abs(e.currentTime-pos)>.3)e.currentTime=pos;if(e.paused)e.play().catch(()=>{})}else{if(!e.paused)e.pause();if(Math.abs(e.currentTime-pos)>.04)e.currentTime=pos}}
 for(const k in ovEls){if(!S.overs.some(x=>x.id===k)){ovEls[k].pause();ovEls[k].removeAttribute('src');ovEls[k].load();delete ovEls[k]}}
 for(const au of S.audios){const m=mid(au.mid);if(!m||m.bad||!m.url)continue;let e=auEls[au.id];const act2=t>=au.start&&t<au.start+auDur(au);
  if(!act2){if(e&&!e.paused)e.pause();continue}
  if(!e){e=auEls[au.id]=new Audio(m.url)}
  const pos=au.in+(t-au.start);setVol(e,au.vol/100);
  if(S.playing){if(Math.abs(e.currentTime-pos)>.3)e.currentTime=pos;if(e.paused)e.play().catch(()=>{})}else{if(!e.paused)e.pause()}}
 for(const k in auEls){if(!S.audios.some(x=>x.id===k)){auEls[k].pause();delete auEls[k]}}}
const cv=$('cv'),g=cv.getContext('2d');
const offA=document.createElement('canvas'),offB=document.createElement('canvas'),gA=offA.getContext('2d'),gB=offB.getContext('2d');
function sizeCanvas(){const[W,H]=outSize();const k=Math.min(1,720/Math.max(W,H));const w=Math.round(W*k),h=Math.round(H*k);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}if(offA.width!==w||offA.height!==h){offA.width=offB.width=w;offA.height=offB.height=h}}
function drawContain(gx,src,sw,sh,W,H,fill){if(!sw||!sh)return;const k=fill?Math.max(W/sw,H/sh):Math.min(W/sw,H/sh);const w=sw*k,h=sh*k;gx.drawImage(src,(W-w)/2,(H-h)/2,w,h)}
function frameOf(gx,a,W,H,t){
 gx.filter='none';gx.globalAlpha=1;gx.fillStyle='#000';gx.fillRect(0,0,W,H);const m=mid(a.c.mid);if(!m||m.bad)return;
 let src=null;if(m.kind==='image')src=m.el;else{const e=clipEl(a.c);if(e&&e.readyState>=2)src=e}
 if(src){const f=[];if(a.c.bright)f.push(`brightness(${1+a.c.bright/100})`);if(a.c.contrast)f.push(`contrast(${1+a.c.contrast/100})`);if(a.c.sat)f.push(`saturate(${1+a.c.sat/100})`);
  if(f.length)gx.filter=f.join(' ');try{gx.save();gx.translate(W/2+(a.c.px||0)*W,H/2+(a.c.py||0)*H);gx.rotate((a.c.rot||0)*Math.PI/180);const sk=a.c.sc||1;gx.scale(sk,sk);gx.translate(-W/2,-H/2);drawContain(gx,src,m.w,m.h,W,H,a.c.fill);gx.restore()}catch(e){try{gx.restore()}catch(_){}}gx.filter='none'}
 const lt=t-a.s;let fa=0;if(a.c.fadeIn>0&&lt<a.c.fadeIn)fa=1-lt/a.c.fadeIn;if(a.c.fadeOut>0&&lt>a.d-a.c.fadeOut)fa=Math.max(fa,(lt-(a.d-a.c.fadeOut))/a.c.fadeOut);
 if(fa>0){gx.fillStyle=`rgba(0,0,0,${clamp(fa,0,1)})`;gx.fillRect(0,0,W,H)}}
function compose(type,p,W,H){
 if(type==='slideleft'){g.drawImage(offA,-p*W,0);g.drawImage(offB,(1-p)*W,0)}
 else if(type==='slideright'){g.drawImage(offA,p*W,0);g.drawImage(offB,-(1-p)*W,0)}
 else if(type==='wipeleft'){g.drawImage(offA,0,0);const x=(1-p)*W;if(W-x>0)g.drawImage(offB,x,0,W-x,H,x,0,W-x,H)}
 else if(type==='circleopen'){g.drawImage(offA,0,0);g.save();g.beginPath();g.arc(W/2,H/2,p*Math.hypot(W,H)/2*1.05,0,7);g.clip();g.drawImage(offB,0,0);g.restore()}
 else if(type==='fadeblack'){if(p<.2){g.drawImage(offA,0,0);g.fillStyle=`rgba(0,0,0,${p/.2})`;g.fillRect(0,0,W,H)}else{g.drawImage(offB,0,0);g.fillStyle=`rgba(0,0,0,${1-(p-.2)/.8})`;g.fillRect(0,0,W,H)}}
 else{g.drawImage(offA,0,0);g.globalAlpha=p;g.drawImage(offB,0,0);g.globalAlpha=1}}
function draw(){
 sizeCanvas();const W=cv.width,H=cv.height;g.filter='none';g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,0,W,H);
 const t=S.t,act=activeClips(t);
 if(act.length>1){const B=act[1];const p=clamp((t-B.s)/Math.max(.01,trLen(B.i)),0,1);frameOf(gA,act[0],W,H,t);frameOf(gB,B,W,H,t);compose(B.c.ttype,p,W,H)}
 else if(act.length){frameOf(g,act[0],W,H,t)}
 else{g.fillStyle='#8896b3';g.font=Math.round(H/16)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText('Thêm video hoặc ảnh vào dòng thời gian',W/2,H/2)}
 for(const o of S.overs){if(t<o.start||t>=o.start+o.dur)continue;const m=mid(o.mid);if(!m||!m.el||m.bad)continue;let src=m.el;if(m.kind==='video'){src=ovEl(o);if(!src||src.readyState<2)continue}const w=o.w*W,h=w*m.h/m.w;g.save();g.translate(o.x*W,o.y*H);g.rotate((o.rot||0)*Math.PI/180);g.drawImage(src,-w/2,-h/2,w,h);g.restore()}
 for(const x of S.texts){if(t<x.start||t>=x.start+x.dur)continue;const b=textBox(x,H);g.save();g.translate(x.x*W,x.y*H);g.rotate((x.rot||0)*Math.PI/180);drawTextBox(g,x,H,-b.w/2,-b.h/2);g.restore()}
 updSel()}
let lastNow=0;
function loop(now){
 if(S.playing){const dt=Math.min(.25,(now-lastNow)/1000);lastNow=now;const T=total();let nt=S.t+dt;
  if(nt>=T){setT(T,true);pause();S.t=T;updTime()}else{S.t=nt;placePh();updTime();syncMedia()}
  const sc=$('tlscroll'),x=S.t*S.pps;if(x>sc.scrollLeft+sc.clientWidth-30||x<sc.scrollLeft)sc.scrollLeft=Math.max(0,x-40)}
 draw();requestAnimationFrame(loop)}

/* ---------- chỉnh trực tiếp trên khung xem ---------- */
const frame=$('frame'),selb=$('selb'),gv=$('gv'),gh=$('gh'),cvw=$('cvw');let fitKey='';
function fitFrame(){const [W,H]=outSize();const aw=cvw.clientWidth-24,ah=cvw.clientHeight-24;if(aw<20||ah<20)return;const k=Math.min(aw/W,ah/H);const w=Math.round(W*k),h=Math.round(H*k);const key=w+'x'+h;if(key!==fitKey){fitKey=key;frame.style.width=w+'px';frame.style.height=h+'px'}}
function geomOf(kind,it){const [W,H]=outSize();let cx,cy,w,h,rot=it.rot||0,vis=false;const T=S.t;
 if(kind==='main'){const a=activeClips(T).find(x=>x.c===it);const m=mid(it.mid);if(!a||!m||!m.w||!m.h)return null;const k=it.fill?Math.max(W/m.w,H/m.h):Math.min(W/m.w,H/m.h),sc=it.sc||1;w=m.w*k*sc/W;h=m.h*k*sc/H;cx=.5+(it.px||0);cy=.5+(it.py||0)}
 else if(kind==='over'){const m=mid(it.mid);if(!m||!m.w||T<it.start||T>=it.start+it.dur)return null;w=it.w;h=it.w*W*m.h/m.w/H;cx=it.x;cy=it.y}
 else if(kind==='text'){if(T<it.start||T>=it.start+it.dur)return null;const b=textBox(it,H);w=b.w/W;h=b.h/H;cx=it.x;cy=it.y}
 else return null;return{cx,cy,w,h,rot,W,H}}
function updSel(){fitFrame();const s=getSel();let g=null;if(s&&s.item&&dragSel!=='x')g=geomOf(s.kind,s.item);
 if(!g){if(selb.style.display!=='none')selb.style.display='none';return}
 const css=`left:${(g.cx-g.w/2)*100}%;top:${(g.cy-g.h/2)*100}%;width:${g.w*100}%;height:${g.h*100}%;transform:rotate(${g.rot}deg);display:block`;if(selb._c!==css){selb._c=css;selb.style.cssText=css}}
let dragSel=null;
function hitTest(u,v){const s=getSel();const order=[];if(s&&s.item)order.push([s.kind,s.item]);
 [...S.texts].reverse().forEach(x=>order.push(['text',x]));[...S.overs].reverse().forEach(x=>order.push(['over',x]));[...activeClips(S.t)].reverse().forEach(a=>order.push(['main',a.c]));
 for(const [k,it] of order){const g=geomOf(k,it);if(!g)continue;const dx=(u-g.cx)*g.W,dy=(v-g.cy)*g.H,a=-g.rot*Math.PI/180,x=dx*Math.cos(a)-dy*Math.sin(a),y=dx*Math.sin(a)+dy*Math.cos(a);if(Math.abs(x)<=g.w*g.W/2&&Math.abs(y)<=g.h*g.H/2)return[k,it]}return null}
const SNAP=.012;
frame.addEventListener('pointerdown',e=>{if(e.button!==0)return;const r=frame.getBoundingClientRect(),u=(e.clientX-r.left)/r.width,v=(e.clientY-r.top)/r.height;
 const hd=e.target.dataset&&e.target.dataset.h;let kind,it;
 if(hd){const s=getSel();if(!s||!s.item)return;kind=s.kind;it=s.item}
 else{const h=hitTest(u,v);if(!h){select(null);return}[kind,it]=h;if(!S.sel||S.sel.id!==it.id)select(kind,it.id)}
 const g=geomOf(kind,it);if(!g)return;e.preventDefault();frame.setPointerCapture(e.pointerId);
 const st={kind,it,mode:hd?(hd==='rot'?'rot':'scale'):'move',u0:u,v0:v,g,o:{px:it.px||0,py:it.py||0,sc:it.sc||1,x:it.x,y:it.y,w:it.w,size:it.size,rot:it.rot||0},moved:false};dragSel=st;
 const mv=ev=>{const u2=(ev.clientX-r.left)/r.width,v2=(ev.clientY-r.top)/r.height;st.moved=true;
  if(st.mode==='move'){let nx=g.cx+(u2-st.u0),ny=g.cy+(v2-st.v0);gv.style.display=gh.style.display='none';
   if(Math.abs(nx-.5)<SNAP){nx=.5;gv.style.display='block'}if(Math.abs(ny-.5)<SNAP){ny=.5;gh.style.display='block'}
   if(kind==='main'){it.px=nx-.5;it.py=ny-.5}else{it.x=nx;it.y=ny}}
  else if(st.mode==='scale'){const d0=Math.hypot((st.u0-g.cx)*g.W,(st.v0-g.cy)*g.H)||1,d1=Math.hypot((u2-g.cx)*g.W,(v2-g.cy)*g.H);const f=Math.max(.02,d1/d0);
   if(kind==='main')it.sc=clamp(st.o.sc*f,.05,4);else if(kind==='over')it.w=clamp(st.o.w*f,.03,1);else it.size=clamp(st.o.size*f,1,40)}
  else{let a=Math.atan2((v2-g.cy)*g.H,(u2-g.cx)*g.W)*180/Math.PI+90;if(a>180)a-=360;const sn=Math.round(a/45)*45;if(Math.abs(a-sn)<3)a=sn;it.rot=Math.round(a*10)/10}
  renderInspValues();selb._c='';};
 const up=()=>{frame.removeEventListener('pointermove',mv);frame.removeEventListener('pointerup',up);frame.removeEventListener('pointercancel',up);dragSel=null;gv.style.display=gh.style.display='none';selb._c='';if(st.moved){commit();renderInsp()}};
 frame.addEventListener('pointermove',mv);frame.addEventListener('pointerup',up);frame.addEventListener('pointercancel',up)});
frame.addEventListener('dblclick',e=>{const r=frame.getBoundingClientRect(),h=hitTest((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);if(h&&h[0]==='text'){const ta=document.querySelector('#inspin textarea');if(ta){ta.focus();ta.select()}}});
new ResizeObserver(()=>{fitKey='';fitFrame()}).observe(cvw);

/* ---------- xuất MP4 ---------- */
let ffmpeg=null,exporting=false,cancelFlag=false;
async function loadFF(){if(ffmpeg)return ffmpeg;const{FFmpeg}=await import('./nen/esm/index.js');const FF=new FFmpeg();const abs=p=>new URL(p,location.href).href;await FF.load({coreURL:abs('nen/ffmpeg-core.js'),wasmURL:abs('nen/ffmpeg-core.wasm')});ffmpeg=FF;return FF}
const atempoChain=s=>{const f=[];while(s<.5){f.push(.5);s/=.5}while(s>2){f.push(2);s/=2}f.push(s);return f.map(x=>'atempo='+x.toFixed(4)).join(',')};
function setEx(msg,cls){const e=$('exst');e.textContent=msg;e.className='small '+(cls||'')}
async function exportMp4(){
 if(exporting)return;if(!S.main.length)return setEx('Chưa có video hoặc ảnh trên dòng thời gian để xuất.','warn');
 const missing=S.media.filter(m=>(m.missing||m.bad)&&(S.main.some(c=>c.mid===m.id)||S.overs.some(c=>c.mid===m.id)||S.audios.some(c=>c.mid===m.id)));
 if(missing.length)return setEx('Còn tệp chưa dùng được: '+missing.map(m=>m.name).join(', ')+'. Thêm lại đúng tệp rồi xuất nhé.','bad');
 const usedIds=new Set([...S.main,...S.overs,...S.audios].map(x=>x.mid));let bytes=0;usedIds.forEach(id=>bytes+=mid(id).size);
 if(bytes>1.4*1024*1024*1024)return setEx('Các tệp dùng tổng cộng '+(bytes/1073741824).toFixed(1)+' GB, quá lớn cho trình duyệt (tối đa khoảng 1,4 GB). Ông cắt bớt hoặc nén video trước nhé.','bad');
 pause();exporting=true;cancelFlag=false;$('export').disabled=true;$('cancel').hidden=false;$('exres').innerHTML='';const pg=$('expg');pg.hidden=false;pg.value=0;
 const T=total(),[W,H]=outSize(),F=30;let FF=null,logs=[];
 const written=[];const LOC=!!(window.__KB&&$('uselocal')&&$('uselocal').checked);let job='';
 const lapi=async(p,b)=>{const r=await fetch(p,{method:'POST',headers:{'X-Token':window.__KB.token,'Content-Type':'application/json'},body:JSON.stringify(b||{})});return r.json()};
 const put=async(fn,data)=>{if(LOC){const r=await fetch('/api/vput?job='+job+'&name='+encodeURIComponent(fn),{method:'POST',headers:{'X-Token':window.__KB.token},body:data});const j=await r.json();if(j.error)throw new Error(j.error)}else{await FF.writeFile(fn,data instanceof Blob?new Uint8Array(await data.arrayBuffer()):data);written.push(fn)}};
 try{
  if(LOC){job=Math.random().toString(36).slice(2,10)+Date.now().toString(36);setEx('Đang gửi tệp cho công cụ trên máy…')}else{setEx('Đang tải bộ xuất video (lần đầu khoảng 32 MB)…');FF=await loadFF()}if(cancelFlag)throw new Error('cancel');
  const onlg=({message})=>{logs.push(message);if(logs.length>80)logs.shift()};if(FF)FF.on('log',onlg);
  const fileOf={};let n=0;
  for(const id of usedIds){const m=mid(id);const ext=(/\.[a-z0-9]+$/i.exec(m.name)||[''])[0].toLowerCase();const fn='m'+(n++)+ext;setEx('Đang đọc “'+m.name+'”…');await put(fn,m.file);fileOf[id]=fn;if(cancelFlag)throw new Error('cancel')}
  // video nào có tiếng
  const hasAud={};
  for(const id of usedIds){const m=mid(id);if(m.kind==='audio'){hasAud[id]=true;continue}if(m.kind==='image'){hasAud[id]=false;continue}if(LOC){hasAud[id]=!!(await lapi('/api/vprobe',{job,name:fileOf[id]})).audio;continue}logs=[];try{await FF.exec(['-i',fileOf[id]])}catch(e){}hasAud[id]=logs.some(l=>/Stream #\d+:\d+.*Audio:/.test(l))}
  const inArgs=[],fc=[];let ic=0;
  const vl=[];
  const rotF=(w,h,rot)=>{const a=rot*Math.PI/180,ca=Math.abs(Math.cos(a)),sa=Math.abs(Math.sin(a));return{a:a.toFixed(5),ow:Math.ceil(w*ca+h*sa),oh:Math.ceil(w*sa+h*ca)}};
  const TT=(i,c,d)=>{const sc=c.sc||1,rot=c.rot||0,px=c.px||0,py=c.py||0;if(Math.abs(sc-1)<1e-3&&!rot&&!px&&!py)return`,format=yuv420p[v${i}]`;
   const w=Math.max(2,Math.round(W*sc/2)*2),h=Math.max(2,Math.round(H*sc/2)*2),q=rotF(w,h,rot);const rt=rot?`,rotate=a=${q.a}:ow=${q.ow}:oh=${q.oh}:c=black@0`:'';
   fc.push(`color=c=black:s=${W}x${H}:r=${F}:d=${d.toFixed(3)},format=yuv420p[bg${i}]`);
   fc.push(`[l${i}]format=rgba,scale=${w}:${h}${rt}[fg${i}]`);
   fc.push(`[bg${i}][fg${i}]overlay=x=${(W/2+px*W).toFixed(1)}-overlay_w/2:y=${(H/2+py*H).toFixed(1)}-overlay_h/2:shortest=1,format=yuv420p[v${i}]`);return`[l${i}]`};
  S.main.forEach((c,i)=>{const m=mid(c.mid),d=cdur(c),k=ic++;const fi=c.fadeIn>0?`,fade=t=in:st=0:d=${Math.min(c.fadeIn,d).toFixed(3)}`:'',fo=c.fadeOut>0?`,fade=t=out:st=${Math.max(0,d-c.fadeOut).toFixed(3)}:d=${Math.min(c.fadeOut,d).toFixed(3)}`:'';
   const eq=(c.bright||c.contrast||c.sat)?`,eq=brightness=${(c.bright/200).toFixed(3)}:contrast=${(1+c.contrast/100).toFixed(3)}:saturation=${(1+c.sat/100).toFixed(3)}`:'';
   const norm=c.fill?`fps=${F},scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}${eq},setsar=1`:`fps=${F},scale=${W}:${H}:force_original_aspect_ratio=decrease${eq},pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:black,setsar=1`;
   if(m.kind==='image'){inArgs.push('-loop','1','-framerate',String(F),'-t',d.toFixed(3),'-i',fileOf[c.mid]);fc.push(`[${k}:v]${norm}${fi}${fo}${TT(i,c,d)}`);fc.push(`anullsrc=channel_layout=stereo:sample_rate=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=duration=${d.toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`)}
   else{inArgs.push('-ss',c.in.toFixed(3),'-t',(c.out-c.in).toFixed(3),'-i',fileOf[c.mid]);
    fc.push(`[${k}:v]setpts=(PTS-STARTPTS)/${c.speed},${norm}${fi}${fo}${TT(i,c,d)}`);
    if(hasAud[c.mid]){const af=c.fadeIn>0?`,afade=t=in:st=0:d=${Math.min(c.fadeIn,d).toFixed(3)}`:'',ao=c.fadeOut>0?`,afade=t=out:st=${Math.max(0,d-c.fadeOut).toFixed(3)}:d=${Math.min(c.fadeOut,d).toFixed(3)}`:'';
     fc.push(`[${k}:a]asetpts=PTS-STARTPTS,${atempoChain(c.speed)},volume=${(c.vol/100).toFixed(3)}${af}${ao},aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=duration=${d.toFixed(3)},apad=whole_dur=${d.toFixed(3)}[a${i}]`)}
    else fc.push(`anullsrc=channel_layout=stereo:sample_rate=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=duration=${d.toFixed(3)},asetpts=PTS-STARTPTS[a${i}]`)}
   vl.push(`[v${i}][a${i}]`)});
  let accV='[v0]',accA='[a0]',accDur=cdur(S.main[0]);
  for(let i=1;i<S.main.length;i++){const tl=trLen(i),d=cdur(S.main[i]);
   if(!tl){fc.push(`${accV}${accA}[v${i}][a${i}]concat=n=2:v=1:a=1[cx${i}][ca${i}]`);fc.push(`[cx${i}]fps=${F}[cv${i}]`);accDur+=d}
   else{fc.push(`${accV}[v${i}]xfade=transition=${S.main[i].ttype}:duration=${tl.toFixed(3)}:offset=${(accDur-tl).toFixed(3)}[cv${i}]`);fc.push(`${accA}[a${i}]acrossfade=d=${tl.toFixed(3)}[ca${i}]`);accDur+=d-tl}
   accV=`[cv${i}]`;accA=`[ca${i}]`}
  let cur=accV,ov=0;
  // chữ
  for(const x of S.texts){if(x.start>=T)continue;const b=textBox(x,H);const c=document.createElement('canvas');c.width=b.w;c.height=b.h;drawTextBox(c.getContext('2d'),x,H,0,0);
   const blob=await new Promise(r=>c.toBlob(r,'image/png'));const fn='t'+ov+'.png';await put(fn,blob);
   const k=ic++;inArgs.push('-i',fn);const px=Math.round(x.x*W-b.w/2),py=Math.round(x.y*H-b.h/2);const e=Math.min(T,x.start+x.dur);
   if(x.rot){const q=rotF(b.w,b.h,x.rot);fc.push(`[${k}:v]format=rgba,rotate=a=${q.a}:ow=${q.ow}:oh=${q.oh}:c=black@0[tr${ov}]`);fc.push(`${cur}[tr${ov}]overlay=x=${(x.x*W).toFixed(1)}-overlay_w/2:y=${(x.y*H).toFixed(1)}-overlay_h/2:enable='between(t,${x.start.toFixed(3)},${e.toFixed(3)})'[o${ov}]`)}
   else fc.push(`${cur}[${k}:v]overlay=x=${px}:y=${py}:enable='between(t,${x.start.toFixed(3)},${e.toFixed(3)})'[o${ov}]`);cur=`[o${ov}]`;ov++}
  // ảnh đè
  const ovAud=[];
  for(const o of S.overs){if(o.start>=T)continue;const m=mid(o.mid);const k=ic++;const isV=m.kind==='video';const e=Math.min(T,o.start+o.dur);const w=Math.max(2,Math.round(o.w*W/2)*2);if(isV)inArgs.push('-ss',(o.in||0).toFixed(3),'-t',o.dur.toFixed(3),'-i',fileOf[o.mid]);else inArgs.push('-i',fileOf[o.mid]);
   {const hh=Math.max(2,Math.round(w*m.h/m.w/2)*2);let rt='';if(o.rot){const q=rotF(w,hh,o.rot);rt=`,rotate=a=${q.a}:ow=${q.ow}:oh=${q.oh}:c=black@0`}fc.push(`[${k}:v]${isV?`setpts=PTS-STARTPTS+${o.start.toFixed(3)}/TB,`:''}scale=${w}:${hh},format=rgba${rt}[ol${ov}]`);if(isV&&hasAud[o.mid]&&(o.vol==null?100:o.vol)>0){const dl=Math.round(o.start*1000);fc.push(`[${k}:a]asetpts=PTS-STARTPTS,volume=${((o.vol==null?100:o.vol)/100).toFixed(3)},aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay=${dl}|${dl}[ov${ov}a]`);ovAud.push(`[ov${ov}a]`)}}fc.push(`${cur}[ol${ov}]overlay=x=${(o.x*W).toFixed(1)}-overlay_w/2:y=${(o.y*H).toFixed(1)}-overlay_h/2:enable='between(t,${o.start.toFixed(3)},${e.toFixed(3)})'[o${ov}]`);cur=`[o${ov}]`;ov++}
  fc.push(`${cur}format=yuv420p[vout]`);
  // âm thanh thêm
  const ax=[...ovAud];let ai=0;
  for(const a of S.audios){if(a.start>=T)continue;const k=ic++;inArgs.push('-ss',a.in.toFixed(3),'-t',auDur(a).toFixed(3),'-i',fileOf[a.mid]);const dl=Math.round(a.start*1000);
   fc.push(`[${k}:a]asetpts=PTS-STARTPTS,volume=${(a.vol/100).toFixed(3)},aresample=44100,aformat=sample_fmts=fltp:channel_layouts=stereo,adelay=${dl}|${dl}[ax${ai}]`);ax.push(`[ax${ai}]`);ai++}
  if(ax.length)fc.push(`${accA}${ax.join('')}amix=inputs=${ax.length+1}:duration=first:dropout_transition=0:normalize=0[aout]`);else fc.push(`${accA}anull[aout]`);
  const args=[...inArgs,'-filter_complex',fc.join(';'),'-map','[vout]','-map','[aout]','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-r',String(F),'-c:a','aac','-b:a','160k','-t',T.toFixed(3),'-movflags','+faststart','out.mp4'];
  const t0=Date.now();let url,blob,name,locInfo=null;const d=new Date(),p2=x=>String(x).padStart(2,'0');name=`video-kho-bau-${d.getFullYear()}${p2(d.getMonth()+1)}${p2(d.getDate())}-${p2(d.getHours())}${p2(d.getMinutes())}.mp4`;
  if(LOC){
   setEx('Công cụ trên máy đang xuất video… 0%');const st=await lapi('/api/vrender',{job,args,total:T,name});if(st.error)throw new Error(st.error);window.__kbjob=job;
   locInfo=await new Promise((res,rej)=>{const tm=setInterval(async()=>{if(cancelFlag){clearInterval(tm);return rej(new Error('cancel'))}let p;try{p=await lapi('/api/progress',{id:job})}catch(e){return}
     if(p.state==='run'){pg.value=p.pct||0;setEx('Công cụ trên máy đang xuất… '+(p.msg||''))}else if(p.state==='done'){clearInterval(tm);res(p)}else{clearInterval(tm);rej(new Error(p.msg||'lỗi không rõ'))}},600)});
   url='/api/vget?job='+job+'&t='+window.__KB.token}
  else{
   const onp=({time})=>{if(time>0){const p=clamp(time/1e6/T*100,0,99);pg.value=p;setEx('Đang xuất video… '+Math.round(p)+'%')}};FF.on('progress',onp);
   setEx('Đang xuất video… 0%');logs=[];
   const code=await FF.exec(args);FF.off('progress',onp);FF.off('log',onlg);
   if(cancelFlag)throw new Error('cancel');
   if(code!==0){const why=logs.filter(l=>/error|invalid|not supported|unknown|fail|cannot|could not|no such|matches no streams/i.test(l)).slice(-3).join(' / ');throw new Error('ffmpeg báo lỗi (mã '+code+'). '+(why||'Có thể một tệp dùng chuẩn mà bộ xuất trên web chưa đọc được.'))}
   const data=await FF.readFile('out.mp4');try{await FF.deleteFile('out.mp4')}catch(e){}
   blob=new Blob([data.buffer],{type:'video/mp4'});url=URL.createObjectURL(blob)}
  const sizeMB=LOC?(locInfo.size/1048576):(blob.size/1048576);
  pg.value=100;setEx('Xong rồi ông ạ: '+fmt(T)+' · '+W+'×'+H+' · '+sizeMB.toFixed(1)+' MB (mất '+Math.round((Date.now()-t0)/1000)+' giây'+(LOC?', xuất bằng máy':'')+').','ok');
  $('exres').innerHTML=`<video controls src="${url}" id="outv"></video><p><a id="dl" href="${url}" download="${name}"><button type="button">⬇️ Tải về ${name}</button></a>${LOC&&locInfo.file?` <button type="button" class="sec" id="openfolder">📂 Mở thư mục đã lưu</button><span class="small"> Đã lưu sẵn: ${esc(locInfo.file)}</span>`:''}</p>`;
  if(LOC&&locInfo.file)$('openfolder').onclick=()=>lapi('/api/openfolder',{path:locInfo.file});
 }catch(e){
  if(String(e.message)==='cancel'){setEx('Đã hủy xuất.','warn');ffmpeg=null}else{setEx('Lỗi: '+(e.message||e),'bad');try{FF&&FF.terminate()}catch(_){}ffmpeg=null}
 }finally{
  if(ffmpeg){for(const fn of written){try{await ffmpeg.deleteFile(fn)}catch(_){}}}
  exporting=false;$('export').disabled=false;$('cancel').hidden=true;pg.hidden=true}}
$('cancel').onclick=()=>{cancelFlag=true;if(window.__kbjob&&window.__KB){fetch('/api/cancel',{method:'POST',headers:{'X-Token':window.__KB.token,'Content-Type':'application/json'},body:JSON.stringify({id:window.__kbjob})}).catch(()=>{})}if(ffmpeg){try{ffmpeg.terminate()}catch(e){}ffmpeg=null}setEx('Đang hủy…','warn')};


/* ---------- chuyển video lạ sang H.264 ---------- */
async function convertMedia(m){
 if(exporting)return say('Đang xuất video, đợi xong rồi chuyển nhé.','warn');
 try{say('Đang tải bộ chuyển video (lần đầu khoảng 32 MB)…');const FF=await loadFF();const ext=(/\.[a-z0-9]+$/i.exec(m.name)||['.mp4'])[0].toLowerCase();
  if(m.size>1.2*1024*1024*1024)throw new Error('Tệp lớn quá cho trình duyệt (trên 1,2 GB).');
  const logs=[];const onlg=({message})=>{logs.push(message);if(logs.length>60)logs.shift()};FF.on('log',onlg);
  let sec=0;const onp=({time})=>{if(time>0){sec=time/1e6;say('Đang chuyển “'+m.name+'”… đã xử lý '+fmt(sec)+' giây video (đừng đóng trang).')}};FF.on('progress',onp);
  await FF.writeFile('cv_in'+ext,new Uint8Array(await m.file.arrayBuffer()));
  const code=await FF.exec(['-i','cv_in'+ext,'-map','0:v:0','-map','0:a:0?','-c:v','libx264','-preset','veryfast','-crf','23','-pix_fmt','yuv420p','-vf','scale=trunc(iw/2)*2:trunc(ih/2)*2','-c:a','aac','-b:a','160k','-movflags','+faststart','cv_out.mp4']);
  FF.off('log',onlg);FF.off('progress',onp);
  if(code!==0){const vc=(logs.join(' ').match(/Video: (\w+)/)||[])[1];try{await FF.deleteFile('cv_in'+ext)}catch(e){}throw new Error(vc==='av1'?'Video chuẩn AV1, bộ chuyển trên web chưa đọc được AV1. Ông tải lại bản MP4 H.264 hoặc dùng bản chuyển trên máy Win.':'Bộ chuyển trên web không đọc được video này'+(vc?' (chuẩn '+vc.toUpperCase()+')':'')+'.')}
  const data=await FF.readFile('cv_out.mp4');try{await FF.deleteFile('cv_in'+ext);await FF.deleteFile('cv_out.mp4')}catch(e){}
  const f=new File([data.buffer],m.name.replace(/\.[^.]+$/,'')+'-h264.mp4',{type:'video/mp4'});
  if(m.url)URL.revokeObjectURL(m.url);Object.assign(m,{file:f,size:f.size,url:URL.createObjectURL(f),bad:false,name:f.name,thumbs:null,_lv:null,_lvx:0});await probeMedia(m);prepMedia(m);
  if(m.bad)throw new Error('Đã chuyển nhưng trình duyệt vẫn không phát được.');
  renderBin();renderAll();say('Đã chuyển xong “'+m.name+'”, ông thêm vào dòng thời gian được rồi.','ok')
 }catch(e){say('Lỗi: '+(e.message||e),'bad')}}

/* ---------- lấy giọng, tiếng động từ Kho báu ---------- */
let khoList=null;
const norm=s=>String(s).toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
async function loadKho(){if(khoList)return khoList;const r=await fetch('kho-giong.html');if(!r.ok)throw new Error('Không mở được Kho giọng');const doc=new DOMParser().parseFromString(await r.text(),'text/html');
 khoList=[...doc.querySelectorAll('article')].map(a=>{const au=a.querySelector('audio');if(!au)return null;const src=au.getAttribute('src');const h=a.querySelector('h2,h3');const title=(a.id?a.id+' · ':'')+(h?h.textContent.trim():src);return{src,title,search:norm((a.dataset.search||'')+' '+title),voice:!!a.dataset.audience}}).filter(Boolean);return khoList}
async function renderKho(){const L=$('kholist');try{const all=await loadKho();const ws=norm($('khoq').value).split(/\s+/).filter(Boolean);const hit=all.filter(x=>ws.every(w=>x.search.includes(w)));
 L.innerHTML='<div>'+(hit.length?'Hiện '+Math.min(hit.length,30)+' / '+hit.length+' mẫu (gõ để lọc)':'Không có mẫu khớp.')+'</div>';
 hit.slice(0,30).forEach(x=>{const d=document.createElement('div');d.className='kr';d.innerHTML=`<b>${esc(x.title)}</b> <span class="small">${x.voice?'giọng':'tiếng động'}</span><br><audio controls preload="none" src="${esc(x.src)}"></audio><br>`;
  const b=document.createElement('button');b.type='button';b.className='sm';b.textContent='＋ Thêm vào dòng thời gian';b.onclick=async()=>{b.disabled=true;try{const r=await fetch(x.src);if(!r.ok)throw new Error('không tải được');const blob=await r.blob();const nm=x.title.replace(/[^\p{L}\p{N} ._-]/gu,'').trim().slice(0,60)+'.mp3';const f=new File([blob],nm,{type:'audio/mpeg'});await addFiles([f]);const m=S.media.find(y=>y.name===nm);if(m)addAudio(m)}catch(e){say('Không lấy được mẫu này: '+e.message,'bad')}b.disabled=false};d.appendChild(b);L.appendChild(d)})
 }catch(e){L.textContent='Lỗi: '+e.message}}
$('kho').onclick=()=>{const b=$('khobox');b.hidden=!b.hidden;if(!b.hidden)renderKho()};
$('khoq').oninput=()=>renderKho();

/* ---------- lưu / mở dự án ---------- */
function saveProj(){const p={app:'kho-bau-video',v:1,media:S.media.map(m=>({id:m.id,name:m.name,kind:m.kind,dur:m.dur,w:m.w,h:m.h,size:m.size})),...proj()};
 const b=new Blob([JSON.stringify(p)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='du-an-video.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);say('Đã lưu dự án (chỉ lưu cách dựng, không kèm video). Lần sau mở dự án rồi thêm lại đúng các tệp gốc nhé.','ok')}
async function openProj(f){try{const p=JSON.parse(await f.text());if(p.app!=='kho-bau-video')throw 0;
  S.media.forEach(m=>m.url&&URL.revokeObjectURL(m.url));S.media=p.media.map(m=>({...m,missing:true}));
  S.main=p.main||[];S.texts=p.texts||[];S.overs=p.overs||[];S.audios=p.audios||[];S.ratio=p.ratio||'16:9';S.res=p.res||720;$('ratio').value=S.ratio;$('res').value=String(S.res);S.sel=null;S.t=0;hist=[];hpos=-1;commit();renderBin();renderAll();
  say('Đã mở dự án. Bấm “Thêm video, ảnh, nhạc” và chọn lại đúng các tệp gốc (cùng tên) để nối lại.','ok')}catch(e){say('Tệp này không phải dự án của trang chỉnh sửa video.','bad')}}

/* ---------- gắn sự kiện ---------- */
function renderAll(){renderTL();renderInsp();draw();updTime();upUndo();if(!S.playing)syncMedia()}
$('add').onclick=()=>$('addf').click();
$('addf').onchange=e=>{const l=[...e.target.files];e.target.value='';addFiles(l)};
$('play').onclick=()=>S.playing?pause():play();
$('scrub').oninput=e=>{if(S.playing)pause();setT(e.target.value/1000*total())};
$('split').onclick=split;$('del').onclick=del;$('addtext').onclick=()=>addText(false);$('addsub').onclick=()=>addText(true);
$('srt').onclick=()=>$('srtf').click();
$('srtf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const arr=parseSrt(await f.text());if(!arr.length)return say('Không đọc được dòng phụ đề nào trong tệp này.','bad');
 for(const s of arr){const t=newText(true);t.text=s.text;t.start=s.s;t.dur=s.e-s.s;S.texts.push(t)}commit();renderAll();say('Đã nhập '+arr.length+' dòng phụ đề.','ok')};
$('ratio').onchange=e=>{S.ratio=e.target.value;commit();renderAll()};$('res').onchange=e=>{S.res=+e.target.value;commit()};
$('undo').onclick=undo;$('redo').onclick=redo;$('save').onclick=saveProj;$('open').onclick=()=>$('openf').click();$('openf').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openProj(f)};
$('export').onclick=exportMp4;
$('zoom').oninput=e=>{S.pps=+e.target.value;renderTL()};
let clip=null;
function dupl(){const sl=getSel();if(!sl||!sl.item)return say('Bấm chọn một đoạn trước nhé.','warn');const k=KIND[sl.kind],it=sl.item,c=JSON.parse(JSON.stringify(it));c.id=uid();
 if(sl.kind==='main'){const i=S.main.indexOf(it);c.ttype='none';S.main.splice(i+1,0,c)}
 else{const len=sl.kind==='audio'?auDur(it):it.dur;c.start=it.start+len;S[k].push(c)}
 select(sl.kind,c.id);commit();renderAll();say('Đã nhân đôi.','ok')}
function copyIt(){const sl=getSel();if(!sl||!sl.item)return say('Bấm chọn một đoạn trước nhé.','warn');clip={kind:sl.kind,data:JSON.parse(JSON.stringify(sl.item))};say('Đã sao chép. Bấm Ctrl+V để dán tại thanh đỏ.','ok')}
function pasteIt(){if(!clip)return say('Chưa sao chép gì.','warn');const c=JSON.parse(JSON.stringify(clip.data));c.id=uid();const k=KIND[clip.kind];
 if(clip.kind==='main'){c.ttype='none';const a=activeMain(S.t);const i=a?a.i+1:S.main.length;S.main.splice(i,0,c)}else c.start=S.t;
 if(clip.kind!=='main')S[k].push(c);select(clip.kind,c.id);commit();renderAll();say('Đã dán.','ok')}
function nudge(dx,dy){const sl=getSel();if(!sl||!sl.item)return false;const it=sl.item;if(sl.kind==='main'){it.px=(it.px||0)+dx;it.py=(it.py||0)+dy}else if(sl.kind==='text'||sl.kind==='over'){it.x=clamp(it.x+dx,0,1);it.y=clamp(it.y+dy,0,1)}else return false;renderInspValues();commit();return true}
function resetXf(){const sl=getSel();if(!sl||sl.kind!=='main')return;const it=sl.item;it.px=0;it.py=0;it.sc=1;it.rot=0;commit();renderAll()}
const FR=1/30;
document.addEventListener('keydown',e=>{const tg=e.target;if(tg&&/INPUT|TEXTAREA|SELECT/.test(tg.tagName))return;const ctrl=e.ctrlKey||e.metaKey,k=e.key;
 if(e.code==='Space'){e.preventDefault();S.playing?pause():play()}
 else if(!ctrl&&(k==='s'||k==='S')){split()}
 else if(k==='Delete'||k==='Backspace'){e.preventDefault();del()}
 else if(ctrl&&k.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo()}
 else if(ctrl&&k.toLowerCase()==='y'){e.preventDefault();redo()}
 else if(ctrl&&k.toLowerCase()==='d'){e.preventDefault();dupl()}
 else if(ctrl&&k.toLowerCase()==='c'){e.preventDefault();copyIt()}
 else if(ctrl&&k.toLowerCase()==='v'){e.preventDefault();pasteIt()}
 else if(k==='Escape'){select(null);hideCtx()}
 else if(k==='Home'){e.preventDefault();if(S.playing)pause();setT(0)}
 else if(k==='End'){e.preventDefault();if(S.playing)pause();setT(total())}
 else if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();const dir=k==='ArrowLeft'?-1:1;if(ctrl){nudge(dir*(e.shiftKey?.05:.005),0)}else{if(S.playing)pause();setT(S.t+dir*(e.shiftKey?1:FR))}}
 else if((k==='ArrowUp'||k==='ArrowDown')&&ctrl){e.preventDefault();const dir=k==='ArrowUp'?-1:1;nudge(0,dir*(e.shiftKey?.05:.005))}
 else if(ctrl&&(k==='+'||k==='=')){e.preventDefault();setZoom(S.pps*1.3)}
 else if(ctrl&&k==='-'){e.preventDefault();setZoom(S.pps/1.3)}});
/* menu chuột phải */
const ctx=document.createElement('div');ctx.id='ctx';ctx.hidden=true;document.body.appendChild(ctx);
function hideCtx(){ctx.hidden=true}
function showCtx(x,y,items){ctx.innerHTML='';for(const it of items){if(it==='-'){const h=document.createElement('hr');ctx.appendChild(h);continue}const b=document.createElement('button');b.type='button';b.innerHTML='<span>'+it[0]+'</span><kbd>'+(it[2]||'')+'</kbd>';b.disabled=!!it[3];b.onclick=()=>{hideCtx();it[1]()};ctx.appendChild(b)}
 ctx.hidden=false;const w=ctx.offsetWidth,h=ctx.offsetHeight;ctx.style.left=Math.max(4,Math.min(x,innerWidth-w-4))+'px';ctx.style.top=Math.max(4,Math.min(y,innerHeight-h-4))+'px'}
function itemMenu(){const sl=getSel();const has=!!(sl&&sl.item);const items=[['✂️ Cắt tại thanh đỏ',split,'S'],['⧉ Nhân đôi',dupl,'Ctrl+D',!has],['📋 Sao chép',copyIt,'Ctrl+C',!has],['📥 Dán tại thanh đỏ',pasteIt,'Ctrl+V',!clip],'-'];
 if(has&&sl.kind==='main')items.push(['⤢ Đặt lại vị trí và kích thước',resetXf,''],'-');items.push(['🗑️ Xóa',del,'Delete',!has]);return items}
document.addEventListener('contextmenu',e=>{
 const itEl=e.target.closest&&e.target.closest('.it');
 if(itEl){e.preventDefault();select(itEl.dataset.k,itEl.dataset.id);const rect=tlin.getBoundingClientRect();if(e.clientX>rect.left)S.t=clamp((e.clientX-rect.left)/S.pps,0,total());setT(S.t);showCtx(e.clientX,e.clientY,itemMenu());return}
 if(e.target.closest&&e.target.closest('#frame')){e.preventDefault();const r=frame.getBoundingClientRect(),h=hitTest((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);if(h)select(h[0],h[1].id);else select(null);showCtx(e.clientX,e.clientY,itemMenu())}});
document.addEventListener('pointerdown',e=>{if(!ctx.hidden&&!ctx.contains(e.target))hideCtx()},true);
window.addEventListener('blur',hideCtx);
window.addEventListener('beforeunload',e=>{if(S.main.length||S.texts.length){e.preventDefault();e.returnValue=''}});
window.__ed={convertMedia,S,addFiles,cdur,total,outSize,exportMp4,setT,commit};
commit();renderAll();requestAnimationFrame(loop);
/* ---------- bảng chữ, chuyển cảnh, kéo thả, điều khiển ---------- */
const TPRE=[
 {n:'Tiêu đề lớn',text:'Tiêu đề',size:11,color:'#ffffff',bold:true,outline:true,bg:false,y:.5,css:'font:700 17px system-ui;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000'},
 {n:'Phụ đề',text:'Phụ đề của ông',size:5,color:'#ffffff',bold:true,outline:false,bg:true,bgColor:'#000000',y:.88,css:'font:600 13px system-ui;color:#fff;background:#000b;padding:2px 8px;border-radius:4px'},
 {n:'Chữ vàng',text:'Chữ vàng',size:9,color:'#ffd23f',bold:true,outline:true,bg:false,y:.5,css:'font:800 17px system-ui;color:#ffd23f;text-shadow:0 0 3px #000,0 0 3px #000'},
 {n:'Nền đỏ',text:'Nổi bật',size:7,color:'#ffffff',bold:true,outline:false,bg:true,bgColor:'#d32f2f',y:.5,css:'font:700 15px system-ui;color:#fff;background:#d32f2f;padding:3px 9px;border-radius:4px'},
 {n:'Nền trắng',text:'Ghi chú',size:6,color:'#111111',bold:true,outline:false,bg:true,bgColor:'#ffffff',y:.82,css:'font:700 14px system-ui;color:#111;background:#fff;padding:3px 9px;border-radius:4px'},
 {n:'Xanh biển',text:'Xanh biển',size:9,color:'#4fc3f7',bold:true,outline:true,bg:false,y:.5,css:'font:800 17px system-ui;color:#4fc3f7;text-shadow:0 0 3px #000,0 0 3px #000'},
 {n:'Chữ nhỏ góc dưới',text:'Nguồn: ...',size:3.6,color:'#e6e6e6',bold:false,outline:true,bg:false,y:.94,css:'font:400 12px system-ui;color:#ddd;text-shadow:0 0 2px #000'},
 {n:'Chữ đỏ',text:'Chú ý!',size:10,color:'#ff4d4d',bold:true,outline:true,bg:false,y:.5,css:'font:800 17px system-ui;color:#ff4d4d;text-shadow:0 0 3px #000,0 0 3px #000'}];
(function(){const box=$('textpre');TPRE.forEach(p=>{const b=document.createElement('button');b.type='button';b.innerHTML='<span style="'+p.css+'">'+esc(p.n)+'</span>';b.title='Thêm chữ kiểu “'+p.n+'”';
 b.onclick=()=>{const t=newText(false);const {n,css,...st}=p;Object.assign(t,st);S.texts.push(t);select('text',t.id);commit();renderAll();say('Đã thêm chữ. Sửa nội dung ở khung bên phải.','ok')};box.appendChild(b)})})();
const TRI={none:'⛔',fade:'◐',fadeblack:'⬛',slideleft:'⇦',slideright:'⇨',wipeleft:'▤',circleopen:'◯'};
let lastTr='fade';
function selMain(){const s=getSel();return s&&s.kind==='main'&&s.item?s.item:null}
function updTrn(){const c=selMain(),ok=c&&S.main.indexOf(c)>0;const g=$('trgrid');if(!g)return;g.querySelectorAll('button').forEach(b=>b.classList.toggle('on',!!ok&&(c.ttype||'none')===b.dataset.t));
 $('trnhint').textContent=ok?'Đang chọn đoạn “'+(mid(c.mid)||{}).name+'”. Bấm một kiểu để áp dụng cho chỗ nối với đoạn trước.':'Chọn một đoạn video (không phải đoạn đầu), rồi bấm kiểu chuyển cảnh.'}
(function(){const g=$('trgrid');for(const [k,v] of Object.entries(TR)){const b=document.createElement('button');b.type='button';b.dataset.t=k;b.innerHTML='<b>'+TRI[k]+'</b>'+esc(v.replace(' (không chuyển cảnh)',''));
 b.onclick=()=>{lastTr=k;const c=selMain();if(!c||S.main.indexOf(c)<1)return say('Chọn một đoạn video không phải đoạn đầu rồi bấm kiểu chuyển cảnh nhé.','warn');c.ttype=k;if(!c.tdur)c.tdur=.6;commit();renderAll();say('Đã đặt chuyển cảnh “'+TR[k]+'”.','ok')};g.appendChild(b)}
 $('trall').onclick=()=>{if(S.main.length<2)return say('Cần ít nhất hai đoạn video.','warn');S.main.forEach((c,i)=>{if(i>0){c.ttype=lastTr;if(!c.tdur)c.tdur=.6}});commit();renderAll();say('Đã đặt “'+TR[lastTr]+'” cho mọi chỗ nối.','ok')}})();
// kéo thẻ từ thư viện xuống dòng thời gian
(function(){const tl=$('tlin');
 const rowOf=e=>{const r=e.target.closest('.row');return r?r.dataset.r:null};
 tl.addEventListener('dragover',e=>{const r=e.target.closest('.row');if(!r)return;e.preventDefault();e.dataTransfer.dropEffect='copy';Object.values(rows).forEach(x=>x.classList.toggle('dropok',x===r))});
 tl.addEventListener('dragleave',e=>{if(!e.relatedTarget||!tl.contains(e.relatedTarget))Object.values(rows).forEach(x=>x.classList.remove('dropok'))});
 tl.addEventListener('drop',e=>{Object.values(rows).forEach(x=>x.classList.remove('dropok'));const rk=rowOf(e);if(!rk)return;e.preventDefault();
  const d=e.dataTransfer.getData('text/plain');if(!d.startsWith('kbm:'))return;const m=mid(d.slice(4));if(!m||m.bad||m.missing)return;
  const t=Math.max(0,(e.clientX-tl.getBoundingClientRect().left)/S.pps);
  if(rk==='main'){if(m.kind==='audio')return say('Âm thanh thì kéo xuống dòng Âm thanh nhé.','warn');const st=starts();let idx=0;S.main.forEach((c,i)=>{if(st[i]+cdur(c)/2<t)idx=i+1});addToMain(m,idx)}
  else if(rk==='audio'){if(m.kind!=='audio')return say('Dòng này chỉ nhận nhạc và giọng.','warn');addAudio(m,t)}
  else if(rk==='over'){if(m.kind==='audio')return say('Âm thanh thì kéo xuống dòng Âm thanh nhé.','warn');addOver(m,t)}
  else say('Dòng Chữ thêm ở tab Chữ nhé.','warn')})})();
$('tostart').onclick=()=>{if(S.playing)pause();setT(0)};
$('toend').onclick=()=>{if(S.playing)pause();setT(total())};
const setZoom=v=>{S.pps=clamp(v,4,240);$('zoom').value=S.pps;renderTL()};
$('zin').onclick=()=>setZoom(S.pps*1.3);$('zout').onclick=()=>setZoom(S.pps/1.3);
$('zfit').onclick=()=>{const w=$('tlscroll').clientWidth-40,e=Math.max(1,maxEnd());setZoom(w/e)};
/* ---------- chỉnh nhanh (miễn phí, chạy ngay trong trình duyệt) ---------- */
(function(){
 const qs=$('qstat'),setQ=(t,c)=>{qs.textContent=t;qs.className='small '+(c||'')};

 const clone=(c,o)=>({...c,id:uid(),...o});
 // 1. cắt khoảng lặng
 async function cutSilence(){
  const thr=+$('qthr').value,minSil=+$('qmin').value;const sel=getSel();
  const targets=(sel&&sel.kind==='main'&&sel.item)?[sel.item]:S.main.filter(c=>{const m=mid(c.mid);return m&&m.kind==='video'});
  if(!targets.length)return setQ('Chưa có đoạn video nào trên dòng thời gian.','warn');
  setQ('Đang nghe âm thanh để tìm chỗ lặng…');let made=0,cutS=0,fail=[];
  for(const c of targets){const m=mid(c.mid);if(!m||m.kind!=='video')continue;const lv=await levels(m);if(!lv){fail.push(m.name);continue}
   // đoạn có tiếng trong [in,out]
   const a=Math.floor(c.in/lv.step),b=Math.min(lv.db.length,Math.ceil(c.out/lv.step));const segs=[];let st=-1,lastLoud=-1;
   for(let i=a;i<b;i++){const loud=lv.db[i]>thr;if(loud){if(st<0)st=i;lastLoud=i}else if(st>=0&&(i-lastLoud)*lv.step>=minSil){segs.push([st,lastLoud+1]);st=-1}}
   if(st>=0)segs.push([st,lastLoud+1]);
   if(!segs.length){fail.push(m.name+' (toàn lặng)');continue}
   const pad=.1;const parts=segs.map(([x,y])=>[Math.max(c.in,x*lv.step-pad),Math.min(c.out,y*lv.step+pad)]).filter(p=>p[1]-p[0]>.15);
   // gộp đoạn dính nhau
   const mg=[];for(const p of parts){const l=mg[mg.length-1];if(l&&p[0]<=l[1]+.02)l[1]=Math.max(l[1],p[1]);else mg.push([...p])}
   if(mg.length===1&&mg[0][0]<=c.in+.12&&mg[0][1]>=c.out-.12)continue;
   const oldD=(c.out-c.in)/c.speed;const idx=S.main.indexOf(c);
   const news=mg.map((p,i)=>clone(c,{in:p[0],out:p[1],fadeIn:i===0?c.fadeIn:0,fadeOut:i===mg.length-1?c.fadeOut:0,ttype:i===0?c.ttype:'none'}));
   S.main.splice(idx,1,...news);made+=mg.length;cutS+=oldD-mg.reduce((s,p)=>s+(p[1]-p[0]),0)/c.speed}
  S.sel=null;S.t=Math.min(S.t,total());commit();renderAll();
  if(!made)return setQ(fail.length?'Không đọc được tiếng của: '+fail.join(', ')+'. (Thử nút Chuyển sang MP4 H.264 ở danh sách tệp.)':'Không thấy chỗ lặng nào đủ dài ở mức này. Thử tăng ngưỡng hoặc giảm độ dài tối thiểu.','warn');
  setQ('Xong: cắt bỏ '+cutS.toFixed(1)+' giây lặng, chia thành '+made+' đoạn.'+(fail.length?' Bỏ qua: '+fail.join(', ')+'.':'')+' Bấm Hoàn tác nếu chưa ưng.','ok')}
 // 2. đổi khung
 function reframe(r){S.ratio=r;$('ratio').value=r;S.main.forEach(c=>{const m=mid(c.mid);if(m&&m.kind!=='audio')c.fill=true});
  commit();renderAll();setQ('Đã đổi khung '+r+' và lấp đầy hình (phần thừa hai bên bị cắt). Muốn giữ nguyên hình có viền đen thì chọn từng đoạn và bỏ tích “Lấp đầy khung”.','ok')}
 // 3. cân âm lượng
 async function balance(){
  const vids=S.main.filter(c=>{const m=mid(c.mid);return m&&m.kind==='video'});if(!vids.length)return setQ('Chưa có đoạn video nào.','warn');
  setQ('Đang đo âm lượng từng đoạn…');const rms=[];
  for(const c of vids){const m=mid(c.mid),lv=await levels(m);if(!lv){rms.push(null);continue}
   const a=Math.floor(c.in/lv.step),b=Math.min(lv.db.length,Math.ceil(c.out/lv.step));let s=0,n=0;for(let i=a;i<b;i++){if(lv.db[i]>-50){s+=Math.pow(10,lv.db[i]/10);n++}}rms.push(n?10*Math.log10(s/n):null)}
  const target=-20;let done=0;vids.forEach((c,i)=>{if(rms[i]==null)return;const g=Math.pow(10,(target-rms[i])/20);c.vol=Math.round(Math.max(20,Math.min(200,100*g))/5)*5;done++});
  commit();renderAll();setQ(done?'Đã cân âm lượng '+done+' đoạn về cùng mức (có thể chỉnh lại từng đoạn). Đoạn quá nhỏ hoặc quá to bị giới hạn 20–200%.':'Không đọc được tiếng để đo.',done?'ok':'warn')}
 // 4. nhạc nền
 function fillMusic(){
  const id=$('qmusic').value;const m=mid(id);if(!m)return setQ('Thêm một tệp nhạc vào danh sách tệp trước, rồi chọn ở ô bên cạnh.','warn');
  const T=total();if(!T)return setQ('Chưa có video trên dòng thời gian.','warn');
  const vol=+$('qmvol').value;S.audios=S.audios.filter(a=>!a._auto);const len=m.dur||1;let t=0,n=0;
  while(t<T-.05&&n<200){const d=Math.min(len,T-t);S.audios.push({id:uid(),mid:id,start:t,in:0,out:d,vol,_auto:1});t+=d;n++}
  commit();renderAll();setQ('Đã trải nhạc “'+m.name+'” suốt '+fmt(T)+' ('+n+' đoạn nối nhau), âm lượng '+vol+'%. Nhạc ngắn hơn video thì được lặp lại.','ok')}
 // 5. bỏ ảnh chậm lại / tăng tốc mọi đoạn
 function speedAll(v){S.main.forEach(c=>{const m=mid(c.mid);if(m&&m.kind==='video')c.speed=v});commit();renderAll();setQ('Đã đặt tốc độ '+v+'× cho mọi đoạn video.','ok')}
 $('qsil').onclick=()=>cutSilence().catch(e=>setQ('Lỗi: '+(e.message||e),'bad'));
 $('qv').onclick=()=>reframe('9:16');$('qh').onclick=()=>reframe('16:9');
 $('qbal').onclick=()=>balance().catch(e=>setQ('Lỗi: '+(e.message||e),'bad'));
 $('qmus').onclick=fillMusic;$('qs125').onclick=()=>speedAll(1.25);$('qs1').onclick=()=>speedAll(1);
 window.__fillMusicList=()=>{const sel=$('qmusic'),cur=sel.value;sel.innerHTML=S.media.filter(m=>m.kind==='audio'&&!m.bad&&!m.missing).map(m=>`<option value="${m.id}">${esc(m.name)}</option>`).join('')||'<option value="">(chưa có nhạc)</option>';if(cur)sel.value=cur};
})();
})();
(function(){const LOCAL='http://127.0.0.1:8765/',PAGE=LOCAL+'chinh-sua-video.html',b=document.getElementById('localbtn');if(!b)return;
const alive=()=>fetch(LOCAL+'__recent',{mode:'no-cors',cache:'no-store'}).then(()=>true,()=>false);
b.onclick=async()=>{const w=window.open('about:blank','_blank'),st=document.getElementById('localst');
 const go=()=>{st.textContent=' ✅ Đã mở.';if(w)w.location=PAGE;else location.href=PAGE};
 if(await alive()){go();return}
 st.textContent=' Đang bật công cụ trên máy… (tối đa 1 phút)';
 try{const a=document.createElement('a');a.href='khobau-tai-video://open';a.style.display='none';document.body.appendChild(a);a.click();a.remove()}catch(e){}
 const t0=Date.now();while(Date.now()-t0<60000){await new Promise(r=>setTimeout(r,1000));if(await alive()){go();return}}
 if(w)w.close();st.innerHTML=' ❌ Chưa bật được. Ông bấm đúp <b>Mo-Tai-Video.bat</b> trong thư mục Tai-Video-Kho-Bau, rồi bấm lại nút này.'};
})();
