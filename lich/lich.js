/* Lịch Cát Duyên: đổi dương–âm, Can Chi, tiết khí, trực, giờ hoàng đạo. Không cần mạng. */
const LICH=(()=>{
 const B=typeof module!=='undefined'?require('./bang.js'):{BANG_NAM,TIET_DAU,TIET_PHUT};
 const CAN='Giáp Ất Bính Đinh Mậu Kỷ Canh Tân Nhâm Quý'.split(' '),CHI='Tý Sửu Dần Mão Thìn Tỵ Ngọ Mùi Thân Dậu Tuất Hợi'.split(' ');
 const THU=['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
 const THANG=['','Giêng','Hai','Ba','Tư','Năm','Sáu','Bảy','Tám','Chín','Mười','Mười Một','Chạp'];
 const TIET=['Xuân phân','Thanh minh','Cốc vũ','Lập hạ','Tiểu mãn','Mang chủng','Hạ chí','Tiểu thử','Đại thử','Lập thu','Xử thử','Bạch lộ','Thu phân','Hàn lộ','Sương giáng','Lập đông','Tiểu tuyết','Đại tuyết','Đông chí','Tiểu hàn','Đại hàn','Lập xuân','Vũ thủy','Kinh trập'];
 const TRUC='Kiến Trừ Mãn Bình Định Chấp Phá Nguy Thành Thu Khai Bế'.split(' ');
 const NAPAM=['Hải Trung Kim','Lư Trung Hỏa','Đại Lâm Mộc','Lộ Bàng Thổ','Kiếm Phong Kim','Sơn Đầu Hỏa','Giản Hạ Thủy','Thành Đầu Thổ','Bạch Lạp Kim','Dương Liễu Mộc','Tuyền Trung Thủy','Ốc Thượng Thổ','Tích Lịch Hỏa','Tùng Bách Mộc','Trường Lưu Thủy','Sa Trung Kim','Sơn Hạ Hỏa','Bình Địa Mộc','Bích Thượng Thổ','Kim Bạch Kim','Phú Đăng Hỏa','Thiên Hà Thủy','Đại Trạch Thổ','Thoa Xuyến Kim','Tang Đố Mộc','Đại Khê Thủy','Sa Trung Thổ','Thiên Thượng Hỏa','Thạch Lựu Mộc','Đại Hải Thủy'];
 const NAM_DAU=1900,NAM_CUOI=2100,md=(a,n)=>((a%n)+n)%n;
 const jd=(d,m,y)=>Math.round(Date.UTC(y,m-1,d)/864e5)+2440588;
 const duong=j=>{const t=new Date((j-2440588)*864e5);return {d:t.getUTCDate(),m:t.getUTCMonth()+1,y:t.getUTCFullYear()}};
 const JD_DAU=jd(1,1,NAM_DAU),JD_CUOI=jd(31,12,NAM_CUOI),J68=jd(1,1,1968);
 const trong=j=>j>=JD_DAU&&j<=JD_CUOI;
 const hopLe=(d,m,y)=>{const t=duong(jd(d,m,y));return Number.isInteger(d)&&Number.isInteger(m)&&Number.isInteger(y)&&t.d===d&&t.m===m&&t.y===y};
 const cacThang=y=>{const n=B.BANG_NAM[y-1899];if(!n)return [];let j=n[0];const r=[];const so=n[2]?13:12;for(let i=0;i<so;i++){const du=n[1]>>i&1?30:29,nh=n[2]&&i===n[2];r.push({j,du,m:n[2]&&i>=n[2]?i:i+1,nhuan:!!nh});j+=du}return r};
 function am(j){if(!trong(j))return null;let y=duong(j).y;if(j<B.BANG_NAM[y-1899][0])y--;const t=cacThang(y).reverse().find(t=>j>=t.j);return {d:j-t.j+1,m:t.m,y,nhuan:t.nhuan,du:t.du}}
 function amSangDuong(d,m,y,nhuan){const t=cacThang(y).find(t=>t.m===m&&t.nhuan===!!nhuan);if(!t||d<1||d>t.du)return null;const j=t.j+d-1;return trong(j)?j:null}
 const cc=(c,h)=>CAN[c]+' '+CHI[h];
 const canNam=y=>md(y+6,10),chiNam=y=>md(y+8,12);
 const canNgay=j=>md(j+9,10),chiNgay=j=>md(j+1,12);
 const canThang=(m,y)=>md(canNam(y)*2+m+1,10),chiThang=m=>md(m+1,12);
 const chiGio=h=>Math.floor((h+1)/2)%12;
 const canGio=(j,h)=>md(canNgay(h>=23?j+1:j)%5*2+chiGio(h),10);         // từ 23h tính sang ngày hôm sau
 // tiết khí
 const JT=B.TIET_PHUT.map(p=>{const z=p*6e4<Date.UTC(1967,11,31,17)?8:7;return Math.floor((p+z*60)/1440)+2440588});
 const viTri=j=>{let a=0,b=JT.length-1;while(a<b){const c=(a+b+1)>>1;JT[c]<=j?a=c:b=c-1}return a};
 const motTiet=i=>{const p=B.TIET_PHUT[i]+(JT[i]<J68?480:420),g=((p%1440)+1440)%1440;return {ten:TIET[(B.TIET_DAU+i)%24],j:JT[i],gio:String(g/60|0).padStart(2,'0')+':'+String(g%60).padStart(2,'0'),kinh:(B.TIET_DAU+i)%24}};
 const tiet=j=>{const i=viTri(j);return {nay:motTiet(i),sau:JT[i+1]?motTiet(i+1):null}};
 function chiThangTiet(j){let i=viTri(j);while(((B.TIET_DAU+i)%24)%2===0)i--;return (md((B.TIET_DAU+i)%24-21,24)/2+2)%12}
 const truc=j=>TRUC[md(chiNgay(j)-chiThangTiet(j),12)];
 const HD=[[0,1,3,6,8,9],[2,3,5,8,10,11],[0,1,4,5,7,10],[0,2,3,6,7,9],[2,4,5,8,9,11],[1,4,6,7,10,11]];
 const gioTot=j=>HD[chiNgay(j)%6];
 const khungGio=c=>c===0?'23h–1h':(c*2-1)+'h–'+(c*2+1)+'h';
 const namLapXuan=j=>{const {y}=duong(j);const i=JT.findIndex((x,k)=>(B.TIET_DAU+k)%24===21&&duong(x).y===y);return j>=JT[i]?y:y-1};
 const napAm=y=>{const i=NAPAM[md(y-4,60)>>1];return {ten:i,hanh:i.split(' ').pop()}};
 const LE_D={'1-1':['Tết Dương lịch',1900],'14-2':['Lễ Tình nhân',1990],'27-2':['Ngày Thầy thuốc Việt Nam',1985],'8-3':['Quốc tế Phụ nữ',1946],'30-4':['Ngày Giải phóng miền Nam',1975],'1-5':['Quốc tế Lao động',1946],'19-5':['Ngày sinh Chủ tịch Hồ Chí Minh',1946],'1-6':['Quốc tế Thiếu nhi',1950],'27-7':['Ngày Thương binh Liệt sĩ',1947],'2-9':['Quốc khánh',1945],'20-10':['Ngày Phụ nữ Việt Nam',1946],'20-11':['Ngày Nhà giáo Việt Nam',1982],'24-11':['Ngày Văn hóa Việt Nam',2026],'22-12':['Ngày thành lập Quân đội',1944],'24-12':['Đêm Giáng sinh',1900],'25-12':['Giáng sinh',1900]};   // [tên, năm bắt đầu có]
 const LE_A={'1-1':'Mùng 1 Tết','2-1':'Mùng 2 Tết','3-1':'Mùng 3 Tết','15-1':'Rằm tháng Giêng','3-3':'Tết Hàn thực','10-3':'Giỗ Tổ Hùng Vương','15-4':'Lễ Phật đản','5-5':'Tết Đoan ngọ','15-7':'Vu lan, Rằm tháng Bảy','15-8':'Tết Trung thu','23-12':'Tiễn ông Táo'};
 function le(j){const t=duong(j),a=am(j),r=[];if(!a)return r;if(!a.nhuan){if(a.m===12&&j+1===(B.BANG_NAM[a.y+1-1899]||[])[0])r.push('Giao thừa');const x=LE_A[a.d+'-'+a.m];if(x)r.push(x)}const y=LE_D[t.d+'-'+t.m];if(y&&t.y>=y[1])r.push(y[0]);return r}
 const nghi=j=>{const t=duong(j),a=am(j),k=t.d+'-'+t.m;return (['1-1','30-4','1-5','2-9','24-11'].includes(k)&&t.y>=LE_D[k][1])||(a&&!a.nhuan&&(['1-1','2-1','3-1'].includes(a.d+'-'+a.m)||(a.d===10&&a.m===3&&t.y>=2007)))||le(j).includes('Giao thừa')};
 function ngay(j){const a=am(j);if(!a)return null;const t=duong(j);return {j,...t,thu:THU[md(j+1,7)],w:md(j+1,7),am:a,ccNgay:cc(canNgay(j),chiNgay(j)),ccThang:cc(canThang(a.m,a.y),chiThang(a.m)),ccNam:cc(canNam(a.y),chiNam(a.y)),truc:truc(j),tiet:tiet(j),gio:gioTot(j),le:le(j),nghi:nghi(j)}}
 const bayGio=()=>{const t=new Date(Date.now()+252e5);return {j:Math.floor(t/864e5)+2440588,h:t.getUTCHours(),p:t.getUTCMinutes()}};
 return {CAN,CHI,THU,THANG,TIET,TRUC,NAM_DAU,NAM_CUOI,JD_DAU,JD_CUOI,jd,duong,hopLe,trong,am,amSangDuong,cacThang,cc,canNam,chiNam,canNgay,chiNgay,canGio,chiGio,chiThangTiet,truc,tiet,gioTot,khungGio,napAm,namLapXuan,le,ngay,bayGio};
})();
if(typeof module!=='undefined')module.exports=LICH;
