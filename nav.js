/* Thanh điều hướng cố định ở đầu mọi trang của Kho báu */
(()=>{
const css=`#topnav{position:sticky;top:0;z-index:2000;display:flex;gap:.4rem;flex-wrap:wrap;align-items:center;padding:.5rem .75rem;background:#0b141c;border-bottom:1px solid #2a4252;font:600 .95rem/1.2 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-overflow-scrolling:touch}
#topnav a{flex:0 0 auto;white-space:nowrap;padding:.5rem .8rem;border:1px solid #2a4252;border-radius:.5rem;color:#e8f1f5;text-decoration:none;background:#14232e}
#topnav a:hover{border-color:#7ee0c3}
#topnav .sh{display:none}@media(max-width:560px){#topnav{padding:.4rem .3rem;gap:.2rem}#topnav a{padding:.45rem .4rem;font-size:.78rem}#topnav .l{display:none}#topnav .sh{display:inline}}
#topnav a[aria-current=page]{border-color:#7ee0c3;color:#7ee0c3;background:#1d3a40}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const here=location.pathname.split('/').pop()||'index.html';
const isHome=here==='index.html';
const isVault=['kho-giong.html','vbee.html','vieneu-v4.html','giong-viet.html','giong-nguoi-lon.html'].includes(here);
const sfxHash=()=>location.hash==='#tieng-dong'||location.hash==='#tieng-dong-vat';
const items=[['index.html','🏠 Trang chủ|🏠 Chủ','home'],['kho-giong.html','🗂️ Kho giọng|🗂️ Giọng','vault'],['kho-giong.html#tieng-dong','🔊 Tiếng động','sfx'],['chu-thanh-giong.html','✍️ Chữ thành giọng nói|✍️ Chữ→giọng','tts'],['giong-thanh-chu.html','🎙️ Giọng thành chữ|🎙️ Giọng→chữ','stt'],['tach-loi-nhac.html','🎤 Tách lời và nhạc|🎤 Tách nhạc','sep'],['chuyen-giong.html','🔁 Chuyển giọng|🔁 Đổi giọng','conv'],['tai-video.html','⬇️ Tải video|⬇️ Tải','dlv'],['lam-phim.html','🎬 Làm phim|🎬 Phim','film'],['nen-file.html','🗜️ Nén file|🗜️ Nén','zip'],['chuyen-doi-tep.html','🔄 Chuyển đổi tệp|🔄 Đổi tệp','cvt'],['tang-truong.html','📈 Tăng trưởng kênh|📈 Kênh','grow'],['quan-ly-ban-hang.html','🧾 Quản lý bán hàng|🧾 Bán hàng','shop'],['van-ban.html','📝 Soạn văn bản|📝 Văn bản','doc'],['bang-tinh.html','📊 Bảng tính|📊 Bảng','sheet']];
const nav=document.createElement('nav');nav.id='topnav';nav.setAttribute('aria-label','Chuyển mục');
const curOf=()=>isHome?'home':isVault?(here==='kho-giong.html'&&sfxHash()?'sfx':'vault'):here==='chu-thanh-giong.html'?'tts':here==='giong-thanh-chu.html'?'stt':here==='tach-loi-nhac.html'?'sep':here==='chuyen-giong.html'?'conv':(here==='tai-video.html'||here==='tai-video-huong-dan.html')?'dlv':here==='lam-phim.html'?'film':here==='nen-file.html'?'zip':here==='chuyen-doi-tep.html'?'cvt':here==='tang-truong.html'?'grow':here==='quan-ly-ban-hang.html'?'shop':here==='van-ban.html'?'doc':here==='bang-tinh.html'?'sheet':'home';
const cur=curOf();
for(const [h,t,k] of items){const a=document.createElement('a');a.href=h;if(t.includes('|')){const [l,sh]=t.split('|');a.innerHTML='<span class="l"></span><span class="sh"></span>';a.firstChild.textContent=l;a.lastChild.textContent=sh}else a.textContent=t;a.dataset.k=k;if(k==='dlv'&&cur!=='dlv'){a.target='_blank';a.rel='noopener'}if(k===cur)a.setAttribute('aria-current','page');nav.appendChild(a)}
document.body.insertBefore(nav,document.body.firstChild);
if(here==='kho-giong.html'){
  const mark=()=>{nav.querySelectorAll('a').forEach(a=>a.removeAttribute('aria-current'));nav.querySelector(`[data-k=${sfxHash()?'sfx':'vault'}]`).setAttribute('aria-current','page')};
  nav.querySelector('[data-k=vault]').addEventListener('click',e=>{e.preventDefault();const all=document.querySelector('[data-pick=""]');if(all)all.click();else{history.replaceState(null,'',location.pathname)}window.scrollTo({top:0});mark()});
  window.addEventListener('hashchange',mark);
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#sfxBtn,[data-pick]'))setTimeout(mark,0)});
}
})();
