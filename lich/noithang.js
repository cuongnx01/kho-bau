'use strict';
/* Nói thẳng: gom điều tốt, điều xấu của ngày, tháng, năm, kèm căn cứ đọc được từ lá số hoặc từ hành tinh. Không nói giảm */
const NT_={cv:{t:['Công việc rất sáng: đề xuất, nhận việc, xin việc đều dễ được.','Công việc thuận, làm ra kết quả.'],x:['Công việc trục trặc: dễ bị cản, bị ép hoặc mâu thuẫn với người trên.','Công việc xấu rõ: dễ hỏng việc, mất vị trí hoặc phải làm lại từ đầu.']},
 hoc:{t:['Học rất vào, thi cử có lợi thế.','Việc học thuận, tiếp thu nhanh.'],x:['Học dễ sao nhãng, điểm có thể tụt.','Việc học khó khăn, dễ nản và mất gốc nếu buông.']},
 tt:{t:['Tiền vào rõ rệt, có cửa thu thêm.','Tiền bạc khá, để dành được.'],x:['Tiền hao, khó giữ. Dễ mua sai hoặc phải chi việc không tính trước.','Tiền bạc xấu: dễ mất tiền, bị quỵt nợ hoặc đầu tư thua.']},
 tc:{t:['Tình cảm rất đẹp, dễ tiến tới hoặc gắn bó hơn.','Tình cảm êm, nói chuyện được với nhau.'],x:['Tình cảm lục đục: dễ giận dỗi, nghi ngờ.','Tình cảm xấu: dễ cãi lớn, xa cách hoặc đổ vỡ nếu không ai nhường.']},
 gd:{t:['Chuyện nhà rất vui, có tin mừng.','Trong nhà thuận hòa.'],x:['Trong nhà dễ to tiếng, việc chung khó thống nhất.','Chuyện nhà nặng nề, có việc phải lo.']},
 sk:{t:['Sức khỏe tốt, hồi phục nhanh.','Sức khỏe ổn.'],x:['Sức yếu hơn thường ngày, dễ mệt, ốm vặt.','Sức khỏe là chỗ đáng lo nhất: đừng cố, có gì khác thường thì đi khám ngay.']}};
/* căn cứ của một cung: sao chính kèm thế sáng tối, sao phụ tốt hoặc xấu */
const TENMAT={cv:'công việc',hoc:'học hành',tt:'tiền bạc',tc:'tình cảm',sk:'sức khỏe',gd:'gia đình'};
function canCu(s,c,tot,k){const r=saoDoc(s,c),ph=phuCua(c).filter(([k])=>tot?ND_LS.phu[k][0]>0:ND_LS.phu[k][0]<0).map(([k])=>k),ch=r.ds.filter(([,k])=>tot?tot_(k)===0:tot_(k)===1).map(([t,k])=>`${t} ${({s:'miếu vượng',d:'đắc địa',b:'thế bình thường',h:'hãm địa'})[k]}`),ds=[...ch,...ph];
 return `ô ${TENMAT[k]} của hạn rơi vào cung ${c.ten}${ds.length?(r.muon&&ch.length?', mượn sao ':' có ')+ds.slice(0,4).join(', '):tot?' được các cung hội chiếu nâng đỡ':' thiếu sao tốt nâng đỡ'}`}
/* đọc từng mặt từ cung hạn c */
function matThang(s,c,ds){const IK={cv:4,hoc:4,tt:8,tc:10,sk:7,gd:11},t=[],x=[],vua=[];for(const k of ds){const q=s.o[o12(c+IK[k])],d=diemCung(s,q),m=d>=1.7?[0,1]:d>=.8?[1,1]:d<-1?[1,0]:d<-.1?[0,0]:null;if(!m){vua.push(TENMAT[k]);continue}(m[1]?t:x).push([m[1]?-d:d,NT_[k][m[1]?'t':'x'][m[0]],canCu(s,q,!!m[1],k)])}
 const xep=a=>a.sort((u,v)=>u[0]-v[0]).map(z=>[z[1],z[2]]);return {t:xep(t),x:xep(x),vua}}
function theThang(ten,t,x,nho,vua){const lt=ds=>ds.filter(z=>z&&(!nho||locTre(z[0]))).slice(0,6),li=ds=>tao('ul',{},ds.map(([a,b],i)=>tao('li',{},a,b&&!(ds[i+1]&&ds[i+1][1]===b)?tao('small',{},'Vì '+b+'.'):null)));t=lt(t);x=lt(x);
 return tao('div',{class:'khoi hainut noithang'},tao('h2',{},ten),tao('div',{class:'lk'},tao('b',{},'Điều tốt'),t.length?li(t):tao('p',{},'Không có điểm sáng nào nổi hẳn lên. Đừng trông vào may mắn.')),tao('div',{class:'lk'},tao('b',{class:'do'},'Điều xấu'),x.length?li(x):tao('p',{},'Không có điểm xấu rõ rệt.')),vua&&vua.length?tao('p',{class:'nhat',style:'margin:10px 2px 0'},`Bình thường, không tốt không xấu: ${vua.join(', ')}.`):null)}
/* quan hệ hai địa chi: hình, hại */
const HINHCHI=[[2,5],[5,8],[2,8],[1,10],[10,7],[1,7],[0,3]],tuHinh=(a,b)=>a===b&&[4,6,9,11].includes(a),hinhChi=(a,b)=>HINHCHI.some(([u,v])=>(u===a&&v===b)||(u===b&&v===a));
function chiThang(ct,d,ten,luc){const a=L.CHI[ct],b=L.CHI[d],q=quanChi(ct,d),t=[],x=[];
 if(q==='tam')t.push([`${ten} hợp tuổi, dễ có người giúp.`,`${a} và ${b} tam hợp`]);if(q==='luc')t.push([`${ten} hợp tuổi, hợp gặp gỡ, làm hòa.`,`${a} và ${b} lục hợp`]);
 if(q==='xung')x.push([`${ten} xung tuổi: dễ trái ý, đổ vỡ, va chạm. ${luc}`,`${a} và ${b} lục xung`]);if(q==='hai')x.push([`${ten} hại tuổi: dễ bị nói xấu, bị người quen làm phiền.`,`${a} và ${b} lục hại`]);
 if(tuHinh(ct,d))x.push([`${ten} dễ tự làm khó mình: cố chấp, nghĩ nhiều, hỏng việc vì nóng ruột.`,`${a} gặp ${b} là tự hình`]);else if(hinhChi(ct,d))x.push([`${ten} dễ dính rắc rối giấy tờ, tranh cãi.`,`${a} và ${b} tương hình`]);return {t,x}}
const gop=(...ds)=>({t:ds.flatMap(z=>z.t||[]),x:ds.flatMap(z=>z.x||[]),vua:ds.flatMap(z=>z.vua||[])});
const boMat=(p,y)=>nhoO(p,y)?['hoc','sk']:['cv','tt','tc','sk'];
/* ngày theo lá số */
function thangNgay(p,s,c,j,x,lon){const y=L.duong(j).y,nho=conNho(p),k={t:[],x:[]};if(x.hoang)k.t.push(['Ngày hoàng đạo, làm việc gì cũng nhẹ hơn.',`ngày có sao ${x.than}`]);else k.x.push(['Ngày hắc đạo, việc dễ vướng, dễ phải làm lại.',`ngày có sao ${x.than}`]);
 for(const z of lon)k.x.push([`Ngày ${ND_NGAY.kieng[z][0]}: không cưới hỏi, khai trương, ký kết, khởi công.`,'tục chọn ngày kiêng ngày này']);
 const g=gop(matThang(s,c.chi,nho?['hoc','sk']:['cv','tt','tc','sk']),chiThang(L.chiNam(s.nam),x.chi,'Ngày này','Việc lớn thì dời sang hôm khác.'),k);return theThang('Nói thẳng về ngày này',g.t,g.x,nho,g.vua)}
/* tháng âm theo lá số */
function thangThang(p,r,t,y){const g=gop(r.s?matThang(r.s,t.c,boMat(p,y)):{},chiThang(L.chiNam(r.nam),(t.m+1)%12,'Tháng này','Tránh ký kết, đi xa, đổi việc trong tháng.'));return theThang('Nói thẳng về tháng này',g.t,g.x,r.nho,g.vua)}
/* cả năm: lá số, sao chiếu mệnh, hạn tuổi, ngũ hành, địa chi */
function thangNam(p,r,y,ds){const t=[],x=[],nm=L.napAm(r.nam).hanh,nn=L.napAm(y).hanh;if(r.sao&&!r.nho){const [d,c]=ND_MOI.saoNam[r.sao];if(d>0)t.push([c.replace(/^[^.]*? là (sao )?/,m=>/sao/.test(m)?'Sao chiếu mệnh ':'')||c,`năm ${r.tuoi} tuổi mụ gặp sao ${r.sao}`]);else if(d<0)x.push([`Sao chiếu mệnh xấu. ${c.replace(/^[^.]*\. /,'')}`,`năm ${r.tuoi} tuổi mụ gặp sao ${r.sao}`])}
 if(r.hn==='duoc')t.push(['Được năm nâng đỡ, bỏ ít công mà thu được nhiều.',`năm hành ${nn} sinh cho mệnh ${nm}`]);if(r.hn==='thua')x.push(['Năm ép mình nhiều: việc hay gặp cản, phải cố gấp rưỡi mới bằng năm thường.',`năm hành ${nn} khắc mệnh ${nm}`]);if(r.hn==='cho')x.push(['Bỏ công, bỏ của nhiều hơn phần nhận lại.',`mệnh ${nm} sinh cho năm hành ${nn} nên bị hao`]);if(r.hn==='thang')t.push(['Làm chủ được tình thế, dám quyết thì được.',`mệnh ${nm} khắc năm hành ${nn}`]);
 if(!r.nho){if(r.tt.includes('Tam tai'))x.push(['Năm tam tai: tránh xây nhà, mở việc lớn, vay lớn.','ba năm liền dân gian xếp là hạn của tuổi này']);const h=r.tt.filter(z=>z!=='Tam tai');if(h.length)x.push(['Không hợp làm nhà, cưới hỏi trong năm. Muốn làm thì mượn tuổi.',`tuổi mụ ${r.tuoi} phạm ${h.join(' và ')}`])}
 const g=gop(r.s?matThang(r.s,r.th,boMat(p,y)):{},{t,x},chiThang(L.chiNam(r.nam),L.chiNam(y),'Năm nay','Tránh khởi sự lớn, đi đường cẩn thận.'));return theThang('Nói thẳng về năm này',g.t,g.x,r.nho,g.vua)}
/* cung hoàng đạo: d là điểm từng mặt, vi(k) là căn cứ */
function thangHoang(ten,d,vi,nho,them){const t=[],x=[],vua=[];for(const k of Object.keys(d)){const v=d[k];if(!NT_[k])continue;if(v>=74)t.push([-v,NT_[k].t[0],vi(k,1)]);else if(v>=67)t.push([-v,NT_[k].t[1],vi(k,1)]);else if(v<50)x.push([v,NT_[k].x[1],vi(k,0)]);else if(v<58)x.push([v,NT_[k].x[0],vi(k,0)]);else vua.push(TENMAT[k])}
 const xep=a=>a.sort((u,v)=>u[0]-v[0]).map(z=>[z[1],z[2]]);return theThang(ten,[...xep(t),...((them||{}).t||[])],[...xep(x),...((them||{}).x||[])],nho,vua)}
