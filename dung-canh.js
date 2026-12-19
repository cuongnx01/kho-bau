'use strict';
/* Bảng "Dựng cảnh": ông tự ghép cảnh nền từ đồ vật, kéo thả trên khung xem trước, lưu lại để dùng trong kịch bản. */
(function(){
  const blankOut=()=>({env:'out',sky:'xanh',gr:'co',hz:440,ex:2,items:[['cloud',300,90,1],['sun',1120,90,1],['hill',300,440,1.2],['tree',120,480,1.2]]});
  const blankIn=()=>({env:'in',wall:'kem',fl:'go',fl0:520,ex:0,items:[['window',260,70,1],['picture',700,100,.8,'0'],['rug',640,712,.8]]});
  const copy=o=>JSON.parse(JSON.stringify(o));
  const st={id:null,n:'Cảnh của tôi',spec:blankOut(),sel:-1};
  let drag=null,timer=null,t0=performance.now();

  const root=el('details',{className:'box',id:'builder'});
  const kindMap=()=>{const o={};for(const [k,d] of Object.entries(IT))if(d.env===st.spec.env)o[k]=d.n;return o};
  const status=el('span',{className:'small'});
  const pv=el('canvas',{width:640,height:360,style:'width:100%;max-width:640px;height:auto;border-radius:8px;background:#cde;touch-action:none;cursor:grab'});
  const g=pv.getContext('2d');
  const body=el('div'),itemsBox=el('div'),savedBox=el('div');
  root.append(el('summary',{},el('strong',{textContent:'🏞️ Dựng cảnh'}),el('span',{className:'small',textContent:' (ghép cảnh nền riêng, bấm để mở)'})),body);

  function redraw(){if(!root.open)return;try{previewScene(st.spec,g,640,(performance.now()-t0)/1000);
    const it=st.spec.items[st.sel];if(it){const k=640/W;g.save();g.strokeStyle='#ff3b6b';g.lineWidth=2;g.setLineDash([5,4]);g.beginPath();g.arc(it[1]*k,it[2]*k,10,0,2*PI);g.moveTo(it[1]*k-16,it[2]*k);g.lineTo(it[1]*k+16,it[2]*k);g.moveTo(it[1]*k,it[2]*k-16);g.lineTo(it[1]*k,it[2]*k+16);g.stroke();g.restore()}}catch(e){status.textContent='Lỗi vẽ: '+e.message}}
  root.addEventListener('toggle',()=>{clearInterval(timer);if(root.open){t0=performance.now();timer=setInterval(redraw,100);build()}});

  const pt=e=>{const r=pv.getBoundingClientRect();return [(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H]};
  pv.onpointerdown=e=>{const [x,y]=pt(e);let best=-1,bd=170;st.spec.items.forEach((it,i)=>{const s=it[3]||1,d=Math.hypot(x-it[1],y-(it[2]-50*s));if(d<=bd){bd=d;best=i}});
    st.sel=best;if(best>=0){drag={dx:st.spec.items[best][1]-x,dy:st.spec.items[best][2]-y};pv.setPointerCapture(e.pointerId)}buildItems()};
  pv.onpointermove=e=>{if(!drag||st.sel<0)return;const [x,y]=pt(e),it=st.spec.items[st.sel];it[1]=Math.round(cl(x+drag.dx,-100,W+100));it[2]=Math.round(cl(y+drag.dy,0,760));sync()};
  pv.onpointerup=()=>{drag=null;buildItems()};

  function sync(){redraw();const r=itemsBox.querySelector('[data-sel]');if(r){const [x,y]=[st.spec.items[st.sel][1],st.spec.items[st.sel][2]];r.querySelector('.sx').value=x;r.querySelector('.sy').value=y}}
  const slider=(cls,min,max,val,on,step=1)=>{const i=el('input',{type:'range',className:cls,min,max,step,value:val});i.oninput=()=>on(+i.value);return i};
  const lab=(txt,...k)=>el('label',{style:'display:inline-flex;gap:6px;align-items:center;margin:2px 10px 2px 0'},txt,...k);

  function loadSpec(sp){st.spec=copy(sp);st.sel=-1;build()}
  function switchEnv(env){const old=st.spec.items;st.spec=env==='in'?blankIn():blankOut();st.sel=-1;build()}

  function buildItems(){
    itemsBox.textContent='';
    const its=st.spec.items;
    its.forEach((it,i)=>{const d=IT[it[0]];if(!d)return;
      const row=el('div',{style:(i===st.sel?'display:block;width:100%;':'display:inline-block;')+'padding:4px 6px;margin:3px 4px 3px 0;border-radius:8px;border:1px solid '+(i===st.sel?'#ff3b6b':'#0002')+';background:'+(i===st.sel?'#ff3b6b14':'transparent')});
      row.append(el('button',{className:'mini',textContent:(i===st.sel?'▶ ':'')+d.n,onclick:()=>{st.sel=i;buildItems();redraw()}}));
      if(i===st.sel){row.dataset.sel='1';
        row.append(el('div',{style:'margin-top:6px'},lab('Ngang',slider('sx',-100,W+100,it[1],v=>{it[1]=v;redraw()})),lab('Dọc',slider('sy',0,760,it[2],v=>{it[2]=v;redraw()})),lab('Cỡ',slider('ss',20,300,Math.round((it[3]||1)*100),v=>{it[3]=v/100;redraw()}))));
        const hasO=['board','shop','building','stall','picture','window','bed'].includes(it[0]);
        const hint={board:'Chữ trên bảng',shop:'Tên cửa hàng',building:'Kiểu 0 đến 4',stall:'Kiểu 0 đến 3',picture:'Kiểu 0 đến 2',window:'Gõ city để nhìn ra phố',bed:'Màu chăn, ví dụ #e8657f'}[it[0]];
        const act=el('div',{style:'margin-top:4px'});
        if(hasO){const inp=el('input',{type:'text',value:it[4]||'',placeholder:hint,style:'width:200px'});inp.oninput=()=>{it[4]=inp.value;redraw()};act.append(lab(hint,inp))}
        act.append(el('button',{className:'mini',textContent:'Nhân đôi',onclick:()=>{const n=copy(it);n[1]=Math.min(W,n[1]+90);its.push(n);st.sel=its.length-1;buildItems();redraw()}}),' ',
          el('button',{className:'mini',textContent:'Xoá đồ này',onclick:()=>{its.splice(i,1);st.sel=-1;buildItems();redraw()}}));
        row.append(act)}
      itemsBox.append(row)});
    if(!its.length)itemsBox.append(el('p',{className:'small',textContent:'Chưa có đồ nào. Chọn một món ở ô bên dưới rồi bấm Thêm.'}));
  }
  function buildSaved(){
    savedBox.textContent='';const ids=Object.keys(CUSTOM);
    if(!ids.length){savedBox.append(el('p',{className:'small',textContent:'Chưa có cảnh riêng nào được lưu.'}));return}
    savedBox.append(el('strong',{textContent:'Cảnh riêng đã lưu'}));
    for(const id of ids)savedBox.append(el('div',{className:'bar'},el('span',{textContent:CUSTOM[id].n}),
      el('button',{className:'mini',textContent:'Sửa',onclick:()=>{st.id=id;st.n=CUSTOM[id].n;loadSpec(CUSTOM[id].spec);root.scrollIntoView({behavior:'smooth'})}}),
      el('button',{className:'mini',textContent:'Xoá',onclick:()=>{if(!confirm('Xoá cảnh "'+CUSTOM[id].n+'"?'))return;
        delete CUSTOM[id];delete BGS[id];saveCustom();for(const s of doc.scenes)if(s.bg===id)s.bg='home';store();if(st.id===id)st.id=null;render();buildSaved()}})));
  }
  function build(){
    body.textContent='';
    const sp=st.spec,out=sp.env==='out';
    const name=el('input',{type:'text',value:st.n,maxLength:30,style:'width:200px'});name.oninput=()=>{st.n=name.value};
    const from={'':'— Bắt đầu từ cảnh có sẵn —'};for(const [k,p] of Object.entries(PRESETS))from[k]=p.n;for(const [k,e] of Object.entries(CUSTOM))from[k]=e.n+' (cảnh riêng)';
    const pick=select(from,'',v=>{if(!v)return;const s=sceneSpec(v);if(s){st.id=CUSTOM[v]?v:null;st.n=CUSTOM[v]?CUSTOM[v].n:PRESETS[v].n+' (của tôi)';loadSpec(s)}});
    const env=select({out:'Ngoài trời',in:'Trong nhà'},sp.env,v=>switchEnv(v));
    const sk=select(out?SK_OUT:WALL_IN,out?sp.sky:sp.wall,v=>{if(out)sp.sky=v;else sp.wall=v;redraw()});
    const gr=select(out?GROUND_OUT:FLOOR_IN,out?sp.gr:sp.fl,v=>{if(out)sp.gr=v;else sp.fl=v;redraw()});
    body.append(el('div',{className:'bar'},lab('Tên cảnh',name),pick),
      el('div',{className:'bar'},lab('Kiểu',env),lab(out?'Trời':'Tường',sk),lab(out?'Mặt đất':'Sàn',gr),
        lab(out?'Chân trời':'Mép sàn',slider('hz',out?300:420,out?560:620,out?sp.hz:sp.fl0,v=>{if(out)sp.hz=v;else sp.fl0=v;redraw()})),
        lab('Người đi lại',slider('ex',0,8,sp.ex||0,v=>{sp.ex=v;redraw()}))),
      pv,el('p',{className:'small',textContent:'Bấm vào đồ vật trên khung hình rồi kéo để dời chỗ. Chỉnh cỡ bằng thanh trượt ở danh sách bên dưới.'}),itemsBox);
    const km=kindMap(),first=Object.keys(km)[0],add=select(km,first,()=>{});
    body.append(el('div',{className:'bar'},lab('Thêm đồ',add),el('button',{textContent:'+ Thêm vào cảnh',onclick:()=>{const k=add.value,d=IT[k];if(!d)return;const o=d.raw?[k,640,d.dy,1]:[k,640,d.dy,1];st.spec.items.push(o);st.sel=st.spec.items.length-1;buildItems();redraw()}})),
      el('div',{className:'bar'},el('button',{textContent:'💾 Lưu cảnh này',onclick:save}),status),savedBox);
    buildItems();buildSaved();redraw();
  }
  function save(){
    const n=(st.n||'').trim()||'Cảnh của tôi';
    if(!st.spec.items.length){status.textContent='Cảnh còn trống, ông thêm vài món đồ đã.';return}
    const id=st.id||('c:'+Date.now().toString(36));
    const old=CUSTOM[id]&&CUSTOM[id].spec;if(old){const k=specKey(id,old);delete PADS[k+'b'];delete PADS[k+'f']}
    CUSTOM[id]={id,n,spec:copy(st.spec)};st.id=id;saveCustom();Object.assign(BGS,sceneNames());render();buildSaved();
    status.textContent='Đã lưu "'+n+'". Ông chọn cảnh này ở ô chọn cảnh, hoặc ghi CẢNH: '+n+' trong kịch bản.'}

  $('scenes').before(root);
})();
