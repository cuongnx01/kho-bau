'use strict';
/* Tiếng động và nhạc nền. Tệp ở am/, phát chung một đường với giọng đọc nên có cả trong video.
   nen: vòng tiếng thiên nhiên; nhac: nhạc nền nhỏ; keu: một tiếng ngắn. Đang có giọng đọc thì nền tự nhỏ lại */
const TDONG=(()=>{const kho=new Map();let goc=null,nenG=null,hieuG=null,nenDs=[],nhacDs=null,noi=0,luot=0,doi_=null;const theoDs=new WeakSet();
 const coT=()=>D.tieng!==false,coN=()=>D.tieng!==false&&D.nhacnen!==false;
 const ac=()=>{const a=TIENG.mo();if(!goc){goc=a.createGain();goc.connect(TIENG.ra());nenG=a.createGain();nenG.connect(goc);hieuG=a.createGain();hieuG.connect(goc)}return a};
 const lay=ten=>{if(kho.has(ten))return kho.get(ten);const p=(async()=>{const r=await fetch(`am/${ten}.mp3?v=${typeof BAN==='object'?BAN.so:0}`);if(!r.ok)throw 0;const b=await r.arrayBuffer(),a=ac();return await new Promise((ok,no)=>{const q=a.decodeAudioData(b,ok,no);if(q&&q.catch)q.catch(no)})})();p.catch(()=>kho.delete(ten));kho.set(ten,p);return p};
 const muc=(g,v,s)=>{const t=ac().currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(v,t+s)};
 /* mở một vòng lặp, tăng dần cho êm */
 const vong=async(ten,to,lk)=>{const o={ten,to,g:null,s:null,bo:false};try{const b=await lay(ten);if(o.bo||lk!==luot)return o;const a=ac();o.g=a.createGain();o.g.gain.value=.0001;o.g.connect(nenG);o.s=a.createBufferSource();o.s.buffer=b;o.s.loop=true;/* bỏ khoảng lặng mp3 thêm ở hai đầu */o.s.loopStart=.05;o.s.loopEnd=Math.max(.5,b.duration-.05);o.s.connect(o.g);o.s.start(0,.05);muc(o.g,to,1.2)}catch(e){/* thiếu tiếng thì thôi */}return o};
 const tat=(o,s=.8)=>{if(!o)return;o.bo=true;if(o.g){muc(o.g,.0001,s);const x=o.s;setTimeout(()=>{try{x.stop();x.disconnect()}catch(e){}},s*1000+80)}};
 const cap=()=>{if(nenG)muc(nenG,noi>0?.34:1,noi>0?.25:.7)};
 /* ds: [[tên, độ to], …]; tiếng đang có sẵn thì giữ, không bắt đầu lại */
 function nen(ds=[]){doi_=doi_||{};doi_.nen=ds;if(!coT())return;const cu=nenDs,lk=luot;nenDs=ds.map(([t,v])=>{const c=cu.find(x=>x.ten===t&&!x.bo);if(c){c.to=v;if(c.g)muc(c.g,v,.8);return c}const o={ten:t,bo:false};vong(t,v,lk).then(r=>{if(o.bo)return tat(r);Object.assign(o,{g:r.g,s:r.s,to:v})});return o});cu.forEach(c=>{if(!nenDs.includes(c))tat(c)})}
 function nhac(ten,to=.55){doi_=doi_||{};doi_.nhac=ten?[ten,to]:null;if(nhacDs&&nhacDs.ten===ten&&!nhacDs.bo)return;tat(nhacDs,1.2);nhacDs=null;if(!ten||!coN())return;const o=nhacDs={ten,bo:false},lk=luot;vong(ten,to,lk).then(r=>{if(o.bo)return tat(r);Object.assign(o,{g:r.g,s:r.s})})}
 /* o: to độ to, tre giây chờ, dai cắt sau mấy giây, nhanh tốc độ, tu bắt đầu từ giây */
 async function keu(ten,o={}){if(!coT())return;const lk=luot;try{const b=await lay(ten);if(lk!==luot)return;const a=ac(),t=a.currentTime+(o.tre||0),g=a.createGain(),s=a.createBufferSource(),tu=o.tu||0,dai=Math.min(o.dai||99,b.duration-tu);s.buffer=b;s.playbackRate.value=o.nhanh||1;g.gain.setValueAtTime(o.to===undefined?1:o.to,t);if(o.dai)g.gain.setValueAtTime(o.to===undefined?1:o.to,t+Math.max(0,dai-.25)),g.gain.linearRampToValueAtTime(.0001,t+dai);s.connect(g);g.connect(hieuG);s.start(t,tu,dai)}catch(e){/* bỏ qua */}}
 /* ngừng hết; tiếng đang ngân tắt dần */
 function dung(){luot++;doi_=null;nenDs.forEach(o=>tat(o));nenDs=[];tat(nhacDs,1);nhacDs=null;if(hieuG){const h=hieuG;muc(h,.0001,.5);hieuG=ac().createGain();hieuG.connect(goc);setTimeout(()=>{try{h.disconnect()}catch(e){}},600)}noi=0;cap()}
 /* giọng đọc phát qua thẻ audio: đang phát thì hạ nền */
 function theo(el){if(theoDs.has(el))return;theoDs.add(el);let on=false;const d=v=>{if(v===on)return;on=v;noi=Math.max(0,noi+(v?1:-1));cap()};el.addEventListener('playing',()=>d(true));for(const e of['pause','ended','error','emptied'])el.addEventListener(e,()=>d(false))}
 /* bật tắt ngay giữa buổi */
 function doi(){const c=doi_;nenDs.forEach(o=>tat(o,.3));nenDs=[];tat(nhacDs,.3);nhacDs=null;if(c){if(c.nen)nen(c.nen);if(c.nhac)nhac(...c.nhac)}}
 const LOA='M4 9v6h4l5 4V5L8 9zM16 9c1.500 1.700 1.500 4.300 0 6M18.500 6.500c3 3 3 8 0 11',TATL='M4 9v6h4l5 4V5L8 9zM16.500 9.500l5 5M21.500 9.500l-5 5';
 const nut=()=>{const b=tao('button',{class:'nutloa','aria-label':'Tiếng động và nhạc nền','aria-pressed':String(coT())}),ve=()=>{b.setAttribute('aria-pressed',String(coT()));b.replaceChildren(HV.dom(`<svg class="net" viewBox="0 0 24 24" aria-hidden="true"><path d="${coT()?LOA:TATL}"/></svg>`))};b.onclick=()=>{D.tieng=!coT();luu();doi();ve();bao(coT()?'Đã bật tiếng động và nhạc.':'Đã tắt tiếng động và nhạc. Giọng đọc vẫn còn.')};ve();return b};
 /* nạp trước để tới lúc cần là kêu ngay */
 const nap=ds=>{if(coT())ds.forEach(t=>lay(t).catch(()=>{}))};
 return {nen,nhac,keu,dung,theo,doi,nut,nap,coT}})();
