"""Explicit setup download only; inference never downloads models or uses an HF token."""
import hashlib
import json
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / 'models'
os.environ['HF_HOME'] = str(MODELS / '.cache')
os.environ['HF_HUB_DISABLE_IMPLICIT_TOKEN'] = '1'
os.environ['HF_HUB_DISABLE_TELEMETRY'] = '1'
os.environ['HF_HUB_DISABLE_XET'] = '1'
from huggingface_hub import HfApi, hf_hub_download, snapshot_download

api = HfApi(token=False)
manifest_path = MODELS / 'voice-models.json'
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
for repo, folder, patterns in [
    ('Systran/faster-whisper-small', 'whisper-small',
     ['config.json', 'preprocessor_config.json', 'model.bin', 'tokenizer.json', 'vocabulary.*', 'README.md']),
    ('rhasspy/piper-voices', 'piper',
     ['es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx',
      'es/es_ES/sharvard/medium/es_ES-sharvard-medium.onnx.json',
      'es/es_ES/sharvard/medium/MODEL_CARD']),
]:
    revision = manifest.get(repo, {}).get('revision') or api.model_info(repo).sha
    print(f'Downloading {repo} at {revision}', flush=True)
    if folder == 'whisper-small':
        snapshot_download(repo, revision=revision, allow_patterns=patterns,
                          local_dir=MODELS / folder, token=False, max_workers=2)
    else:
        for filename in patterns:
            hf_hub_download(repo, filename, revision=revision, local_dir=MODELS / folder, token=False)
    files = {}
    for path in (MODELS / folder).rglob('*'):
        if path.is_file() and '.cache' not in path.parts:
            files[str(path.relative_to(MODELS)).replace('\\', '/')] = hashlib.file_digest(path.open('rb'), 'sha256').hexdigest()
    manifest[repo] = {'revision': revision, 'source': f'https://huggingface.co/{repo}', 'sha256': files}
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
    print(f'Ready: {repo} ({len(files)} files)', flush=True)
