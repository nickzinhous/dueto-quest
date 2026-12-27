import { LangCode } from '../types';

/** Small offline dictionaries (tools/dictionary.py), only loaded when someone saves a word. */
const files = new Map<LangCode, Promise<Record<string, string>>>();
function load(lang: LangCode) {
  let f = files.get(lang);
  if (!f) {
    f = fetch(`/dict/${lang === 'en-CA' ? 'en' : 'pt'}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error('no dictionary'))));
    f.catch(() => files.delete(lang));
    files.set(lang, f);
  }
  return f;
}

const IRREGULAR = new Map(`be:am is are was were been|have:has had|do:does did done|go:went gone goes|say:said|make:made|take:took taken|come:came|see:saw seen|know:knew known|get:got gotten|give:gave given|find:found|think:thought|tell:told|become:became|leave:left|feel:felt|bring:brought|begin:began begun|keep:kept|hold:held|write:wrote written|stand:stood|hear:heard|let:lets|mean:meant|set:sets|meet:met|run:ran|pay:paid|sit:sat|speak:spoke spoken|lie:lay lain|lead:led|read:reads|grow:grew grown|lose:lost|fall:fell fallen|send:sent|build:built|understand:understood|draw:drew drawn|break:broke broken|spend:spent|cut:cuts|rise:rose risen|drive:drove driven|buy:bought|wear:wore worn|choose:chose chosen|win:won|eat:ate eaten|sleep:slept|wake:woke woken|forget:forgot forgotten|throw:threw thrown|catch:caught|teach:taught|fly:flew flown|sing:sang sung|swim:swam swum|sell:sold|hide:hid hidden|hang:hung|ring:rang rung|shake:shook shaken|steal:stole stolen|fight:fought|freeze:froze frozen|sink:sank sunk|show:shown|undo:undid|child:children|man:men|woman:women|foot:feet|tooth:teeth|person:people|ride:rode ridden|shut:shuts|stick:stuck|tear:tore torn|bite:bit bitten|light:lit|seek:sought|swear:swore sworn|bend:bent|feed:fed|dig:dug|burn:burnt|learn:learnt|dream:dreamt`
  .split('|').flatMap((row) => { const [base, forms] = row.split(':'); return forms.split(' ').map((f) => [f, base] as const); }));

const EN: [string, string][] = [["'s", ''], ['ies', 'y'], ['ves', 'f'], ['ves', 'fe'], ['s', ''], ['es', ''], ['ied', 'y'], ['ed', 'e'], ['ed', ''], ['ing', ''], ['ing', 'e'], ['ying', 'ie'], ['ier', 'y'], ['iest', 'y'], ['er', ''], ['er', 'e'], ['est', ''], ['est', 'e'], ['ily', 'y'], ['ly', '']];
const PT: [string, string][] = [['s', ''], ['es', ''], ['ões', 'ão'], ['ães', 'ão'], ['ais', 'al'], ['éis', 'el'], ['a', 'o'], ['as', 'o'],
  ...['o', 'as', 'a', 'amos', 'am', 'ei', 'ou', 'aram', 'ava', 'avam', 'ando', 'ado', 'ada', 'asse', 'aria', 'e', 'em'].map((e): [string, string] => [e, 'ar']),
  ...['o', 'e', 'emos', 'em', 'i', 'eu', 'eram', 'ia', 'iam', 'endo', 'ido', 'ida', 'esse', 'eria', 'a', 'am'].map((e): [string, string] => [e, 'er']),
  ...['o', 'e', 'imos', 'em', 'i', 'iu', 'iram', 'ia', 'indo', 'ido', 'ida', 'isse', 'iria', 'a', 'am'].map((e): [string, string] => [e, 'ir'])];

export interface Entry { word: string; meanings: string[] }

/** Finds the word, or the word it comes from: "went" gives go, "steps" gives step. */
export async function lookUp(text: string, lang: LangCode): Promise<Entry | null> {
  const dict = await load(lang);
  const word = text.toLowerCase().replace(/’/g, "'").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').replace(/^(to|the|an?) (?=.)/, lang === 'en-CA' ? '' : '$&');
  const hit = (w: string): Entry | null => (Object.hasOwn(dict, w) ? { word: w, meanings: dict[w].split('; ') } : null);
  const base = lang === 'en-CA' && IRREGULAR.get(word);
  const first = (base && hit(base)) || hit(word);
  if (first) return first;
  for (const [end, to] of lang === 'en-CA' ? EN : PT) {
    if (!word.endsWith(end) || word.length - end.length < 2) continue;
    const stem = word.slice(0, -end.length) + to;
    const found = hit(stem) || (/([^aeiou])\1$/.test(stem) && hit(stem.slice(0, -1)));
    if (found) return found;
  }
  return null;
}
