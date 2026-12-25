'use strict';
/* Nghe đọc văn khấn. Câu mẫu có sẵn giọng thì phát ngay; câu riêng (tên, địa chỉ, bài tự viết) thì bộ đọc tạo trên máy, tạo trước lúc đang phát câu đầu. */
/* tên, giới, miền, thư mục giọng. Giọng ngoài ND_GCO có thể đã được thu thêm trên web: hỏi thẻ "xong" khi người dùng chọn */
const GIONG=[['Thiền Tâm Đức','nam','b'],['Thiện Minh','nam','b'],['Minh Đức','nam','b'],['Hải Đăng','nam','b'],['Xuân Vĩnh','nam','b'],['Phạm Tuyên','nam','b'],['Thanh Bình','nam','b'],['Quốc Tuấn','nam','b'],['Adam bựa','nam','b'],['Quang Sơn','nam','t'],['Thái Sơn','nam','n'],['Minh Triết','nam','n'],['Đức Trí','nam','n'],['Adam','nam','n'],
 ['Mai Anh','nu','b'],['Ngọc Huyền','nu','b'],['Ngọc Linh','nu','b'],['Đoan Trang','nu','b'],['Quỳnh Anh','nu','b'],['Trúc Ly','nu','b'],['Ngọc Trân','nu','t'],['Thùy Dung','nu','n'],['Thục Đoan','nu','n'],['Mỹ Duyên','nu','n'],['Kim Thanh','nu','n']].map(x=>[...x,{'Thiền Tâm Đức':'tamduc'}[x[0]]||x[0].normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/ /g,'').toLowerCase()]);
const khoaCau=t=>bam(t).toString(36)+bam('x',t).toString(36);
const NGHE=(()=>{
 const TEP=location.protocol==='file:',GOCG=TEP?'https://cuongnx01.github.io/kho-bau/lich/':'',KHO='khan-1',CO=new Set(ND_GIONG.split(' ')),am=new Audio(),nho=new Map(),cho=new Map();
 const sanS=new Set(ND_GCO),hoiS=new Set();let ds=null,ui=null,lay=null,bai=null,i=-1,phien=0,dang=false,dungTam=false,hen=0,bo='',tienBo=-1,loiBo_='',w=null,viecW=null,hangW=[],sanG2p=null;
 /* giọng đang chọn: có tên thì theo tên, không thì giọng đầu đã thu của miền và giới đang chọn */
 const chon=()=>{const g=(D.nghe||(D.nghe={gt:'nam',ten:'',toc:1})),m=MIEN[g.mien]?g.mien:mienNay(),c=GIONG.filter(x=>x[1]===g.gt&&x[2]===m);return c.find(x=>x[0]===g.ten)||c.find(x=>sanS.has(x[3]))||c[0]};
 /* giọng chưa có trong bản này: hỏi web xem đã thu xong chưa */
 function hoiSan(v){if(sanS.has(v[3])||hoiS.has(v[3]))return;hoiS.add(v[3]);const K=v[3]+'/xong',xong=ok=>{hoiS.delete(v[3]);if(ok){sanS.add(v[3]);D.nghe.them=[...new Set([...(D.nghe.them||[]),v[3]])];luu()}else chuaS.add(v[3]);if(ui&&ui.g.isConnected&&!dang)veUi()};doi(K)[0].then(()=>xong(true),()=>xong(false));if(MAY)MAY.layGiong?MAY.layGiong(v[3],'xong'):nhan(K,'');else tepWeb(`${GOCG}giong/${v[3]}/xong.mp3`,1).then(b=>nhan(K,URL.createObjectURL(b)),()=>nhan(K,''))}
 const chuaS=new Set();
 /* bộ đọc: 'co' đã tải, 'chua', 'khong' máy không chạy được */
 async function xemBo(){try{if(MAY)bo=MAY.boDoc?MAY.boDoc():'khong';else if(TEP||!window.Worker||!window.caches||!window.DecompressionStream)bo='khong';else bo=(await (await caches.open('giong-v3-2')).keys()).filter(r=>!/part-/.test(r.url)).length>=8?'co':'chua'}catch(e){bo='khong'}}
 /* ---- lấy tiếng của một câu ---- */
 const nhan=(k,url)=>{const c=cho.get(k);if(url)nho.set(k,url);if(c){cho.delete(k);url?c.ok(url):c.no(new Error('tep'))}};
 const doi=k=>{let c=cho.get(k);if(!c){c={};c.p=new Promise((ok,no)=>{c.ok=ok;c.no=no});c.p.catch(()=>{});cho.set(k,c);return [c.p,true]}return [c.p,false]};
 const tepWeb=async(u,lan=3)=>{let kho=null;try{kho=await caches.open(KHO);const r=await kho.match(u);if(r)return r.blob()}catch(e){}for(let n=1;;n++){try{const r=await fetch(u);if(!r.ok)throw 0;if(kho)kho.put(u,r.clone()).catch(()=>{});return await r.blob()}catch(e){if(n>=lan)throw new Error('mang');await new Promise(x=>setTimeout(x,n*700))}}};
 const blobU=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('tep');return URL.createObjectURL(await r.blob())};
 function san(v,ks){ // tải các câu mẫu, trả lời hứa cho từng câu
  const moi=[];ks.forEach(k=>{const K=v[3]+'/'+k;if(nho.has(K))return;const [,m]=doi(K);if(m)moi.push(k)});if(!moi.length)return;
  if(MAY){MAY.layGiong(v[3],moi.join(' '));return}
  let n=0;const chay=async()=>{while(n<moi.length){const k=moi[n++],K=v[3]+'/'+k;try{nhan(K,URL.createObjectURL(await tepWeb(`${GOCG}giong/${v[3]}/${k}.mp3`)))}catch(e){nhan(K,'')}}};for(let q=0;q<5;q++)chay()}
 function veTep(thu,k,ok){const K=thu+'/'+k;if(!ok)return nhan(K,'');blobU(`giong/${thu}/${k}.${thu==='tao'?'wav':'mp3'}`).then(u=>nhan(K,u),()=>nhan(K,''))}
 /* tạo câu riêng */
 const khoaTao=(v,t)=>khoaCau(v[0]+'|'+t);
 function tho(){if(w)return w;w=new Worker('../tts/v3worker.js');w.onmessage=e=>{const d=e.data;if(d.loading!=null){tienBo=d.loading;if(bo!=='co')veUi()}else if(d.loaded){bo='co';tienBo=-1;veUi()}else if(d.blob&&viecW){const x=viecW;viecW=null;caches.open(KHO).then(c=>c.put('https://khan.cache/'+x.k,new Response(d.blob))).catch(()=>{});nhan('tao/'+x.k,URL.createObjectURL(d.blob));tiepW()}else if(d.error){const x=viecW;viecW=null;w.terminate();w=null;if(tienBo>=0||bo!=='co'){tienBo=-1;loiBo_='Tải bộ đọc bị ngắt. Bấm tải lại, phần đã tải được giữ.';veUi()}if(x)nhan('tao/'+x.k,'');tiepW()}};w.onerror=()=>w&&w.onmessage({data:{error:'x'}});return w}
 function tiepW(){if(viecW||!hangW.length)return;viecW=hangW.shift();tho().postMessage({text:viecW.t,speed:1,voice:viecW.v})}
 async function g2p(){if(!sanG2p)sanG2p=(async()=>{const l=async f=>{const r=await fetch('giong/bo/'+f);if(!r.ok)throw new Error(f);return r.arrayBuffer()},x=new WebAssembly.Instance(await WebAssembly.compile(await l('g2p.wasm')),{}).exports,put=b=>{const p=x.wasm_alloc(b.length);new Uint8Array(x.memory.buffer,p,b.length).set(b);return p},cs=s=>put(new TextEncoder().encode(s+'\0')),dic=new Uint8Array(await l('g2pdict'));x.wasm_set_dict(put(dic),dic.length);const h=x.sea_g2p_open(cs('x'));if(!h)throw new Error('dict');
   return t=>{const r=x.sea_g2p_phonemize(h,cs(t.replace(/\0/g,'')),1),u=new Uint8Array(x.memory.buffer);let e=r;while(u[e])e++;const s=new TextDecoder().decode(u.slice(r,e));x.sea_g2p_string_free(r);return s}})().catch(e=>{sanG2p=null;throw e});return sanG2p}
 async function tao1(v,t,truoc){const k=khoaTao(v,t),K='tao/'+k;if(nho.has(K))return;const [,moi]=doi(K);if(!moi)return;
  if(MAY){try{if(MAY.coTao(k)){veTep('tao',k,true);return}MAY.docCau(k,v[0],(await g2p())(t))}catch(e){nhan(K,'')}return}
  try{const r=await (await caches.open(KHO)).match('https://khan.cache/'+k);if(r)return nhan(K,URL.createObjectURL(await r.blob()))}catch(e){}hangW.push({k,t,v:v[0]});tiepW()}
 /* ---- lập danh sách phát ---- */
 function lap(){const v=chon(),o=[];let bo_=0;lay().forEach((c,s)=>{const m=c.g&&c.g.every(t=>CO.has(khoaCau(t)))?c.g:[c.t];m.forEach((t,n)=>{const h=khoaCau(t),co=sanS.has(v[3])&&CO.has(h);if(!co&&bo!=='co'){bo_++;return}o.push({s,t,K:co?v[3]+'/'+h:'tao/'+khoaTao(v,t),h,co,nghi:m.length>1&&n<m.length-1?40:380})})});return {v,o,bo:bo_}}
 const lam=()=>{san(ds.v,ds.o.filter(x=>x.co).map(x=>x.h));ds.o.filter(x=>!x.co).forEach(x=>tao1(ds.v,x.t))};
 function dung(giu){phien++;clearTimeout(hen);am.onended=am.onerror=null;am.pause();dang=false;dungTam=!!giu;hangW=hangW.filter(x=>{cho.delete('tao/'+x.k);return false});if(!giu){i=-1;ds=null}if(MAY&&MAY.giuSang)MAY.giuSang(false);toSang(-1);veUi()}
 function toSang(s){if(!bai)return;bai.querySelectorAll('.dangdoc').forEach(e=>e.classList.remove('dangdoc'));const e=s>=0&&bai.querySelector(`[data-i="${s}"]`);if(e){e.classList.add('dangdoc');const r=e.getBoundingClientRect(),m=$('main').getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight*1.4&&(r.bottom>m.bottom-20||r.top<m.top+20))e.scrollIntoView({block:'center',behavior:'smooth'})}}
 async function phat(){const p=phien,c=ds&&ds.o[i];if(!c){const het=ds&&i>=ds.o.length;dung();if(het)trangThai('Đã đọc xong.');return}
  let u=nho.get(c.K);if(!u){trangThai(c.co?'Đang lấy giọng…':'Đang tạo giọng cho câu này…');try{u=await doi(c.K)[0]}catch(e){if(p!==phien)return;dung(true);i=Math.max(0,i);trangThai(c.co?'Chưa lấy được giọng. Kiểm tra mạng rồi bấm nghe lại.':'Máy chưa tạo được câu này. Bấm nghe để thử lại.');return}if(p!==phien)return}
  am.src=u;am.preservesPitch=true;am.playbackRate=D.nghe.toc||1;am.onended=()=>{if(p!==phien)return;i++;hen=setTimeout(()=>p===phien&&phat(),c.nghi/(D.nghe.toc||1))};am.onerror=()=>{if(p===phien){nho.delete(c.K);dung(true);trangThai('Chưa phát được câu này. Bấm nghe để thử lại.')}};
  try{await am.play()}catch(e){if(p===phien&&e.name!=='AbortError'){dung(true);trangThai('Bấm nghe thêm lần nữa để phát.')}return}if(p!==phien)return;am.playbackRate=D.nghe.toc||1;toSang(c.s);trangThai('Đang đọc');veUi()}
 const IM='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
 function bat(){if(dang){dung(true);trangThai('Đang tạm dừng.');return}
  const tiep=dungTam&&ds;if(!tiep){ds=lap();i=0}if(!ds.o.length){ds=null;return bao('Cần tải bộ đọc để nghe bài này.')}
  if(!MAY){am.src=IM;am.play().catch(()=>{})}   // mở khóa âm thanh trên iPhone
  phien++;dang=true;dungTam=false;if(MAY&&MAY.giuSang)MAY.giuSang(true);ds.o.slice(i).forEach(x=>{});lam();veUi();phat()}
 /* ---- giao diện ---- */
 let tt='';const trangThai=t=>{tt=t;if(ui)ui.tt.textContent=t};
 const HN={phat:'M7 4.500v15l12.500-7.500z',dung:'M7 5h3.600v14H7zM13.400 5H17v14h-3.600z'};
 function veUi(){if(!ui||!ui.g.isConnected&&!ui.moi)return;const v=chon(),q=ds||lap(),n=q.o.length,sv=sanS.has(v[3]);if(!sv&&!chuaS.has(v[3]))hoiSan(v);
  ui.nut.replaceChildren(HV.dom(`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${dang?HN.dung:HN.phat}"/></svg>`));ui.nut.setAttribute('aria-label',dang?'Tạm dừng':'Nghe đọc');ui.nut.style.opacity=n?1:.45;
  ui.ten.textContent=`Giọng ${v[0]}, ${v[1]} ${mienT(v[2])}`;ui.thanh.style.width=(ds&&n?Math.round((i+(dang?.5:0))/n*100):0)+'%';if(!tt&&!dang)ui.tt.textContent='Bấm nút để nghe cả bài.';
  const o=[];if(tienBo>=0)o.push(tao('div',{class:'bao'},tao('b',{},`Đang tải bộ đọc: ${tienBo}%`),tao('div',{class:'thanh',style:'background:var(--giay)'},tao('i',{style:`width:${tienBo}%`})),tao('p',{class:'nhat',style:'margin:8px 0 0'},'Giữ app mở tới khi xong. Chỉ tải một lần.')));
  else if(!sv&&hoiS.has(v[3]))o.push(tao('p',{class:'nhat',style:'margin:12px 0 0'},'Đang lấy giọng này…'));
  else if(!sv&&bo!=='co')o.push(tao('div',{class:'bao'},tao('p',{style:'margin:0'},`Giọng ${v[0]} chưa lấy được. Có thể giọng đang được thu thêm hoặc máy chưa có mạng.`),tao('button',{class:'nut phu',style:'background:var(--giay);margin-top:10px',onclick:()=>{chuaS.delete(v[3]);veUi()}},'Thử lại')));
  else if(q.bo&&bo==='chua')o.push(tao('div',{class:'bao'},tao('p',{style:'margin:0 0 10px'},n?'Đang đọc bài mẫu, chưa đọc tên và địa chỉ. Muốn đọc đủ thì tải bộ đọc một lần, khoảng 150 MB.':'Bài này là lời riêng nên cần bộ đọc. Tải một lần, khoảng 150 MB, sau đó dùng không cần mạng.'),loiBo_?tao('p',{class:'loi'},loiBo_):null,tao('button',{class:'nut phu',style:'background:var(--giay)',onclick:taiBoDoc},'Tải bộ đọc')));
  else if(q.bo&&bo==='khong')o.push(tao('p',{class:'nhat',style:'margin:12px 0 0'},n?'Máy này chỉ nghe được bài mẫu, chưa đọc được tên và địa chỉ riêng.':TEP?'Bản này chưa đọc được lời tự viết. Dùng app trên điện thoại hoặc mở trên web Kho báu.':'Máy này chưa đọc được lời tự viết.'));
  ui.them.replaceChildren(...o)}
 function taiBoDoc(){loiBo_='';tienBo=0;veUi();if(MAY)MAY.taiBo();else tho().postMessage({preload:true})}
 function khung(f,b){((D.nghe||{}).them||[]).forEach(x=>sanS.add(x));dung();lay=f;bai=b;tt='';const g=D.nghe||(chon(),D.nghe),doiG=()=>{luu();dung();tt='';ve()},than=tao('div',{class:'khoi nghe'});
  function ve(){const v=chon(),nut=tao('button',{class:'nutnghe',onclick:bat}),ten=tao('b',{}),t=tao('span',{class:'nhat',role:'status'}),th=tao('i',{}),them=tao('div',{}),s=tao('select',{'aria-label':'Chọn giọng đọc',onchange:()=>{g.ten=s.value;doiG()}},GIONG.filter(z=>z[1]===g.gt&&z[2]===v[2]).map(z=>tao('option',{value:z[0],selected:z===v},z[0])));
   than.replaceChildren(tao('h2',{},'Nghe đọc văn khấn'),tao('div',{class:'tabs',role:'group','aria-label':'Giọng nam hay nữ',style:'background:var(--diu);margin:0 0 12px'},[['nam','Giọng nam'],['nu','Giọng nữ']].map(([k,x])=>tao('button',{'aria-pressed':String(k===g.gt),onclick:()=>{g.gt=k;g.ten='';doiG()}},x))),tao('div',{class:'tabs',role:'group','aria-label':'Giọng miền nào',style:'background:var(--diu);margin:0 0 12px'},Object.keys(MIEN).map(k=>tao('button',{'aria-pressed':String(k===v[2]),onclick:()=>{g.mien=k;g.ten='';doiG()}},MIEN[k]))),s,tao('div',{class:'play',style:'margin-top:14px'},nut,tao('div',{},ten,t,tao('div',{class:'thanh'},th))),
    tao('div',{class:'tabs',role:'group','aria-label':'Tốc độ đọc',style:'background:var(--diu);margin:14px 0 0'},[[.88,'Chậm'],[1,'Vừa'],[1.12,'Nhanh']].map(([k,x])=>tao('button',{'aria-pressed':String((g.toc||1)===k),onclick:e=>{g.toc=k;luu();am.playbackRate=k;[...e.currentTarget.parentNode.children].forEach(z=>z.setAttribute('aria-pressed',String(z===e.currentTarget)))}},x))),them);
   ui={g:than,nut,ten,tt:t,thanh:th,them,moi:true};veUi();ui.moi=false}
  ve();xemBo().then(()=>{if(than.isConnected&&!dang)ve()});return than}
 return {khung,dung:()=>{if(ds||dang)dung()},doi:()=>{if(dang||ds)dung();tt='';veUi()},veTep,tienBo:n=>{tienBo=n;veUi()},xongBo:()=>{tienBo=-1;bo='co';sanG2p=null;const g=ui&&ui.g;if(g&&g.isConnected&&!dang)veKhan();else veUi()},loiBo:t=>{tienBo=-1;loiBo_=t;veUi()},_xem:()=>({ds,i,dang,bo,tt}),_lap:()=>lap()}})();
