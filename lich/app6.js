'use strict';
/* Ảnh để lưu, chia sẻ: khổ dọc 1080×1920 (Story) và khổ vuông 1080×1080 (bài đăng). Vẽ ngay trên máy */
const TENAPP=()=>document.title;
const MAUANH=()=>laToi()?{nen:'#141433',the:'#2c2560',vien:'#6c56b3',chu:'#f4f0ff',nhat:'#b9b0e6',nhan:'#ffd06b',vong:'#443a80',dia:'#3a2468',tren:'#33215e',cuoi:'#ffe3a3',mat:{tc:'#ff8fb1',cv:'#7cc4ff',hoc:'#7cc4ff',sk:'#7fe3b5',tt:'#ffd06b',gd:'#c9a4ff'},muc:['#ff9a9a','#ffd06b','#9fe9c8','#7fe3b5']}
 :{nen:'#fbf1dd',the:'#fffaf0',vien:'#e2b45a',chu:'#4a1f18',nhat:'#7b5648',nhan:'#b3261e',vong:'#f1dfb8',dia:'#b3261e',tren:'#fff6e2',cuoi:'#fff0cf',mat:{tc:'#cf3d62',cv:'#1f6b57',hoc:'#1f6b57',sk:'#2b8452',tt:'#b87408',gd:'#86509e'},muc:['#b3261e','#d9962e','#5fa58f','#1f6b57']};
/* o: {tren, ten, cau, tong, ds, d, chan, hinh: tranh tròn SVG, hai: [[tên, dòng nhỏ, chi],[…]], cotA: [[nhãn, điểm]], dong: [câu thêm]} */
async function veTam(o,vuong){
 try{await Promise.all(['400 60px So','400 40px BV','600 40px BV','800 40px BV'].map(x=>document.fonts.load(x,'Ăắ12')))}catch(e){/* dùng chữ của máy */}
 const W=1080,H=vuong?1080:1920,cotDs=!vuong&&o.cotA&&o.ds,S=vuong?600:cotDs?840:980,M=MAUANH(),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
 const ve=(s,x,y,w,h)=>new Promise(ok=>{const i=new Image();i.onload=()=>{g.drawImage(i,x,y,w,h);ok()};i.onerror=()=>ok();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s.replace(/^<svg [^>]*viewBox="([^"]+)"[^>]*>/,(_,v)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${v}">`))});
 const phong=(co,dam)=>{g.font=`${dam} ${co}px BV,system-ui,sans-serif`},chu=(t,x,y,co,dam,mau,can='center',rong=0,toida=9)=>{phong(co,dam);g.fillStyle=mau;g.textAlign=can;g.textBaseline='alphabetic';if(!rong){g.fillText(t,x,y);return y}const ds=[];let d='';for(const w of t.split(' ')){const z=d?d+' '+w:w;if(g.measureText(z).width>rong&&d){ds.push(d);d=w}else d=z}ds.push(d);ds.slice(0,toida).forEach((t,i)=>{g.fillText(t,x,y+i*co*1.34)});return y+(Math.min(ds.length,toida)-1)*co*1.34},
  vua=(t,x,y,co,dam,mau,can,rong)=>{phong(co,dam);while(g.measureText(t).width>rong&&co>24){co-=2;phong(co,dam)}chu(t,x,y,co,dam,mau,can);return co},hop=(x,y,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h)};
 const cy=vuong?292:cotDs?410:470,R=vuong?196:cotDs?244:290,mua=o.mua||'sen';
 g.fillStyle=M.nen;g.fillRect(0,0,W,H);await ve(`<svg viewBox="0 0 ${W} ${S}">${HV.canh(W,S,W/2,cy,R,laToi(),mua)}</svg>`,0,0,W,S);
 chu(o.tren,W/2,vuong?62:112,vuong?38:46,600,M.cuoi);
 // đĩa tròn: điểm, hoặc hai người
 const so=(y,co)=>{g.font=`400 ${co}px So,Impact,sans-serif`;g.fillStyle=M.dia;g.textAlign='center';g.textBaseline='middle';g.fillText(o.tong,W/2,y);g.textBaseline='alphabetic'};
 if(o.hai){so(cy-R*.06,R*.92);chu('điểm hợp nhau',W/2,cy+R*.62,vuong?30:40,600,'#4a1f18');const k=vuong?210:270;for(const [i,x] of [[0,vuong?40:24],[1,W-k-(vuong?40:24)]]){const y=cy-k/2+(vuong?0:20);g.fillStyle='#f3b53f';g.beginPath();g.arc(x+k/2,y+k/2,k/2+9,0,7);g.fill();await ve(HV.giap(o.hai[i][2],k),x,y,k,k)}}
 else{const k=vuong?120:cotDs?148:176;if(o.hinh)await ve(o.hinh,W/2-k/2,cy-R*.86,k,k);so(cy+R*.24,R*(o.hinh?.76:1.05));chu('điểm',W/2,cy+R*.78,vuong?30:40,600,'#4a1f18')}
 // thẻ nội dung
 const X=vuong?44:56,Y=vuong?S-62:S-90,TH=H-Y-(vuong?84:190);g.fillStyle=M.the;hop(X,Y,W-2*X,TH,vuong?44:56);g.fill();g.strokeStyle=M.vien;g.lineWidth=5;g.stroke();
 const rong=W-2*X-90;let y=Y+(vuong?74:112);
 if(o.hai){y=Y+(vuong?62:96);vua(o.hai[0][0]+' và '+o.hai[1][0],W/2,y,vuong?46:62,800,M.chu,'center',rong);vua(o.hai[0][1]+'  •  '+o.hai[1][1],W/2,y+(vuong?42:56),vuong?26:34,400,M.nhat,'center',rong);y+=vuong?100:166;chu(o.ten,W/2,y,vuong?46:80,800,M.nhan)}
 else{const co=vua(o.ten,W/2,y,vuong?48:66,800,M.nhan,'center',rong);y+=co*.1;y=chu(o.cau,W/2,y+(vuong?56:86),vuong?34:46,600,M.chu,'center',rong,vuong?2:3)}
 for(const t of (o.dong||[]).slice(0,vuong?(o.ds?1:2):3))y=chu(t,W/2,y+(vuong?52:o.hai?112:88),vuong?28:o.hai?46:38,400,M.chu,'center',rong,vuong?2:3);
 const duoi=Y+TH-(o.chan?(vuong?104:176):(vuong?34:70)),con=duoi-y;
 if(o.cotA&&con>(vuong?120:o.ds?380:200)&&(!vuong||!o.ds)){const cao=Math.min(con-90-(o.ds?250:0),vuong?150:330),n=o.cotA.length,bw=Math.min(90,(rong)/n),x0=W/2-n*bw/2,yb=duoi-(o.ds?(vuong?0:268):40);o.cotA.forEach(([t,d],i)=>{const h=Math.max(12,(d-25)/70*cao);g.fillStyle=M.muc[mucDiem(d)];hop(x0+i*bw+6,yb-h-10,bw-12,h,12);g.fill();chu(t,x0+(i+.5)*bw,yb+28,28,600,M.nhat)})}
 if(o.ds){const n=o.ds.length,r=vuong?42:66,bw=Math.min(rong/n,vuong?196:200),x0=W/2-n*bw/2,yc=duoi-(vuong?84:118);o.ds.forEach((k,i)=>{const x=x0+(i+.5)*bw,m=M.mat[k];g.lineCap='round';g.lineWidth=r*.2;g.strokeStyle=M.vong;g.beginPath();g.arc(x,yc,r,0,7);g.stroke();g.strokeStyle=m;g.beginPath();g.arc(x,yc,r,-Math.PI/2,-Math.PI/2+Math.PI*2*o.d[k]/100);g.stroke();g.save();g.translate(x-r*.54,yc-r*.54);g.scale(r*1.08/24,r*1.08/24);g.lineWidth=1.9;g.lineJoin='round';g.stroke(new Path2D(HINH[k]));g.restore();chu(tenMat(k),x,yc+r+(vuong?38:52),vuong?27:33,600,M.chu)})}
 if(o.chan){phong(vuong?30:40,600);let t=o.chan,co=vuong?30:40;while(g.measureText(t).width>rong-60&&co>22){co-=2;phong(co,600)}const w=g.measureText(t).width+(vuong?64:88),h=vuong?56:78,yy=Y+TH-h-(vuong?18:36);g.fillStyle=M.nhan;hop(W/2-w/2,yy,w,h,h/2);g.fill();chu(t,W/2,yy+h/2+co*.35,co,600,M.tren)}
 chu(TENAPP(),W/2,H-(vuong?28:104),vuong?38:58,800,M.nhan);if(!vuong)chu('Để tham khảo và giải trí',W/2,H-52,30,400,M.nhat);
 return c.toDataURL('image/png')}
async function moAnh(o,ten,loi){
 const nho={},img=tao('img',{class:'anhxem',alt:loi}),ve=async k=>{try{if(!nho[k])nho[k]=await veTam(o,k==='vuong');kieu=k;img.src=nho[k];img.dataset.kieu=k}catch(e){bao('Máy không vẽ được ảnh này.')}};let kieu='doc';
 mo(tao('h1',{},'Ảnh để chia sẻ'),tao('div',{style:'margin-bottom:12px'},chonMot([['doc','Dọc, hợp Story'],['vuong','Vuông, hợp bài đăng']],'doc',ve,'nhom')),img,tao('div',{class:'hang',style:'margin-top:14px'},tao('button',{class:'nut',onclick:()=>nho[kieu]&&guiAnh(nho[kieu],ten,loi)},'Chia sẻ'),tao('button',{class:'nut phu',onclick:()=>nho[kieu]&&luuAnh(nho[kieu],ten+(kieu==='vuong'?'-vuong':''))},'Lưu ảnh')),tao('button',{class:'nut phu',style:'margin-top:9px',onclick:dong},'Đóng'));await ve('doc')}
const tepTen=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').replace(/[^a-zA-Z0-9]+/g,'-').toLowerCase();
const muaCua=j=>{const a=L.am(j);return (a.m===1&&a.d<=20)||(a.m===12&&a.d>=15)?'dao':a.m===8?'thu':'sen'};
function anhNgay(p,r){const n=r.x.n;return moAnh({tren:`${n.thu}, ${n.d}/${n.m}/${n.y}`,ten:`Hôm nay của ${p.goi}`.replace('Hôm nay',r.j===L.bayGio().j?'Hôm nay':'Ngày này'),cau:r.mo+'.',tong:r.tong,ds:r.ds.slice(0,5),d:r.d,hinh:HV.giap(chiCua(p),100),dong:[`Nên: ${r.nen}`,`Tránh: ${r.tranh}`],chan:r.gio===null?'':`Giờ đẹp nhất: ${L.khungGio(r.gio)}`,mua:muaCua(r.j)},'lich-cat-duyen-'+tepTen(`${n.d}-${n.m}`),`Ngày ${n.d}/${n.m} của ${p.goi}: ${r.tong} điểm`)}
const anhKy=o=>moAnh({...o,tren:(o.ai==='Người này'?'':o.ai+', ')+o.tren,chan:o.chan||'',mua:'sen'},tepTen(o.tep),`${o.ten}: ${o.tong} điểm`);
function anhHop(ta,tb,A,B,r){const N=ND_MOI,x=p=>'Tuổi '+L.CHI[L.chiNam(p.nam)]+(p.cung===null?'':', '+ND_HD.cung[p.cung].ten);return moAnh({tren:N.loai[hopLoai][0],ten:N.kqHop[r.muc][0],tong:r.tong,hai:[[ta,x(A),L.chiNam(A.nam)],[tb,x(B),L.chiNam(B.nam)]],dong:['Hợp nhất: '+N.manh[hopLoai][r.manh[0]],'Nhớ nhau: '+N.yeu[hopLoai][r.yeu[0]],N.cungLam[hopLoai][r.tong%4]]},'hop-nhau',`${ta} và ${tb}: ${r.tong} điểm`)}
