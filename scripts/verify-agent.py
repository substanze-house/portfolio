"""Real text/voice continuity and speech synthesis, using only synthetic test audio."""
import base64
import io
import json
import os
import time
import wave
from pathlib import Path
import httpx

root=Path(__file__).resolve().parents[1]
for line in (root/'backend/.env').read_text(encoding='utf-8-sig').splitlines():
    if '=' in line and not line.startswith('#'):
        key,value=line.split('=',1);os.environ[key]=value
base=os.getenv('VERIFY_URL','http://127.0.0.1:3100')
out=root/'.local/agent-verification';out.mkdir(parents=True,exist_ok=True)
report={'fixture':'Synthetic Piper audio; no microphone capture'}
with httpx.Client(timeout=180,trust_env=False) as client:
    state=client.get(base+'/api/assistant/status');state.raise_for_status()
    report['status']=state.json();assert report['status']['chat'] and report['status']['voice']
    history=[{'role':'user','content':'Mi código ficticio para esta demostración es AZUL. Recuérdalo solo dentro de esta conversación.'}]
    response=client.post(base+'/api/assistant/chat',headers={'Origin':base},json={'messages':history});response.raise_for_status()
    first=response.json()['reply'];history.append({'role':'assistant','content':first})
    from piper import PiperVoice
    voice=PiperVoice.load(os.environ['PIPER_VOICE_ES_ES'],use_cuda=False)
    audio=io.BytesIO()
    with wave.open(audio,'wb') as wav:voice.synthesize_wav('¿Cuál es el código ficticio que te he dado?',wav)
    start=time.monotonic()
    response=client.post(base+'/api/assistant/voice',headers={'Origin':base},data={'voice':'es-ES','messages':json.dumps(history)},files={'audio':('context.wav',audio.getvalue(),'audio/wav')})
    response.raise_for_status();data=response.json()
    assert 'azul' in data['reply'].lower(), data['reply']
    assert base64.b64decode(data['audio']).startswith(b'RIFF')
    report.update(first_reply=first,transcript=data['transcript'],context_reply=data['reply'],voice_seconds=round(time.monotonic()-start,2))
    response=client.post(base+'/api/assistant/speech',headers={'Origin':base},json={'text':'Esta respuesta se genera con nuestra voz local.','voice':'es-ES'})
    response.raise_for_status();wav=base64.b64decode(response.json()['audio']);assert wav.startswith(b'RIFF')
    (out/'speech.wav').write_bytes(wav)
    report['speech_bytes']=len(wav)
    assert client.post(base+'/api/assistant/speech',headers={'Origin':'https://example.com'},json={'text':'Hola','voice':'es-ES'}).status_code==403
    assert client.post(base+'/api/assistant/speech',headers={'Origin':base},json={'text':'','voice':'es-ES'}).status_code==400
(out/'report.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps(report,ensure_ascii=False,indent=2))
