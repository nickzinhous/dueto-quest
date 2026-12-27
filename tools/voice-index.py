"""Writes src/data/clips.json from the notes that lesson-voices.py left in /tmp/voz. Clips already listed are kept."""
import json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
path = f'{root}/src/data/clips.json'
index = json.load(open(path)) if os.path.exists(path) else {}
for f in os.listdir(f'{root}/public/audio'):
    note = f'/tmp/voz/{f[:-4]}.json'
    if os.path.exists(note): index[f[:-4]] = json.load(open(note))
json.dump(dict(sorted(index.items())), open(path, 'w'), separators=(',', ':'))
print(len(index), 'clips')
