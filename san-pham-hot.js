/* Săn sản phẩm hot — bản thử. Dữ liệu sản phẩm và quảng cáo ở bản này là DỮ LIỆU MẪU để thử giao diện.
   Từ khóa hot là dữ liệu thật từ Google Trends (RSS công khai), chụp ngày ghi trong data/trends.json. */
(function(){
const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const IND=[
['Thực phẩm chức năng, vitamin',['Viên canxi + D3','Vitamin C sủi','Omega-3 dầu cá','Kẽm + Magie viên','Collagen uống']],
['Chăm sóc da (skincare)',['Kem chống nắng SPF50','Serum vitamin C','Sữa rửa mặt dịu nhẹ','Kem dưỡng ẩm B5','Toner cấp nước']],
['Trang điểm (makeup)',['Son lì lâu trôi','Kem nền mỏng nhẹ','Mascara chống nước','Phấn má dạng kem','Cushion che phủ']],
['Chăm sóc tóc',['Dầu gội lưu hương','Xịt dưỡng tóc','Ủ tóc phục hồi','Tinh dầu dưỡng tóc','Dầu gội bồ kết']],
['Nước hoa, xịt thơm',['Nước hoa xịt tóc','Body mist hương trái cây','Nước hoa mini chiết','Nước hoa khô dạng sáp','Xịt thơm quần áo']],
['Chăm sóc cá nhân',['Kem đánh răng làm trắng','Dao cạo râu điện','Băng vệ sinh hữu cơ','Chỉ nha khoa','Nước súc miệng']],
['Thiết bị sức khỏe, massage',['Máy massage cổ vai','Máy đo huyết áp','Súng massage cầm tay','Máy đo đường huyết','Gối massage nhiệt']],
['Quần áo nữ',['Váy midi hoa nhí','Áo thun baby tee','Đầm công sở','Quần ống rộng','Áo khoác gió mỏng']],
['Quần áo nam',['Áo polo basic','Quần jogger','Áo sơ mi linen','Áo khoác bomber','Quần short thể thao']],
['Giày dép',['Giày sneaker trắng','Dép quai ngang','Giày chạy bộ','Sandal đế bánh mì','Giày lười da']],
['Túi xách, ví, phụ kiện',['Túi tote vải','Ví mini da','Balo laptop chống nước','Túi đeo chéo','Thắt lưng da']],
['Đồng hồ, trang sức',['Đồng hồ minimalist','Dây chuyền bạc','Vòng tay charm','Đồng hồ thông minh dây da','Bông tai ngọc trai']],
['Đồ gia dụng, đồ bếp',['Nồi chiên không dầu','Máy xay mini','Bình giữ nhiệt','Máy hút bụi cầm tay','Hộp cơm điện']],
['Nội thất, trang trí nhà',['Đèn ngủ cảm ứng','Kệ treo tường','Thảm trải sàn','Tranh canvas','Gương trang điểm đèn LED']],
['Phòng tắm, giặt giũ, dọn dẹp',['Nước giặt hữu cơ','Cây lau nhà xoay','Viên tẩy lồng giặt','Giá để đồ nhà tắm','Khăn tắm sợi tre']],
['Thú cưng',['Pate cho mèo','Cát vệ sinh đậu nành','Đồ chơi cho chó','Máy cho ăn tự động','Dây dắt phản quang']],
['Điện thoại, phụ kiện điện thoại',['Ốp lưng trong suốt','Sạc nhanh 65W','Cáp sạc bện dù','Giá đỡ điện thoại','Kính cường lực']],
['Máy tính, thiết bị văn phòng',['Chuột không dây','Bàn phím cơ','Giá đỡ laptop','Hub USB-C','Webcam full HD']],
['Đồ điện tử nhỏ',['Tai nghe không dây','Loa bluetooth mini','Camera hành trình','Sạc dự phòng','Đèn livestream']],
['Đồ thông minh, thiết bị đeo',['Vòng đeo tay sức khỏe','Ổ cắm thông minh','Camera an ninh WiFi','Khóa cửa vân tay','Nhẫn thông minh']],
['Sữa, đồ ăn dặm, tã bỉm',['Tã quần siêu mỏng','Bột ăn dặm','Khăn ướt không mùi','Sữa công thức','Bình sữa chống đầy hơi']],
['Đồ dùng cho bé',['Xe đẩy gấp gọn','Đồ chơi gỗ','Quần áo sơ sinh cotton','Ghế ăn dặm','Địu em bé']],
['Đồ ăn vặt, thực phẩm đóng gói',['Hạt dinh dưỡng mix','Rong biển ăn liền','Bánh gạo','Khô gà lá chanh','Trái cây sấy']],
['Cà phê, trà, đồ uống',['Cà phê hòa tan 3in1','Trà thảo mộc túi lọc','Cà phê viên sủi','Bột matcha','Trà sữa hòa tan']],
['Đặc sản, thực phẩm hữu cơ',['Mật ong rừng','Gạo hữu cơ','Nước mắm truyền thống','Nấm linh chi','Dầu oliu']],
['Gym, yoga, chạy bộ',['Whey protein','Thảm yoga','Dây kháng lực','Bình lắc protein','Quần legging tập']],
['Cắm trại, câu cá, đi phượt',['Lều cắm trại','Cần câu máy','Đèn pin sạc','Ghế gấp dã ngoại','Mồi câu giả']],
['Xe đạp, xe máy, ô tô',['Mũ bảo hiểm','Camera lùi','Bơm lốp mini','Dầu nhớt xe máy','Khóa chống trộm']],
['Sách, văn phòng phẩm, quà tặng',['Sổ tay bìa cứng','Bút gel','Hộp quà handmade','Sách kỹ năng','Bộ sticker']],
['Đồ chơi, sở thích, mô hình',['Mô hình lắp ráp','Bộ xếp hình','Thẻ bài sưu tầm','Đồ chơi giải áp','Bảng vẽ điện tử']],
['Sản phẩm in theo yêu cầu (POD)',['Áo thun in tên','Cốc in ảnh','Ốp lưng in theo ảnh','Túi vải in logo','Gối ôm in hình']]];
const FAM=[0,1,2,3,4,6,25].map(String);
const CTRY=[['VN','Việt Nam','vi'],['TH','Thái Lan','th'],['ID','Indonesia','id'],['MY','Malaysia','my'],['PH','Philippines','ph'],['SG','Singapore','sg'],['CN','Trung Quốc','cn'],['JP','Nhật Bản','jp'],['KR','Hàn Quốc','kr'],['IN','Ấn Độ','in'],['US','Mỹ','us'],['CA','Canada','ca'],['GB','Anh','gb'],['DE','Đức','de'],['FR','Pháp','fr'],['EU','EU khác (Ý, Tây Ban Nha)','eu'],['AU','Úc','au'],['AE','Trung Đông (UAE, Saudi)','ae'],['BR','Brazil','br'],['MX','Mexico','mx']];
const PLAT={VN:['Shopee','Lazada','TikTok Shop','Tiki'],TH:['Shopee','Lazada','TikTok Shop'],ID:['Tokopedia','Shopee','TikTok Shop'],MY:['Shopee','Lazada','TikTok Shop'],PH:['Shopee','Lazada','TikTok Shop'],SG:['Shopee','Lazada','Amazon'],CN:['Taobao','Tmall','JD','Pinduoduo','Douyin','Xiaohongshu','1688'],JP:['Amazon','Rakuten'],KR:['Coupang','Naver'],IN:['Amazon','Flipkart'],US:['Amazon','Walmart','TikTok Shop','eBay','Etsy'],CA:['Amazon','Walmart'],GB:['Amazon'],DE:['Amazon','Otto'],FR:['Amazon','Cdiscount'],EU:['Amazon'],AU:['Amazon','eBay','Kogan'],AE:['Amazon','Noon'],BR:['Mercado Libre','Shopee'],MX:['Mercado Libre','Amazon']};
const SOCIAL=['TikTok','YouTube','Instagram','Facebook','Pinterest','Reddit'];
const WIN=[['7','7 ngày gần đây',7],['30','30 ngày gần đây',30],['180','6 tháng gần đây',180],['365','1 năm gần đây',365],['all','Toàn thời gian',1500]];
const NOTE={0:'Thực phẩm bảo vệ sức khỏe: phải công bố sản phẩm; quảng cáo không được nói như thuốc.',1:'Mỹ phẩm: cần phiếu công bố mỹ phẩm.',2:'Mỹ phẩm: cần phiếu công bố mỹ phẩm.',3:'Mỹ phẩm: cần phiếu công bố mỹ phẩm.',4:'Nước hoa là mỹ phẩm: cần phiếu công bố; kiểm tra quy định chất lỏng dễ cháy khi vận chuyển.',5:'Một số mặt hàng là mỹ phẩm hoặc thiết bị y tế: cần phân loại.',6:'Có thể thuộc trang thiết bị y tế: cần phân loại và giấy phép lưu hành.',12:'Hàng điện có thể cần chứng nhận hợp quy.',16:'Thiết bị có pin hoặc sóng vô tuyến cần hợp quy khi nhập khẩu.',17:'Thiết bị điện tử cần hợp quy khi nhập khẩu.',18:'Thiết bị có pin hoặc sóng vô tuyến cần hợp quy khi nhập khẩu.',19:'Thiết bị có pin hoặc sóng vô tuyến cần hợp quy khi nhập khẩu.',20:'Thực phẩm cho trẻ nhỏ: quy định chặt về công bố, nhãn, quảng cáo.',21:'Đồ dùng, đồ chơi cho trẻ cần chứng nhận an toàn.',22:'Thực phẩm: cần công bố an toàn thực phẩm và nhãn phụ tiếng Việt.',23:'Thực phẩm, đồ uống: cần công bố an toàn thực phẩm và nhãn phụ tiếng Việt.',24:'Thực phẩm: cần công bố an toàn thực phẩm và nhãn phụ tiếng Việt.',25:'Thực phẩm bổ sung (whey…) xem như thực phẩm bảo vệ sức khỏe: cần công bố.',27:'Mũ bảo hiểm và phụ tùng cần hợp quy.',30:'Đồ chơi trẻ em cần chứng nhận hợp quy.'};
function rng(seed){let a=seed>>>0;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function hash(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const BIGBRAND=0.12;
const ALL=[];
CTRY.forEach(([cc,cn])=>IND.forEach(([iname,names],ii)=>{
  const R=rng(hash(cc+'|'+ii)),n=3;
  for(let k=0;k<n;k++){
    const nm=names[Math.floor(R()*names.length)],plat=PLAT[cc][Math.floor(R()*PLAT[cc].length)];
    const price=+(2+R()*R()*60).toFixed(2),rating=+(3.6+R()*1.35).toFixed(1),reviews=Math.floor(20+Math.pow(R(),3)*30000);
    const soldAll=Math.floor(500+Math.pow(R(),2.2)*400000);
    const trend=0.3+R()*1.6;               // >1 đang lên
    const sold={all:soldAll,365:Math.floor(soldAll*(.55+R()*.15)),180:Math.floor(soldAll*(.3+R()*.1)*trend),30:Math.floor(soldAll*(.06+R()*.05)*trend),7:Math.floor(soldAll*(.015+R()*.012)*trend)};
    const growth=Math.round((trend-1)*100+(R()-.5)*30);
    const shops=Math.floor(5+R()*400),interest=Math.floor(10+R()*90);
    const ads=Math.floor(Math.pow(R(),2)*40),adDays=ads?Math.floor(3+R()*160):0,big=R()<BIGBRAND;
    ALL.push({id:ALL.length,real:false,cc,cn,ii,ind:iname,name:nm+' (mẫu)',kw:nm,plat,price,rating,reviews,sold,growth,shops,interest,ads,adDays,big,adSrc:ads?['Meta','TikTok','Google'].filter(()=>R()>.4).join(', ')||'Meta':''});
  }}));
function lsGet(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function lsSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
const FAV=lsGet('sph.fav',{}),IMP=lsGet('sph.imp',[]);
IMP.forEach((r,i)=>ALL.push(Object.assign({id:'r'+i,real:true},r)));
let TR=null,HI=null;
const st={mode:'prod',hideMau:false,fav:false,kwNew:false,inds:new Set(FAM.concat(['-1'])),ctry:new Set(['VN','US','CN','TH']),plats:new Set(),win:'30',sort:'hot',minrev:50,adhot:false,q:'',pmin:'',pmax:'',note:true,shown:100};
function checks(boxId,list,set,label){
  $(boxId).innerHTML=list.map(([v,t])=>'<label class="chk"><input type="checkbox" value="'+esc(v)+'"'+(set.has(v)?' checked':'')+'> '+esc(t)+'</label>').join('');
  $(boxId).querySelectorAll('input').forEach(i=>i.onchange=()=>{i.checked?set.add(i.value):set.delete(i.value);st.shown=100;render()});
}
function drawFilters(){
  checks('inds',IND.map((x,i)=>[String(i),(i+1)+'. '+x[0]]).concat([['-1','Chưa phân ngành (file ông nạp)']]),st.inds);
  checks('ctry',CTRY.map(c=>[c[0],c[1]]),st.ctry);
  const pl=new Set();CTRY.forEach(c=>{if(st.ctry.has(c[0]))PLAT[c[0]].forEach(p=>pl.add(p))});
  [...st.plats].forEach(p=>{if(!pl.has(p))st.plats.delete(p)});
  checks('plats',[...pl].map(p=>[p,p]),st.plats);
}
function winSold(p){return p.sold[st.win]!=null?p.sold[st.win]:(p.sold.any||0)}
function est(p){return p.rev!=null?p.rev:winSold(p)*(p.price||0)}
function bayes(p){const r=p.rating==null?0:p.rating,n=p.reviews||0;return (r*n+4.0*50)/(n+50)}
function fk(p){return String(hash(p.name+'|'+p.cc+'|'+p.plat))}
function cc2(p){return /^[A-Z]{2}$/.test(p.cc)&&p.cc!=='EU'?p.cc:''}
function adScore(p){return p.ads&&!p.big?Math.min(1,p.ads/20)*Math.min(1,p.adDays/90):0}
function pass(p){
  if(!st.inds.has(String(p.ii))||!st.ctry.has(p.cc))return false;
  if(st.plats.size&&!st.plats.has(p.plat))return false;
  if(st.hideMau&&!p.real)return false;
  if(st.fav&&!(fk(p) in FAV))return false;
  if(p.reviews!=null&&p.reviews<st.minrev)return false;
  if(st.adhot&&!(p.ads>=8&&p.adDays>=30&&!p.big))return false;
  if(st.q&&!(p.name+' '+p.ind).toLowerCase().includes(st.q.toLowerCase()))return false;
  if(p.price!=null){if(st.pmin!==''&&p.price<+st.pmin)return false;if(st.pmax!==''&&p.price>+st.pmax)return false}else if(st.pmin!==''||st.pmax!=='')return false;
  return true;
}
function score(rows){
  const mx=a=>Math.max(1,...a),ms=mx(rows.map(winSold)),mg=mx(rows.map(r=>Math.max(0,r.growth)));
  rows.forEach(p=>{const short=(st.win==='7'||st.win==='30')?1:.5;
    p.hot=Math.round(100*(0.35*winSold(p)/ms+0.25*short*Math.max(0,p.growth)/mg+0.2*Math.min(1,Math.max(0,((p.rating==null?3:p.rating)-3)/2))+0.2*adScore(p)))});
}
function lowv(p){return p.interest==null||!p.shops?-1:p.interest/p.shops}
const SORTS={hot:['Sản phẩm hot (điểm tổng hợp)',(a,b)=>b.hot-a.hot],best:['Bán chạy (xếp hạng cao)',(a,b)=>(b.hot*.6+b.sold.all/4000)-(a.hot*.6+a.sold.all/4000)],sold:['Bán nhiều nhất (số lượng)',(a,b)=>winSold(b)-winSold(a)],rev:['Doanh số cao nhất (ước tính)',(a,b)=>est(b)-est(a)],rate:['Đánh giá tốt nhất',(a,b)=>bayes(b)-bayes(a)],grow:['Tăng nhanh nhất',(a,b)=>b.growth-a.growth],low:['Ít cạnh tranh (nhiều quan tâm, ít shop)',(a,b)=>lowv(b)-lowv(a)],ad:['Quảng cáo đang hot',(a,b)=>adScore(b)-adScore(a)]};
$('sort').innerHTML=Object.entries(SORTS).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('');
$('win').innerHTML=WIN.map(w=>'<option value="'+w[0]+'">'+w[1]+'</option>').join('');
const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+' tr':n>=1e3?(n/1e3).toFixed(1)+'K':String(n);
const money=n=>'$'+(n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e3?(n/1e3).toFixed(1)+'K':n.toFixed(0));
function searchUrl(p){const q=encodeURIComponent(p.kw);const m={Shopee:'https://shopee.vn/search?keyword=',Lazada:'https://www.lazada.vn/catalog/?q=',Tiki:'https://tiki.vn/search?q=',Amazon:'https://www.amazon.com/s?k='};return m[p.plat]?m[p.plat]+q:'https://www.google.com/search?q='+q+'+'+encodeURIComponent(p.plat)}
function dateRange(){const d=new Date(),f=x=>x.toISOString().slice(0,10),s=new Date(d);const w=st.win;if(w==='7')return'now 7-d';if(w==='30')return'today 1-m';if(w==='365')return'today 12-m';if(w==='all')return'all';s.setMonth(s.getMonth()-6);return f(s)+' '+f(d)}
function trendsUrl(k,geo){return'https://trends.google.com/trends/explore?q='+encodeURIComponent(k)+(geo&&geo.length===2&&geo!=='EU'?'&geo='+geo:'')+'&date='+encodeURIComponent(dateRange())}
let cur=[];
const SRCQ=(q,cc)=>({'TikTok':'https://www.tiktok.com/search?q='+q,'YouTube':'https://www.youtube.com/results?search_query='+q,'Instagram':'https://www.google.com/search?q=site%3Ainstagram.com+'+q,'Facebook':'https://www.facebook.com/search/posts?q='+q,'Pinterest':'https://www.pinterest.com/search/pins/?q='+q,'Reddit':'https://www.reddit.com/search/?q='+q});
function socialLinks(k){const q=encodeURIComponent(k),m=SRCQ(q);return SOCIAL.map(n=>'<a target="_blank" rel="noopener" href="'+m[n]+'">'+n+'</a>').join(' · ')}
function adLinks(p){const c=cc2(p)||'ALL',q=encodeURIComponent(p.kw);return '<a target="_blank" rel="noopener" href="https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country='+c+'&q='+q+'&search_type=keyword_unordered">Meta</a> · <a target="_blank" rel="noopener" href="https://ads.tiktok.com/business/creativecenter/inspiration/topads/pc/en">TikTok</a> · <a target="_blank" rel="noopener" href="https://adstransparency.google.com/'+(cc2(p)?'?region='+cc2(p):'')+'">Google</a>'}
function metric(p){switch(st.sort){case'sold':return winSold(p);case'rev':return est(p);case'rate':return bayes(p);case'grow':return p.growth;case'low':return lowv(p);case'ad':return adScore(p)*100;default:return p.hot}}
function metricTxt(p,v){switch(st.sort){case'sold':return fmt(v);case'rev':return money(v);case'rate':return v.toFixed(2)+'★';case'grow':return (v>=0?'+':'')+v+'%';case'low':return v<0?'—':v.toFixed(2);default:return Math.round(v)}}
function drawChart(rows){
  const top=rows.slice(0,10);if(!top.length){$('chartBox').hidden=true;return}
  const vals=top.map(metric),mx=Math.max(1e-9,...vals.map(Math.abs));
  $('chartTitle').textContent='Top 10 theo: '+SORTS[st.sort][0]+' · mốc '+WIN.find(w=>w[0]===st.win)[1];
  $('chart').innerHTML=top.map((p,i)=>'<div class="bar"><span title="'+esc(p.name)+'">'+(i+1)+'. '+esc(p.name)+'</span><span><i style="width:'+Math.max(2,Math.round(Math.abs(vals[i])/mx*100))+'%"></i></span><span>'+metricTxt(p,vals[i])+'</span></div>').join('');
  $('chartBox').hidden=false;
}
function renderProd(){
  const rows=ALL.filter(pass);score(rows);rows.sort(SORTS[st.sort][1]);cur=rows;drawChart(rows);
  const nr=rows.filter(r=>r.real).length;
  $('count').textContent='Tìm thấy '+rows.length+' sản phẩm: '+nr+' dòng thật (file ông nạp), '+(rows.length-nr)+' dòng mẫu. Đang hiện '+Math.min(rows.length,st.shown)+'.'+(IMP.length?'':' Chưa có dữ liệu thật nào được nạp.');
  const th='<tr><th>★</th><th>#</th><th>Sản phẩm</th><th>Ngành</th><th>Nước / sàn</th><th>Hot</th><th>Đã bán</th><th>Doanh số ước tính</th><th>Tăng</th><th>Đánh giá</th><th>Quảng cáo</th><th>Cạnh tranh</th><th>Mở</th><th>Lãi</th>'+(st.note?'<th>Lưu ý bán ở Việt Nam</th>':'')+'</tr>';
  const body=rows.slice(0,st.shown).map((p,i)=>{
    const k=fk(p),isf=k in FAV;
    const ad=p.ads?(p.big?'<span class="small">thương hiệu lớn, bỏ qua</span>':'<b>'+p.ads+'</b> mẫu'+(p.adDays?' · chạy <b>'+p.adDays+'</b> ngày':'')+(p.ads>=8&&p.adDays>=30?' <span class="ok">🔥</span>':'')+(p.adSrc?'<br><span class="small">'+esc(p.adSrc)+'</span>':'')):'<span class="small">'+(p.real?'file không có':'không thấy')+'</span>';
    const sold=winSold(p),soldNote=p.real&&p.baseWin&&p.baseWin!==st.win?'<br><span class="small">mốc của file</span>':'';
    return '<tr><td><button class="star'+(isf?' on':'')+'" data-k="'+k+'" title="Gắn yêu thích" type="button">'+(isf?'★':'☆')+'</button></td><td>'+(i+1)+'</td><td><b>'+esc(p.name)+'</b> '+(p.real?'<span class="tag real">thật</span>':'<span class="tag mau">mẫu</span>')+'<br><span class="small">'+(p.price!=null?'giá khoảng $'+(+p.price).toFixed(2):'không có giá')+'</span>'+(isf?'<br><input class="nt" data-k="'+k+'" placeholder="ghi chú" value="'+esc(FAV[k]||'')+'">':'')+'</td><td class="small">'+esc(p.ind)+'</td><td>'+esc(p.cn)+'<br><span class="small">'+esc(p.plat)+'</span></td><td><span class="pill">'+p.hot+'</span></td><td>'+fmt(sold)+soldNote+'</td><td>'+(est(p)?money(est(p)):'—')+'</td><td class="'+(p.noG?'small':p.growth>=0?'ok':'bad')+'">'+(p.noG?'—':(p.growth>=0?'+':'')+p.growth+'%')+'</td><td>'+(p.rating!=null?p.rating+'★<br><span class="small">'+fmt(p.reviews||0)+' lượt</span>':'<span class="small">—</span>')+'</td><td>'+ad+'<br><span class="small">Xem quảng cáo: '+adLinks(p)+'</span></td><td class="small">'+(p.shops!=null?p.shops+' shop':'—')+'</td><td class="small"><a target="_blank" rel="noopener" href="'+searchUrl(p)+'">Tìm trên sàn</a><br><a target="_blank" rel="noopener" href="'+trendsUrl(p.kw,p.cc)+'">Google Trends</a><br>'+socialLinks(p.kw)+'</td><td><button class="sec calcb" data-k="'+k+'" type="button">Tính lãi</button></td>'+(st.note?'<td class="small">'+esc(NOTE[p.ii]||'Chưa có lưu ý riêng; vẫn nên kiểm tra quy định nhập khẩu.')+'</td>':'')+'</tr>'}).join('');
  $('tbl').innerHTML=rows.length?'<table><thead>'+th+'</thead><tbody>'+body+'</tbody></table>':'<p class="warn">Không có sản phẩm nào khớp. Ông nới bộ lọc (bớt điều kiện, giảm số lượt đánh giá tối thiểu'+(st.hideMau?', hoặc bỏ tick "Ẩn dữ liệu mẫu" nếu chưa nạp file thật':'')+') rồi thử lại.</p>';
  $('more').hidden=rows.length<=st.shown;
}
function histCount(cc,k){
  if(!HI)return null;const N=st.win==='all'?99999:+st.win,cut=new Date(Date.now()-N*864e5).toISOString().slice(0,10);
  const days=HI.days.filter(d=>d.d>=cut),lk=k.toLowerCase();let c=0;days.forEach(d=>{if((d.geos[cc]||[]).some(x=>x.toLowerCase()===lk))c++});
  const all=HI.days,prev=all.length>=2?all[all.length-2]:null,isNew=prev&&prev.geos[cc]?!prev.geos[cc].some(x=>x.toLowerCase()===lk):false;
  return{c,n:days.length,isNew,hasPrev:!!prev}
}
function renderKw(){
  if(!TR){$('tbl').innerHTML='<p class="warn">Đang tải dữ liệu từ khóa…</p>';return}
  const nd=HI?HI.days.length:0;
  let html='<p class="small">Dữ liệu thật từ Google Trends (RSS công khai), chụp lúc <b>'+esc(TR.updated)+'</b>. Đây là các cụm tìm kiếm đang tăng mạnh trong 24 giờ gần nhất của từng nước, nên có cả bóng đá, tin tức: ông tìm theo chữ ở ô "Tìm theo chữ" để lọc. Lịch sử đã lưu: <b>'+nd+' ngày</b>'+(nd<2?' (mới bắt đầu, chưa so sánh được; mỗi ngày trang tự thêm một ngày khi bản tự chụp chạy)':'')+'. Cột "Xuất hiện" đếm số ngày từ khóa có mặt trong mốc thời gian ông chọn, trên số ngày đã lưu của mốc đó.</p>';
  if(nd>=2)html+='<label class="chk"><input type="checkbox" id="kwNew"'+(st.kwNew?' checked':'')+'> Chỉ từ khóa <b>mới xuất hiện</b> so với ngày trước</label>';
  let n=0;
  CTRY.forEach(([cc,cn])=>{if(!st.ctry.has(cc))return;const g=TR.geos[cc];
    if(!g){html+='<h3>'+esc(cn)+'</h3><p class="small">Chưa có từ khóa tự động cho nước này vì Google Trends không phục vụ '+(cc==='CN'?'Trung Quốc. Ông xem tạm Baidu và Weibo ở link dưới, hoặc nạp báo cáo thật của ông (Taobao, Douyin, 1688) ở khung phía trên: <a target="_blank" rel="noopener" href="https://top.baidu.com/board?tab=realtime">Baidu thịnh hành</a> · <a target="_blank" rel="noopener" href="https://s.weibo.com/top/summary">Weibo thịnh hành</a>':'khu vực này')+'.</p>';return}
    const q=st.q.toLowerCase();let its=g.items.filter(i=>!q||i.k.toLowerCase().includes(q)).map(i=>Object.assign({h:histCount(cc,i.k)},i));
    if(st.kwNew)its=its.filter(i=>i.h&&i.h.isNew);n+=its.length;
    html+='<h3>'+esc(cn)+'</h3><div class="wrap"><table><thead><tr><th>#</th><th>Từ khóa</th><th>Lượt tìm (ước tính)</th><th>Xuất hiện</th><th>Bài báo liên quan</th><th>Xem theo mốc</th><th>Tìm trên mạng xã hội</th></tr></thead><tbody>'+its.map((i,x)=>'<tr><td>'+(x+1)+'</td><td><b>'+esc(i.k)+'</b>'+(i.h&&i.h.isNew?' <span class="tag new">mới</span>':'')+'</td><td>'+esc(i.t)+'</td><td class="small">'+(i.h?i.h.c+'/'+i.h.n+' ngày':'—')+'</td><td class="small">'+esc(i.n)+'</td><td class="small"><a target="_blank" rel="noopener" href="'+trendsUrl(i.k,cc)+'">Google Trends</a></td><td class="small">'+socialLinks(i.k)+'</td></tr>').join('')+'</tbody></table></div>'});
  if(st.ctry.has('VN')){html+='<h3>Xu hướng sản phẩm theo ngành (Việt Nam)</h3><p class="small">Mỗi dòng mở Google Trends so sánh 5 sản phẩm tiêu biểu của ngành, đúng mốc thời gian ông chọn.</p><div class="wrap"><table><tbody>'+IND.filter((_,i)=>st.inds.has(String(i))).map(x=>'<tr><td>'+esc(x[0])+'</td><td><a target="_blank" rel="noopener" href="https://trends.google.com/trends/explore?q='+encodeURIComponent(x[1].join(','))+'&geo=VN&date='+encodeURIComponent(dateRange())+'">So sánh: '+esc(x[1].join(', '))+'</a></td></tr>').join('')+'</tbody></table></div>'}
  $('count').textContent='Từ khóa đang hot theo các nước đã chọn ('+n+' từ khóa)';$('tbl').innerHTML=html;$('more').hidden=true;$('chartBox').hidden=true;
  const kn=$('kwNew');if(kn)kn.onchange=e=>{st.kwNew=e.target.checked;render()};
}
function render(){drawPlat();$('prodOnly').hidden=st.mode!=='prod';st.mode==='prod'?renderProd():renderKw();$('tabs').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===st.mode))}
function drawPlat(){const pl=new Set();CTRY.forEach(c=>{if(st.ctry.has(c[0]))PLAT[c[0]].forEach(p=>pl.add(p))});const key=[...pl].join();if(drawPlat.k===key)return;drawPlat.k=key;[...st.plats].forEach(p=>{if(!pl.has(p))st.plats.delete(p)});checks('plats',[...pl].map(p=>[p,p]),st.plats)}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;st.mode=b.dataset.m;render()};
$('sort').onchange=e=>{st.sort=e.target.value;render()};$('win').onchange=e=>{st.win=e.target.value;render()};$('win').value=st.win;
$('minrev').oninput=e=>{st.minrev=+e.target.value||0;render()};$('adhot').onchange=e=>{st.adhot=e.target.checked;render()};
$('q').oninput=e=>{st.q=e.target.value;render()};$('pmin').oninput=e=>{st.pmin=e.target.value;render()};$('pmax').oninput=e=>{st.pmax=e.target.value;render()};
$('note').onchange=e=>{st.note=e.target.checked;render()};$('more').onclick=()=>{st.shown+=100;render()};
function setAll(box,set,vals,on){set.clear();if(on)vals.forEach(v=>set.add(v));drawFilters();drawPlat.k='';render()}
$('indAll').onclick=()=>setAll('inds',st.inds,IND.map((_,i)=>String(i)).concat(['-1']),true);$('indNone').onclick=()=>setAll('inds',st.inds,[],false);$('indFam').onclick=()=>setAll('inds',st.inds,FAM.concat(['-1']),true);
$('cAll').onclick=()=>{setAll('ctry',st.ctry,CTRY.map(c=>c[0]),true)};$('cNone').onclick=()=>{setAll('ctry',st.ctry,[],false)};$('cMain').onclick=()=>{setAll('ctry',st.ctry,['VN','US','CN','TH'],true)};
$('pAll').onclick=()=>{st.plats.clear();drawPlat.k='';drawPlat()};
function rowsOut(){return cur.map((p,i)=>({'STT':i+1,'Sản phẩm':p.name,'Ngành':p.ind,'Nước':p.cn,'Sàn':p.plat,'Điểm hot':p.hot,'Đã bán (mốc đã chọn)':winSold(p),'Giá (USD)':p.price==null?'':p.price,'Doanh số ước tính (USD)':Math.round(est(p)),'Tăng (%)':p.growth,'Sao':p.rating==null?'':p.rating,'Lượt đánh giá':p.reviews==null?'':p.reviews,'Số mẫu quảng cáo':p.ads,'Ngày chạy quảng cáo':p.adDays,'Số shop':p.shops==null?'':p.shops,'Nguồn':p.real?'thật (file nạp)':'mẫu','Lưu ý bán ở Việt Nam':NOTE[p.ii]||''}))}
function download(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
$('csv').onclick=()=>{const r=rowsOut();if(!r.length)return;const h=Object.keys(r[0]);const q=v=>'"'+String(v).replace(/"/g,'""')+'"';download(new Blob(['\ufeff'+h.map(q).join(',')+'\n'+r.map(o=>h.map(k=>q(o[k])).join(',')).join('\n')],{type:'text/csv'}),(cur.some(r=>r.real)&&!cur.some(r=>!r.real)?'san-pham-hot.csv':'san-pham-hot-mau.csv'))};
$('xlsx').onclick=async()=>{const r=rowsOut();if(!r.length)return;if(!window.XLSX){await new Promise((res,rej)=>{const s=document.createElement('script');s.src='lib/xlsx.full.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)})}
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.json_to_sheet(r),'San pham');const out=XLSX.write(wb,{type:'array',bookType:'xlsx'});download(new Blob([out],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}),(cur.some(r=>r.real)&&!cur.some(r=>!r.real)?'san-pham-hot.xlsx':'san-pham-hot-mau.xlsx'))};
/* ---------- Yêu thích, ghi chú, máy tính lãi ---------- */
$('tbl').addEventListener('click',e=>{
  const s=e.target.closest('.star');if(s){const k=s.dataset.k;if(k in FAV)delete FAV[k];else FAV[k]='';lsSet('sph.fav',FAV);render();return}
  const c=e.target.closest('.calcb');if(c){const p=ALL.find(x=>fk(x)===c.dataset.k);if(!p)return;$('cName').value=p.name;const r=+$('cRate').value||25500;if(p.price){$('cSell').value=Math.round(p.price*r*1.6/1000)*1000;$('cBuy').value=Math.max(0.1,+(p.price*0.35).toFixed(2))}$('calcBox').open=true;calc();$('calcBox').scrollIntoView({behavior:'smooth',block:'center'})}});
$('tbl').addEventListener('input',e=>{const n=e.target.closest('.nt');if(n){FAV[n.dataset.k]=n.value;lsSet('sph.fav',FAV)}});
const vnd=n=>Math.round(n).toLocaleString('vi-VN')+' đ';
function calc(){
  const g=id=>+$(id).value||0,r=g('cRate'),sell=g('cSell');
  const buy=g('cBuy')*r,tax=buy*g('cTax')/100,cost=buy+tax+g('cInt');
  const eff=sell*(1-g('cRet')/100),fee=eff*g('cFee')/100+g('cFix'),ads=sell*g('cAds')/100;
  const profit=eff-cost-fee-g('cShip')-ads,pre=profit+ads,margin=sell?profit/sell*100:0,maxAds=sell?pre/sell*100:0;
  calc.out={cost,fee,ads,profit,margin,maxAds};
  $('cOut').innerHTML='<div class="small">Giá vốn về kho: <b>'+vnd(cost)+'</b> (giá nhập '+vnd(buy)+' + thuế '+vnd(tax)+' + vận chuyển quốc tế '+vnd(g('cInt'))+') · Phí sàn mỗi đơn: <b>'+vnd(fee)+'</b> · Quảng cáo mỗi đơn: <b>'+vnd(ads)+'</b> · Ship mình chịu: <b>'+vnd(g('cShip'))+'</b></div><div class="res '+(profit>=0?'g':'r')+'" style="margin-top:8px">Lãi mỗi đơn: '+vnd(profit)+' · biên '+margin.toFixed(1)+'%</div><div class="small" style="margin-top:6px">'+(pre>0?'Ngân sách quảng cáo tối đa để không lỗ: <b>'+maxAds.toFixed(1)+'%</b> giá bán (ROAS hòa vốn khoảng <b>'+(sell/pre).toFixed(2)+'</b>).':'<span class="bad">Chưa tính quảng cáo mà đã lỗ: giá bán quá thấp hoặc chi phí quá cao.</span>')+' Cách tính đã đơn giản hóa: đơn hoàn/hủy chỉ trừ doanh thu, chưa tính hàng hỏng.</div>';
}
['cRate','cBuy','cInt','cTax','cSell','cFee','cFix','cShip','cAds','cRet'].forEach(i=>$(i).oninput=calc);calc();

/* ---------- Nạp báo cáo thật ---------- */
const norm=t=>String(t==null?'':t).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'d').toLowerCase().trim();
const FIELDS=[['name','Tên sản phẩm',['ten san pham','san pham','product name','product','item','ten','name','title','tieu de']],
['reviews','Lượt đánh giá',['luot danh gia','so danh gia','review count','reviews','rating count','ratings']],
['rating','Điểm sao',['diem sao','so sao','sao','rating','danh gia','diem']],
['revenue','Doanh thu / doanh số',['doanh thu','doanh so','revenue','gmv','sales amount','amount']],
['price','Giá',['gia ban','don gia','gia','price']],
['sold','Đã bán',['da ban','luot ban','so luong ban','so luong','sold','units','orders','don hang','sales']],
['growth','Tăng trưởng (%)',['tang truong','tang','growth']],
['shops','Số shop đang bán',['so shop','shops','sellers','nguoi ban']],
['ads','Số mẫu quảng cáo',['so mau quang cao','mau quang cao','ad count','ads','quang cao']],
['adDays','Ngày chạy quảng cáo',['ngay chay','days running','ad days','ngay quang cao']],
['plat','Sàn / nền tảng',['san thuong mai','nen tang','platform','marketplace','san']],
['country','Nước',['quoc gia','nuoc','country','market','thi truong']],
['industry','Ngành',['nganh hang','nganh','category','danh muc','industry']]];
function parseNum(v){if(typeof v==='number')return isFinite(v)?v:null;let s=String(v==null?'':v).trim().toLowerCase().replace(/\s/g,'').replace(/[$đ₫%]|vnd|usd/g,'');if(!s)return null;
  let mul=1;const m=s.match(/(k|tr|m|b)$/);if(m){mul={k:1e3,tr:1e6,m:1e6,b:1e9}[m[1]];s=s.slice(0,-m[1].length)}
  if(s.includes(',')&&s.includes('.')){s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'')}
  else if(/^\d{1,3}([.,]\d{3})+$/.test(s))s=s.replace(/[.,]/g,'');else s=s.replace(',','.');
  const n=parseFloat(s);return isFinite(n)?n*mul:null}
let X=null,tbl={h:[],rows:[]};
const loadX=()=>window.XLSX?Promise.resolve():new Promise((res,rej)=>{const s=document.createElement('script');s.src='lib/xlsx.full.min.js';s.onload=res;s.onerror=rej;document.head.appendChild(s)});
async function readAny(f){await loadX();let wb;if(/\.(csv|tsv|txt)$/i.test(f.name)){const t=new TextDecoder('utf-8').decode(await f.arrayBuffer());wb=XLSX.read(t,{type:'string',raw:true})}else wb=XLSX.read(await f.arrayBuffer(),{type:'array'});
  const aoa=XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{header:1,defval:''});
  let hi=aoa.findIndex((r,i)=>i<12&&r.filter(c=>String(c).trim()!=='').length>=2);if(hi<0)hi=0;
  return{h:(aoa[hi]||[]).map(c=>String(c).trim()),rows:aoa.slice(hi+1).filter(r=>r.some(c=>String(c).trim()!==''))}}
function detect(h){const nh=h.map(norm),used=new Set(),map={};
  FIELDS.forEach(([f,,keys])=>{let best=-1;for(const k of keys){const i=nh.findIndex((x,j)=>!used.has(j)&&x.includes(k));if(i>=0){best=i;break}}if(best>=0){used.add(best);map[f]=best}});return map}
$('impCc').innerHTML=CTRY.map(c=>'<option value="'+c[0]+'">'+esc(c[1])+'</option>').join('');$('impCc').value='VN';
$('impInd').innerHTML='<option value="-1">Không rõ / nhiều ngành</option>'+IND.map((x,i)=>'<option value="'+i+'">'+(i+1)+'. '+esc(x[0])+'</option>').join('');
$('impWin').innerHTML=WIN.map(w=>'<option value="'+w[0]+'">'+w[1]+'</option>').join('');$('impWin').value='30';
function drawImpCols(){$('impCols').innerHTML=FIELDS.map(([f,lab])=>'<div><label class="l">'+lab+'</label><select data-f="'+f+'"><option value="-1">— không có —</option>'+tbl.h.map((h,i)=>'<option value="'+i+'"'+(tbl.map[f]===i?' selected':'')+'>'+esc(h||('(cột '+(i+1)+')'))+'</option>').join('')+'</select></div>').join('');
  $('impCols').querySelectorAll('select').forEach(s=>s.onchange=()=>{tbl.map[s.dataset.f]=+s.value<0?undefined:+s.value;prevImp()});prevImp()}
function pickMap(){const m={};$('impCols').querySelectorAll('select').forEach(s=>{if(+s.value>=0)m[s.dataset.f]=+s.value});return m}
function buildRows(){
  const m=pickMap(),rate=+$('cRate').value||25500,cur=$('impCur').value,win=$('impWin').value,dcc=$('impCc').value,dind=+$('impInd').value,dpl=$('impPl').value.trim()||'Khác';
  const get=(r,f)=>m[f]==null?'':r[m[f]],num=(r,f)=>m[f]==null?null:parseNum(get(r,f)),usd=v=>v==null?null:(cur==='VND'?v/rate:v);
  const out=[];
  tbl.rows.forEach(r=>{const name=String(get(r,'name')).trim();if(!name||/^v[ií] d[uụ]/i.test(name))return;
    let price=usd(num(r,'price')),rev=usd(num(r,'revenue')),sold=num(r,'sold'),rating=num(r,'rating'),reviews=num(r,'reviews'),growth=num(r,'growth'),shops=num(r,'shops'),ads=num(r,'ads'),adDays=num(r,'adDays');
    if(price==null&&rev!=null&&sold)price=rev/sold;
    if(rating!=null&&rating>5)rating=null;
    const ct=norm(get(r,'country'));let cc=dcc,cn=(CTRY.find(c=>c[0]===dcc)||[])[1]||dcc;
    if(ct){const f=CTRY.find(c=>norm(c[1])===ct||norm(c[1]).startsWith(ct)||c[0].toLowerCase()===ct||ct.includes(norm(c[1])));if(f){cc=f[0];cn=f[1]}}
    const it=norm(get(r,'industry'));let ii=dind;if(it){const f=IND.findIndex(x=>norm(x[0]).includes(it)||it.includes(norm(x[0]).split(',')[0]));if(f>=0)ii=f}
    const so={any:sold||0};if(sold!=null)so[win]=sold;
    out.push({cc,cn,ii,ind:ii>=0?IND[ii][0]:'Chưa phân ngành',name,kw:name,plat:String(get(r,'plat')).trim()||dpl,price:price!=null?+price.toFixed(4):null,rating:rating!=null?+rating:null,reviews:reviews!=null?Math.round(reviews):null,sold:so,baseWin:win,rev:rev,growth:growth!=null?Math.round(growth):0,noG:growth==null,shops:shops!=null?Math.round(shops):null,interest:null,ads:ads?Math.round(ads):0,adDays:adDays?Math.round(adDays):0,big:false,adSrc:ads?'file của ông':''});
  });return out}
function prevImp(){const r=buildRows();$('impPrev').innerHTML='Đọc được <b>'+r.length+'</b> sản phẩm. '+(r.length?'Ví dụ: <b>'+esc(r[0].name)+'</b>, giá '+(r[0].price!=null?'$'+r[0].price.toFixed(2):'không có')+', đã bán '+fmt(r[0].sold.any)+'.':'<span class="warn">Chưa có dòng nào hợp lệ: kiểm tra cột "Tên sản phẩm".</span>')}
['impCc','impInd','impWin','impCur'].forEach(i=>$(i).onchange=()=>tbl.rows.length&&prevImp());$('impPl').oninput=()=>tbl.rows.length&&prevImp();
$('impFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;$('impInfo').textContent='Đang đọc file…';
  try{tbl=await readAny(f);if(!tbl.h.length||!tbl.rows.length)throw new Error('File không có dòng dữ liệu');tbl.map=detect(tbl.h);$('impMap').hidden=false;drawImpCols();$('impInfo').textContent='Đã đọc "'+f.name+'": '+tbl.rows.length+' dòng. Ông kiểm tra khớp cột rồi bấm "Nạp vào bảng".'}
  catch(err){$('impMap').hidden=true;$('impInfo').innerHTML='<span class="bad">Không đọc được file: '+esc(err.message||err)+'. Ông thử lưu lại thành .csv hoặc .xlsx rồi nạp lại.</span>'}};
function refreshImp(){$('impClr').hidden=!IMP.length;if(IMP.length)$('impInfo').innerHTML='Đang có <b>'+IMP.length+'</b> dòng thật đã nạp (lưu trong trình duyệt này).'}
$('impGo').onclick=()=>{const r=buildRows();if(!r.length){prevImp();return}
  const room=8000-IMP.length;if(r.length>room){$('impInfo').innerHTML='<span class="bad">Quá nhiều dòng: trình duyệt chỉ lưu được khoảng 8000 dòng. Ông xóa dữ liệu cũ hoặc chia nhỏ file.</span>';return}
  const base=IMP.length;r.forEach((x,i)=>{IMP.push(x);ALL.push(Object.assign({id:'r'+(base+i),real:true},x))});
  const ok=lsSet('sph.imp',IMP);st.hideMau=true;$('hideMau').checked=true;st.inds.add('-1');r.forEach(x=>st.inds.add(String(x.ii)));st.ctry.add(r[0].cc);drawFilters();drawPlat.k='';st.shown=100;render();refreshImp();
  $('impInfo').innerHTML='Đã nạp <b>'+r.length+'</b> dòng thật.'+(ok?'':' <span class="warn">Trình duyệt không lưu được: dữ liệu mất khi ông đóng trang.</span>')+' Trang đang chỉ hiện dữ liệu thật; bỏ tick "Ẩn dữ liệu mẫu" nếu ông muốn xem lẫn.';$('impMap').hidden=true;$('impFile').value=''};
$('impClr').onclick=()=>{if(!confirm('Xóa toàn bộ dữ liệu thật đã nạp trong trình duyệt này?'))return;IMP.length=0;lsSet('sph.imp',[]);for(let i=ALL.length-1;i>=0;i--)if(ALL[i].real)ALL.splice(i,1);st.hideMau=false;$('hideMau').checked=false;refreshImp();$('impInfo').textContent='Đã xóa dữ liệu đã nạp.';render()};
$('impTpl').onclick=()=>{const h=['Tên sản phẩm','Giá','Đã bán','Doanh thu','Điểm sao','Lượt đánh giá','Tăng trưởng %','Số shop','Số mẫu quảng cáo','Ngày chạy quảng cáo','Sàn','Nước','Ngành'];
  download(new Blob(['\ufeff'+h.join(',')+'\nVÍ DỤ - xóa dòng này,199000,350,69650000,4.8,120,25,40,12,45,Shopee,Việt Nam,Thực phẩm chức năng\n'],{type:'text/csv'}),'mau-bao-cao-san-pham.csv')};
$('hideMau').onchange=e=>{st.hideMau=e.target.checked;st.shown=100;render()};$('favOnly').onchange=e=>{st.fav=e.target.checked;st.shown=100;render()};
refreshImp();if(IMP.length){st.hideMau=true;$('hideMau').checked=true;IMP.forEach(x=>{st.inds.add(String(x.ii));st.ctry.add(x.cc)})}
fetch('data/trends-history.json').then(r=>r.json()).then(j=>{HI=j;if(st.mode==='kw')render()}).catch(()=>{});
fetch('data/trends.json').then(r=>r.json()).then(j=>{TR=j;if(st.mode==='kw')render()}).catch(()=>{TR={updated:'không tải được',geos:{}};if(st.mode==='kw')render()});
drawFilters();render();
window.__sp={ALL,st,render,get cur(){return cur},IND,CTRY,FAV,IMP,calc,parseNum,get HI(){return HI}};
})();
