'use strict';
/* ---- Cập nhật trong app Android. Trên web không hiện gì vì trang web luôn là bản mới nhất ---- */
const CN={co:!!(window.May&&window.May.kiemTra),tt:'',moi:null,an:false,p:0};      // tt: ''|kiem|het|co|tai|loi
const mb=n=>n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1).replace('.',',')+' MB';
function veBcn(){const b=$('#bcn');b.hidden=!(CN.moi&&!CN.an&&CN.tt!=='tai');if(!b.hidden){b.textContent=`Có bản mới ${CN.moi.ten}. Bấm để xem`;b.onclick=moCn}const c=$('#hocn');if(c)c.replaceWith(khoiCn())}
function khoiCn(){return tao('div',{class:'khoi',id:'hocn'},tao('div',{class:'dau2',style:'margin:0'},tao('span',{},'Phiên bản '+BAN.ten),
  CN.moi?tao('button',{class:'x',onclick:moCn},CN.tt==='tai'?'Đang tải':'Có bản '+CN.moi.ten):tao('button',{class:'x',disabled:CN.tt==='kiem',onclick:()=>{CN.tt='kiem';veBcn();MAY.kiemTra(true)}},CN.tt==='kiem'?'Đang kiểm tra':'Kiểm tra cập nhật')))}
/* Android gọi về */
function coBan(r){CN.moi=r.moi||null;CN.tt=r.moi?'co':r.loi?'loi':'het';if(r.tay){if(r.moi)moCn();else bao(r.loi||'Đang dùng bản mới nhất.')}veBcn()}
function taiBan(p){CN.p=p;const e=$('#cntt');if(e){e.firstChild.style.width=p+'%';e.setAttribute('aria-valuenow',p);$('#cnchu').textContent=p<100?`Đang tải ${p}%`:'Đang kiểm tra và cài đặt'}}
function hongBan(t){CN.tt='co';if($('#cnhop')&&$('#hop').open)moCn(t);else bao(t);veBcn()}
function choCai(t){const e=$('#cnchu');if(e)e.textContent=t}
function moCn(loi){const m=CN.moi;if(!m)return;const dang=CN.tt==='tai';
 mo(tao('div',{id:'cnhop'},tao('h1',{},'Bản mới '+m.ten),tao('p',{class:'nhat',style:'margin:4px 0 12px'},`Đang dùng ${BAN.ten}. Tải ${mb(m.dai)}.`),tao('ul',{class:'cnds'},m.sua.map(t=>tao('li',{},t))),
  tao('p',{class:'nhat',style:'margin:12px 0'},'Hồ sơ và các hướng đã ghi được giữ nguyên.'+(m.loai==='may'?' Bản này cần Android cài lại app. Nếu máy hỏi thì bấm Cập nhật hoặc Cài đặt. Cài xong app có thể tự đóng, mở lại là dùng được.':'')),
  typeof loi==='string'?tao('p',{class:'loi',role:'alert'},loi):null,
  dang?tao('div',{},tao('div',{id:'cntt',role:'progressbar','aria-valuemin':0,'aria-valuemax':100,'aria-valuenow':CN.p,'aria-label':'Tiến độ tải'},tao('i',{style:`width:${CN.p}%`})),tao('p',{class:'nhat',id:'cnchu',role:'status',style:'margin:8px 0 14px'},CN.p?`Đang tải ${CN.p}%`:'Đang bắt đầu tải')):tao('button',{class:'nut',onclick:()=>{CN.tt='tai';CN.p=0;veBcn();moCn();MAY.capNhat()}},typeof loi==='string'?'Thử lại':'Cập nhật'),
  tao('button',{class:'nut phu',onclick:()=>{CN.an=true;dong();veBcn()}},dang?'Ẩn đi, vẫn tải tiếp':'Để sau')))}
function batCn(){if(window.LOIBAN)return;MAY.song();const v=MAY.vua();if(v)setTimeout(()=>bao(v==='moi'?'Đã cập nhật lên bản '+BAN.ten+'.':v),400);MAY.kiemTra(false)}
