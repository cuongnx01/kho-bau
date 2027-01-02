/* Thanh điều hướng cố định ở đầu mọi trang của Kho báu */
(()=>{
const css=`#topnav{position:sticky;top:0;z-index:2000;display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;padding:.5rem .75rem;background:#0b141c;border-bottom:1px solid #2a4252;font:600 .95rem/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-overflow-scrolling:touch}
#topnav a{flex:0 0 auto;white-space:nowrap;padding:.5rem .8rem;border:1px solid #2a4252;border-radius:.5rem;color:#e8f1f5;text-decoration:none;background:#14232e}
#topnav a:hover{border-color:#7ee0c3}
#topnav .sh{display:none}#kbmenu{display:none}@media(max-width:700px){#topnav{padding:.35rem .5rem;gap:.4rem;max-height:80vh;overflow:auto}#kbmenu{display:block;font:inherit;padding:.5rem .8rem;border:1px solid #7ee0c3;border-radius:.5rem;color:#e8f1f5;background:#1d3a40;cursor:pointer;margin:0 0 0 auto!important;order:1}#topnav a{padding:.6rem .7rem;font-size:.95rem}#topnav:not(.mo) a:not([aria-current=page]){display:none}#topnav.mo{display:grid;grid-template-columns:1fr 1fr}#topnav.mo a{white-space:normal}#topnav.mo #kbmenu{order:-1;grid-column:1/-1;margin:0!important}#topnav .l{display:inline}}
#topnav a[aria-current=page]{border-color:#7ee0c3;color:#7ee0c3;background:#1d3a40}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const here=location.pathname.split('/').pop()||'index.html';
const isHome=here==='index.html';
const isVault=['kho-giong.html','vbee.html','vieneu-v4.html','giong-viet.html','giong-nguoi-lon.html'].includes(here);
const sfxHash=()=>location.hash==='#tieng-dong'||location.hash==='#tieng-dong-vat';
const items=[['index.html','🏠 Trang chủ|🏠 Chủ','home'],['kho-giong.html','🗂️ Kho giọng|🗂️ Giọng','vault'],['kho-giong.html#tieng-dong','🔊 Tiếng động','sfx'],['chu-thanh-giong.html','✍️ Chữ thành giọng nói|✍️ Chữ→giọng','tts'],['giong-thanh-chu.html','🎙️ Giọng thành chữ|🎙️ Giọng→chữ','stt'],['tach-loi-nhac.html','🎤 Tách lời và nhạc|🎤 Tách nhạc','sep'],['chuyen-giong.html','🔁 Chuyển giọng|🔁 Đổi giọng','conv'],['nhan-ban-giong.html','🧬 Nhân bản giọng|🧬 Nhân bản','clone'],['tai-video.html','⬇️ Tải video|⬇️ Tải','dlv'],['lam-phim.html','🎬 Làm phim|🎬 Phim','film'],['nen-file.html','🗜️ Nén file|🗜️ Nén','zip'],['chuyen-doi-tep.html','🔄 Chuyển đổi tệp|🔄 Đổi tệp','cvt'],['bang-trang.html','🗒️ Ghi chú|🗒️ Ghi chú','board']];
const nav=document.createElement('nav');nav.id='topnav';nav.setAttribute('aria-label','Chuyển mục');
const curOf=()=>isHome?'home':isVault?(here==='kho-giong.html'&&sfxHash()?'sfx':'vault'):here==='chu-thanh-giong.html'?'tts':here==='giong-thanh-chu.html'?'stt':here==='tach-loi-nhac.html'?'sep':here==='chuyen-giong.html'?'conv':here==='nhan-ban-giong.html'?'clone':(here==='tai-video.html'||here==='tai-video-huong-dan.html')?'dlv':here==='lam-phim.html'?'film':here==='nen-file.html'?'zip':here==='chuyen-doi-tep.html'?'cvt':here==='bang-trang.html'?'board':'home';
const cur=curOf();
for(const [h,t,k] of items){const a=document.createElement('a');a.href=h;if(t.includes('|')){const [l,sh]=t.split('|');a.innerHTML='<span class="l"></span><span class="sh"></span>';a.firstChild.textContent=l;a.lastChild.textContent=sh}else a.textContent=t;a.dataset.k=k;if(k==='dlv'&&cur!=='dlv'){a.target='_blank';a.rel='noopener'}if(k===cur)a.setAttribute('aria-current','page');nav.appendChild(a)}
const mb=document.createElement('button');mb.id='kbmenu';mb.type='button';mb.textContent='☰ Menu';mb.setAttribute('aria-expanded','false');mb.setAttribute('aria-controls','topnav');
const mo=v=>{nav.classList.toggle('mo',v);mb.textContent=v?'✕ Đóng menu':'☰ Menu';mb.setAttribute('aria-expanded',v)};mb.onclick=e=>{e.stopPropagation();mo(!nav.classList.contains('mo'))};
nav.appendChild(mb);document.addEventListener('click',e=>{if(nav.classList.contains('mo')&&!e.target.closest('#kbmenu'))mo(false)});
document.body.insertBefore(nav,document.body.firstChild);
if(!document.querySelector('link[rel~=icon]')){const ic=document.createElement('link');ic.rel='icon';ic.href='favicon.ico';document.head.appendChild(ic)}
if(here==='kho-giong.html'){
  const mark=()=>{nav.querySelectorAll('a').forEach(a=>a.removeAttribute('aria-current'));nav.querySelector(`[data-k=${sfxHash()?'sfx':'vault'}]`).setAttribute('aria-current','page')};
  nav.querySelector('[data-k=vault]').addEventListener('click',e=>{e.preventDefault();const all=document.querySelector('[data-pick=""]');if(all)all.click();else{history.replaceState(null,'',location.pathname)}window.scrollTo({top:0});mark()});
  window.addEventListener('hashchange',mark);
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#sfxBtn,[data-pick]'))setTimeout(mark,0)});
}
})();
