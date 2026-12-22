/* Dữ liệu dùng chung giữa bản web và tool trên Win của cùng một máy.
   Tool giữ bản chính trên ổ cứng; web và tool cùng đọc, cùng ghi, sửa ở đâu bên kia cũng thấy. Không gửi gì ra ngoài máy. */
window.KBChung=(()=>{
  'use strict';
  const TOOL=!!window.KB_TOOL,U=TOOL?'':'http://127.0.0.1:8765',K='kb-dung-chung';
  const S={on:TOOL,ok:false,tool:TOOL};try{if(localStorage.getItem(K)==='1')S.on=true}catch(e){}
  S.goi=async(p,body)=>{
    const o={cache:'no-store'};if(body!==undefined){o.method='POST';o.headers={'Content-Type':'application/json'};o.body=typeof body==='string'?body:JSON.stringify(body)}
    const c=new AbortController(),t=setTimeout(()=>c.abort(),20000);o.signal=c.signal;
    try{const r=await fetch(U+'/kb/kho/'+p,o);const d=await r.json();if(!r.ok)throw new Error(d.error||('HTTP '+r.status));S.ok=true;return d}
    catch(e){S.ok=false;throw e}finally{clearTimeout(t)}
  };
  S.bat=async()=>{await S.goi('ghi-chu');S.on=true;localStorage.setItem(K,'1')};
  S.tat=()=>{S.on=TOOL;S.ok=false;localStorage.removeItem(K)};
  S.J=o=>JSON.stringify(o,(k,v)=>k[0]==='_'?undefined:v);
  /* Ghép ba bên theo mã từng vật: bên nào sửa thì lấy bên đó, hai bên cùng sửa một vật thì lấy bản ở đây. */
  S.ghep=(goc,day,kia)=>{
    const J=S.J,g=new Map(goc.map(o=>[o.id,J(o)])),d=new Set(day.map(o=>o.id)),k=new Map(kia.map(o=>[o.id,o])),out=[];
    for(const o of day){const b=g.get(o.id),t=k.get(o.id);
      if(b===undefined){out.push(o);continue}
      const s=J(o)===b;if(!t){if(!s)out.push(o);continue}
      out.push(s?t:o)}
    for(const o of kia)if(!d.has(o.id)){const b=g.get(o.id);if(b===undefined||J(o)!==b)out.push(o)}
    return out;
  };
  S.khoa=(ten,fn)=>navigator.locks?navigator.locks.request(ten,{ifAvailable:true},l=>l?fn():undefined):fn();
  /* Vài khóa localStorage của trang Làm phim (nhân vật, cảnh tự dựng, kịch bản đang viết). */
  S.khoaNho=async(nhom,ds)=>{
    if(!S.on)return false;let doi=false;
    await S.khoa('kb-chung-'+nhom,async()=>{
      const {items}=await S.goi(nhom),M=new Map(items.map(x=>[x.id,x]));
      for(const {ma,khoa,mang} of ds){
        const nk='kb-dc-'+khoa,raw=localStorage.getItem(khoa),Y=JSON.parse(localStorage.getItem(nk)||'null'),s=M.get(ma);
        const kia=!!s&&(!Y||s.rev!==Y.rev),day=raw!==null&&(!Y||raw!==Y.raw);
        if(!kia&&!day)continue;
        let val=raw,rev=s?s.rev:0;
        if(kia){const it=(await S.goi(nhom+'/'+ma)).item,v=it.data;rev=it.rev;
          if(mang)val=JSON.stringify(S.ghep(Y&&Y.raw?JSON.parse(Y.raw):[],raw?JSON.parse(raw):[],v||[]));
          else if(!day||(!Y&&!raw))val=JSON.stringify(v);
          if(val!==raw){localStorage.setItem(khoa,val);doi=true}
          if(val===JSON.stringify(v)){localStorage.setItem(nk,JSON.stringify({rev,raw:val}));continue}}
        const r=await S.goi(nhom+'/'+ma,{base:rev,name:ma,data:JSON.parse(val)});
        if(r.ok)localStorage.setItem(nk,JSON.stringify({rev:r.rev,raw:val}));
      }});
    return doi;
  };
  return S;
})();
