'use strict';
// Số bản: 'so' tăng 1 mỗi lần phát hành, 'ten' là tên hiện cho người dùng. ra-ban.sh đọc hai số này.
const BAN={so:9,ten:'1.8'};
// Tệp nào hỏng hoặc thiếu thì đếm lại, để app Android biết mà quay về bản cũ
window.LOIBAN=0;addEventListener('error',()=>{window.LOIBAN++},true);
