"""Records the boss lines in src/data/bossLines.json to public/voices/<boss>/<en|pt>-<line>.mp3.
Voices: Kokoro (Apache 2.0). Needs: pip install kokoro-onnx soundfile, ffmpeg, and the two model
files from github.com/thewh1teagle/kokoro-onnx (release model-files-v1.0) in the folder given as argument."""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
k = Kokoro(f'{sys.argv[1]}/kokoro-v1.0.onnx', f'{sys.argv[1]}/voices-v1.0.bin')
CAVE, HALL = ((55, .26), (110, .16), (190, .09)), ((38, .2),)
# boss: English voice, Portuguese voice, speed, pitch (1 = natural), second lower layer (0-1), room
CAST = {
 'nessie': ('bf_emma','pf_dora',.86,.84,.25,CAVE), 'boitata': ('am_onyx','pm_alex',.86,.8,.45,HALL),
 'curupira': ('am_puck','pm_alex',1.1,1.2,0,HALL), 'kelpie': ('af_nicole','pf_dora',.92,.94,.2,CAVE),
 'cuca': ('bf_isabella','pf_dora',1.02,1.1,.3,HALL), 'wendigo': ('am_fenrir','pm_alex',.76,.86,.25,CAVE),
 'saci': ('am_liam','pm_alex',1.18,1.32,0,HALL), 'mula': ('af_kore','pf_dora',.96,.86,.4,HALL),
 'mapinguari': ('am_adam','pm_alex',.82,.8,.25,HALL), 'fearliath': ('bm_lewis','pm_santa',.8,.8,.3,CAVE),
 'loupgarou': ('bm_george','pm_alex',.94,.9,.35,HALL), 'corposeco': ('bm_daniel','pm_santa',.84,1.06,.3,CAVE)}
def ff(src, *rest): subprocess.run(['ffmpeg', '-nostdin', '-y', '-loglevel', 'error', '-i', src, *rest], check=True, timeout=20)
def layer(src, dst, pitch, tempo): ff(src, '-af', f'aresample=48000,asetrate={int(48000 * pitch)},aresample=48000,atempo={tempo:.4f}', dst)
only = sys.argv[2:]
for boss, langs in json.load(open(f'{root}/src/data/bossLines.json')).items():
    if only and boss not in only: continue
    en, pt, speed, pitch, low, room = CAST[boss]; os.makedirs(f'{root}/public/voices/{boss}', exist_ok=True)
    for lang, lines in langs.items():
        all_ = {'intro': lines['intro'], 'end': lines['end'], **{f'miss{i}': t for i, t in enumerate(lines['miss'])}, **{f'hit{i}': t for i, t in enumerate(lines['hit'])}}
        for name, text in all_.items():
            # the Portuguese voices lose their consonants below natural speed
            pace = speed / pitch ** .5 if lang == 'en' else max(1, speed / pitch ** .5)
            wav, sr = k.create(text, voice=en if lang == 'en' else pt, speed=pace, lang='en-us' if lang == 'en' and en[0] == 'a' else 'en-gb' if lang == 'en' else 'pt-br')
            base = f'/tmp/{boss}'; sf.write(f'{base}.wav', wav, sr)
            layer(f'{base}.wav', f'{base}-hi.wav', pitch, 1 / pitch ** .5)
            voice, _ = sf.read(f'{base}-hi.wav')
            if low:
                layer(f'{base}.wav', f'{base}-lo.wav', pitch * .75, 1 / pitch ** .5 / .75)
                deep, _ = sf.read(f'{base}-lo.wav'); n = min(len(voice), len(deep)); voice = voice[:n] + low * deep[:n]
            voice = np.concatenate([voice, np.zeros(9600)]); wet = voice.copy()
            for ms, gain in room: d = int(ms * 48); wet[d:] += gain * voice[:-d]
            wet *= min(.11 / max(1e-6, np.sqrt(np.mean(wet[np.abs(wet) > .01] ** 2))), .95 / np.abs(wet).max())
            sf.write(f'{base}-out.wav', wet, 48000)
            ff(f'{base}-out.wav', '-ar', '32000', '-ac', '1', '-b:a', '56k', f'{root}/public/voices/{boss}/{lang}-{name}.mp3')
    print(boss, 'ok', flush=True)
