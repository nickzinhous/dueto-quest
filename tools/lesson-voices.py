"""Records the lessons with natural voices to public/audio/<key>.mp3 and notes in <work folder>/<key>.json the second
in which every sentence starts; run tools/voice-index.py afterwards to write src/data/clips.json. Clips that exist are kept. Usage: voice-list.ts | python lesson-voices.py <model folder> [part/parts]
Voices: Kokoro (Apache 2.0), kokoro-onnx, model files v1.0."""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
import onnxruntime as ort
from kokoro_onnx import Kokoro
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
part, parts = map(int, (sys.argv[2] if len(sys.argv) > 2 else '0/1').split('/'))
opt = ort.SessionOptions(); opt.intra_op_num_threads = max(1, 4 // parts)
k = Kokoro.from_session(ort.InferenceSession(f'{sys.argv[1]}/kokoro-v1.0.onnx', opt), f'{sys.argv[1]}/voices-v1.0.bin')
CAST = {('en-CA', True): ['af_heart', 'af_bella', 'af_nicole'], ('en-CA', False): ['am_michael', 'am_fenrir', 'am_puck'],
        ('pt-BR', True): ['pf_dora'], ('pt-BR', False): ['pm_alex', 'pm_santa']}
out = f'{root}/public/audio'; os.makedirs(out, exist_ok=True)
for n, row in enumerate(map(json.loads, sys.stdin)):
    if n % parts != part: continue
    key, lang = row['key'], row['lang']; meta = f'/tmp/voz/{key}.json'
    if os.path.exists(f'{out}/{key}.mp3') and os.path.exists(meta): continue
    people = {}; used = []; audio = []; starts = []; at = 0
    for i, p in enumerate(row['parts']):
        if p['who'] not in people:
            female = p['female'] if p['who'] >= 0 else int(key, 36) % 2 == 0
            pool = CAST[lang, female]; free = [v for v in pool if v not in used] or pool
            people[p['who']] = free[0 if p['who'] >= 0 else int(key, 36) // 2 % len(free)]; used.append(people[p['who']])
        wav, sr = k.create(p.get('ipa') or p['text'], is_phonemes='ipa' in p, voice=people[p['who']], speed=.95 if lang == 'en-CA' else 1, lang='en-us' if lang == 'en-CA' else 'pt-br')
        loud = np.abs(wav) > .01; idx = np.flatnonzero(loud)
        if len(idx): wav = wav[max(0, idx[0] - 1200):idx[-1] + 2400]
        wav = wav * min(.1 / max(1e-6, np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))), .95 / np.abs(wav).max())
        turn = i + 1 < len(row['parts']) and row['parts'][i + 1]['who'] != p['who']
        starts.append(round(at / sr, 2)); audio += [wav, np.zeros(int(sr * (.42 if turn else .28)))]; at += len(audio[-1]) + len(wav)
    sf.write(f'/tmp/voz/{key}.wav', np.concatenate(audio), sr)
    subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', f'/tmp/voz/{key}.wav', '-ac', '1', '-ar', '24000', '-b:a', '40k', f'{out}/{key}.mp3'], check=True, timeout=60)
    os.remove(f'/tmp/voz/{key}.wav'); json.dump(starts, open(meta, 'w')); print(n, key, round(at / sr, 1), flush=True)
