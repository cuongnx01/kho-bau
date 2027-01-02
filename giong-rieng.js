/* Giọng ông tự nhân bản: cất trong máy đang dùng (IndexedDB), không gửi đi đâu. Các trang đọc giọng dùng chung file này. */
(()=>{
const NHAN='🧬 Giọng ông nhân bản';
let db=null,ds=[],nap=null;
const mo=()=>db||=new Promise((ok,no)=>{const r=indexedDB.open('kb-giong-rieng',1);r.onupgradeneeded=()=>r.result.createObjectStore('giong',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}).catch(e=>{db=null;throw e});
const lam=async(che,f)=>{const d=await mo();return new Promise((ok,no)=>{const t=d.transaction('giong',che),q=f(t.objectStore('giong'));t.oncomplete=()=>ok(q&&q.result);t.onerror=t.onabort=()=>no(t.error||new Error('máy không cho lưu'))})};
const load=()=>nap||=lam('readonly',s=>s.getAll()).then(a=>ds=a.sort((x,y)=>y.t-x.t)).catch(()=>ds=[]);
const lai=()=>{nap=null;return load()};
const tim=k=>ds.find(g=>'rieng:'+g.id===k||'rieng/'+g.id===k);
const url=new Map();
const b64=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
const unb64=s=>{const m=/^data:(audio\/[\w.+-]+)[^,]*;base64,([A-Za-z0-9+/=]+)$/.exec(s||'');if(!m)return null;const t=atob(m[2]),u=new Uint8Array(t.length);for(let i=0;i<t.length;i++)u[i]=t.charCodeAt(i);return new Blob([u],{type:m[1]})};
const so=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite);
const dung=g=>g&&typeof g.name==='string'&&g.name.trim()&&so(g.e,192)&&Array.isArray(g.c)&&g.c.length>0&&g.c.length<=110&&g.c.every(r=>so(r,16)&&r.every(v=>Number.isInteger(v)&&v>=0&&v<1024));
const moi=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
window.GR={
  load,list:()=>ds,tim,
  // Thêm nhóm giọng riêng lên đầu danh sách giọng đọc từ tts/giong.json
  them:async d=>{await load();if(ds.length)d.groups.unshift([NHAN,ds.map(g=>['rieng/'+g.id,g.name,g.sex,g.region,'rieng:'+g.id,[g.name,g.sex,g.region].filter(Boolean).join(' · ')])]);return d},
  // Dữ liệu giọng gửi kèm cho bộ đọc; giọng có sẵn thì trả về undefined
  du:k=>{if(!/^rieng:/.test(k||''))return undefined;const g=tim(k);if(!g)throw new Error('giọng nhân bản này không có trên máy đang dùng. Ông nhập file giọng ở mục Nhân bản giọng, hoặc chọn giọng khác');return {e:g.e,c:g.c}},
  mau:k=>{const g=tim(k);if(!g||!g.mau)return '';if(!url.has(g.id))url.set(g.id,URL.createObjectURL(g.mau));return url.get(g.id)},
  quen:id=>{if(url.has(id)){URL.revokeObjectURL(url.get(id));url.delete(id)}},
  luu:async g=>{g={...g,id:g.id||moi(),t:g.t||Date.now()};await lam('readwrite',s=>s.put(g));await lai();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}return g},
  xoa:async id=>{await lam('readwrite',s=>s.delete(id));if(url.has(id)){URL.revokeObjectURL(url.get(id));url.delete(id)}await lai()},
  xuat:async L=>new Blob([JSON.stringify({loai:'kho-bau-giong',ban:1,giong:await Promise.all(L.map(async g=>({name:g.name,sex:g.sex,region:g.region,e:g.e,e0:g.e0||null,c:g.c,diem:g.diem,mau:g.mau?await b64(g.mau):null,goc:g.goc?await b64(g.goc):null})))})],{type:'application/json'}),
  nhap:async f=>{let d;try{d=JSON.parse(await f.text())}catch(e){throw new Error('file này không phải file giọng của Kho báu')}
    if(!d||d.loai!=='kho-bau-giong'||!Array.isArray(d.giong)||!d.giong.length||!d.giong.every(dung))throw new Error('file này không phải file giọng của Kho báu');
    let n=0;for(const g of d.giong){let name=g.name.trim().slice(0,60),i=2;while(ds.some(x=>x.name===name))name=g.name.trim().slice(0,56)+' '+i++;
      await GR.luu({name,sex:/^(Nam|Nữ)$/.test(g.sex)?g.sex:'',region:/^(Bắc|Trung|Nam)$/.test(g.region)?g.region:'',e:g.e,e0:so(g.e0,192)?g.e0:null,c:g.c,diem:Number.isFinite(g.diem)?g.diem:null,mau:unb64(g.mau),goc:unb64(g.goc)});n++}
    return n},
};
})();
