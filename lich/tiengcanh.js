'use strict';
/* Cảnh nào kêu tiếng gì. Gọi từ khung trình diễn: vao() lúc bấm bắt đầu, pha() mỗi khi cảnh đổi */
const TCANH=(()=>{const K=TDONG.keu,
 NOI={aochua:[['aonuoc',.5],['chim',.4]],ho:[['aonuoc',.5],['gio',.3]],song:[['suoi',.4],['gio',.35]],kenh:[['aonuoc',.5],['chim',.35]],suoi:[['suoi',.8],['chim',.4]],dam:[['aonuoc',.4],['chim',.45]],ruong:[['gio',.4],['chim',.4]],bien:[['songbien',.8]],chuasan:[['chim',.6],['la',.35]],vuon:[['chim',.7],['la',.4]],ruongtroi:[['gio',.5],['chim',.55]],dongco:[['gio',.5],['chim',.35]],rung:[['la',.6],['chim',.65]],nui:[['gio',.8],['la',.3]]},
 DEN={halong:[['songbien',.6]],bien:[['songbien',.7],['gio',.3]]},dem=ds=>ds.map(([t,v])=>t==='chim'?['dem',.6]:[t,v]);
 const nenNoi=(noi,d)=>{const x=NOI[noi]||NOI.ho;return d?dem(x):x};
 /* bước chân: đoạn đi dài mấy giây */
 const buoc=(dai,tre=0,to=.9)=>K('buoc',{dai:Math.min(6,dai),tre,to});
 /* thả nhiều con: kêu theo nhịp thả, không quá 16 tiếng cho khỏi rối */
 const tha=(n,cach,f)=>{const so=Math.min(16,n),b=n*cach/so;for(let i=0;i<so;i++)f(.6+i*b,i)};
 const VAO={phongsinh:h=>{TDONG.nen(nenNoi(h.noi,h.dem));TDONG.nhac('nem',.42)},lechua:()=>{TDONG.nen([['chim',.5],['la',.35]]);TDONG.nhac('nthien',.42)},thaden:h=>{TDONG.nen(DEN[h.noi]?[...DEN[h.noi],['dem',.4]]:ND_LAM.NOIDEN[h.noi][1]==='nuoc'?[['aonuoc',.5],['dem',.6]]:[['gio',.45],['dem',.6]]);TDONG.nhac('nem',.42)},gomo:()=>{TDONG.nen([['dem',.35]]);TDONG.nhac('nthien',.22)},samhoi:h=>TDONG.nhac(h.hg==='hai'?'nvui':'nem',h.hg==='hai'?.34:.42),cungho:()=>{TDONG.nen(CH.dem?[['dem',.35]]:[['chim',.25]]);TDONG.nhac('nthien',.38)}};
 const PHA={
  phongsinh:{cho:()=>buoc(1.2,0,.8),tha:h=>{const n=tongPs(h),c=LAMVE.buocTha(n),lo=LAMVE.loTha(Object.keys(h.ds)[0],h.noi);if(lo==='nuoc'){tha(n,c,(t,i)=>K('tom',{tre:t,to:.55+.35*Math.random(),nhanh:.85+.4*Math.random()}));K('boi',{tre:.9,to:.5,dai:5})}else if(lo==='troi')tha(n,c,(t,i)=>K('vocanh',{tre:t,to:.5+.3*Math.random(),nhanh:.9+.3*Math.random()}));else{K('buoc',{tre:.6,to:.7,dai:3,nhanh:1.5});K('giay',{tre:.9,to:.6,dai:3})}}},
  lechua:{duong:()=>buoc(3.4),cong:()=>{buoc(2.8);K('chuongchua',{tre:.7,to:.9})},thap:()=>{K('diem',{to:1});K('chuongnho',{tre:2.4,to:.8});K('chuongnho',{tre:4.7,to:.6})},doc:()=>TDONG.nen([['chim',.3]]),ta:()=>{K('chuongnho',{to:.8});K('chuongnho',{tre:2.5,to:.6});K('chuongchua',{tre:5,to:.7})},loc:()=>{TDONG.nen([['chim',.5],['la',.5]]);K('giay',{tre:.3,to:.5,dai:1.5})}},
  thaden:{cho:()=>K('diem',{to:1}),tha:h=>{const n=h.so,c=LAMVE.buocTha(n);if(ND_LAM.DEN[h.den][1]==='nuoc'){tha(n,c,t=>K('tom',{tre:t,to:.22,nhanh:.7}));K('boi',{tre:.6,to:.22,dai:4})}else{K('lua',{tre:.2,to:.7,dai:4});AMV('bay')}}},
  samhoi:{quy:h=>{K('buoc',{dai:.9,to:.8});if(h.hg==='hai')K('trong',{tre:.7,to:.8})},cho:h=>{if(h.hg==='hai'){K('trong',{to:.9});K('trong',{tre:.5,to:.9});K('trong',{tre:.9,to:1})}},tuyen:h=>{if(h.hg==='hai')AMV('coc')}},
  cungho:{bay:()=>K('giay',{to:.5,dai:1.6}),thap:()=>{K('diem',{to:1});K('chuongnho',{tre:1.6,to:.7})},vai:()=>K('chuongnho',{tre:1,to:.6}),ta:()=>{K('chuongnho',{to:.7});K('chuongnho',{tre:2.4,to:.5})},hoa:()=>{K('lua',{to:1,dai:4.8})},xong:()=>K('chuongnho',{to:.7})}};
 /* tiếng cần có ngay khi bấm */
 const SAN={phongsinh:['buoc','tom','boi','vocanh','giay'],lechua:['buoc','chuongchua','diem','chuongnho','giay'],thaden:['diem','tom','boi','lua'],gomo:[],samhoi:['buoc','trong'],cungho:['giay','diem','chuongnho','lua']};
 return {nenNoi,buoc,nap:k=>TDONG.nap(SAN[k]||[]),vao:(k,h)=>{if(VAO[k])VAO[k](h)},pha:(k,p,h)=>{const f=PHA[k]&&PHA[k][p];if(f)f(h)},xong:()=>setTimeout(()=>TDONG.nen([]),2500)}})();
