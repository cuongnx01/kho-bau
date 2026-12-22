/* Đặt ở đầu các trang nặng: xin chạy nhiều nhân CPU. Lần đầu trang tự tải lại một lần rất nhanh. */
(()=>{
  if(self.crossOriginIsolated||!('serviceWorker' in navigator)||!self.isSecureContext)return;
  let da=null;try{da=sessionStorage.getItem('kb-nhanh')}catch(e){return}
  if(da==='2')return;
  navigator.serviceWorker.register('sw-nhanh.js').then(async()=>{
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller)await new Promise(r=>{navigator.serviceWorker.addEventListener('controllerchange',r,{once:true});setTimeout(r,1500)});
    if(self.KB_BAN)return; // ông đã bắt đầu làm việc thì không tải lại
    sessionStorage.setItem('kb-nhanh',da?'2':'1');location.reload();
  }).catch(()=>{});
})();
