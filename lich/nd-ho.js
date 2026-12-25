'use strict';
/* Cúng hộ: nơi cúng, đồ lễ, trang trí. NOI: tên, câu khấn (đã thu sẵn giọng), khung cảnh vẽ, bàn lễ */
const ND_HO=(()=>{
 const NOI={
  nha:['Bàn thờ gia tiên','Lễ xin được bày tại bàn thờ gia tiên trong nhà.'],
  phat:['Bàn thờ Phật','Lễ xin được bày tại bàn thờ Phật trong nhà.'],
  thap:['Bàn thờ Thần Tài','Lễ xin được bày tại bàn thờ Thần Tài, Thổ Địa.'],
  san:['Ngoài sân','Lễ xin được bày ngoài sân nhà.'],
  cua:['Trước cửa nhà','Lễ xin được bày trước cửa nhà.'],
  hang:['Cửa hàng, công ty','Lễ xin được bày tại nơi làm ăn, buôn bán.'],
  nhatho:['Nhà thờ họ','Lễ xin được bày tại nhà thờ họ.'],
  chua:['Chùa','Lễ xin được dâng nơi cửa chùa.'],
  den:['Đền, phủ, miếu','Lễ xin được dâng nơi cửa đền.'],
  mo:['Phần mộ','Lễ xin được bày trước phần mộ.'],
  dat:['Khu đất, công trình','Lễ xin được bày trên mảnh đất này.'],
  song:['Bờ sông, bờ biển','Lễ xin được bày bên bờ sông nước.'],
  xe:['Trước đầu xe','Lễ xin được bày trước đầu xe.']};
 const THAY='Con xin đọc thay lời khấn của gia chủ, kính dâng trước án.';
 /* nơi hợp với từng lễ, nơi đầu là nơi chọn sẵn */
 const HOP={thantai:['thap','hang'],viathantai:['thap','hang'],cohonthang:['cua','san','hang'],chungsinh:['cua','san','hang'],tamo:['mo'],thanhminh:['mo','nha'],giaothua:['san','cua','nha'],khaixuan:['hang','cua'],viatroi:['san','cua'],phatdan:['phat','chua'],vulan:['nha','chua','phat'],dongphong:['nha','san'],nhaptrang:['nha'],mocua:['mo'],bon9:['nha','chua'],tram:['nha','chua'],caitang:['mo'],dongtho:['dat'],catnoc:['dat'],khaitruong:['hang','cua'],xemoi:['xe','cua'],giaihan:['san','chua','cua'],cauduyen:['chua','den','nha'],cautu:['chua','den','nha'],cautai:['den','thap','nha'],cauan:['nha','chua','phat'],ledenchua:['chua','den'],trutaphoa:['nha','cua'],gio:['nha','nhatho'],thicu:['nha','chua','den'],cuoi:['nha','nhatho'],anhoi:['nha','nhatho'],mungtho:['nha','nhatho'],nhamoi:['nha','cua']};
 const DEM=['giaothua','giaihan','viatroi','trungthu'];
 return {NOI,THAY,HOP,DEM,hop:id=>HOP[id]||['nha','nhatho'],cau:()=>[THAY,...Object.values(NOI).map(x=>x[1])]}})();
if(typeof module!=='undefined')module.exports=ND_HO;
