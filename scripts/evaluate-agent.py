"""Real-model conversation review. Criteria need human review, not a keyword score.

Uses synthetic customer utterances and local Piper audio, never the user's mic.
Calls the authenticated backend directly for the batch; verify-agent.py covers
the public Next.js bridge. No keys or base64 audio are written into the report.
"""
import argparse
import base64
import io
import json
import os
import re
import time
import wave
from datetime import datetime, timezone
from pathlib import Path

import httpx


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--label', default='current')
    parser.add_argument('--text-only', action='store_true')
    parser.add_argument('--only', help='Comma-separated scenario ids for a focused rerun')
    args = parser.parse_args()
    if not re.fullmatch(r'[a-zA-Z0-9_-]{1,40}', args.label):
        parser.error('Use a short label with letters, numbers, underscores or dashes.')
    root = Path(__file__).resolve().parents[1]
    for line in (root / 'backend/.env').read_text(encoding='utf-8-sig').splitlines():
        if '=' in line and not line.startswith('#'):
            key, value = line.split('=', 1)
            os.environ[key] = value
    cases = json.loads((root / 'scripts/agent-scenarios.json').read_text(encoding='utf-8'))
    if args.only:
        selected = set(args.only.split(','))
        cases = [case for case in cases if case['id'] in selected]
        if selected != {case['id'] for case in cases}:
            parser.error('Unknown scenario id')
    output = root / '.local/agent-evaluation' / args.label
    output.mkdir(parents=True, exist_ok=True)
    report = {
        'label': args.label, 'created_at': datetime.now(timezone.utc).isoformat(),
        'fixture': 'Fictional customer cases; synthetic Piper input, no microphone',
        'review': 'Transport and WAV checks automated; conversational quality requires human review.',
        'scenarios': [],
    }
    synthesizer = None
    with httpx.Client(base_url='http://127.0.0.1:8100', timeout=180, trust_env=False,
                      headers={'Authorization': 'Bearer ' + os.environ['LOCAL_AI_TOKEN']}) as client:
        health = client.get('/health')
        health.raise_for_status()
        report['status'] = health.json()
        if not report['status']['chat'] or (not args.text_only and not report['status']['voice']):
            raise RuntimeError('Local engines not ready')
        for case in cases:
            record = {'id': case['id'], 'criterion': case['criterion'], 'turns': []}
            report['scenarios'].append(record)
            history = []
            for index, turn in enumerate(case['turns']):
                spoken = turn['mode'] == 'voice' and not args.text_only
                started = time.monotonic()
                if spoken:
                    if synthesizer is None:
                        from piper import PiperVoice
                        synthesizer = PiperVoice.load(os.environ['PIPER_VOICE_ES_ES'], use_cuda=False)
                    source = io.BytesIO()
                    with wave.open(source, 'wb') as wav:
                        synthesizer.synthesize_wav(turn['text'], wav)
                    response = client.post('/voice', data={
                        'voice': 'es-ES', 'messages': json.dumps(history[-10:]),
                    }, files={'audio': ('fixture.wav', source.getvalue(), 'audio/wav')})
                else:
                    response = client.post('/chat', json={
                        'messages': [*history[-10:], {'role': 'user', 'content': turn['text']}],
                    })
                response.raise_for_status()
                data = response.json()
                reply = data['reply']
                assert isinstance(reply, str) and reply.strip(), 'Empty model output'
                result = {'mode': 'voice' if spoken else 'chat', 'user': turn['text'], 'reply': reply,
                          'seconds': round(time.monotonic() - started, 2)}
                transcript = data['transcript'] if spoken else turn['text']
                if spoken:
                    result['transcript'] = transcript
                    audio = base64.b64decode(data['audio'], validate=True)
                    with wave.open(io.BytesIO(audio), 'rb') as wav:
                        assert wav.getnframes() > 0 and wav.getnchannels() == 1
                        result['audio_seconds'] = round(wav.getnframes() / wav.getframerate(), 2)
                    name = f'{case["id"]}-{index + 1}.wav'
                    (output / name).write_bytes(audio)
                    result['audio_file'] = name
                history.extend([{'role': 'user', 'content': transcript}, {'role': 'assistant', 'content': reply}])
                record['turns'].append(result)
                (output / 'report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
                print(f'{case["id"]} [{result["mode"]}] {reply}', flush=True)
    print(f'Report: {output / "report.json"}')


if __name__ == '__main__':
    main()
