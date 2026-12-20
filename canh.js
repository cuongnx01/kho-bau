'use strict';
/* Cảnh nền cho phim: mỗi cảnh là một bản mô tả (trời hoặc tường, đất hoặc sàn, danh sách đồ vật, người đi lại).
   Cảnh có sẵn và cảnh ông tự dựng dùng chung bộ vẽ này. Các hàm vẽ (box, quad, dot...) nằm trong phim.js. */

const SK_OUT={xanh:'Trời xanh',trong:'Trời trong',mayu:'Trời nhiều mây',am:'Trời ấm'};
const SKC={xanh:['#6fb8ea','#e3f3fb'],trong:['#4aa3e8','#d6efff'],mayu:['#9aa7b4','#dde3e8'],am:['#8fc3ea','#ffe9c4']};
const WALL_IN={kem:'Tường kem',xanh:'Tường xanh nhạt',la:'Tường xanh lá',hong:'Tường hồng',trang:'Tường trắng',vang:'Tường vàng'};
const WALLC={kem:['#f7ead2','#ecd6b0'],xanh:['#d7e8f5','#bcd5ea'],la:['#dcebd0','#c3dcb0'],hong:['#f6dde0','#e8c3c8'],trang:['#f4f6f7','#e2e7ea'],vang:['#fbefc0','#f0d98c']};
const GROUND_OUT={co:'Cỏ',gachdo:'Sân gạch đỏ',via:'Vỉa hè gạch',duong:'Đường nhựa',cat:'Cát',dat:'Đất'};
const FLOOR_IN={go:'Sàn gỗ',gach:'Gạch men',tham:'Thảm xám xanh'};
const WEATHER={'':'Trời thường',rain:'Mưa',storm:'Mưa bão, sấm chớp',snow:'Tuyết rơi',fog:'Sương mù',sun:'Nắng đẹp',leaf:'Lá rơi',firefly:'Đom đóm'};
const CAMS={'':'Tự theo người nói',in:'Zoom vào từ từ',out:'Zoom ra từ từ',pan:'Lia qua lại'};
const TRANS={'':'Mờ dần (như cũ)',white:'Loé trắng',wipe:'Kéo màn'};
const TONES={'':'Ban ngày',dusk:'Hoàng hôn',night:'Ban đêm'};

/* ---------- đồ vật: toạ độ riêng, gốc (0,0) là chỗ chạm đất, đơn vị là điểm ảnh ở cỡ 1 ---------- */
const IT={};
const def=(k,n,L,env,dy,d,a)=>{IT[k]={n,L,env,dy,d,a}};
const RAINC='#bfe0ff';

def('tree','Cây to',2,'out',560,R=>{trunk(0,0,150,15);line([[0,-110],[-55,-175]],'#5d3f27',9);line([[0,-125],[52,-190]],'#5d3f27',8);glow(0,2,90,16,'#1d3a12',.5);crown(R,0,-205,105,82,480,undefined,9)});
def('pine','Cây thông',2,'out',560,()=>{glow(0,2,60,12,'#1d3a12',.5);box(-8,-40,16,40,'#6b4a2e');
  for(const [w,y,col] of [[95,-40,'#2e6b3a'],[78,-95,'#357a42'],[58,-150,'#3f8a4a']]){quad([[-w,y],[0,y-95],[w,y]],col);quad([[0,y-95],[w,y],[w*.2,y]],'#ffffff14')}});
def('palm','Cây dừa',2,'out',560,R=>{glow(0,2,60,10,'#5a4a20',.4);line([[0,0],[12,-80,-6,-150,8,-225]],'#7a5230',20);line([[0,0],[12,-80,-6,-150,8,-225]],'#9a6a3e',9);
  for(let k=0;k<5;k++)line([[-9,-40-k*38],[10,-44-k*38]],'#5d3f27',3);
  for(let i=0;i<8;i++){const a=-PI*(.05+.9*i/7),L=95+R()*25,sx=8,sy=-225,ex=sx+cos(a)*L,ey=sy+sin(a)*L*.45+L*.42,mx=sx+cos(a)*L*.55,my=sy+sin(a)*L*.5-14;
    quad([[sx,sy],[mx-10,my-16,ex-8,ey-12,ex,ey],[ex-6,ey+12,mx+6,my+16,sx,sy]],['#3f8a3a','#56a03f','#2f6b2a'][i%3]);line([[sx,sy],[mx,my,ex-4,ey-6,ex,ey]],'#a8d070',2)}
  dot(4,-222,7,7,'#8a5a2a');dot(14,-216,7,7,'#7a4a22')});
def('bush','Bụi cây',2,'out',590,R=>{glow(0,2,70,10,'#1d3a12',.45);crown(R,0,-26,64,36,200,undefined,8)});
def('flowers','Bãi hoa',2,'out',610,R=>{for(let i=0;i<14;i++){const x=(R()-.5)*170,h=22+R()*26,f=['#f26d85','#ffd24a','#ffffff','#b784f2','#ff9a3c'][i%5];line([[x,0],[x+(R()-.5)*6,-h]],'#3f8a3a',3);for(let k=0;k<5;k++){const a=k/5*PI*2;dot(x+cos(a)*6,-h+sin(a)*6,5,5,f)}dot(x,-h,4,4,'#f6d34a')}});
def('rock','Hòn đá',2,'out',620,()=>{glow(0,3,60,9,'#2b1505',.4);quad([[-52,0],[-44,-34,-14,-52,16,-46],[44,-40,58,-14,52,0]],lin(-50,-50,50,0,'#b9b9b4','#8c8c88'));quad([[-30,-30],[-8,-44,10,-42,20,-36],[0,-30,-14,-26,-30,-30]],'#ffffff40')});
def('house','Nhà mái ngói',1,'out',500,()=>{glow(0,4,170,16,'#2b1505',.4);solid(-130,-170,260,170,lin(-130,0,130,0,'#f7e7c4','#ead2a2'),4);
  quad([[-155,-166],[0,-275],[155,-166]],lin(0,-275,0,-166,'#c4553f','#9e3d2c'));for(let k=0;k<6;k++)line([[-140+k*10,-168-k*10],[140-k*10,-168-k*10]],'#7a2e2233',2);
  box(70,-250,28,60,'#a8604a');box(-24,-96,48,96,'#8a5a33',3);dot(14,-48,3.5,3.5,'#f4d27a');
  for(const x of [-100,56]){box(x,-140,46,52,'#6e4424');box(x+5,-135,36,42,lin(0,-135,0,-93,'#a9dcf5','#e9f7fb'));box(x+21,-135,4,42,'#6e4424');box(x+5,-116,36,4,'#6e4424')}});
def('hut','Nhà tranh',1,'out',500,R=>{glow(0,4,120,12,'#2b1505',.4);box(-80,-110,160,110,'#c9a074',3);for(let k=0;k<7;k++)line([[-76+k*24,-108],[-76+k*24,-2]],'#a07a50',2);
  quad([[-120,-100],[-60,-190,60,-190,120,-100],[100,-96],[-100,-96]],lin(0,-190,0,-96,'#d9b45a','#a8823a'));for(let k=0;k<30;k++){const x=-110+R()*220,y=-185+R()*85;line([[x,y],[x+(R()-.5)*10,y+14]],'#8a6428',2)}
  box(-20,-80,40,80,'#6e4a2a',3);box(40,-86,30,30,'#6e4a2a');box(44,-82,22,22,'#8fd0ee')});
def('school','Trường học',1,'out',470,()=>{glow(0,4,330,16,'#2b1505',.35);solid(-300,-230,600,230,lin(0,-230,0,0,'#f4dcab','#e6c68a'),4);box(-312,-250,624,28,'#c0392b',4);box(-312,-226,624,6,'#00000022');
  for(const y of [-195,-110])for(let k=0;k<6;k++){const x=-270+k*92;if(Math.abs(x+23)<70&&y>-120)continue;box(x,y,46,58,'#7a5230');box(x+4,y+4,38,50,lin(0,y,0,y+50,'#a9dcf5','#e9f7fb'));box(x+21,y+4,4,50,'#7a5230')}
  box(-56,-96,112,96,'#8a5a33',3);box(-50,-90,50,90,'#a8723f',2);box(0,-90,50,90,'#a8723f',2);for(let k=0;k<3;k++)box(-80-k*8,-k*8-2,160+k*16,10,'#cfc7b8');
  box(-120,-262,240,38,'#fff7e6',6);text('TRƯỜNG HỌC',0,-234,26,'#c0392b');dot(0,-292,26,26,'#e0262e');text('★',0,-283,28,'#ffe27a')});
def('building','Nhà cao tầng',1,'out',470,(R,o)=>{const w=150+R()*50,h=250+R()*140,col=['#d8b98a','#a9c0d9','#d9a9a0','#b9cfa6','#c9c2dc'][(+o||R()*5)|0];
  glow(0,4,w*.7,12,'#2b1505',.35);solid(-w/2,-h,w,h,lin(-w/2,0,w/2,0,col,'#00000030'),3);box(-w/2-6,-h-12,w+12,14,'#00000033',3);
  for(let y=-h+24;y<-60;y+=52)for(let x=-w/2+16;x<w/2-30;x+=42){box(x,y,28,34,R()<.35?'#ffe08a':lin(0,y,0,y+34,'#9fd0ec','#d8eef7'),3)}box(-18,-62,36,62,'#5d3f27',3)});
def('shop','Cửa hàng',1,'out',480,(R,o)=>{glow(0,4,150,12,'#2b1505',.35);solid(-110,-190,220,190,lin(0,-190,0,0,'#f3d7a2','#e3b97a'),3);
  for(let k=0;k<8;k++)quad([[-118+k*29.5,-150],[-118+k*29.5+29.5,-150],[-114+k*29.5+29.5,-118],[-114+k*29.5,-118]],k%2?'#ffffff':'#d9453a');
  box(-100,-110,90,70,lin(0,-110,0,-40,'#bfe6f7','#f0fafc'),4);box(20,-110,64,110,'#7a5230',3);box(26,-104,52,98,lin(0,-104,0,-6,'#bfe6f7','#f0fafc'));
  box(-90,-186,180,30,'#fff7e6',6);text((o||'CỬA HÀNG').toUpperCase(),0,-164,22,'#b8452e')});
def('fence','Hàng rào',2,'out',590,()=>{for(let k=0;k<16;k++){const x=-160+k*21;quad([[x,-70],[x+6,-82],[x+12,-70],[x+12,0],[x,0]],'#f6f1e4');line([[x,-60],[x,0]],'#c9bfa8',1.4)}box(-166,-56,340,8,'#e0d6bd',3);box(-166,-22,340,8,'#e0d6bd',3)});
def('bench','Ghế đá',2,'out',600,()=>{glow(0,4,100,9,'#2b1505',.4);for(const x of [-82,76])box(x,-44,10,44,'#4a4d55',2);for(let k=0;k<2;k++)box(-96,-88+k*17,192,11,'#b98350',3);box(-96,-48,192,12,'#a56d3d',3)});
def('lamp','Cột đèn',2,'out',600,()=>{glow(0,3,26,6,'#2b1505',.4);box(-6,-230,12,230,lin(-6,0,6,0,'#3c4048','#6a707a','#3c4048'),3);box(-14,-12,28,12,'#3c4048',3);line([[0,-228],[0,-244,16,-250,34,-246]],'#3c4048',7);box(22,-256,30,12,'#4a4d55',6);dot(37,-242,10,5,'#fff3b0')});
def('swing','Xích đu',2,'out',600,()=>{glow(0,4,120,10,'#2b1505',.4);line([[-110,0],[-60,-190]],'#b53a3a',10);line([[-10,0],[-60,-190]],'#b53a3a',10);line([[110,0],[60,-190]],'#b53a3a',10);line([[10,0],[60,-190]],'#b53a3a',10);line([[-66,-192],[66,-192]],'#962f2f',12)},
  (t)=>{const a=sin(t*2)*.28;for(const bx of [-30,30]){const sx=bx*1.3,ex=sx+sin(a)*120+bx*0,ey=-190+cos(a)*120;line([[sx,-190],[ex,ey]],'#555a64',3)}
    c.save();c.translate(sin(a)*120,-190+cos(a)*120);c.rotate(a);box(-40,-4,80,10,'#a56d3d',3);c.restore()});
def('slide','Cầu trượt',2,'out',600,()=>{glow(0,4,110,9,'#2b1505',.4);for(const x of [-70,-52])line([[x,0],[x+4,-130]],'#8a8f98',7);for(let k=0;k<5;k++)line([[-72+k*.5,-k*26-10],[-50+k*.5,-k*26-10]],'#8a8f98',5);
  box(-84,-142,48,10,'#3f8fd6',3);quad([[-40,-140],[-20,-142],[100,-30],[84,-4],[40,-30]],lin(-40,-140,100,-4,'#f4c23f','#e8a31f'));line([[-30,-136],[92,-16]],'#ffffff66',4)});
def('fountain','Đài phun nước',2,'out',590,()=>{glow(0,6,130,16,'#2b1505',.4);dot(0,-18,120,30,'#b9b9b4');dot(0,-26,108,24,lin(0,-50,0,0,'#8fd0ee','#5fb2e0'));
  box(-12,-100,24,84,'#b9b9b4',4);dot(0,-100,50,12,'#cfcfca');dot(0,-104,42,9,'#8fd0ee')},
  (t)=>{for(let k=0;k<14;k++){const q=(t*.9+k/14)%1,ang=(k/14)*2*PI,r=q*70,x=cos(ang)*r*(k%2?1:.6),y=-106-sin(q*PI)*70+q*q*70*1.2;dot(x,y,3,3.5,'#e6f6ffcc')}
    for(let k=0;k<10;k++){const q=(t*.8+k/10)%1;dot(cos(k*2.1)*90*q,-40+q*10,1.5*(1-q)+.6,1,'#ffffff99')}dot(0,-30,86+sin(t*3)*3,18,'#ffffff22')});
def('stall','Quầy hàng chợ',2,'out',590,(R,o)=>{glow(0,4,130,10,'#2b1505',.4);const col=['#d9453a','#2f8f4e','#e8a31f','#3f7fd0'][(+o||0)%4];
  box(-96,-128,8,128,'#7a5230');box(88,-128,8,128,'#7a5230');for(let k=0;k<8;k++)quad([[-116+k*29,-174],[-116+k*29+29,-174],[-108+k*29+29,-128],[-108+k*29,-128]],k%2?'#ffffff':col);
  solid(-100,-64,200,64,'#a56d3d',4);box(-100,-70,200,10,'#c48a52',3);
  const goods=[['#e0452f','#f08a24','#f4c23f'],['#4da23a','#7cbb4f','#e0452f'],['#f4c23f','#e8a31f','#b9894a'],['#8a4fb0','#e0452f','#4da23a']][(+o||0)%4];
  for(let k=0;k<3;k++){const x=-60+k*60;dot(x,-72,30,8,'#b9894a');for(let j=0;j<9;j++)dot(x-20+R()*40,-82-R()*14,9,9,goods[k]),dot(x-20+R()*40,-86-R()*10,8,8,goods[(k+1)%3])}});
def('tent','Lều trại',2,'out',610,()=>{glow(0,4,130,10,'#1d3a12',.5);quad([[-120,0],[0,-130],[120,0]],lin(-120,0,120,-130,'#e8903c','#c4602a'));quad([[0,-130],[120,0],[36,0]],'#00000022');quad([[-34,0],[0,-80],[34,0]],'#3a2a1c');quad([[0,-80],[34,0],[0,0]],'#00000033');line([[0,-130],[0,-146]],'#6e4a2a',5);line([[-120,0],[-150,6]],'#d9d2bd',2);line([[120,0],[150,6]],'#d9d2bd',2)});
def('fire','Lửa trại',2,'out',640,()=>{glow(0,2,70,10,'#2b1505',.5);for(const a of [-.5,.5,0])line([[-44*cos(a)+0,-4+a*10],[44*cos(a),-4-a*10]],'#5d3f27',12);for(let k=0;k<7;k++)dot(-50+k*17,4,9,6,'#8c8c88')},
  (t)=>{for(const [w,h,col] of [[34,96,'#e8581c'],[24,72,'#ffa42e'],[14,48,'#ffe27a']]){const sw=sin(t*11+w)*5,hh=h*(1+.1*sin(t*17+w));quad([[-w,-6],[-w*.8+sw,-hh*.5,-w*.2+sw*1.4,-hh*.8,sw*1.6,-hh],[w*.3+sw*1.4,-hh*.7,w*.9+sw,-hh*.45,w,-6]],col)}
    for(let k=0;k<6;k++){const q=(t*.7+k/6)%1;dot(sin(q*9+k*2)*24,-40-q*130,2.4*(1-q)+.5,2.4*(1-q)+.5,'#ffd27a')}});
def('car','Ô tô',2,'out',600,()=>{glow(0,6,120,10,'#2b1505',.4);car(0,0,.78)});
def('umbrella','Dù biển',2,'out',590,()=>{glow(0,4,80,8,'#7a5a20',.35);line([[0,0],[-4,-170]],'#e8e1d0',7);for(let k=0;k<6;k++){const x0=-100+k*33.3;quad([[x0,-120],[x0+33.3,-120],[-4+((k+.5)/6-.5)*0,-176]],k%2?'#ffffff':'#e0452f')}
  quad([[-104,-118],[-60,-132,60,-132,104,-118],[60,-122,-60,-122,-104,-118]],'#00000022');box(-60,-6,120,14,'#3f8fd6',3);box(-60,-6,120,4,'#ffffff55',2)});
def('boat','Thuyền',1,'out',500,null,(t)=>{c.save();c.translate(0,sin(t*1.6)*4);c.rotate(sin(t*1.3)*.03);glow(0,2,100,8,'#103a5a',.4);
  quad([[-96,-30],[96,-30],[70,0],[-70,0]],lin(0,-30,0,0,'#b53a3a','#8f2a2a'));box(-96,-36,192,8,'#e8e1d0',3);line([[0,-36],[0,-170]],'#5d3f27',6);quad([[6,-164],[78,-52],[6,-52]],'#fbf6e6');quad([[-4,-150],[-62,-52],[-4,-52]],'#f0e6c8');c.restore()});
def('bridge','Cầu',1,'out',500,()=>{glow(0,6,200,12,'#103a5a',.35);quad([[-230,-60],[-120,-110,120,-110,230,-60],[230,-40],[120,-86,-120,-86,-230,-40]],'#a56d3d');
  for(let k=-6;k<=6;k++){const x=k*36;line([[x,-86+Math.abs(k)*3.4-(k===0?0:0)],[x,-130+Math.abs(k)*5]],'#7a5230',5)}line([[-230,-122],[-120,-170,120,-170,230,-122]],'#7a5230',8)});
def('river','Dòng sông',1,'out',470,()=>{box(-1400,0,2800,110,lin(0,0,0,110,'#6fb8e0','#3f8fc0'));box(-1400,0,2800,8,'#ffffff44')},
  (t)=>{for(let k=0;k<26;k++){const x=mod(k*173+t*(18+k%4*6),1500)-760,y=14+((k*37)%84);line([[x,y],[x+34,y]],'#ffffff77',2.4)}});
def('sea','Biển',1,'out',440,()=>{box(-1400,0,2800,170,lin(0,0,0,170,'#4aa8e0','#2f86c0','#7fd0ee'));box(-1400,0,2800,6,'#ffffff55')},
  (t)=>{for(let k=0;k<5;k++){const y=24+k*34+sin(t*1.2+k)*3;let p=[[-700,y]];for(let x=-700;x<=700;x+=60)p.push([x+30,y-6+sin(x*.02+t*2+k)*6]);line(p,'#ffffffaa',3)}
    for(let k=0;k<4;k++){const x=mod(k*330+t*20,1500)-760;dot(x,140+sin(t+k)*3,30,3,'#ffffff55')}});
def('field','Ruộng lúa',1,'out',460,R=>{box(-1400,0,2800,230,lin(0,0,0,230,'#9fd25c','#6fae3c'));for(let r=0;r<7;r++){const y=14+r*32;for(let x=-900;x<900;x+=22)line([[x+(r%2)*11,y],[x+(r%2)*11+(R()-.5)*4,y-14-r*1.6]],['#6fb03a','#8cc84a','#5a9a30'][(x/22+r)&1?1:0],3)}},
  (t)=>{for(let r=0;r<4;r++)for(let x=-700;x<700;x+=70){const y=34+r*52,sw=sin(t*2+x*.02+r)*5;line([[x,y],[x+sw,y-22-r*3]],'#b7e06a',3)}});
def('cloud','Đám mây',0,'out',110,null,(t,k)=>{puff(mod(k.x+t*(7+k.s*4)+260,W+520)-260,k.y,k.s)});IT.cloud.raw=1;
def('sun','Mặt trời',0,'out',100,null,(t,k)=>{glow(k.x,k.y,110*k.s,110*k.s,'#fff2b0',.9);dot(k.x,k.y,38*k.s,38*k.s,'#fff4bd');
  c.save();c.globalAlpha=.25;for(let i=0;i<12;i++){const a=i*PI/6+t*.15;line([[k.x+cos(a)*50*k.s,k.y+sin(a)*50*k.s],[k.x+cos(a)*80*k.s,k.y+sin(a)*80*k.s]],'#fff2b0',5)}c.restore()});IT.sun.raw=1;
def('hill','Đồi',0,'out',450,()=>{quad([[-420,0],[-260,-90,-100,-120,40,-100],[180,-84,320,-110,430,0]],'#8dbb7b');quad([[-300,0],[-120,-60,40,-70,300,0]],'#7fae6e')});
def('mountain','Núi',0,'out',450,()=>{quad([[-380,0],[-130,-250],[-20,-120],[60,-210],[360,0]],lin(0,-250,0,0,'#9fb4c8','#7f98b0'));quad([[-130,-250],[-160,-205,-120,-212,-100,-190],[-80,-214,-60,-206,-70,-190]],'#f4f8fb');quad([[60,-210],[40,-176,66,-182,80,-166],[96,-184,110,-176,100,-160]],'#f4f8fb')});

/* trong nhà: đồ gắn tường có (x,y) là điểm giữa-trên, đồ đặt sàn có y là chỗ chạm sàn */
def('window','Cửa sổ',1,'in',100,(R,o)=>{solid(-126,0,252,236,'#6e4424',6);box(-112,14,224,208,lin(0,14,0,222,'#8ccdf0','#e6f6fb'));c.save();c.beginPath();c.rect(-112,14,224,208);c.clip();
  if(o==='city'){for(let k=0;k<7;k++){const h=70+R()*90;box(-112+k*34,222-h,30,h,['#8da7bd','#a7b9c9','#7f97ad'][k%3]);}}else{puff(-50,56,.55);quad([[-112,188],[-70,140,-10,172,16,160],[56,140,100,160,112,152],[112,222],[-112,222]],'#8db98a');crown(R,70,182,56,50,200)}c.restore();
  box(-3,14,7,208,'#7d5130');box(-112,112,224,7,'#7d5130');quad([[-108,18],[-56,18],[-98,96],[-108,100]],'#ffffff30');box(-146,236,292,14,'#8a5a33',3)},
  (t,k)=>{if(k.wx==='rain'||k.wx==='storm'){c.save();c.beginPath();c.rect(-112,14,224,208);c.clip();for(let i=0;i<22;i++){const x=mod(i*53+t*60,260)-120,y=mod(i*71+t*380,230);line([[x,y],[x-5,y+16]],RAINC,2)}c.restore()}
    if(k.wx==='snow'){c.save();c.beginPath();c.rect(-112,14,224,208);c.clip();for(let i=0;i<20;i++)dot(mod(i*61+sin(t+i)*14,240)-118,mod(i*37+t*26,230),2.4,2.4,'#ffffff');c.restore()}});
def('door','Cửa ra vào',1,'in',100,()=>{solid(-52,0,104,420,'#6e4424',4);box(-42,10,84,190,'#8a5a33',4);box(-42,214,84,196,'#8a5a33',4);dot(30,210,6,6,'#f4d27a')});
def('curtain','Rèm cửa',1,'in',90,()=>{},(t)=>{for(const s of [-1,1]){const w=sin(t*1.1+s)*5;quad([[s*100,0],[s*170,4],[s*150,100,s*130,150,s*140,200],[s*160+w,270,s*166+w,320,s*158+w,360],[s*96+w*.4,366],[s*98,250,s*108,130,s*100,0]],lin(s*100,0,s*170,0,'#d96a52','#f09a7c','#c95943'));dot(s*132,200,13,7,'#f4c96a')}box(-190,-6,380,10,'#5d3a1f',5)});
def('picture','Tranh treo',1,'in',130,(R,o)=>{solid(-60,0,120,96,'#5d3a1f',5,10,4,6);box(-52,8,104,80,'#f4ecdc');box(-44,16,88,64,lin(0,16,0,80,['#b9d8e6','#e8b9a0','#cfe0b8'][(+o||0)%3],'#f0e2c0'));quad([[-44,80],[-20,48,0,64,22,40],[44,66],[44,80]],['#6fae6a','#c9724a','#7a9ec0'][(+o||0)%3])});
def('clock','Đồng hồ',1,'in',120,()=>{solid(-34,-34,68,68,'#5d3a1f',34,10,3,6);dot(0,0,29,29,'#fdf8ec');for(let k=0;k<12;k++)dot(cos(k*PI/6)*23,sin(k*PI/6)*23,1.8,1.8,'#4a3222')},
  (t)=>{line([[0,0],[cos(t*.02-PI/2)*14,sin(t*.02-PI/2)*14]],'#2b1a12',3.5);line([[0,0],[cos(t*.21)*21,sin(t*.21)*21]],'#2b1a12',2.4);line([[0,0],[cos(t*6.28/8)*24,sin(t*6.28/8)*24]],'#c8362c',1.2)});
def('board','Bảng viết',1,'in',110,(R,o)=>{solid(-210,0,420,190,'#7a5230',6);box(-198,12,396,160,lin(0,12,0,172,'#2f5d46','#264c39'),3);box(-210,186,420,12,'#8a5a33',3);for(let k=0;k<4;k++)box(-150+k*12,188,9,6,['#fff','#ffe27a','#9ad7ff','#ffb0b0'][k],2);
  speckle(R,-196,14,392,156,160,['#ffffff10','#ffffff08'],5);text((o||'HỌC TỐT').toUpperCase(),0,86,40,'#f4f8f0');line([[-150,112],[150,106]],'#f4f8f0aa',3);line([[-120,136],[100,134]],'#f4f8f055',3)});
def('shelf','Tủ sách',2,'in',520,R=>{glow(0,4,100,9,'#2b1505',.5);solid(-90,-250,180,250,lin(-90,0,90,0,'#94603a','#6b4426'),5);for(let r=0;r<4;r++){const y=-240+r*60;box(-80,y,160,52,'#4a2d17',3);let x=-76;while(x<70){const w=9+R()*8,h=34+R()*14;box(x,y+52-h,w,h,['#d9453a','#3f7fd0','#e8a31f','#2f8f4e','#8a4fb0','#f0e6c8'][R()*6|0],2);x+=w+1}}});
def('sofa','Ghế sofa',2,'in',560,()=>{glow(0,4,200,14,'#2b1505',.5);solid(-190,-130,380,100,lin(0,-130,0,-30,'#4f9a8f','#357a72'),22);solid(-210,-90,60,90,lin(0,-90,0,0,'#5cab9f','#3b857c'),16);solid(150,-90,60,90,lin(0,-90,0,0,'#5cab9f','#3b857c'),16);
  solid(-160,-70,150,66,lin(0,-70,0,-4,'#5cab9f','#3f8a80'),16);solid(10,-70,150,66,lin(0,-70,0,-4,'#5cab9f','#3f8a80'),16);box(-190,-6,14,14,'#4a2a14',4);box(176,-6,14,14,'#4a2a14',4)});
def('bed','Giường ngủ',2,'in',600,(R,o)=>{const col=o||'#5b9bd5';glow(0,6,190,14,'#2b1505',.5);solid(-170,-170,26,170,'#8a5a33',6);solid(-170,-40,340,40,'#8a5a33',6);
  solid(-150,-96,310,64,lin(0,-96,0,-32,'#fdfdf8','#e8eae4'),12);quad([[-40,-96],[160,-96],[160,-34],[-60,-34]],col);quad([[-40,-96],[-20,-96],[-40,-34],[-60,-34]],'#ffffff30');dot(-110,-108,38,16,'#ffffff');dot(-110,-112,30,10,'#f0f2ee');box(-170,-36,340,10,'#00000018')});
def('wardrobe','Tủ quần áo',2,'in',540,()=>{glow(0,4,100,9,'#2b1505',.5);solid(-95,-320,190,320,lin(-95,0,95,0,'#a56d3d','#8d5a31'),5);box(-88,-312,84,300,'#b47a47',3);box(4,-312,84,300,'#b47a47',3);dot(-14,-160,4,10,'#e8c26a');dot(14,-160,4,10,'#e8c26a');box(-95,-330,190,12,'#c48a52',4)});
def('desk','Bàn học',2,'in',600,()=>{glow(0,6,90,9,'#2b1505',.5);box(-70,-80,10,80,'#6e431f',2);box(60,-80,10,80,'#6e431f',2);solid(-80,-92,160,16,lin(0,-92,0,-76,'#c48a52','#a56d3d'),4);box(-60,-152,40,56,'#f4ecdc',3);line([[-52,-138],[-28,-138]],'#9ab0c8',3);line([[-52,-126],[-28,-126]],'#9ab0c8',3);dot(40,-100,12,6,'#e8eef0');
  box(-30,-76,10,76,'#6e431f',2);box(-10,-60,60,8,'#8a5a33',3)});
def('chair','Ghế',2,'in',610,()=>{glow(0,4,50,6,'#2b1505',.45);box(-34,-40,68,12,'#a56d3d',4);box(-34,-100,10,64,'#8a5a33',3);for(const x of [-30,22])box(x,-30,8,30,'#6e431f',2)});
def('table','Bàn tròn có ly',2,'in',610,()=>{glow(0,6,90,9,'#2b1505',.5);box(-8,-86,16,86,'#6e431f',3);box(-44,-6,88,8,'#6e431f',3);dot(0,-90,80,18,'#c48a52');dot(0,-93,80,16,'#d9a064');dot(-30,-98,15,6,'#fffdf2');box(-42,-110,24,16,'#fffdf2',4);dot(40,-96,12,5,'#fffdf2');box(30,-112,20,15,'#fffdf2',4)});
def('counter','Quầy',2,'in',600,(R,o)=>{glow(0,6,230,12,'#2b1505',.5);solid(-220,-150,440,150,lin(0,-150,0,0,'#a56d3d','#7a4a27'),6);box(-232,-166,464,22,lin(0,-166,0,-144,'#d9b07a','#b88a52'),5);
  for(let k=0;k<5;k++)box(-200+k*84,-130,70,110,'#8d5a31',3);
  for(let k=0;k<3;k++){box(-160+k*30,-190,22,22,'#fffdf2',4);dot(-149+k*30,-192,11,3,'#6e431f')}box(110,-206,70,40,'#33363d',4);box(116,-200,58,26,'#8fd0ee',2);box(150,-166,22,6,'#33363d',2)});
def('tv','Ti vi',1,'in',200,()=>{solid(-110,0,220,126,'#1b1d22',8);box(-102,8,204,110,lin(-102,8,102,118,'#33445a','#141a24','#26303f'));quad([[-90,10],[-30,10],[-80,116],[-98,116]],'#ffffff18')});
def('plant','Cây cảnh',2,'in',570,R=>{glow(0,6,50,10,'#2b1505',.6);quad([[-26,-48],[26,-48],[18,0],[-18,0]],lin(-26,0,26,0,'#c9724a','#8f4a2c'));
  for(let i=0;i<11;i++){const a=-PI*.92+i*PI*.084,L=64+R()*38,ex=cos(a)*L*.7,ey=-48+sin(a)*L;quad([[0,-46],[ex*.2-14,ey+20,ex-10,ey+4,ex,ey],[ex+12,ey+22,6+ex*.4,-76,0,-46]],['#2f7a3b','#3f9048','#56a457'][i%3])}});
def('lamp2','Đèn cây',2,'in',600,()=>{glow(0,4,40,6,'#2b1505',.5);box(-3,-190,6,190,'#5a5e66');dot(0,0,26,8,'#4a4d55');quad([[-34,-190],[34,-190],[24,-232],[-24,-232]],'#f4d99a');quad([[-34,-190],[34,-190],[30,-196],[-30,-196]],'#e0bc72')});
def('pendant','Đèn thả trần',1,'in',0,()=>{line([[0,0],[0,90]],'#33363d',3);quad([[-34,128],[34,128],[20,90],[-20,90]],'#e8a31f');dot(0,128,34,7,'#ffe9a8')});
def('rug','Thảm',1,'in',690,()=>{c.save();c.shadowColor='#2b150544';c.shadowBlur=20;quad([[-340,-110],[340,-110],[430,0],[-430,0]],'#a8323a');c.restore();quad([[-318,-100],[318,-100],[396,-8],[-396,-8]],'#e9cf94');quad([[-300,-92],[300,-92],[372,-14],[-372,-14]],'#b73e43')});
def('medbed','Giường bệnh',2,'in',600,()=>{glow(0,6,170,12,'#2b1505',.5);for(const x of [-140,130]){box(x,-30,10,30,'#8a909a',3)}solid(-150,-120,16,90,'#cfd6dd',4);solid(-150,-64,300,34,lin(0,-64,0,-30,'#f2f5f7','#cfd6dd'),8);
  quad([[-60,-64],[148,-64],[148,-90],[-40,-86]],'#8fd0ee');dot(-112,-76,34,13,'#ffffff');line([[170,0],[170,-240]],'#8a909a',5);line([[150,-240],[190,-240]],'#8a909a',5);box(158,-228,24,38,'#bfe6f7',6);line([[170,-190],[170,-130,150,-100,100,-76]],'#bfe6f7',2.5)});
def('cross','Biển chữ thập',1,'in',130,()=>{solid(-44,-44,88,88,'#ffffff',10);box(-10,-32,20,64,'#d9302e',3);box(-32,-10,64,20,'#d9302e',3)});
def('deskpc','Bàn làm việc',2,'in',610,()=>{glow(0,6,130,10,'#2b1505',.5);box(-110,-82,10,82,'#5a5e66',2);box(100,-82,10,82,'#5a5e66',2);solid(-124,-96,248,18,lin(0,-96,0,-78,'#d9c4a0','#b8a07a'),4);
  solid(-40,-160,86,60,'#22252b',5);box(-34,-154,74,46,lin(-34,-154,40,-108,'#6fb8e0','#2f6fa0'),2);box(-2,-100,10,10,'#22252b');box(-24,-92,50,4,'#22252b',2);box(-70,-104,30,7,'#e8eef0',2);box(-72,-146,28,40,'#f4ecdc',3);dot(80,-104,11,4,'#e8eef0')});

/* ---------- cảnh có sẵn ---------- */
def('bamboo','Bụi tre',2,'out',590,R=>{glow(0,3,90,10,'#1d3a12',.4);for(let i=0;i<6;i++){const x=(i-2.5)*22+(R()-.5)*10,h=250+R()*170,w=8+R()*3,lean=(R()-.5)*30;
  line([[x,0],[x+lean,-h]],'#2b5a2a',w+3);line([[x,0],[x+lean,-h]],'#6fae4a',w);
  for(let k=1;k<7;k++){const y=-k*h/7;line([[x+lean*k/7-w,y],[x+lean*k/7+w,y]],'#2b5a2a',2.4)}
  for(let k=0;k<6;k++){const y=-h*(.45+.09*k),xx=x+lean*(.45+.09*k)+(k%2?1:-1)*3,a=(k%2?1:-1);for(let j=0;j<3;j++)quad([[xx,y],[xx+a*(30+j*10),y-6-j*8],[xx+a*(14+j*6),y+3-j*4]],j%2?'#4f9a3c':'#6fb84a')}}});
def('cong','Cổng sắt xanh',1,'out',520,()=>{glow(0,4,230,12,'#2b1505',.4);
  box(-240,-130,480,130,'#d8b98a',3);for(let k=0;k<6;k++)line([[-240,-100+k*20],[240,-100+k*20]],'#b8996a55',1.4);
  for(const sx of [-1,1]){const x=sx>0?150:-190;box(x,-230,40,230,'#b88a62',3);box(x-6,-246,52,18,'#9e3d2c',3);for(let k=0;k<8;k++)line([[x,-210+k*26],[x+40,-210+k*26]],'#8a5a3a66',1.4)}
  box(-150,-210,300,210,'#2f4a3a',3);for(let k=0;k<13;k++){const x=-142+k*23;box(x,-205,8,205,'#233a2c');quad([[x,-205],[x+4,-222],[x+8,-205]],'#233a2c')}
  box(-150,-140,300,8,'#1d2f24');box(-150,-60,300,8,'#1d2f24')});
const PRESETS={
 lang:{n:'Sân nhà quê',env:'out',sky:'trong',gr:'gachdo',hz:430,ex:0,items:[['sun',1090,90,1],['cloud',240,90,1],['cloud',700,60,.8],['mountain',300,432,1.3],['mountain',980,432,1.1],['bamboo',90,470,1.5],['bamboo',230,460,1.3],['house',640,470,1.05],['bamboo',1120,470,1.5],['bamboo',1230,460,1.3]]},
 conglang:{n:'Cổng nhà quê',env:'out',sky:'trong',gr:'gachdo',hz:430,ex:0,items:[['sun',1090,90,1],['cloud',240,90,1],['cloud',760,70,.8],['mountain',300,432,1.2],['mountain',1000,432,1.1],['bamboo',80,470,1.5],['bamboo',1210,470,1.4],['cong',640,540,1.15]]},
 duonglang:{n:'Đường làng',env:'out',sky:'trong',gr:'dat',hz:450,ex:0,items:[['sun',1090,90,1],['cloud',240,90,1],['cloud',700,60,.8],['mountain',300,452,1.3],['mountain',960,452,1.1],['house',230,470,.8],['house',1060,470,.8],['bamboo',640,480,1.5],['bamboo',500,470,1.2],['bamboo',790,470,1.2],['bamboo',60,490,1.4],['bamboo',1220,490,1.4]]},
 park:{n:'Công viên',env:'out',sky:'xanh',gr:'co',hz:440,ex:3,items:[['sun',1130,90,1],['cloud',200,90,1],['cloud',720,56,.8],['cloud',1010,150,1.1],['hill',260,440,1.1],['hill',980,440,1.5],['tree',140,476,1.3],['tree',1160,486,1.15],['pine',330,470,.85],['bush',470,486,1],['fountain',800,520,.7],['bench',990,548,.9],['lamp',1100,528,1],['flowers',400,572,1],['flowers',890,578,.9],['swing',60,560,.75]]},
 school:{n:'Sân trường',env:'out',sky:'xanh',gr:'via',hz:440,ex:4,items:[['cloud',250,100,1],['cloud',900,70,.9],['school',640,452,1],['tree',90,490,1.2],['tree',1190,490,1.2],['bush',250,470,1],['bush',1030,470,1],['fence',140,560,1],['fence',1140,560,1],['flowers',470,560,.8],['flowers',820,562,.8]]},
 classroom:{n:'Lớp học',env:'in',wall:'kem',fl:'go',fl0:520,ex:0,items:[['board',640,70,1],['clock',1080,100,1],['window',140,70,.95],['picture',960,60,.7,'1'],['door',1210,150,.85],['rug',640,716,.8],['desk',350,600,1],['desk',560,610,1.05],['desk',760,610,1.05],['desk',940,600,1],['plant',1110,560,.9],['shelf',1180,540,.8]]},
 market:{n:'Chợ',env:'out',sky:'am',gr:'via',hz:420,ex:6,items:[['cloud',300,80,1],['building',90,430,1,'0'],['building',1170,430,1,'1'],['shop',330,440,.95,'TẠP HÓA'],['shop',950,440,.95,'BÁN GẠO'],['stall',200,560,1,'0'],['stall',480,540,.95,'1'],['stall',800,540,.95,'2'],['stall',1080,560,1,'3']]},
 cafe:{n:'Quán cà phê',env:'in',wall:'vang',fl:'go',fl0:540,ex:0,items:[['window',230,70,1,'city'],['window',1000,70,1,'city'],['picture',470,100,.7,'2'],['picture',860,92,.6,'0'],['board',650,60,.5,'MENU'],['pendant',420,0,1],['pendant',860,0,1],['counter',640,590,1],['table',200,650,.9],['table',1080,650,.9],['plant',70,590,.85],['lamp2',1210,610,.9]]},
 bedroom:{n:'Phòng ngủ',env:'in',wall:'xanh',fl:'go',fl0:530,ex:0,items:[['window',260,80,1],['curtain',260,80,1],['picture',760,100,.9,'0'],['picture',900,130,.65,'1'],['clock',1060,110,.9],['wardrobe',1190,560,.85],['rug',640,712,.8],['bed',900,600,.85,'#e8657f'],['lamp2',90,610,.85],['plant',820,590,.85]]},
 hospital:{n:'Bệnh viện',env:'in',wall:'trang',fl:'gach',fl0:520,ex:0,items:[['cross',640,70,1.2],['window',230,90,.9],['window',1050,90,.9],['clock',640,200,.8],['picture',830,120,.6,'2'],['medbed',930,610,1],['counter',190,600,.6],['plant',60,590,.9],['door',1220,160,.8]]},
 office:{n:'Văn phòng',env:'in',wall:'trang',fl:'tham',fl0:520,ex:0,items:[['window',180,70,1.1,'city'],['window',470,70,1.1,'city'],['board',900,70,.8,'KẾ HOẠCH'],['clock',1180,100,.9],['picture',700,110,.6,'1'],['deskpc',240,610,1],['deskpc',560,610,1],['deskpc',880,610,1],['shelf',1150,560,.9],['plant',70,590,.9]]},
 river:{n:'Bờ sông',env:'out',sky:'trong',gr:'co',hz:440,ex:2,items:[['sun',150,90,1],['cloud',420,80,1],['cloud',840,110,1.1],['mountain',960,440,1.1],['hill',200,440,1.2],['river',640,440,1.05],['boat',300,520,.75],['bridge',900,452,.95],['tree',90,520,1.2],['tree',1190,520,1.1],['bush',520,520,.9],['flowers',640,590,1],['rock',1030,600,.8]]},
 street:{n:'Đường phố',env:'out',sky:'am',gr:'duong',hz:410,ex:5,items:[['cloud',350,80,1],['building',70,420,1.05,'1'],['building',280,420,1.1,'3'],['building',500,420,1,'0'],['shop',760,430,.95,'QUÁN ĂN'],['building',990,420,1.1,'2'],['building',1200,420,1,'4'],['lamp',160,540,1],['lamp',1060,540,1],['car',820,500,.7],['bush',640,470,.7]]},
 field:{n:'Cánh đồng',env:'out',sky:'trong',gr:'co',hz:420,ex:2,items:[['sun',1100,90,1],['cloud',220,70,1],['cloud',760,100,1.1],['mountain',300,420,1.2],['hill',900,420,1.4],['field',640,420,1],['hut',210,470,.9],['palm',90,490,1],['palm',1200,480,1.1],['bush',420,520,.8],['tree',1000,470,.9]]},
 beach:{n:'Bãi biển',env:'out',sky:'trong',gr:'cat',hz:430,ex:3,items:[['sun',1100,90,1],['cloud',260,80,1],['cloud',700,120,.8],['sea',640,430,1],['palm',120,540,1.2],['palm',1180,520,1.1],['umbrella',380,560,.95],['umbrella',900,570,.9],['boat',700,452,.45],['rock',1020,620,.8]]},
 camp:{n:'Cắm trại trong rừng',env:'out',sky:'am',gr:'dat',hz:430,ex:0,items:[['mountain',640,430,1.2],['pine',60,520,1.5],['pine',200,480,1.2],['pine',360,470,1],['pine',920,470,1],['pine',1080,480,1.2],['pine',1220,520,1.5],['tent',250,590,1],['fire',960,600,.9],['rock',520,620,.7],['rock',760,624,.7],['bush',1000,580,.9]]},
};
for(const [k,p] of Object.entries(PRESETS))p.id=k;

/* ---------- cảnh ông tự dựng (lưu trên máy này) ---------- */
let CUSTOM={};
try{const a=JSON.parse(localStorage.getItem('phim-canh-rieng')||'[]');for(const e of a)if(e&&e.id&&e.spec)CUSTOM[e.id]=e}catch(e){}
const saveCustom=()=>{try{localStorage.setItem('phim-canh-rieng',JSON.stringify(Object.values(CUSTOM)))}catch(e){}};
const sceneSpec=bg=>PRESETS[bg]||(CUSTOM[bg]&&CUSTOM[bg].spec)||null;
function sceneNames(){const o={};for(const [k,p] of Object.entries(PRESETS))o[k]=p.n;for(const [k,e] of Object.entries(CUSTOM))o[k]=e.n+' (cảnh riêng)';return o}

/* ---------- vẽ ---------- */
const groundFill=(R,kind,hz)=>{const h=720-hz;
  if(kind==='co'){box(0,hz,W,h,lin(0,hz,0,720,'#82c45e','#4f9a3c'));speckle(R,0,hz,W,h,1300,['#9bd46f66','#3f8a3055','#b8e58a44'],4);box(0,hz,W,22,lin(0,hz,0,hz+22,'#ffffff44','#ffffff00'))}
  else if(kind==='via'){box(0,hz,W,h,lin(0,hz,0,720,'#cdc7ba','#a8a295'));const at=(bx,y)=>640+(bx-640)*(y-(hz-260))/(720-(hz-260));for(let bx=-900;bx<2200;bx+=130)line([[at(bx,hz),hz],[bx,720]],'#8a847666',1.6);for(let y=hz,s=14;y<720;s*=1.28,y+=s)line([[0,y],[W,y]],'#8a847666',1.6);speckle(R,0,hz,W,h,500,['#00000010','#ffffff22']);box(0,hz,W,20,lin(0,hz,0,hz+20,'#00000022','#00000000'))}
  else if(kind==='duong'){box(0,hz,W,h,'#4a4d55');box(0,hz,W,46,lin(0,hz,0,hz+46,'#d4cfc2','#b9b3a5'));box(0,hz+46,W,6,'#8a8578');box(0,hz+52,W,h-52,lin(0,hz+52,0,720,'#52555d','#3a3d44'));speckle(R,0,hz+52,W,h-52,700,['#ffffff12','#00000018']);
    const ly=hz+52+(h-52)*.52;for(let x=-40;x<W;x+=190)quad([[x,ly],[x+110,ly],[x+120,ly+10],[x-10,ly+10]],'#f4e9a8')}
  else if(kind==='gachdo'){box(0,hz,W,h,lin(0,hz,0,720,'#b5553c','#8f3f2c'));const at=(bx,y)=>640+(bx-640)*(y-(hz-260))/(720-(hz-260));for(let y=hz,s=12,r=0;y<720;s*=1.22,y+=s,r++){line([[0,y],[W,y]],'#6a2a1c88',1.6);for(let bx=-1200+(r%2)*70;bx<2400;bx+=140){const x0=at(bx,y),x1=at(bx,y+s);line([[x0,y],[x1,y+s]],'#6a2a1c66',1.4)}}speckle(R,0,hz,W,h,500,['#00000014','#ffffff18']);box(0,hz,W,16,lin(0,hz,0,hz+16,'#00000033','#00000000'))}
  else if(kind==='cat'){box(0,hz,W,h,lin(0,hz,0,720,'#f3e1ae','#dfc486'));speckle(R,0,hz,W,h,1200,['#ffffff55','#b8955a33','#c9a96a44'],2.4);box(0,hz,W,16,lin(0,hz,0,hz+16,'#ffffff55','#ffffff00'))}
  else{box(0,hz,W,h,lin(0,hz,0,720,'#a98259','#7d5a36'));speckle(R,0,hz,W,h,1300,['#5d3f2744','#c9a07a44','#3f2a1a33'],3.2);box(0,hz,W,18,lin(0,hz,0,hz+18,'#00000022','#00000000'))}};
const floorFill=(R,kind,y0)=>{
  if(kind==='gach'){box(0,y0,W,720-y0,'#d9c3a0');const at=(bx,y)=>640+(bx-640)*(y-150)/570;for(let j=0,y=y0;y<720;j++){const h=26+j*10;for(let i=0,bx=-500;bx<1780;i++,bx+=120)quad([[at(bx,y),y],[at(bx+120,y),y],[at(bx+120,y+h),y+h],[at(bx,y+h),y+h]],(i+j)%2?'#c9d3d8':'#e8eef0');line([[0,y],[W,y]],'#8a9aa066',1.4);y+=h}
    for(let bx=-500;bx<=1780;bx+=120)line([[at(bx,y0),y0],[at(bx,720),720]],'#8a9aa066',1.4);speckle(R,0,y0,W,720-y0,500,['#00000010','#ffffff33'])}
  else if(kind==='tham'){box(0,y0,W,720-y0,lin(0,y0,0,720,'#8fa4b5','#6b8396'));speckle(R,0,y0,W,720-y0,2200,['#ffffff1c','#00000018'],2)}
  else planks(R,y0,720-y0,640,150,['#b57a47','#a86f3e','#bd8350','#ae7443','#c08855']);
  box(0,y0-14,W,14,'#8a5a33');box(0,y0,W,6,'#2b150533')};
function paintBack(spec,R){
  if(spec.env==='out'){const [a,b]=SKC[spec.sky]||SKC.xanh,hz=spec.hz||440;sky(a,b,hz+40);
    for(const it of sortedItems(spec,0,0))drawItem(it,R,0)}
  else{const [a,b]=WALLC[spec.wall]||WALLC.kem,y0=spec.fl0||520;box(0,0,W,y0,lin(0,0,0,y0,a,b));speckle(R,0,0,W,y0,1600,['#ffffff33','#00000010'],1.3);glow(640,30,520,240,'#fff6dc',.5);box(0,0,W,18,'#00000014')}}
function paintFront(spec,R){
  if(spec.env==='out')groundFill(R,spec.gr||'co',spec.hz||440);else floorFill(R,spec.fl||'go',spec.fl0||520);
  for(const it of sortedItems(spec,1,9))drawItem(it,R,0)}
function sortedItems(spec,l0,l1){return spec.items.filter(it=>IT[it[0]]&&IT[it[0]].L>=l0&&IT[it[0]].L<=l1).map((it,i)=>[it,i]).sort((a,b)=>IT[a[0][0]].L-IT[b[0][0]].L||a[0][2]-b[0][2]||a[1]-b[1]).map(p=>p[0])}
function drawItem(it,R){const d=IT[it[0]];if(!d.d)return;const [,x,y,s,o]=it;c.save();if(d.raw){d.d(R,o,{x,y,s})}else{c.translate(x,y);c.scale(s||1,s||1);d.d(R,o)}c.restore()}
function animItem(it,t,ctx){const d=IT[it[0]];if(!d.a)return;const [,x,y,s,o]=it;c.save();if(d.raw)d.a(t,{x,y,s:s||1,...ctx});else{c.translate(x,y);c.scale(s||1,s||1);d.a(t,{...ctx,o})}c.restore()}
const WH=new WeakMap();
const specKey=(bg,spec)=>{let k=WH.get(spec);if(!k){k=bg+':'+hashStr(JSON.stringify(spec));WH.set(spec,k)}return k};
const hashStr=s=>{let h=5381;for(let i=0;i<s.length;i++)h=(h*33+s.charCodeAt(i))>>>0;return h.toString(36)};
const WCOL=['#e0526e','#3f7fd0','#e8a31f','#2f8f4e','#8a4fb0','#d9453a','#2fa3a3'];
function walker(x,y,s,ph,dir,col,hair){c.save();c.translate(x,y);c.scale(s*dir,s);glow(0,2,34,6,'#1d1d1d',.35);const sw=sin(ph*6)*18;
  for(const k of [-1,1])line([[0,-70],[k*sw*.6,-34],[k*sw,0]],'#3a4660',9);
  box(-16,-130,32,64,col,12);for(const k of [-1,1])line([[k*14,-122],[k*14-k*sw*.3,-96],[k*14-k*sw*.5,-72]],col,8);dot(0,-148,16,17,'#f3c29a');dot(0,-157,17,11,hair||'#2b1a12');c.restore()}
function extras(spec,sc,t){const n=spec.ex|0;if(!n)return;const hz=spec.env==='out'?(spec.hz||440):(spec.fl0||520);
  for(let i=0;i<n;i++){const sp=26+((i*37)%24),dir=i%2?1:-1,x=mod(dir*t*sp+i*311,W+260)-130;walker(x,hz+44+((i*29)%46),.5+((i*13)%4)*.04,t*sp/46+i,dir,WCOL[i%WCOL.length],['#2b1a12','#5a3a22','#1b1b1b','#8a6a3a'][i%4])}}
function drawScene(sc,t){
  const spec=sceneSpec(sc.bg);if(!spec)return false;const key=specKey(sc.bg,spec),ctx={wx:sc.wx||'',tone:sc.tone||''};
  put(key+'b',R=>paintBack(spec,R));
  for(const it of sortedItems(spec,0,0))animItem(it,t,ctx);
  put(key+'f',R=>paintFront(spec,R));
  extras(spec,sc,t);
  for(const it of sortedItems(spec,1,9))animItem(it,t,ctx);
  return true}
/* bản nhỏ cho khung xem trước lúc dựng cảnh */
function previewScene(spec,g,w,t){const keep=c;c=g;try{g.save();g.scale(w/W,w/W);g.clearRect(0,0,W,H);
  const key='pv'+hashStr(JSON.stringify(spec)),old=window.__pvKey;if(old&&old!==key){delete PADS[old+'b'];delete PADS[old+'f']}window.__pvKey=key;
  g.drawImage(pad(key+'b',W,R=>paintBack(spec,R)),0,0,W,H);for(const it of sortedItems(spec,0,0))animItem(it,t,{});
  g.drawImage(pad(key+'f',W,R=>paintFront(spec,R)),0,0,W,H);extras(spec,{},t);for(const it of sortedItems(spec,1,9))animItem(it,t,{});g.restore()}finally{c=keep}}

/* ---------- ánh đèn, thời tiết, máy quay, chuyển cảnh ---------- */
const LIGHTS={lamp:[37,-242,150,'#ffe9a0'],fire:[0,-50,230,'#ffa84a'],pendant:[0,128,150,'#ffd98a'],lamp2:[0,-212,170,'#ffe0a0'],shop:[0,-160,130,'#ffe3a0'],window:[0,118,200,'#ffe9b0']};
const frand=(i,k)=>{const x=sin(i*127.1+k*311.7)*43758.5453;return x-Math.floor(x)};
function sceneFx(sc,t){
  const spec=sceneSpec(sc.bg),night=sc.tone==='night',dusk=sc.tone==='dusk',wx=sc.wx||'';
  if(spec&&spec.env==='out'&&night){for(let i=0;i<46;i++){const x=frand(i,1)*W,y=frand(i,2)*(spec.hz||440)*.8;dot(x,y,1.6,1.6,'#ffffff'+(['aa','dd','88'][i%3]))}glow(1090,90,90,90,'#dfe8ff',.5);dot(1090,90,28,28,'#f4f1d8');dot(1100,84,24,24,'#2b3a70',0)}
  if(spec&&(night||dusk)){c.save();c.globalCompositeOperation='lighter';for(const it of spec.items){const L=LIGHTS[it[0]];if(!L)continue;if(it[0]==='window'&&!night)continue;const s=it[3]||1;glow(it[1]+L[0]*s,it[2]+L[1]*s,L[2]*s,L[2]*s*(it[0]==='window'?1.2:.9),L[3],night?.62:.28)}c.restore()}
  if(wx==='sun'){c.save();c.globalCompositeOperation='lighter';box(0,0,W,H,'#ffd58012');for(let k=0;k<4;k++){const x=120+k*250+sin(t*.5+k)*30;quad([[x,0],[x+70,0],[x+330,H],[x+170,H]],'#fff2b010')}glow(120,-20,420,260,'#fff2c0',.6);c.restore()}
  if(wx==='fog'){c.save();for(let k=0;k<5;k++){const x=mod(k*330+t*14,W+700)-350;glow(x,260+k*96,420,90,'#ffffff',.5)}box(0,0,W,H,'#e8eef266');c.restore()}
  if(wx==='rain'||wx==='storm'){const n=wx==='storm'?260:150;c.save();c.globalAlpha=wx==='storm'?.28:.14;box(0,0,W,H,'#1a2438');c.restore();
    c.save();c.strokeStyle='#d6ecff';c.lineWidth=2;c.globalAlpha=.55;c.beginPath();for(let i=0;i<n;i++){const x=mod(frand(i,3)*W+t*120*(.6+frand(i,4)),W+80)-40,y=mod(frand(i,5)*H+t*(700+frand(i,6)*400),H+60)-30;c.moveTo(x,y);c.lineTo(x-6,y+26)}c.stroke();c.restore();
    if(wx==='storm'){const q=mod(t*.31,3);if(q<.07||(q>.2&&q<.25)){c.save();c.globalAlpha=.55*(q<.07?1-q/.07:1-(q-.2)/.05);box(0,0,W,H,'#ffffff');c.restore()}}}
  if(wx==='snow'){c.save();box(0,0,W,H,'#e8f0ff22');for(let i=0;i<130;i++){const s=2+frand(i,7)*3.4,x=mod(frand(i,8)*W+sin(t*.8+i)*24+t*10,W+40)-20,y=mod(frand(i,9)*H+t*(40+s*14),H+20)-10;dot(x,y,s,s,'#ffffffdd')}c.restore()}
  if(wx==='leaf'){for(let i=0;i<26;i++){const x=mod(frand(i,10)*W+sin(t*1.1+i)*60+t*24,W+60)-30,y=mod(frand(i,11)*H+t*(48+frand(i,12)*34),H+50)-25;c.save();c.translate(x,y);c.rotate(t*1.6+i);dot(0,0,9,4.5,['#d9822b','#c9a032','#8fae3c','#b5532a'][i%4]);line([[-8,0],[8,0]],'#7a4a1c88',1.2);c.restore()}}
  if(wx==='firefly'){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<34;i++){const x=frand(i,13)*W+sin(t*.7+i*2)*50,y=380+frand(i,14)*300+cos(t*.9+i)*26,a=.35+.65*Math.max(0,sin(t*2.2+i*1.7));glow(x,y,16,16,'#d6ff7a',a);dot(x,y,2.2,2.2,'#f4ffb0')}c.restore()}
}
function camFx(sc,t,v){const m=sc.cam;if(!m)return v;const u=cl(t/Math.max(2,sc.dur||8));
  if(m==='in')v[2]*=1+.28*ease(u);else if(m==='out')v[2]*=1.3-.28*ease(u);else if(m==='pan'){v[0]+=sin(t*.45)*110;v[2]*=1.12}
  v[0]=cl(v[0],W/2/v[2],W-W/2/v[2]);v[1]=cl(v[1],H/2/v[2],H-H/2/v[2]);return v}
/* chuyển cảnh: trả về true nếu đã tự vẽ phần mở đầu/kết thúc */
function transFx(sc,t){const tr=sc.tr;if(!tr)return false;const a=cl(t/.5),b=cl((sc.dur-t)/.35);
  if(tr==='white'){const f=Math.min(1-ease(a),1);if(a<1){c.globalAlpha=f;c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalAlpha=1}if(b<1){c.globalAlpha=1-b;c.fillStyle='#2b1a15';c.fillRect(0,0,W,H);c.globalAlpha=1}return true}
  if(tr==='wipe'){if(a<1){const x=W*ease(a);c.fillStyle='#2b1a15';c.fillRect(x,0,W-x,H);c.fillStyle='#ffe27a';c.fillRect(x-6,0,6,H)}if(b<1){c.globalAlpha=1-b;c.fillStyle='#2b1a15';c.fillRect(0,0,W,H);c.globalAlpha=1}return true}
  return false}
/* tiếng nền của cảnh: tên tệp trong tieng-dong/, âm lượng */
function sceneSounds(sc){const o=[],w=sc.wx||'',spec=sceneSpec(sc.bg);
  if(w==='rain')o.push(['mua',.16]);if(w==='storm')o.push(['mua_sam',.2]);if(w==='snow'||w==='fog')o.push(['gio',.07]);
  if(spec){const ks=spec.items.map(i=>i[0]);if(ks.includes('sea'))o.push(['song_bien',.16]);if(ks.includes('river'))o.push(['suoi',.1]);if(ks.includes('fire'))o.push(['lua_no',.14]);if(sc.bg==='market')o.push(['cho_on',.14]);if(sc.bg==='school')o.push(['san_truong',.12]);
    if(spec.env==='out'&&!w&&sc.tone!=='night'&&sc.bg!=='market')o.push(['chim_hot',.08]);if(spec.env==='out'&&sc.tone!=='night'&&!w)o.push(['gio',.05])}
  return o}
/* lời trong kịch bản: ", mưa", ", zoom vào"... */
function sceneTags(txt){const s=norm(txt),o={};
  if(/bão|sấm|chớp/.test(s))o.wx='storm';else if(/tuyết/.test(s))o.wx='snow';else if(/mưa/.test(s))o.wx='rain';else if(/sương mù|sương/.test(s))o.wx='fog';else if(/nắng/.test(s))o.wx='sun';else if(/lá rơi/.test(s))o.wx='leaf';else if(/đom đóm/.test(s))o.wx='firefly';
  if(/zoom vào|cận cảnh|phóng to/.test(s))o.cam='in';else if(/zoom ra|toàn cảnh|thu nhỏ/.test(s))o.cam='out';else if(/lia/.test(s))o.cam='pan';
  if(/loé trắng|chớp trắng/.test(s))o.tr='white';else if(/kéo màn/.test(s))o.tr='wipe';
  return o}
/* tìm cảnh theo lời gọi: đúng tên, hoặc tên cảnh nằm trong câu */
function findScene(map,txt){const s=norm(txt),first=norm(txt.split(/[(,]/)[0].replace(/\.$/,''));
  let k=Object.keys(map).find(k=>norm(map[k])===first||norm(map[k].replace(/ \(cảnh riêng\)$/,''))===first);if(k)return k;
  const hit=Object.keys(map).filter(k=>{const n=norm(map[k].replace(/ \(cảnh riêng\)$/,''));return n.length>2&&s.includes(n)}).sort((a,b)=>map[b].length-map[a].length);
  if(hit[0])return hit[0];
  const SYN=[[/trường|sân trường/,'school'],[/lớp/,'classroom'],[/chợ/,'market'],[/cà phê|quán/,'cafe'],[/phòng ngủ/,'bedroom'],[/bệnh viện|phòng khám/,'hospital'],[/văn phòng|công ty/,'office'],[/sông|bến/,'river'],[/phố|đường phố|ngã tư/,'street'],[/đồng|ruộng/,'field'],[/biển|bãi/,'beach'],[/trại|rừng/,'camp'],[/công viên|vườn hoa/,'park']];
  for(const [re,b] of SYN)if(re.test(s)&&map[b])return b;return null}
