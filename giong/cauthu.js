const W='/root/lv/web/';const V=require('/root/lv/nd-vui-moi.js'),L=require(W+'nd-lam.js'),Q=require(W+'nd-que.js');
const MANH=require(W+'nd-manh.js').cau(L,require(W+'nd-chua.js'));
const KICH={};for(const [g,c] of require(W+'nd-kich.js').cauKich())(KICH[g]=KICH[g]||[]).push(c);
const HOI=V.cauHoiHo(),RIENG={'Adam bựa':[...V.cau(),...require(W+'nd-toa.js').cau()],'Mai Anh':V.cau(),'Thiền Tâm Đức':Q.cau()};
exports.xuan=V.cauXuan();exports.chung=L.cau();
/* câu của một giọng: chung (đủ mọi giọng) + bộ xuân + câu riêng */
const TH=require(W+'nd-thien.js');
/* lời đáp dựng sẵn của mục Sám hối nghiêm túc: đủ mọi giọng, không để máy đọc thay */
const THU=(m=>m.ND_THU||m)(require(W+'nd-thu.js')),gonChu=x=>x.replace(/\s+/g,' ').trim(),kh_=require('fs').readFileSync(W+'khan.js','utf8'),tachCau=eval('('+/function tachCau\(p\)\{.*\}/.exec(kh_)[0]+')');
const DAPS=[...[...THU.dap,...THU.dap2].flatMap(tachCau),'Bạn đã nói ra được điều khó nói.',...THU.suachung.flatMap(t=>['Một','Hai','Ba'].map(n=>{const x=t.replace(/\{g\}/g,'người ấy');return `${n}, ${x.charAt(0).toLowerCase()+x.slice(1)}${/[.!?]$/.test(x)?'':'.'}`}))];
/* câu văn khấn mẫu của mục Cúng hộ. "Cúi xin" đổi thành "Kính xin" vì bộ đọc luôn đọc thành "Cuối xin" */
const KHAN_=JSON.parse(require('fs').readFileSync('/root/lv/giong/cau.json','utf8')).map(x=>x[1].replace(/Cúi xin/g,'Kính xin'));
exports.ds=g=>[...new Set([...DAPS,...KHAN_,...(TH.GIONG.some(x=>x[0]===g)?TH.cau():[]),...(RIENG[g]||[]),...(HOI[g]||[]),...(KICH[g]||[]),...L.cau(),...V.cauXuan(),...MANH])];
