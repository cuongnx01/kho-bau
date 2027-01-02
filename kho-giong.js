'use strict';
const get=id=>document.getElementById(id), query=get('query'), names=['age','region','sex','kind'], fields=names.map(get);
const cards=[...document.querySelectorAll('#voices article')], picks=[...document.querySelectorAll('[data-pick]')];
const status=get('count'), empty=get('empty'), more=get('more');
const agesKid=new Set(['3–5','6–10','11–15','kid-unknown']);
const agesAdult=new Set(['18–30','30–50','50–70','70+']);
const norm=s=>s.toLocaleLowerCase('vi').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
let audience='', limit=24;
const sync=()=>picks.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pick===audience)));
function show(){
 const words=norm(query.value).trim().split(/\s+/).filter(Boolean), matches=[];
 for(const c of cards){
  let match=(!audience||c.dataset.audience===audience)&&fields.every(f=>!f.value||c.dataset[f.id]===f.value)&&words.every(w=>norm(c.dataset.search).includes(w));
  if(match)matches.push(c);
  const hidden=!match||matches.length>limit;
  if(hidden&&!c.hidden)for(const a of c.querySelectorAll('audio'))a.pause();
  c.hidden=hidden;
 }
 const n=matches.length;
 status.textContent=n?('Đang hiện '+Math.min(n,limit)+' / '+n+' mẫu'):'0 mẫu';
 empty.hidden=!!n;
 empty.textContent=get('age').value==='70+'?'Kho chưa có mẫu đủ phù hợp với vai trên 70 tuổi.':'Không có mẫu khớp. Ông thử bỏ bớt bộ lọc nhé.';
 more.hidden=n<=limit;
 if(n>limit)more.textContent='Xem thêm '+Math.min(24,n-limit)+' mẫu';
 sync();
}
function refresh(){limit=24;show()}
query.addEventListener('input',refresh);
fields.forEach(f=>f.addEventListener('change',()=>{
 if(f.id==='age'){
  if(agesKid.has(f.value)&&audience==='Người lớn')audience='Trẻ em';
  if(agesAdult.has(f.value)&&audience==='Trẻ em')audience='Người lớn';
 } refresh()
}));
picks.forEach(b=>b.addEventListener('click',()=>{
 audience=b.dataset.pick;
 if((audience==='Người lớn'&&agesKid.has(get('age').value))||(audience==='Trẻ em'&&agesAdult.has(get('age').value)))get('age').value='';
 refresh()
}));
get('reset').addEventListener('click',()=>{query.value='';fields.forEach(f=>f.value='');audience='';refresh()});
more.addEventListener('click',()=>{limit+=24;show()});
document.addEventListener('play',e=>{for(const a of document.querySelectorAll('audio'))if(a!==e.target&&!a.paused)a.pause()},true);
function fromHash(){
 const h=location.hash.slice(1);
 if(h==='giong-moi'){location.replace('vbee.html#giong-moi');return}
 let card=h&&get(h);
 if(card&&card.dataset.search){query.value=h;refresh();card.scrollIntoView()}
}
window.addEventListener('hashchange',fromHash);
show();fromHash();
// Giọng ông tự nhân bản (cất trong máy này) hiện lên đầu kho
if(window.GR)GR.load().then(L=>{
 const moi=L.filter(g=>g.mau).map(g=>{
  const c=document.createElement('article'),src=GR.mau('rieng:'+g.id);
  c.dataset.age='Chưa rõ';c.dataset.region=g.region||'Chưa rõ';c.dataset.sex=g.sex||'';c.dataset.kind='Giọng nhân bản';c.dataset.audience='Người lớn';c.dataset.search=g.name+' giọng ông nhân bản '+g.sex+' miền '+g.region;
  c.innerHTML='<p class="meta"><strong>Giọng nhân bản</strong> · của ông, trên máy này</p><h2></h2><audio controls preload="none"></audio><p><a class="file dl">Tải MP3</a> · <a href="nhan-ban-giong.html">Quản lý</a></p>';
  c.querySelector('h2').textContent=g.name;c.querySelector('audio').src=src;const a=c.querySelector('.dl');a.href=src;a.download=g.name+'.mp3';return c});
 if(!moi.length)return;get('voices').prepend(...moi);cards.unshift(...moi);show();
});

