"""Builds the small offline dictionaries used to suggest a meaning when a word is saved as a card.

Source: FreeDict eng-por and por-eng (GPL 2 or later), https://freedict.org
Usage: python3 tools/dictionary.py eng-por.tei public/dict/en.json tools/dictionary-en.txt
The last file has our own entries, which win over the source.
Output: {"word": "meaning; meaning"}, at most three short meanings.
"""
import json, re, sys
import xml.etree.ElementTree as ET

src, out, *extra = sys.argv[1:]
NS = '{http://www.tei-c.org/ns/1.0}'
words = {}
for _, e in ET.iterparse(src):
    if e.tag != NS + 'entry':
        continue
    word = (e.findtext(f'{NS}form/{NS}orth') or '').strip()
    senses = []
    for sense in e.iter(NS + 'sense'):
        got = [re.sub(r'\s*[\(\[].*?[\)\]]', '', (q.text or '')).strip(' .;,') for q in sense.iter(NS + 'quote')]
        senses.append([g for g in got if g])
    # The first meaning of each sense, then the second ones.
    flat = [s[i] for i in range(3) for s in senses if len(s) > i]
    short = [m for m in dict.fromkeys(flat) if len(m.split()) <= 3] or flat[:1]
    if word and len(word) < 30 and short:
        key = word.lower()
        words[key] = '; '.join(dict.fromkeys((words[key].split('; ') if key in words else []) + short[:3]))
        words[key] = '; '.join(words[key].split('; ')[:3])
    e.clear()
for f in extra:
    words.update(line.strip().split('=', 1) for line in open(f) if '=' in line)
json.dump(dict(sorted(words.items())), open(out, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(words))
