# tiến trình chấm: đọc [g,câu,nghe1,nghe2] trả [số chữ sai, có thừa, danh sách]
import sys,json,os
os.chdir('/root/lv/giong/nghelai');sys.path.insert(0,'.')
from cham2 import cham
kc={}
if os.path.exists('chung.json'):
    for c in json.load(open('chung.json')):kc.setdefault(c[6],set()).add(c[1])
for l in sys.stdin:
    g,t,a,b=json.loads(l);T,s,th=cham(g,'',t,['',0,a,b]);s={i:z for i,z in s.items() if i not in kc.get(t,())};print(json.dumps([len(s),len(th),[list(z) for z in s.values()]]),flush=True)
