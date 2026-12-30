# cham2.py: chấm kq2 của mọi giọng. Một chữ coi là sai khi CẢ HAI máy nghe đều không nhận ra. Ghi lam2/<giọng>.json [[khóa, câu, [chữ sai -> nghe ra]]]; chữ mà quá nửa số giọng cùng "sai" thì ghi chung.json để xem tay
import json,glob,os,sys,difflib,re,unicodedata as UN
from collections import defaultdict,Counter
from so import ch
D=json.load(open('ds2.json'));NAM=set('quangson thaison minhtriet ductri adam ngoctran thuydung thucdoan myduyen kimthanh'.split())
def nm(w,nam):
    w=w.replace('ngh','ng').replace('gh','g')
    for a,b in(('tr','ch'),('s','x'),('gi','d'),('r','d'),('k','c')):
        if w.startswith(a):w=b+w[len(a):];break
    if w.startswith('qu'):w='cu'+w[2:]
    if nam:
        if w.startswith('v'):w='d'+w[1:]
        import unicodedata as U
        w=U.normalize('NFC',U.normalize('NFD',w).replace('\u0303','\u0309'))
        w=re.sub(r'(?<=[aăâeêiouươôuyáàảạắằẳặấầẩậéèẻẹếềểệíìỉịóòỏọốồổộớờởợúùủụứừửựýỳỷỵ])ng?$','n',w) if not w.endswith('nh') else w;w=re.sub(r'(?<!c)c$','t',w)
    return w.replace('y','i')
# cặp máy nghe đoán theo thói quen chữ, người nghe không phân biệt được trong câu
THA={frozenset(x.split()) for x in ('diệc diệt','diệc diệp','diệc dịch','lặc lạc','lặc lặt','xin sinh','khốc khóc','xông xong','dầy dày','thị thì','hằng hàng','yết ít','bỉ bị','thệ thể','phạn phạm','kiền kiên','duyên diên','giêng diên','chư trư','bốn từ','ạ à','quẻ khỏe','đoan đan','chử trữ','hoằng hoàng','hoằng hòang')}
THAN={frozenset(nm(w,0) for w in p) for p in THA}
def so1(t,r,nam):
    "trả set chỉ số chữ máy không nhận ra, và số chữ thừa bên trong/cuối"
    a=[nm(w,nam) for w in t];b=[nm(w,nam) for w in r];sai={};thua=[]
    for op,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if op=='equal':continue
        if op=='insert':
            if i1>0:thua.append(' '.join(r[j1:j2]))
            continue
        for i in range(i1,i2):
            j=j1+(i-i1)
            if i2-i1==j2-j1 and len(t)>3 and frozenset((nm(t[i],0),nm(r[j],0))) in THAN:continue
            sai[i]=r[j] if j<j2 and i2-i1==j2-j1 else ('['+' '.join(r[j1:j2])+']')
        
    return sai,thua
def cham(g,k,t,v):
    nam=g in NAM;T=ch(t.replace('TP','thành phố'));n=len(t.split())<=3;o=[]
    for r in v[2:4]:
        x=ch(r or '')
        if n and 'là' in x:x=x[x.index('là')+1:]
        o.append(so1(T,x,nam))
    (s1,t1),(s2,t2)=o;sai={i:(T[i],s1[i],s2[i]) for i in s1 if i in s2}
    if g in ('quangson','ngoctran'): # giọng miền Trung: thanh điệu theo vùng, chỉ tính khi sai cả vần
        tr=lambda w:re.sub('[\u0300\u0301\u0303\u0309\u0323]','',UN.normalize('NFD',nm(w,1)));sai={i:z for i,z in sai.items() if tr(z[0]) not in (tr(z[1]),tr(z[2]))}
    return T,sai,[z for z in t1 if any(set(z.split())&set(y.split()) for y in t2)]
if __name__=='__main__':
    KH='/home/claude/lich-cat-duyen/giong/';DS={x[1]:x[2] for x in json.load(open('ds.json'))};HAY=set(json.load(open('ten_hay.json')));os.makedirs('lam2',exist_ok=True);dem=defaultdict(int);co=defaultdict(int);nghera=defaultdict(Counter);A={}
    for f in sorted(glob.glob('kq2/*.json')):
        g=f[4:-5];o=json.load(open(f));A[g]={}
        for k,v in o.items():
            if v[2] is None or k not in D[g]:continue
            T,s,th=cham(g,k,D[g][k],v);A[g][k]=(T,s,th)
            co[k]+=1
            for i,z in s.items():dem[k,i]+=1;nghera[k,i][z[1]]+=1;nghera[k,i][z[2]]+=1
    chung=[]
    for (k,i),n in dem.items():
        if co[k]>=6 and n>.8*co[k]:
            t=next(D[g][k] for g in A if k in A[g]);T=next(A[g][k][0] for g in A if k in A[g]);chung.append([k,i,T[i],nghera[k,i].most_common(3),n,co[k],t])
    kc={(c[0],c[1]) for c in chung};json.dump(chung,open('chung.json','w'),ensure_ascii=False,indent=0);tong=0
    for g in A:
        l=[]
        for k,(T,s,th) in A[g].items():
            s2={i:z for i,z in s.items() if (k,i) not in kc}
            if s2 or th:l.append([k,D[g][k],[list(z) for z in s2.values()]+([['THỪA']+th] if th else [])])
        co_=set(A[g]);moi=[[k,t,[['MỚI']]] for k,t in DS[g] if not os.path.exists(KH+g+'/'+k+'.mp3') and not os.path.exists('/root/lv/giong/them/'+g+'/'+k+'.mp3')]
        def uu(x):
            c=x[1];n=len(c.split())
            if n>3:return 1
            if c.rstrip('.') in HAY or not(c[:1].isupper() and c.endswith('.')):return 2
            return 3
        l=moi+sorted(l,key=uu)
        json.dump(l,open(f'lam2/{g}.json','w'),ensure_ascii=False);tong+=len(l);print(g,len(l),'/',len(A[g]),'chữ',sum(len(x[2]) for x in l))
    print('tổng',tong,'chung',len(chung))
