import React, { useState } from 'react';
import { ArrowRight, Lock, Plus } from 'lucide-react';
import { CefrLevel, LangCode, PlayerId, RoomState } from '../types';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { RankCrestSvg } from './RankCrestSvg';
import { buildSeedCards } from '../data/flashcards';
import { playSfx } from '../utils/gameFx';
import './gate.css';

interface ProfileGateProps {
  room: RoomState;
  onLogin: (playerId: PlayerId) => void;
  onCreateProfile: (payload: Record<string, unknown>) => Promise<RoomState | null>;
}

const COUNTRY_PRESETS = [
  { country: 'Brasil', badge: 'BR' },
  { country: 'Scotland', badge: 'SCO' },
  { country: 'Canada', badge: 'CA' },
  { country: 'Portugal', badge: 'PT' },
  { country: 'UK', badge: 'UK' },
  { country: 'USA', badge: 'US' },
];

export const ProfileGate: React.FC<ProfileGateProps> = ({
  room,
  onLogin,
  onCreateProfile,
}) => {
  const players = Object.values(room.players);
  const [mode, setMode] = useState<'pick' | 'create'>('pick');

  // PIN unlock state for private profiles
  const [pinTargetId, setPinTargetId] = useState<PlayerId | null>(null);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  // Create Profile form state
  const [name, setName] = useState('');
  const [targetLang, setTargetLang] = useState<LangCode>('en-CA');
  const [startLevel, setStartLevel] = useState<CefrLevel>('A1');
  const [countryIdx, setCountryIdx] = useState(0);
  const [pin, setPin] = useState('');
  const [creating, setCreating] = useState(false);

  const handleCardClick = (pid: PlayerId) => {
    const p = room.players[pid];
    if (!p) return;
    if (p.pin && p.pin.length === 4) {
      setPinTargetId(pid);
      setPinInput('');
      setPinError('');
    } else {
      playSfx('click');
      onLogin(pid);
    }
  };

  const handleUnlockPin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pinTargetId) return;
    const p = room.players[pinTargetId];
    if (p?.pin === pinInput.trim()) {
      playSfx('correct');
      onLogin(pinTargetId);
    } else {
      playSfx('wrong');
      setPinError('PIN errado. Tente de novo.');
      setPinInput('');
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    setCreating(true);
    const preset = COUNTRY_PRESETS[countryIdx] || COUNTRY_PRESETS[0];
    const newId = `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`;
    const seedCards = buildSeedCards(targetLang);

    const updated = await onCreateProfile({
      id: newId,
      name: cleanName,
      country: preset.country,
      badge: preset.badge,
      targetLang,
      startLevel,
      pin: pin.replace(/\D/g, '').slice(0, 4),
      seedCards,
    });
    setCreating(false);
    playSfx('victory');
    if (updated?.players?.[newId]) {
      onLogin(newId);
    } else {
      onLogin(newId);
    }
  };

  const pinProfile = pinTargetId ? room.players[pinTargetId] : null;

  return (
    <div className="pg">
      <div className="pg-box">
        <header><img src="/dueto-logo.webp" alt="" width={44} height={44} /><b>Dueto Quest</b></header>

        {mode === 'pick' && !pinProfile && (
          <>
            <h1>Quem vai estudar?</h1>
            <ul>
              {players.map((p) => {
                const rank = getRankInfo(getDefaultRating(p));
                return (
                  <li key={p.id}>
                    <button type="button" onClick={() => handleCardClick(p.id)}>
                      <RankCrestSvg level={rank.tier.level} division={rank.division} size={46} />
                      <span><b>{p.name}</b><small>{p.targetLang === 'en-CA' ? 'Aprendendo inglês' : 'Learning Portuguese'}, {rank.divisionLabelPt}</small></span>
                      {p.pin ? <Lock size={17} /> : <ArrowRight size={18} />}
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" className="btn" onClick={() => setMode('create')}><Plus size={17} /> Novo perfil</button>
          </>
        )}

        {mode === 'pick' && pinProfile && (
          <form onSubmit={handleUnlockPin}>
            <h1>Olá, {pinProfile.name}</h1>
            <label><span>Digite seu PIN de 4 números</span>
              <input className="input pg-pin" type="password" inputMode="numeric" maxLength={4} autoFocus value={pinInput} onChange={(e) => { setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4)); setPinError(''); }} /></label>
            {pinError && <p className="pg-err" role="alert">{pinError}</p>}
            <div className="row"><button type="submit" className="btn btn-gold" disabled={pinInput.length < 4}>Entrar</button><button type="button" className="btn btn-ghost" onClick={() => setPinTargetId(null)}>Voltar</button></div>
          </form>
        )}

        {mode === 'create' && (
          <form onSubmit={handleCreate}>
            <h1>Novo perfil</h1>
            <label><span>Seu nome</span><input className="input" required maxLength={28} autoFocus value={name} onChange={(e) => setName(e.target.value)} /></label>
            <fieldset><legend>Quero aprender</legend>
              <div className="pg-pick">{([['en-CA', 'Inglês'], ['pt-BR', 'Português']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={targetLang === v} onClick={() => { setTargetLang(v); setCountryIdx(v === 'en-CA' ? 0 : 1); }}>{l}</button>)}</div></fieldset>
            <fieldset><legend>Hoje eu</legend>
              <div className="pg-pick col">{([['A1', 'Estou começando'], ['A2', 'Entendo o básico'], ['B1', 'Converso com alguma dificuldade'], ['B2', 'Converso bem']] as const).map(([v, l]) => <button key={v} type="button" aria-pressed={startLevel === v} onClick={() => setStartLevel(v)}>{l}<small>{v}</small></button>)}</div></fieldset>
            <details><summary>País e PIN, se quiser</summary>
              <label><span>País</span><select className="select" value={countryIdx} onChange={(e) => setCountryIdx(Number(e.target.value))}>{COUNTRY_PRESETS.map((c, i) => <option key={c.badge} value={i}>{c.country}</option>)}</select></label>
              <label><span>PIN de 4 números, para ninguém entrar no seu perfil</span><input className="input" type="password" inputMode="numeric" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))} /></label>
            </details>
            <p className="pg-note">O teste de nível, em Plano, ajusta isso depois.</p>
            <div className="row"><button type="submit" className="btn btn-gold" disabled={creating || !name.trim()}>{creating ? 'Criando' : 'Criar e entrar'}</button><button type="button" className="btn btn-ghost" onClick={() => setMode('pick')}>Voltar</button></div>
          </form>
        )}
      </div>
    </div>
  );
};
