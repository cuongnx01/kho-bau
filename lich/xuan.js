'use strict';
/* Làm hộ đầu xuân: dọn nhà, tiễn ông Táo, giao thừa, xông nhà, mừng tuổi, trả lời họ hàng, xin quẻ, xin chữ.
   Bước 1 chọn, bước 2 lời rồi tên rồi giọng, bước 3 diễn. Lời ở ND_VUI, cảnh và kịch bản ở đây */
const laXuan=k=>XUAN.includes(k);
/* kiểu trong app → phong thái gửi cho máy viết */
const KIEUAI={trang:'trang',que:'that',vui:'hai',hai:'hai',tho:'tho',that:'that',nhac:'trang',bung:'hai',lang:'that',ngoan:'ngoan',trietly:'trietly',chanh:'chanh',nghiem:'trang',ngot:'ngot',meo:'chanh',goi:'hai',bat:'hai',het:'hai',nhe:'ngot',vua:'hai',sau:'chanh',diu:'ngot',thang:'that',nho:'that',to:'hai',nin:'that'};
const cauV=t=>String(t||'').split(/\n+/).flatMap(p=>tachCau(p)).filter(x=>/[\p{L}\d]/u.test(x)).map(t=>({t,r:1}));

/* ==== Bước lời dùng chung cho mục đầu xuân và mục vui ==== */
const TIEULOI={donnha:'Lời nói lúc dọn',tientao:'Bản báo cáo gửi ông Táo',giaothua:'Lời đón giao thừa',xongnha:'Lời chúc xông nhà',mungtuoi:'Lời mừng tuổi',trahoi:'Câu trả lời',xinque:'Lời khấn xin quẻ',khaibut:'Lời nguyện đầu năm'};
const GOIY={tientao:'Kể với ông Táo chuyện nhà mình năm qua: vui gì, buồn gì, muốn xin gì.\nVí dụ: Năm nay xây được bếp mới, con trai biết đi, vợ chồng còn hay cãi nhau vì tiền điện.',xongnha:'Viết lời chúc của bạn.',mungtuoi:'Viết lời mừng tuổi của bạn.',donnha:'Viết câu bạn muốn nói lúc dọn nhà.',giaothua:'Viết lời bạn muốn nói lúc giao thừa.',xinque:'Viết lời khấn của bạn.',khaibut:'Viết điều mong ước đầu năm. App đọc sau khi viết xong.'};
/* ô tên ở bước lời: [nhãn, ví dụ] */
const TENV={khaibut:null,donnha:null,tientao:['Nhà ai','Cường'],giaothua:null,xongnha:['Tên gia chủ','Bác Hùng'],mungtuoi:['Tên người nhận','Cô Lan'],trahoi:null,xinque:null,xinchu:['Tặng ai','Bố mẹ'],doino:['Tên người nợ','Tuấn'],xagian:null,doiho:['Gửi ai','Hương'],doho:['Gửi ai','Hương'],totinh:['Gửi ai','Hương'],thido:['Cầu cho ai','Bé Na'],xinnghi:null,khocho:null};
const KYV={khaibut:1,mungtuoi:1,doho:1,totinh:1,thido:1,xinnghi:1,xinque:1,tientao:1,giaothua:1};
const loiNghe=(k,h)=>loiVui(k,h).filter(z=>!z.an&&!z.g&&!z.dem).map(z=>({t:z.t,r:z.r}));
function buocLoiV(){const h=H(),k=lamV,N=ND_VUI[k],x=laXuan(k),bai=tao('div',{class:'bai'+(D.chuto?' to_':'')}),veB=()=>bai.replaceChildren(...loiNghe(k,h).map(z=>tao('p',{},z.t))),doi=()=>{veB();NGHE.doi()},kt=N.kieu&&(N.kieu.find(z=>z[0]===h.kieu)||N.kieu[0]);veB();
 const o=tao('div',{class:'khoi'},tao('h2',{},TIEULOI[k]||'Lời sẽ nói'),tao('div',{class:'tabs',style:'background:var(--diu);margin:0 0 12px'},[[false,'Lời mẫu'],[true,'Tự viết']].map(([v,t])=>tao('button',{'aria-pressed':String(v===!!h.tu),onclick:()=>{h.tu=v;veG()}},t))));
 if(h.tu){const e=tao('textarea',{class:'vietkhan',rows:6,maxlength:900,'aria-label':'Lời của bạn',placeholder:GOIY[k]||'Viết lời của bạn ở đây.'});e.value=h.loi;e.oninput=()=>{h.loi=e.value;NGHE.doi()};o.append(e);
  if(N.kieu&&k!=='xinchu'&&k!=='khaibut')o.append(tao('p',{style:'margin:12px 0 8px;font-weight:600'},'Kiểu viết lại'),oChon(N.kieu,h.kieu,v=>h.kieu=v,'Kiểu viết lại'));
  o.append(nutAi(h,{muc:k==='tientao'?'Báo cáo gửi ông Táo chầu trời':N.ten.replace(/ hộ$/,''),kieu:KIEUAI[h.kieu]||'that',nut:kt?`Viết lại theo kiểu ${kt[1].toLowerCase()}`:'Viết lại cho hay'}),tao('p',{class:'nhat',style:'margin:10px 0 0'},'Không bấm viết lại thì app đọc đúng lời bạn viết.'))}
 else o.append(bai,tao('div',{class:'hang',style:'margin-top:12px'},soBan(k,h)>1?tao('button',{class:'nut phu',onclick:()=>{h.lan++;veG()}},'Lời khác'):null,tao('button',{class:'nut phu',onclick:()=>{h.loi=loiNghe(k,h).map(z=>z.t).join('\n');h.tu=true;h.gocV='';veG()}},'Sửa lời này')));
 const r=[o],T=TENV[k];if(T||KYV[k]){const c=[];if(T){const z=oTen(T[0]+', bỏ trống cũng được',h.nguoi,T[1],v=>{h.nguoi=v;doi()});c.push(z)}if(KYV[k]){const m=oMinh(),i=m.querySelector('input'),f=i.oninput;m.querySelector('span').textContent='Tên của bạn, bỏ trống cũng được';i.oninput=()=>{f();doi()};c.push(m)}r.push(khoiL('Tên',...c))}
 r.push(NGHE.khung(()=>loiNghe(k,h),h.tu?null:bai,x?{}:{ds:GIONGV,giong:h.giong,dat:g=>h.giong=g}),tiepL(NUTV[k],()=>{if(h.dangV)return bao('Chờ viết lại xong đã nhé.');if(h.tu){if(!/\p{L}/u.test(h.loi))return bao('Viết lời của bạn trước đã, hoặc chọn Lời mẫu.');if(lo(h.loi))return}toiLam(2)}));return r}
/* số bản lời mẫu để đổi */
const soBan=(k,h)=>{const c=ND_VUI[k].c;if(k==='xinque')return 2;if(k==='khaibut')return 3;if(k==='trahoi')return 1;const x=c[h.kieu]||c[h.ai];return Array.isArray(x)&&Array.isArray(x[0])?x.length:1};

/* ==== Sân khấu: kịch bản chạy từng bước, bỏ qua được, rời đi là dừng ==== */
const DUNGLAI={};
function sanKhau(k,h,o,svg,kich){const canh=tao('div',{class:'lecanh lam vui x-'+k,'data-pha':''},HV.dom(svg)),loi=tao('p',{class:'loile','aria-live':'polite'},o.moi||'Mọi thứ đã sẵn sàng.'),duoi=tao('div',{}),P=phien_,c={k,h,o,canh,loi,duoi,bo:false};let tam=null,macDinh=null;
 c.con=()=>P===phien_&&canh.isConnected;const xet=()=>{if(!c.con())throw DUNGLAI};c.xet=xet;
 c.nghi=async ms=>{if(c.bo)return;await new Promise(r=>{tam=r;henLam=setTimeout(r,ms)});tam=null;xet()};
 c.truoc=ds=>ds.forEach(z=>NGHE.clip(z.t,!!z.r,z.gi||h.giong||undefined));
 /* nói một câu: hiện chữ, đọc, chờ đọc xong */
 c.noi=async z=>{if(c.bo)return;if(typeof z==='string')z={t:z};loi.textContent=z.t;const u=await NGHE.clip(z.t,!!z.r,z.gi||h.giong||undefined);xet();if(c.bo)return;let d=0;if(u)try{d=await MO.phat(u)}catch(e){/* không có tiếng thì chữ vẫn chạy */}xet();await c.nghi(d?d*1e3+240:Math.max(1700,z.t.length*62))};
 c.doi=s=>{canh.replaceChildren(HV.dom(s));QUAY.doiCanh(canh)};
 c.tim=s=>canh.querySelector(s);
 /* chạy hình: f nhận 0 tới 1 */
 c.chay=(ms,f)=>new Promise((ok,no)=>{if(c.bo){f(1);return ok()}const t0=performance.now(),b=()=>{if(!c.con())return no(DUNGLAI);const t=c.bo?1:Math.min(1,(performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(b):ok()};b()});
 const nutBo=()=>tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{c.bo=true;MO.dung();if(tam)tam();if(macDinh)macDinh()}},'Bỏ qua');
 c.nutDuoi=(...x)=>duoi.replaceChildren(...x.filter(Boolean),nutBo());
 /* chờ người dùng chọn một nút */
 c.hoi=ds=>new Promise((ok,no)=>{if(c.bo)return ok(0);const xong=i=>{macDinh=null;c.nutDuoi();c.con()?ok(i):no(DUNGLAI)};macDinh=()=>xong(0);c.nutDuoi(tao('div',{class:'dapan'},ds.map((t,i)=>tao('button',{class:'nut phu',onclick:()=>xong(i)},t))))});
 /* chờ chạm vào cảnh n lần; lâu quá thì tự chạy tiếp */
 c.cham=(n,f,o_={})=>new Promise((ok,no)=>{if(c.bo)return ok(0);let so=0,het=0,cuoi=0;const xong=()=>{if(het)return;het=1;clearTimeout(henLam);canh.onclick=null;canh.style.cursor='';macDinh=null;removeEventListener('devicemotion',lac);c.con()?ok(so):no(DUNGLAI)},mot=()=>{if(het||!c.con())return;const t=performance.now();if(t-cuoi<(o_.nghi||260))return;cuoi=t;so++;f(so);if(navigator.vibrate)try{navigator.vibrate(18)}catch(e){}if(so>=n)setTimeout(xong,o_.sau||350)},lac=e=>{const a=e.accelerationIncludingGravity;if(a&&Math.hypot(a.x||0,a.y||0,a.z||0)>19)mot()};macDinh=xong;canh.onclick=mot;canh.style.cursor='pointer';if(o_.lac)try{addEventListener('devicemotion',lac)}catch(e){}
   const tuChay=()=>{if(het)return;if(!c.con())return xong();mot();henLam=setTimeout(tuChay,o_.nghi?o_.nghi+120:700)};henLam=setTimeout(tuChay,o_.cho||9000)});
 async function bat(){MO.moKhoa();QUAY.bat({ten:ND_VUI[k].ten,canh,lay:()=>loi.textContent});h.pha='doc';dauTrang();c.nutDuoi();try{await kich(c);xet();clearTimeout(henLam);MO.dung();h.pha='xong';canh.dataset.pha='ket';canh.onclick=null;setTimeout(()=>{if(c.con())TDONG.nen([])},2500);ketVui(k,h,{canh,loi,duoi},o)}catch(e){if(e!==DUNGLAI){console.error(e);if(c.con()){MO.dung();h.pha='xong';ketVui(k,h,{canh,loi,duoi},o)}}}}
 duoi.append(tao('button',{class:'nut',onclick:bat},o.nut||NUTV[k]));c.bat=bat;return [canh,loi,duoi]}

/* ---- Người cử động được: đủ khung đi, bê, quét, lau ---- */
const NGUOIX=(()=>{const co=(m,d)=>!!A3SO.ng[m+'_'+d];
 /* tất cả khung nằm chồng nhau, mỗi lúc hiện một khung */
 const ve=(id,ds,m=NGUOIVE.toi())=>`<g class="nvx" id="${id}"><ellipse cx="0" cy="-3" rx="22" ry="6" fill="#1a0a05" opacity=".28"/>${ds.filter(d=>co(m,d)).map((d,i)=>`<g data-f="${d}" opacity="${i?0:1}">${NGUOIVE.h(m+'_'+d,0,0,68)}</g>`).join('')}</g>`;
 /* y sàn càng thấp thì người càng gần, càng to */
 const cao=y=>1.28+Math.max(0,y-340)*.0052;
 function dieu(c,id,x,y){const g=c.tim('#'+id),o={x,y,lat:1,f:''};o.dat=()=>{const k=cao(o.y);g.setAttribute('transform',`translate(${o.x.toFixed(1)} ${o.y.toFixed(1)}) scale(${(o.lat*k).toFixed(3)} ${k.toFixed(3)})`)};o.khung=f=>{if(o.f===f)return;const n=g.querySelector(`[data-f="${f}"]`);if(!n)return;g.querySelectorAll('[data-f]').forEach(z=>z.setAttribute('opacity',z===n?1:0));o.f=f};
  /* đi tới (x,y): chân bước đúng nhịp đường đi */
  o.di=async(x2,y2,kieu='b',nhanh=1)=>{const x1=o.x,y1=o.y,d=Math.hypot(x2-x1,(y2-y1)*1.6),ms=Math.max(500,d*11/nhanh);if(Math.abs(x2-x1)>2)o.lat=x2>=x1?1:-1;TDONG.keu('buoc',{dai:Math.min(6,ms/1e3),to:.75});await c.chay(ms,t=>{o.x=x1+(x2-x1)*t;o.y=y1+(y2-y1)*t;o.khung(kieu+Math.floor(d*t/17/cao(o.y))%4);o.dat()})};
  o.dat();return o}
 return {ve,dieu,cao,co}})();

/* ==== Kịch bản từng mục ==== */
const bongX=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r*.2}" fill="#1a0a05" opacity=".24"/>`,khungX=(t,s,them='')=>`<svg class="vui_" viewBox="0 0 360 460" role="img" aria-label="${t}">${s}</svg>`;
const saoL=(n,x0,y0,w,h_)=>[...Array(n)].map((_,i)=>`<path class="lapla" style="--tre:${(i*.17).toFixed(2)}s" transform="translate(${x0+(i*97)%w} ${y0+(i*67)%h_})" d="M0-10 2-2 10 0 2 2 0 10-2 2-10 0-2-2z" fill="#fff4b8"/>`).join('');

/* ---- Dọn nhà ---- */
const DODON=[['sach',118,430,62],['batdia',196,414,58],['goidam',292,428,74],['hopqua',62,418,54]];
const canhDon=(sach=0)=>{const im=A3.im;return khungX('Dọn nhà đón Tết',`${A3.nen('phong_n')}
 <g id="cbui" opacity="${sach?0:1}"><rect width="360" height="460" fill="#6b5a3c" opacity=".20"/><rect x="54" y="108" width="90" height="106" fill="#8b7a58" opacity=".42" id="cban"/><g fill="none" stroke="#f3efe6" stroke-width="1" opacity=".85" id="mang"><path d="M360 0 300 0M360 0 360 62M360 0 316 46M352 0q0 10-8 14t10 12M330 0q2 20-14 30t30 22"/></g></g>
 <g id="rac" ${sach?'opacity="0"':''}>${[...Array(26)].map((_,i)=>`<g class="rx" data-x="${34+(i*61)%296}"><path transform="translate(${34+(i*61)%296} ${372+(i*37)%74}) rotate(${i*47}) scale(${.8+(i%3)*.35})" d="${i%3?'M-5-2 3-4 6 1 1 4-4 3z':'M-6 0q6-6 12 0-6 5-12 0z'}" fill="${['#8a6a44','#b89a6a','#6f8a4a','#c9b48c'][i%4]}"/></g>`).join('')}</g>
 <g id="dodac" ${sach?'opacity="0"':''}>${DODON.map(([k,x,y,s],i)=>`<g class="dox" id="do${i}">${bongX(x,y-2,s*.4)}${im('vat/'+k,x-s/2,y-s*.95,s)}</g>`).join('')}</g>
 <g id="hoat" opacity="${sach?1:0}">${im('tt/'+(mienNay()==='n'?'mai':'dao'),-22,232,150)}${im('le/denlong',16,-6,54)}${im('le/denlong',290,-6,54)}</g><g id="lap" opacity="${sach?1:0}">${saoL(12,40,90,290,300)}</g>
 ${sach?'<g transform="translate(150 440) scale(1.8)">':'<g>'}${NGUOIX.ve('nv',sach?['d0','b0']:['b0','b1','b2','b3','k0','k1','k2','k3','s0','s1','s2','s3','l0','l1','d0'])}</g>`)};
async function kichDon(c){const k=TDONG.keu,ds=loiVui('donnha',c.h);TDONG.nhac('nvui',.42);c.truoc(ds.slice(0,2));const nv=NGUOIX.dieu(c,'nv',-46,432),tat=()=>c.canh.querySelectorAll('.rx:not(.di)');let het=false;
 const quet=async(x1,x2,y,ms)=>{nv.lat=x2>=x1?1:-1;const tam_=[0,1,2,3];k('quet',{dai:ms/1e3,to:.95});await c.chay(ms,t=>{nv.x=x1+(x2-x1)*t;nv.y=y;nv.khung('s'+tam_[Math.floor(t*ms/170)%4]);nv.dat();const mui=nv.x+nv.lat*62;tat().forEach(e=>{const ex=+e.dataset.x;if(nv.lat>0?ex<mui+6&&ex>x1-10:ex>mui-6&&ex<x1+10){e.classList.add('di');e.style.setProperty('--dx',nv.lat*70+'px')}})})};
 const lau=async(x,y,ms,xong)=>{k('lau',{dai:ms/1e3,to:.8});nv.lat=1;await c.chay(ms,t=>{nv.x=x+Math.sin(t*9)*5;nv.y=y;nv.khung('l'+Math.floor(t*ms/230)%2);nv.dat();xong(t)})};
 const lamViec=(async()=>{
  await nv.di(58,436);await quet(58,176,436,2700);await quet(176,268,440,2100);
  await nv.di(120,372,'b',1.25);await lau(112,352,2300,t=>{const e=c.tim('#cban');if(e)e.setAttribute('opacity',(.42*(1-t)).toFixed(2))});
  await nv.di(262,440,'b',1.35);await quet(262,150,440,2300);
  /* gom đồ vào thùng rồi bê ra */
  for(const i of [1,0]){await nv.di(DODON[i][1]+(DODON[i][1]>nv.x?-34:34),DODON[i][2]+6,'b',1.5);const e=c.tim('#do'+i);if(e)e.classList.add('gom');k('giay',{dai:.8,to:.8});await c.nghi(260)}
  await nv.di(398,430,'k',1.25);nv.x=404;for(const i of [2,3]){const e=c.tim('#do'+i);if(i===3&&e)await nv.di(96,424,'b',1.6);else await nv.di(262,436,'b',1.5);if(e)e.classList.add('gom');k('giay',{dai:.7,to:.8})}
  await nv.di(-52,430,'k',1.3);const h=c.tim('#hoat');nv.x=-50;await nv.di(150,440,'b',1.3);nv.khung('d0');nv.lat=1;nv.dat();
  await c.chay(900,t=>{const b=c.tim('#cbui');if(b)b.setAttribute('opacity',1-t);if(h)h.setAttribute('opacity',t)});tat().forEach(e=>e.classList.add('di'));c.tim('#lap').setAttribute('opacity',1);AMV('ting');het=true})();
 const noi=(async()=>{for(let i=0;i<ds.length;i++){if(ds[i+1])c.truoc([ds[i+1]]);if(i===ds.length-1&&!c.bo)await lamViec;await c.noi(ds[i]);if(i<ds.length-1)await c.nghi(900)}})();
 await Promise.all([lamViec,noi]);c.canh.querySelectorAll('.dox').forEach(e=>e.classList.add('gom'))}

/* ---- Tiễn ông Táo: thả cá, khấn, ông Táo cưỡi cá lên tận cổng trời ---- */
const HTRUOT=1180;   // chiều cao bầu trời nối giữa mặt nước và cổng trời
const canhTao=(h,cuoi=0)=>{const im=A3.im,noi=ND_VUI.tientao.noi.some(x=>x[0]===h.noi)?h.noi:'ho',may=(x,y,s,o=1)=>`<g opacity="${o}">${im('vat/may1',x-s/2,y-s/2,s)}</g>`;
 if(cuoi)return khungX('Ông Táo tới cổng trời',`${A3.nen('thiendinh_n')}<g transform="translate(180 322)"><g class="nhun_">${im('con/chepdo',-92,-60,184)}${im('vat/ongtao',-58,-100,118)}</g></g>${may(60,430,190)}${may(310,440,200)}${saoL(12,30,40,300,240)}`);
 return khungX('Tiễn ông Táo về trời',`<defs><linearGradient id="troitao" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb7dc"/><stop offset=".25" stop-color="#5f97cf"/><stop offset=".7" stop-color="#7fb2dd"/><stop offset="1" stop-color="#8db4d3"/></linearGradient></defs>
 <g id="may"><rect y="${-HTRUOT-6}" width="360" height="${HTRUOT+12}" fill="url(#troitao)"/>${im('nen/thiendinh_n',0,-HTRUOT-460,360,462,'preserveAspectRatio="none"')}${[...Array(9)].map((_,i)=>may(i*45,-HTRUOT+(i%2?14:-8),150,1)).join('')}${[...Array(15)].map((_,i)=>may(20+(i*137)%330,-60-i*72,130+(i*53)%120,.92)).join('')}${im('nen/'+noi+'_n',0,0,360,460,'preserveAspectRatio="xMidYMid slice"')}
 <g id="song_" opacity="0">${[0,1,2].map(i=>`<ellipse class="vongn" style="--tre:${i*.5}s" cx="196" cy="330" rx="34" ry="9" fill="none" stroke="#fff" stroke-width="2"/>`).join('')}</g>
 <g id="caboi" opacity="0" transform="translate(196 330)">${im('nuoc/chepdo',-36,-36,72)}</g>
 ${bongX(214,436,34)}<g id="chau">${im('vat/chau',176,378,78)}<g id="catrong" transform="translate(215 406) scale(.36 .24)">${im('nuoc/chepdo',-50,-50,100)}</g></g>${NGUOIVE.mot(NGUOIVE.toi(),104,452,1.18,'dung')}</g>
 <g id="tao" transform="translate(196 330)" opacity="0"><g class="nhun_">${im('con/chepdo',-92,-60,184)}${im('vat/ongtao',-58,-100,118)}</g></g><g id="truocmay"></g>`)};
async function kichTao(c){const h=c.h,k=TDONG.keu,ds=loiVui('tientao',h),noi=h.noi||'ho';TDONG.nen(TCANH.nenNoi(noi,0));TDONG.nhac('ntet',.34);c.truoc(ds.slice(0,2));k('buoc',{dai:1.4,to:.8});c.loi.textContent='Bưng chậu cá ra bờ nước…';await c.nghi(1500);
 c.loi.textContent='Thả cá chép xuống nước…';const ca=c.tim('#catrong'),b=c.tim('#caboi');
 await c.chay(620,t=>ca.setAttribute('transform',`translate(${215-19*t} ${406-78*t-90*t*(1-t)}) scale(${.36+.3*t} ${.24+.38*t}) rotate(${-50*t})`));ca.setAttribute('opacity',0);b.setAttribute('opacity',.92);c.tim('#song_').setAttribute('opacity',1);k('tom',{to:1});k('boi',{tre:.3,to:.6,dai:4});
 /* cá bơi lượn trong lúc khấn */
 let boi=true;(async()=>{const t0=performance.now();while(boi&&c.con()){const t=(performance.now()-t0)/1e3,x=196+Math.sin(t*.9)*70,y=322+Math.sin(t*1.8)*16,g=Math.cos(t*.9)>0?1:-1;b.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(g*.8).toFixed(2)} .7)`);b.dataset.x=x;b.dataset.y=y;await new Promise(r=>requestAnimationFrame(r))}})();
 await c.nghi(1500);const nguoi=c.tim('.nl');for(let i=0;i<ds.length;i++){if(ds[i+1])c.truoc([ds[i+1]]);await c.noi(ds[i])}
 /* mặt nước sáng lên, ông Táo cưỡi cá vọt lên */
 boi=false;c.canh.dataset.pha='bay';const x0=+(b.dataset.x||196),y0=+(b.dataset.y||330),tao_=c.tim('#tao'),may=c.tim('#may');c.loi.textContent='Cá chép quẫy đuôi, ông Táo lên đường!';b.setAttribute('opacity',0);tao_.setAttribute('opacity',1);k('tom',{to:1,nhanh:.7});k('boi',{to:.9,dai:3});k('chieng',{to:.6,dai:4});AMV('bay');
 await c.chay(1300,t=>{const e=1-(1-t)**2;tao_.setAttribute('transform',`translate(${x0+(180-x0)*e} ${y0-(y0-250)*e}) scale(${.45+.45*e}) rotate(${-8*Math.sin(t*3.1)})`)});
 TDONG.nen([['gio',.7]]);const tong=HTRUOT+460;c.loi.textContent='Bay qua tầng mây, lên cao thật cao…';
 await c.chay(8200,t=>{const m=t*t*(3-2*t);may.setAttribute('transform',`translate(0 ${(tong*m).toFixed(1)})`);tao_.setAttribute('transform',`translate(${(180+Math.sin(t*13)*34).toFixed(1)} ${(250-Math.sin(t*3.14)*26).toFixed(1)}) scale(.9) rotate(${(Math.cos(t*13)*7).toFixed(1)})`)});
 c.loi.textContent='Tới cổng trời rồi!';TDONG.nen([]);k('chieng',{to:.8,dai:4});k('chuongchua',{tre:.6,to:.6});await c.chay(1500,t=>{const e=t*t*(3-2*t);tao_.setAttribute('transform',`translate(180 ${250+40*e}) scale(${.9-.1*e})`)});AMV('ting');c.doi(canhTao(h,1));await c.nghi(1900)}

/* ---- Xông nhà ---- */
const canhXong=h=>khungX('Xông nhà đầu năm',`${A3.nen('nhatet_n')}${VVE.hoaroi(14)}<g id="phao"></g>${NGUOIX.ve('nv',['b0','b1','b2','b3','d0','w1'])}${h.y?`<g class="nhun_">${A3.im('bieu/giap'+L.chiNam(h.y),14,14,74)}</g>`:''}`);
async function kichXong(c){const h=c.h,k=TDONG.keu,ds=loiVui('xongnha',h);TDONG.nen([['chim',.4]]);TDONG.nhac('ntet',.42);c.truoc(ds.slice(0,2));const nv=NGUOIX.dieu(c,'nv',-40,430);c.loi.textContent='Năm mới tới, bước chân đầu tiên vào nhà…';await nv.di(150,420);nv.khung('w1');nv.lat=1;
 /* quay lưng, bước vào cửa */
 k('buoc',{dai:2.4,to:.75});await c.chay(2400,t=>{nv.x=150+30*t;nv.y=420-62*t;nv.lat=Math.floor(t*8)%2?1:-1;const e=1-.30*t,g=c.tim('#nv'),s=NGUOIX.cao(nv.y)*e;g.setAttribute('transform',`translate(${nv.x.toFixed(1)} ${(nv.y+Math.abs(Math.sin(t*25))*-2).toFixed(1)}) scale(${(nv.lat*s).toFixed(3)} ${s.toFixed(3)})`)});nv.khung('d0');k('gocua',{dai:1.4,to:1});await c.nghi(900);
 for(let i=0;i<ds.length;i++){if(ds[i+1])c.truoc([ds[i+1]]);if(i===1){c.tim('#phao').innerHTML='';c.tim('#phao').append(HV.dom(`<svg x="0" y="0" width="360" height="460" viewBox="0 0 360 460">${VVE.vang_(180,250,16)}</svg>`));c.canh.classList.remove('nhip');c.canh.getBoundingClientRect();c.canh.classList.add('nhip');k('reo',{to:.45,dai:4})}else AMV(i?'ting':'');await c.noi(ds[i])}}

/* ---- Mừng tuổi ---- */
async function kichMung(c){const ds=loiVui('mungtuoi',c.h),k=TDONG.keu;TDONG.nen([['chim',.35]]);TDONG.nhac('ntet',.42);c.truoc(ds.slice(0,2));c.canh.dataset.pha='mo';k('buoc',{dai:1.2,to:.7});await c.nghi(1200);for(let i=0;i<ds.length;i++){if(ds[i+1])c.truoc([ds[i+1]]);c.canh.dataset.pha=i===ds.length-1?'ket':'lam';c.canh.classList.remove('nhip');c.canh.getBoundingClientRect();c.canh.classList.add('nhip');if(i===0)k('giay',{to:.6,dai:1});AMV(i?'xu':'ting');await c.noi(ds[i])}k('reo',{to:.4,dai:3.5})}

/* ---- Trả lời họ hàng ---- */
const HINHHOI={baco:'do',babac:'tim',chuhai:'tnnam',ongchu:'xanh',thimba:'hong',xomnu:'tnnu',xomnam:'lam',ongtruong:'nau',banme:'nau2',banhoc:'svnam'};
const nguoiHoi=h=>ND_VUI.trahoi.nguoi.find(x=>x[0]===h.nh)||ND_VUI.trahoi.nguoi[0],cauHoi_=h=>gonChu(h.hoir)||ND_VUI.trahoi.hoi[h.hoi];
const canhHoi=h=>khungX('Trả lời họ hàng',`${A3.nen('phong_n')}${A3.im('tt/'+(mienNay()==='n'?'mai':'dao'),-34,226,150)}<g transform="translate(246 420)">${bongX(0,-4,74)}<g class="deno_">${A3.im('vat/deno',-104,-208,208)}</g></g>${NGUOIVE.mot(HINHHOI[nguoiHoi(h)[0]]||'do',92,456,1.62,'dung')}<g id="bh">${VVE.bongbong(cauHoi_(h).slice(0,70),120,196,206)}</g><g id="bt" opacity="0"></g>`);
async function kichHoi(c){const h=c.h,N=nguoiHoi(h),ds=loiVui('trahoi',h),b=c.tim('#bh');TDONG.nhac('nvui',.40);c.truoc([{t:N[3],gi:N[2]}]);b.setAttribute('opacity',0);TDONG.keu('buoc',{dai:1,to:.7});await c.nghi(700);
 const bong_=(t,x,y,w)=>{b.setAttribute('opacity',1);b.replaceChildren(HV.dom(`<svg x="0" y="0" width="360" height="460" viewBox="0 0 360 460">${VVE.bongbong(t.length>74?t.slice(0,72)+'…':t,x,y,w)}</svg>`));QUAY.doiCanh(c.canh)};
 bong_(N[3],124,196,206);await c.noi({t:N[3],gi:N[2]});bong_(cauHoi_(h),124,196,206);AMV('coc');await c.noi({t:cauHoi_(h),gi:N[2],r:gonChu(h.hoir)?1:0});
 c.loi.textContent='Dê vuốt râu suy nghĩ…';b.setAttribute('opacity',0);TDONG.keu('de',{to:.8});await c.nghi(1300);c.canh.classList.add('denoi');for(let i=0;i<ds.length;i++){if(ds[i+1])c.truoc([ds[i+1]]);bong_(ds[i].t,218,196,250);AMV(i===ds.length-1?'ting':'');await c.noi(ds[i])}c.canh.classList.remove('denoi');TDONG.keu('reo',{to:.4,dai:3.5})}

/* ---- Đón giao thừa: đốt điều cũ, đếm ngược, tự bắn pháo, điều ước nở giữa trời ---- */
const giayToi12=()=>{const n=new Date(Date.now()+7*36e5);return 86400-(n.getUTCHours()*3600+n.getUTCMinutes()*60+n.getUTCSeconds())},laDem30=()=>{const j=L.bayGio().j,t=tetToi();return j===t.j-1};
const PHAO=(()=>{const MAUP=[['#ff6f91','#ffd06b'],['#ffd06b','#fff0b0'],['#7fe3b5','#bff5ff'],['#c79bff','#ff9fd0'],['#ffb04d','#ff6f61'],['#8ec5ff','#e3f2ff']];
 /* bầu trời vẽ trên khung vẽ riêng: hạt pháo, chữ pháo, lửa đốt giấy */
 function tao_(c){const v=tao('canvas',{class:'troiphao','aria-hidden':'true'});v.width=720;v.height=920;c.canh.append(v);const g=v.getContext('2d');let hat=[],ten=[],chay=true,phu=null,tr=performance.now();
  const no=(x,y,n=105,m=MAUP[Math.floor(Math.random()*MAUP.length)],to=1,im=0)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,s=(2.2+Math.random()*4.6)*to;hat.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,d:0,h:58+Math.random()*46,m:m[i%m.length],r:3.2+Math.random()*2.6})}im||TDONG.keu('phaono',{to:.55+.35*to,nhanh:.85+Math.random()*.35});nhay=1};let nhay=0;
  const ban=(x,y,f,im)=>{ten.push({x:x+(Math.random()-.5)*60,y:850,x2:x,y2:y,d:0,h:34,f,im});im||TDONG.keu('phaorit',{to:.35,nhanh:.9+Math.random()*.4})};
  /* chữ pháo: hạt bay từ tâm ra đúng nét chữ rồi rơi */
  const chu=(dong,y,mau)=>{const p=document.createElement('canvas');p.width=720;p.height=260;const q=p.getContext('2d');let co=92;q.textAlign='center';q.textBaseline='middle';const ds=dong;do{co-=4;q.font=`800 ${co}px BV,system-ui,sans-serif`}while(co>30&&Math.max(...ds.map(t=>q.measureText(t).width))>640);q.fillStyle='#fff';ds.forEach((t,i)=>q.fillText(t,360,130+(i-(ds.length-1)/2)*co*1.18));const A=q.getImageData(0,0,720,260).data,o=[],b=co>60?5:4;for(let yy=0;yy<260;yy+=b)for(let xx=0;xx<720;xx+=b)if(A[(yy*720+xx)*4+3]>120)o.push([xx,yy]);const n=Math.min(1500,o.length),bu=o.length/n;for(let i=0;i<n;i++){const [xx,yy]=o[Math.floor(i*bu)];hat.push({c:1,x:360,y:y,x0:360,y0:y,x2:xx,y2:y-130+yy,d:0,h:330+Math.random()*50,m:mau[i%mau.length],r:b*.62,vx:(Math.random()-.5)*.7,vy:.4+Math.random()})}nhay=1.6;TDONG.keu('phaono',{to:1,nhanh:.8});TDONG.keu('reo',{to:.6,dai:7,tre:.4})};
  const ve=()=>{if(!chay||!v.isConnected)return;const t=performance.now(),b=Math.min(6,(t-tr)/16.7);tr=t;g.clearRect(0,0,720,920);if(nhay>0){g.fillStyle=`rgba(255,240,210,${(nhay*.12).toFixed(3)})`;g.fillRect(0,0,720,920);nhay=Math.max(0,nhay-.06*b)}
   for(const z of ten){z.d+=b;const e=Math.min(1,z.d/z.h),x=z.x+(z.x2-z.x)*e,y=z.y+(z.y2-z.y)*(1-(1-e)**2);g.strokeStyle='#ffe9b0';g.lineWidth=3;g.globalAlpha=.9;g.beginPath();g.moveTo(x,y);g.lineTo(x-(z.x2-z.x)*.03,y+26);g.stroke();if(e>=1){z.het=1;z.f?z.f(z.x2,z.y2):no(z.x2,z.y2,z.im?80:105,undefined,z.im?.85:1,z.im)}}ten=ten.filter(z=>!z.het);
   for(const z of hat){z.d+=b;if(z.c){const e=Math.min(1,z.d/34),k=1-(1-e)**3;if(z.d<z.h-90){z.x=z.x0+(z.x2-z.x0)*k;z.y=z.y0+(z.y2-z.y0)*k}else{z.x+=z.vx*b;z.y+=z.vy*b;z.vy+=.035*b}g.globalAlpha=Math.max(0,Math.min(1,(z.h-z.d)/70))*(.78+.22*Math.sin(z.d*.4+z.x2))}else{z.x+=z.vx*b;z.y+=z.vy*b;z.vx*=.968;z.vy=z.vy*.968+.052*b;const f=1-z.d/z.h;g.globalAlpha=Math.max(0,Math.min(1,f*1.9));if(z.d>1&&f>.15){g.strokeStyle=z.m;g.lineWidth=z.r*.9;g.beginPath();g.moveTo(z.x,z.y);g.lineTo(z.x-z.vx*4,z.y-z.vy*4);g.stroke()}}g.fillStyle=z.m;g.beginPath();g.arc(z.x,z.y,z.r,0,7);g.fill()}hat=hat.filter(z=>z.d<z.h);g.globalAlpha=1;if(phu)phu(g,t);requestAnimationFrame(ve)};ve();
  return {v,g,ban,no,chu,phu:f=>phu=f,dung:()=>{chay=false},so:()=>hat.length}}
 return {tao_,MAUP}})();
const canhGT=h=>VVE.ve('giaothua',{...h,trong:1});
async function kichGT(c){const h=c.h,k=TDONG.keu,ds=loiVui('giaothua',h),cu=gonChu(h.cu_),uoc=gonChu(h.uoc),N=ND_VUI.giaothua.c,T=PHAO.tao_(c);TDONG.nen([['dem',.45],['aonuoc',.25]]);TDONG.nhac('nem',.42);c.truoc([...N.so.map(t=>({t})),...ds.slice(0,1)]);
 /* 1. đốt tờ giấy ghi điều muốn bỏ lại */
 const p=document.createElement('canvas');p.width=430;p.height=520;const q=p.getContext('2d');q.fillStyle='#fbf0d6';q.fillRect(0,0,430,520);q.strokeStyle='#d9b777';q.lineWidth=6;q.strokeRect(10,10,410,500);q.textAlign='center';q.fillStyle='#b3261e';q.font='800 34px BV,sans-serif';q.fillText('Xin để lại năm cũ',215,70);q.fillStyle='#4a1f18';const chuCu=cu||'Những muộn phiền, những lần lỡ hẹn, những đêm mất ngủ';let co=36,dong=[];do{q.font=`600 ${co}px BV,sans-serif`;dong=[''];for(const w of chuCu.split(' ')){const z=dong[dong.length-1];if(q.measureText(z+' '+w).width>360&&z)dong.push(w);else dong[dong.length-1]=z?z+' '+w:w}co-=2}while(dong.length*co*1.35>360&&co>18);dong.forEach((t,i)=>q.fillText(t,215,140+i*(co+2)*1.35));
 let chayG=0,lua=[];T.phu((g,t)=>{if(chayG>=1&&!lua.length)return;const x0=145,y0=150,W=430,HH=520,m=HH*(1-chayG*1.12);if(chayG<1){g.save();g.beginPath();g.moveTo(x0,y0);g.lineTo(x0+W,y0);for(let i=20;i>=0;i--)g.lineTo(x0+W*i/20,y0+Math.max(0,Math.min(HH,chayG?m+Math.sin(i*1.7+t*.004)*13+Math.sin(i*.6)*20:HH)));g.closePath();g.clip();g.drawImage(p,x0,y0);if(chayG){const d=g.createLinearGradient(0,y0+m-70,0,y0+m+20);d.addColorStop(0,'rgba(60,20,5,0)');d.addColorStop(.6,'rgba(90,35,8,.75)');d.addColorStop(1,'rgba(255,150,30,1)');g.fillStyle=d;g.fillRect(x0,y0+m-70,W,120)}g.restore();if(chayG&&m>0)for(let i=0;i<5;i++)lua.push({x:x0+Math.random()*W,y:y0+m+Math.random()*14,r:9+Math.random()*17,d:0,vx:(Math.random()-.5)*1.2})}
  for(const z of lua){z.d++;z.y-=2.6;z.x+=z.vx+Math.sin(z.d*.2)*.8;const a=Math.max(0,1-z.d/34);g.globalAlpha=a*.85;g.fillStyle=z.d<10?'#fff0a0':z.d<20?'#ffae35':'#e8501c';g.beginPath();g.arc(z.x,z.y,z.r*a,0,7);g.fill()}g.globalAlpha=1;lua=lua.filter(z=>z.d<34)});
 c.loi.textContent='Chạm vào tờ giấy để châm lửa.';await c.cham(1,()=>{},{cho:7000,sau:50});k('diem',{to:1});k('lua',{tre:.6,to:1,dai:4.4});const dot=(async()=>{await c.chay(4600,t=>chayG=t);chayG=1})(),noi1=c.noi(xoayV(N.dot,h)[0]);await Promise.all([dot,noi1]);T.phu(null);
 /* 2. đếm ngược. Đúng đêm 30 mà gần nửa đêm thì đợi đúng 12 giờ */
 if(h.that&&laDem30()){while(!c.bo&&laDem30()){const s=giayToi12();if(s<=11)break;const g=Math.floor(s/3600),f=Math.floor(s%3600/60),x=s%60;c.loi.textContent=`Còn ${g?g+' giờ ':''}${f} phút ${x} giây tới giao thừa. Để máy mở nhé.`;await c.nghi(1000)}}
 const so=c.tim('.demso');for(const z of ds.slice(0,1))await c.noi(z);TDONG.nhac('');k('trong',{to:.7});c.loi.textContent=N.dem[0][0];const S=N.so.map(z=>NGHE.clip(z,false,h.giong||undefined));await Promise.all(S);c.xet();for(let n=10;n>0&&!c.bo;n--){so.textContent=String(n);so.classList.remove('dap');so.getBoundingClientRect();so.classList.add('dap');k('trong',{to:n<4?1:.55});const u=await S[10-n];c.xet();if(u)MO.phat(u).catch(()=>{});await c.nghi(1000)}so.textContent='';MO.dung();
 /* 3. pháo hoa: ai xem cũng được tự bắn */
 TDONG.nhac('ntet',.5);TDONG.nen([]);k('chieng',{to:.6,dai:4});if(!c.bo){[[150,240],[560,200],[360,320]].forEach(([x,y],i)=>setTimeout(()=>c.con()&&T.ban(x,y),i*330));k('reo',{to:.6,dai:8,tre:.7})}
 /* pháo nền tự nở suốt, bớt lại khi chữ đang hiện */
 let thua=0,het=0,tuBan=()=>{if(het||!c.con()||!T.v.isConnected)return;if(T.so()<1300&&!document.hidden){const b=Math.random()<.5;T.ban(b?70+Math.random()*170:480+Math.random()*170,110+Math.random()*(thua?90:330),null,Math.random()<.65)}setTimeout(tuBan,thua?1300:620)};if(!c.bo)setTimeout(tuBan,1200);
 const cauMung=c.noi(ds[1]||'Chúc mừng năm mới!');await cauMung;
 if(!c.bo){c.loi.textContent='Chạm lên trời để bắn pháo hoa!';c.canh.onpointerdown=e=>{const r=T.v.getBoundingClientRect();T.ban((e.clientX-r.left)/r.width*720,Math.min(560,(e.clientY-r.top)/r.height*920))};await c.cham(7,n=>{},{cho:2600,nghi:420,sau:900});
  /* tự bắn thêm khi không ai chạm */for(let i=0;i<3&&!c.bo;i++){T.ban(140+Math.random()*440,170+Math.random()*220);await c.nghi(420)}c.canh.onpointerdown=null}
 /* 4. tên và điều ước nở giữa trời */
 const ten=tenKy(h),L1=[ten?hoaDau(ten):'Chúc mừng năm mới'],ngat=t=>{const o=[''];for(const w of t.split(' ')){const z=o[o.length-1];if((z+' '+w).length>20&&z)o.push(w);else o[o.length-1]=z?z+' '+w:w}return o.slice(0,4)};
 thua=1;if(!c.bo){T.ban(360,250,(x,y)=>{T.no(x,y,40);T.chu(L1,250,['#ffd06b','#fff0b0','#ff9a4d'])});await c.nghi(3600);if(uoc){T.ban(360,470,(x,y)=>{T.no(x,y,40);T.chu(ngat(uoc),480,['#ff9fd0','#ffd0e6','#fff'])})}}
 await c.noi(uoc?xoayV(N.uoc,h)[0]:ds[2]||N.uoc[1][0]);for(const z of ds.slice(uoc?2:3))await c.noi(z);await c.nghi(900);thua=0;setTimeout(()=>het=1,16000);setTimeout(()=>T.dung(),20000)}

/* ==== Bước chọn riêng của từng mục ==== */
const xemTr=(svg,vb)=>tao('div',{class:'lecanh thap lam vui xemtr','data-pha':'ket'},HV.dom(svg.replace('viewBox="0 0 360 460"',`viewBox="${vb}"`)));
const CHONX={
 donnha:h=>[xemTr(canhDon(1),'0 130 360 300'),khoiL('Kiểu',oChon(ND_VUI.donnha.kieu,h.kieu,v=>h.kieu=v,'Kiểu'))],
 tientao:h=>[xemTr(canhTao(h,1),'0 90 360 300'),khoiL('Thả cá ở đâu',tao('div',{class:'noids'},ND_VUI.tientao.noi.map(([k,t])=>hinhO(LAMVE.tha({noi:k,ds:[['chepdo',3]]}),t,k,h.noi,()=>{h.noi=k;veG()})))),khoiL('Kiểu báo cáo',oChon(ND_VUI.tientao.kieu,h.kieu,v=>h.kieu=v,'Kiểu báo cáo'))],
 giaothua:h=>{const o=(k,n,ph,m)=>{const e=tao('textarea',{class:'vietkhan',rows:2,maxlength:m,'aria-label':n,placeholder:ph});e.value=h[k];e.oninput=()=>h[k]=e.value;return khoiL(n,e)},s=laDem30()?giayToi12():0;return [xemTr(canhGT(h),'0 30 360 300'),o('cu_','Điều muốn bỏ lại năm cũ','Ví dụ: Những đêm mất ngủ vì lo tiền. App sẽ đốt tờ giấy này trước giờ giao thừa.',140),o('uoc','Điều ước nở trên trời','Ví dụ: Cả nhà khỏe mạnh',60),khoiL('Không khí',oChon(ND_VUI.giaothua.kieu,h.kieu,v=>h.kieu=v,'Không khí')),laDem30()?khoiL('Đêm nay là giao thừa',oChon([[true,'Đợi đúng 12 giờ đêm'],[false,'Đón thử ngay']],!!h.that,v=>h.that=v,'Lúc nào'),tao('p',{class:'nhat',style:'margin:10px 0 0'},'Gửi link cho người ở xa, hai người cùng mở thì pháo hoa nở cùng lúc.')):null]},
 xongnha:h=>{const e=so('Năm sinh âm lịch',h.nam,4),kq=tao('div',{role:'status'}),gx=tao('div',{}),xem=()=>{h.nam=e.value;const ds=hopXong(nguyen(e.value));h.y=ds.length?ds[0].y:'';kq.replaceChildren(ds.length?tao('p',{class:'bao',style:'margin-bottom:0'},tao('b',{},`Chọn người tuổi ${ccN(ds[0].y)}, sinh năm ${ds[0].y}. `),T1(ds[0].ly.join(', '))+'.'):e.value.length===4?tao('p',{class:'loi'},'Năm sinh chưa đúng.'):'');gx.replaceChildren(xemTr(VVE.ve('xongnha',h),'0 150 360 290'))};e.oninput=xem;xem();return [gx,khoiL('Tuổi gia chủ',tao('p',{class:'nhat',style:'margin:0 0 10px'},`App chọn tuổi hợp nhất để xông nhà Tết ${ccN(tetToi().y)}.`),e,kq),khoiL('Kiểu chúc',oChon(ND_VUI.xongnha.kieu,h.kieu,v=>h.kieu=v,'Kiểu chúc'))]},
 mungtuoi:h=>[xemTr(VVE.ve('mungtuoi',h),'0 110 360 300'),khoiL('Mừng tuổi ai',oChon(ND_VUI.mungtuoi.ai.filter(z=>lonDuoc()||z[0]!=='yeu'&&z[0]!=='vc'),h.ai,v=>h.ai=v,'Mừng tuổi ai'))],
 trahoi:h=>{const N=ND_VUI.trahoi,e=tao('textarea',{class:'vietkhan',rows:2,maxlength:160,'aria-label':'Câu họ hàng hỏi',placeholder:'Hoặc tự viết câu họ hỏi. Ví dụ: Sao 30 tuổi rồi vẫn ở với bố mẹ?'});e.value=h.hoir;e.oninput=()=>{h.hoir=e.value};e.onchange=()=>veG();return [xemTr(canhHoi(h),'0 120 360 320'),khoiL('Ai hỏi',oChon(N.nguoi.map(x=>[x[0],x[1]]),h.nh,v=>h.nh=v,'Ai hỏi')),khoiL('Hỏi câu gì',tao('div',{class:'chip2',role:'radiogroup','aria-label':'Câu hỏi có sẵn'},Object.entries(N.hoi).map(([k,t])=>{const co=!gonChu(h.hoir)&&k===h.hoi;return tao('button',{role:'radio','aria-checked':String(co),'aria-pressed':String(co),onclick:()=>{h.hoi=k;h.hoir='';veG()}},t)})),tao('div',{style:'margin-top:12px'},e)),khoiL('Kiểu trả lời',oChon(N.kieu,h.kieu,v=>h.kieu=v,'Kiểu trả lời'))]}};
const DKX={xongnha:h=>h.y?'':'Nhập năm sinh gia chủ để chọn tuổi hợp.',trahoi:h=>h.hoir&&gonChu(h.hoir).length<4?'Viết rõ câu hỏi thêm một chút.':''};
const chonX=()=>{const h=H(),k=lamV;return [...CHONX[k](h),tiepL('Tiếp: '+({trahoi:'câu trả lời',tientao:'viết báo cáo',xinque:'lời khấn'}[k]||'lời nói'),()=>{const l=DKX[k]&&DKX[k](h);if(l)return bao(l);if([h.hoir,h.cu_,h.uoc].some(t=>t&&lo(t)))return;toiLam(1)})].flat()};

/* ---- Câu trả lời họ hàng: viết riêng theo người hỏi, có sẵn, hoặc tự viết ---- */
const DAPCHUNG={ngoan:['Dạ, con cảm ơn đã quan tâm ạ. Chuyện này con đang cố gắng, khi nào có tin vui con báo ngay.','Dạ, con vẫn đang nghĩ kỹ ạ. Con chỉ mong cả nhà mình khỏe là vui rồi.'],hai:['Dạ câu này hay quá, để con ghi vào sổ, sang năm con trả lời ạ.','Dạ, chuyện này con cũng đang hỏi con. Hai đứa con chưa thống nhất được ạ.'],trietly:['Dạ, cây nào cũng có mùa của nó ạ. Mùa của con đang ở trên đường tới.','Dạ, trả lời ngay thì dễ, sống cho đúng câu trả lời mới khó ạ.'],chanh:['Dạ, câu này nằm trong gói cao cấp, muốn nghe phải lì xì trước ạ.','Dạ, thông tin này con chỉ tiết lộ cho người gắp đùi gà cho con thôi ạ.']};
function buocDap(){const h=H(),N=ND_VUI.trahoi,rieng=!!gonChu(h.hoir),kh=()=>[h.nh,cauHoi_(h),h.kieu].join('|');if(rieng&&h.cach==='mau')h.cach='';if(!h.cach)h.cach=!rieng&&!(duAi()&&NGHE.coBo())?'mau':'ai';
 const dangO=()=>muc==='lam'&&lamV==='trahoi'&&H()===h&&h.b===1,nhan=(t,san)=>{h.dap=t;h.dapK=kh();h.dapSan=san;h.dangDap='';if(dangO()&&h.cach==='ai')veG()},
 goi=()=>{const k=kh(),so_=h.phieuD=(h.phieuD||0)+1;h.dangDap=k;const san=()=>{const m=N.c[h.hoi];return xoayV(DAPCHUNG[h.kieu],h)},hen=setTimeout(()=>{if(h.phieuD===so_){h.phieuD++;nhan(san(),1)}},12e3);hoiAi({viec:'trahoi',nguoihoi:nguoiHoi(h)[1],kieu:KIEUAI[h.kieu],loi:cauHoi_(h)}).then(r=>r.loi,()=>'').then(t=>{clearTimeout(hen);if(h.phieuD!==so_)return;nhan(t||san(),t?0:1)})};
 if(h.cach==='ai'&&h.dapK!==kh()&&h.dangDap!==kh())goi();const dang=h.cach==='ai'&&h.dapK!==kh();
 const o=tao('div',{class:'khoi'},tao('p',{class:'bao',style:'margin:0 0 12px'},tao('b',{},nguoiHoi(h)[1]+': '),cauHoi_(h)),tao('h2',{},'Câu trả lời'),tao('div',{class:'tabs',style:'background:var(--diu);margin:0 0 12px'},[rieng?null:['mau','Có sẵn'],['ai','Viết riêng'],['tu','Tự viết']].filter(Boolean).map(([k,t])=>tao('button',{'aria-pressed':String(h.cach===k),onclick:()=>{if(k==='ai'&&!duAi())return choPhepAi(()=>{h.cach='ai';h.dapK='';veG()});h.cach=k;veG()}},t))));
 const bai=tao('div',{class:'bai'});
 if(dang)o.append(tao('div',{class:'dangviet',role:'status'},tao('i',{'aria-hidden':'true'}),tao('b',{},'Dê đang nghĩ câu trả lời…')));
 else if(h.cach==='mau'){bai.replaceChildren(...loiNghe('trahoi',h).map(z=>tao('p',{},z.t)));o.append(bai,tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{h.loi=loiNghe('trahoi',h).map(z=>z.t).join('\n');h.cach='tu';veG()}},'Sửa câu này'))}
 else{const ai=h.cach==='ai',e=tao('textarea',{class:'vietkhan',rows:4,maxlength:500,'aria-label':'Câu trả lời',placeholder:'Viết câu bạn muốn trả lời.'});e.value=ai?h.dap:h.loi;e.oninput=()=>{if(ai)h.dap=e.value;else h.loi=e.value;NGHE.doi()};o.append(e,ai&&h.dapSan?tao('p',{class:'nhat',style:'margin:10px 0 0'},duAi()?'Mạng đang chậm nên đây là câu chung. Bấm Câu khác để viết riêng.':'Đây là câu chung. Cho phép viết hộ thì câu trả lời sẽ đúng câu hỏi hơn.'):'',ai?tao('button',{class:'nut phu',style:'margin-top:12px',onclick:()=>{const f=()=>{h.lan++;h.dapK='';veG()};duAi()?f():choPhepAi(f)}},'Câu khác'):nutAi(h,{muc:'Trả lời câu hỏi của họ hàng: '+cauHoi_(h),kieu:KIEUAI[h.kieu]}))}
 return [o,dang?null:NGHE.khung(()=>loiNghe('trahoi',h),h.cach==='mau'?bai:null),dang?null:tiepL(NUTV.trahoi,()=>{const l=h.cach==='tu'?h.loi:h.cach==='ai'?h.dap:'x';if(!/\p{L}/u.test(l))return bao('Viết câu trả lời trước đã.');if(lo(l))return;toiLam(2)})].filter(Boolean)}

/* ==== Gắn vào khung chung ==== */
const KICH={donnha:[()=>canhDon(),kichDon],tientao:[h=>canhTao(h),kichTao],xongnha:[canhXong,kichXong],mungtuoi:[h=>VVE.ve('mungtuoi',h),kichMung],trahoi:[canhHoi,kichHoi],giaothua:[h=>canhGT(h),kichGT]};
const chayX=(k,h,o={})=>{TDONG.nap({donnha:['buoc','quet','lau','giay','nvui'],tientao:['tom','boi','chieng','ntet','gio'],giaothua:['diem','lua','trong','phaorit','phaono','reo'],xongnha:['buoc','gocua','ntet'],mungtuoi:['giay','ntet','reo'],trahoi:['de','nvui','reo'],xinque:['lacque','querot','chuongchua','nthien','buoc'],xinchu:['muc','giay','nthien'],khaibut:['muc','giay','nthien','chuongnho','reo']}[k]||[]);const [ve,kich]=KICH[k];return sanKhau(k,h,o,ve(h),kich)};
for(const k of XUAN){const N=ND_VUI[k];LA_[k]={ten:N.ten,vai:N.vai,buoc:['Chọn',k==='trahoi'?'Câu trả lời':k==='xinchu'?'Tên và giọng':'Lời',N.ten]};H0[k]=()=>({...H0V(k)(),giong:'',tu:k==='tientao',loi:'',hoir:'',nh:'baco',noi:'ho',cu_:'',uoc:'',that:laDem30(),cach:'',dap:'',dapK:'',hoiq:'an',hoix:'',chua:'',q:0,chuR:'',mamo:0});{const hoi=f=>()=>k==='xinque'&&queNay()?daXinNay():f();BL[k]=[hoi(()=>chonX()),hoi(()=>k==='trahoi'?buocDap():buocLoiV()),hoi(()=>chayX(k,H()))]}}
for(const k of ND_VUI.moi)if(!laXuan(k)&&k!=='hailoc')BL[k][1]=()=>buocLoiV();
