import base64,gzip,json,os
B=os.environ['T3'];O=os.environ['MM'];os.makedirs(O,exist_ok=True)
for k,(ps,n) in json.load(open(B+'files.json')).items():
    d=gzip.decompress(b''.join(base64.b64decode(open(B+p).read()) for p in ps));open(O+k,'wb').write(d);print(k,round(len(d)/1e6,1))
import shutil;shutil.copy(O+'backbone',O+'vieneu_backbone_shared.data');shutil.copy(O+'codecData',O+'moss_audio_tokenizer_decode_shared.data')
