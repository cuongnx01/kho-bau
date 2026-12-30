import json,re,glob,unicodedata as U,sys,difflib
SO='không một hai ba bốn năm sáu bảy tám chín mười'.split()
def doc_so(n):
    if n<11:return SO[n]
    if n<20:return 'mười '+{1:'một',5:'lăm'}.get(n%10,SO[n%10])
    if n<100:return SO[n//10]+' mươi'+(' '+{1:'mốt',5:'lăm',4:'tư'}.get(n%10,SO[n%10]) if n%10 else '')
    r=n%100;return SO[n//100]+' trăm'+('' if not r else ' linh '+SO[r] if r<10 else ' '+doc_so(r))
DT={'hoà':'hòa','thuỳ':'thùy','thuý':'thúy','thuỷ':'thủy','quí':'quý','kỹ':'kĩ'}
def ch(t):
    t=U.normalize('NFC',t).lower();t=re.sub(r'\d+',lambda m:' '+doc_so(int(m[0]))+' ',t);t=re.sub(r'[^\w\s]',' ',t);o=[]
    for w in t.split():
        w=re.sub('oà','òa',w);w=re.sub('oá','óa',w);w=re.sub('oả','ỏa',w);w=re.sub('oã','õa',w);w=re.sub('oạ','ọa',w);w=re.sub('oè','òe',w);w=re.sub('oé','óe',w);w=re.sub('oẻ','ỏe',w);w=re.sub('uỳ','ùy',w) if not w.startswith('q') else w;w=re.sub('uý','úy',w) if not w.startswith('q') else w;w=re.sub('uỷ','ủy',w) if not w.startswith('q') else w;w=re.sub('uỵ','ụy',w) if not w.startswith('q') else w;w=re.sub('uỹ','ũy',w) if not w.startswith('q') else w
        w=re.sub(r'^([hklmst])ỳ$',r'\1ì',w);w=re.sub(r'^([hklmst])ý$',r'\1í',w);w=re.sub(r'^([hklmst])ỷ$',r'\1ỉ',w);w=re.sub(r'^([hklmst])ỹ$',r'\1ĩ',w);w=re.sub(r'^([hklmst])ỵ$',r'\1ị',w);w=re.sub(r'^([hklmst])y$',r'\1i',w)
        o.append({'linh':'lẻ','tư':'bốn'}.get(w,w))
    return o
def loi(a,b):
    "số từ sai, thiếu, thừa"
    x,y=ch(a),ch(b);d=0
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,x,y,autojunk=False).get_opcodes():
        if t!='equal':d+=max(i2-i1,j2-j1)
    return d,len(x)
VOWEL='aăâeêioôơuưy'
def am(w,nam=0):
    "gộp các âm máy nghe hay lẫn: tr/ch, s/x, r/d/gi/v, hỏi/ngã, ng/n cuối"
    w=U.normalize('NFD',w);w=w.replace('\u0303','\u0309');w=U.normalize('NFC',w)
    for a,b in(('tr','ch'),('gi','d'),('r','d'),('x','s'),('qu','q'),('đ','đ'),('ngh','ng'),('gh','g'),('k','c')):
        if w.startswith(a):w=b+w[len(a):];break
    if nam:
        if w.startswith('v'):w='d'+w[1:]
        w=re.sub(r'ng$','n',w);w=re.sub(r'c$','t',w)
    return w
def loi2(a,b,nam=0):
    x=[am(w,nam) for w in ch(a)];y=[am(w,nam) for w in ch(b)];d=0;s=[]
    for t,i1,i2,j1,j2 in difflib.SequenceMatcher(None,x,y,autojunk=False).get_opcodes():
        if t!='equal':
            if t=='insert' and i1==len(x) and j1 and y[j1:j2]==y[max(0,j1-(j2-j1)):j1]:d+=4;s.append(('lặp',' '.join(ch(b)[j1:j2])));continue
            if t=='insert' and i1 in(0,len(x)):continue
            d+=max(i2-i1,j2-j1);s.append((' '.join(ch(a)[i1:i2]),' '.join(ch(b)[j1:j2])))
    return d,len(x),s
