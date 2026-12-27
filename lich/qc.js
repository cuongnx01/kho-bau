'use strict';
/* Chỗ đặt quảng cáo trên bản web. Để null thì chỗ ấy hiện hoa văn (máy tính) hoặc ẩn đi (điện thoại).
   Muốn đặt banner: chép ảnh vào thư mục web/qc/ rồi điền, ví dụ
   trai:{anh:'qc/banner-trai.webp',link:'https://trang-cua-khach.vn',ten:'Tên người đặt quảng cáo'}
   trai, phai: hai bên màn hình máy tính, ảnh đứng 300×600. chan: cuối trang trên điện thoại, ảnh ngang 640×200, không hiện ở các mục cúng lễ, làm hộ, tu hành. App Android không hiện quảng cáo này. */
const QC={trai:null,phai:null,chan:null};
