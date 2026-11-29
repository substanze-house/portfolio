"""Prepare synthetic speech for a real browser check without using a microphone."""
import json
import os
import wave
from pathlib import Path
from piper import PiperVoice
root=Path(__file__).resolve().parents[1]
for line in (root/'backend/.env').read_text(encoding='utf-8-sig').splitlines():
    if '=' in line and not line.startswith('#'):
        key,value=line.split('=',1);os.environ[key]=value
out=root/'.local/continuous-voice-check';out.mkdir(parents=True,exist_ok=True)
voice=PiperVoice.load(os.environ['PIPER_VOICE_ES_ES'],use_cuda=False)
phrases=['Mi código ficticio para esta conversación es AZUL. Recuérdalo.','¿Qué código ficticio te he dicho?']
for name,text in zip(['turn-one.wav','turn-two.wav'],phrases):
    with wave.open(str(out/name),'wb') as wav:voice.synthesize_wav(text,wav)
(out/'fixtures.json').write_text(json.dumps({'synthetic':True,'phrases':phrases},ensure_ascii=False,indent=2),encoding='utf-8')
print('Dos intervenciones sintéticas preparadas; no se ha usado el micrófono.')
