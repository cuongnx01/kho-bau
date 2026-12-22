/* Bật chế độ chạy nhiều nhân CPU cho các trang nặng (tách nhạc, giọng nói…).
   GitHub Pages không cho đặt header nên phải thêm header ở đây. Không lưu bản cũ, không đụng tới trang khác. */
const NANG=/\/(tach-loi-nhac|giong-thanh-chu|chuyen-giong|chu-thanh-giong|lam-phim)\.html$/;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==self.location.origin)return;
  const nav=r.mode==='navigate'&&NANG.test(u.pathname),wk=r.destination==='worker';
  if(!nav&&!wk)return;
  e.respondWith(fetch(r).then(res=>{
    if(!res.ok||res.type==='opaqueredirect')return res;
    const h=new Headers(res.headers);
    h.set('Cross-Origin-Embedder-Policy','require-corp');h.set('Cross-Origin-Resource-Policy','same-origin');
    if(nav)h.set('Cross-Origin-Opener-Policy','same-origin');
    return new Response(res.body,{status:res.status,statusText:res.statusText,headers:h});
  }));
});
