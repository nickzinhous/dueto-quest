import React, { useState } from 'react';
import {
  ArrowRight,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Swords,
  UserPlus,
  Users,
} from 'lucide-react';
import { CefrLevel, LangCode, PlayerId, RoomState } from '../types';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { RankCrestSvg } from './RankCrestSvg';
import { buildSeedCards } from '../data/flashcards';
import { playSfx } from '../utils/gameFx';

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
      setPinError('PIN incorreto — tente novamente.');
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
    <div
      className="profile-gate-wrap"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: '28px 18px',
        background: `radial-gradient(circle at 20% 15%, rgba(155, 123, 255, 0.2), transparent 44%), radial-gradient(circle at 85% 80%, rgba(246, 189, 65, 0.16), transparent 46%), var(--bg)`,
      }}
    >
      <div
        className="card stack-lg profile-gate-card"
        style={{
          width: '100%',
          maxWidth: 780,
          padding: '30px 30px 28px',
          borderColor: 'rgba(246, 189, 65, 0.28)',
          boxShadow: '0 24px 70px rgba(0, 0, 0, 0.45)',
        }}
      >
        {/* Brand Header */}
        <div className="row-between profile-gate-header" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div className="row" style={{ gap: 14 }}>
            <div className="brand-mark" style={{ width: 52, height: 52 }}>
              <img src="/dueto-logo.webp" alt="Dueto Quest" />
            </div>
            <div>
              <h1 className="page-title" style={{ fontSize: 26 }}>Dueto Quest</h1>
              <div className="xs muted">
                Sala <span className="mono">{room.roomCode}</span> · {players.length}{' '}
                {players.length === 1 ? 'perfil amigo' : 'perfis amigos conectados'}
              </div>
            </div>
          </div>

          <div className="tabs profile-gate-tabs">
            <button
              className={`tab-btn ${mode === 'pick' ? 'active' : ''}`}
              onClick={() => {
                setMode('pick');
                setPinTargetId(null);
              }}
            >
              <Users size={15} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Entrar
            </button>
            <button
              className={`tab-btn ${mode === 'create' ? 'active' : ''}`}
              onClick={() => {
                setMode('create');
                setPinTargetId(null);
              }}
            >
              <UserPlus size={15} style={{ verticalAlign: '-2px', marginRight: 5 }} />
              Novo Perfil
            </button>
          </div>
        </div>

        {/* MODE 1: ENTER EXISTING PROFILE */}
        {mode === 'pick' && !pinProfile && (
          <div className="stack-md">
            <div>
              <strong style={{ fontSize: 17 }}>Escolha seu perfil para entrar</strong>
              <p className="xs muted" style={{ margin: '4px 0 0' }}>
                Cada perfil tem progresso, flashcards e Rating próprios — e todos os perfis da sala já são amigos automaticamente para comparar gráficos, mandar dicas e derrotar Bosses juntos!
              </p>
            </div>

            <div className="grid-2" style={{ gap: 14 }}>
              {players.map((p) => {
                const rating = getDefaultRating(p);
                const rank = getRankInfo(rating);
                const isEn = p.targetLang === 'en-CA';
                return (
                  <button
                    key={p.id}
                    type="button"
                    className="card-subtle stack-sm"
                    style={{
                      textAlign: 'left',
                      padding: '16px 18px',
                      borderColor: `${rank.tier.color}55`,
                      cursor: 'pointer',
                      gap: 10,
                    }}
                    onClick={() => handleCardClick(p.id)}
                  >
                    <div className="row-between">
                      <div className="row" style={{ gap: 11 }}>
                        <RankCrestSvg level={rank.tier.level} division={rank.division} size={46} />
                        <div>
                          <div className="row" style={{ gap: 6 }}>
                            <strong style={{ fontSize: 17 }}>{p.name}</strong>
                            {p.pin && <Lock size={13} color="var(--coop)" />}
                          </div>
                          <div className="xs muted">
                            {p.badge} → {isEn ? 'Inglês (EN-CA)' : 'Português (PT-BR)'}
                          </div>
                        </div>
                      </div>
                      <ArrowRight size={17} color="var(--ink-soft)" />
                    </div>

                    <div className="row-between xs" style={{ paddingTop: 6, borderTop: '1px solid var(--border)' }}>
                      <span className="mono" style={{ color: rank.tier.color, fontWeight: 700 }}>
                        {rank.divisionLabelPt} · {rating} pts
                      </span>
                      <span className="row muted" style={{ gap: 6 }}>
                        <Swords size={12} color="var(--coop)" /> {p.bossPoints || 0} BP · {p.xp} XP
                      </span>
                    </div>
                  </button>
                );
              })}

              {/* Quick Create Card */}
              <button
                type="button"
                className="card-subtle"
                style={{
                  borderStyle: 'dashed',
                  borderColor: 'var(--border-strong)',
                  padding: '20px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  cursor: 'pointer',
                  minHeight: 112,
                }}
                onClick={() => setMode('create')}
              >
                <div
                  style={{
                    width: 38,
                    height: 38,
                    borderRadius: '50%',
                    background: 'var(--voice-soft)',
                    color: 'var(--voice)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <Plus size={20} />
                </div>
                <strong style={{ fontSize: 14.5 }}>Criar Novo Perfil</strong>
                <span className="xs muted" style={{ textAlign: 'center' }}>
                  Entra como amigo na sala automaticamente
                </span>
              </button>
            </div>
          </div>
        )}

        {/* PIN ENTRY SUB-SCREEN */}
        {mode === 'pick' && pinProfile && (
          <form className="card-subtle stack-md" style={{ maxWidth: 420, margin: '0 auto', width: '100%' }} onSubmit={handleUnlockPin}>
            <div className="row" style={{ gap: 10 }}>
              <Lock size={18} color="var(--coop)" />
              <div>
                <strong style={{ fontSize: 16 }}>Perfil de {pinProfile.name}</strong>
                <div className="xs muted">Digite o PIN de 4 dígitos para entrar.</div>
              </div>
            </div>
            <input
              className="input mono"
              type="password"
              inputMode="numeric"
              maxLength={4}
              autoFocus
              value={pinInput}
              onChange={(e) => {
                setPinInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                setPinError('');
              }}
              placeholder="••••"
              style={{ textAlign: 'center', fontSize: 22, letterSpacing: '0.4em' }}
            />
            {pinError && <div className="xs" style={{ color: 'var(--danger)' }}>{pinError}</div>}
            <div className="row-between">
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPinTargetId(null)}>
                Voltar
              </button>
              <button type="submit" className="btn btn-gold btn-sm" disabled={pinInput.length < 4}>
                Entrar <ArrowRight size={14} />
              </button>
            </div>
          </form>
        )}

        {/* MODE 2: CREATE NEW PROFILE */}
        {mode === 'create' && (
          <form className="stack-md" onSubmit={handleCreate}>
            <div className="card-subtle row" style={{ gap: 10, borderColor: 'var(--br-border)', background: 'var(--br-soft)' }}>
              <Sparkles size={16} color="var(--br)" style={{ flexShrink: 0 }} />
              <div className="xs">
                <strong>Amigos automáticos:</strong> seu novo perfil já nasce conectado com {players.map((p) => p.name).join(', ')} para comparar o Radar de Habilidades, trocar dicas, presentear flashcards e derrotar os Bosses de 1000k HP juntos!
              </div>
            </div>

            <div className="grid-2">
              <div>
                <label className="label">Seu Nome / Apelido</label>
                <input
                  className="input"
                  required
                  maxLength={28}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Lucas, Emma, Sofia..."
                />
              </div>
              <div>
                <label className="label">Idioma que você vai aprender</label>
                <select
                  className="select"
                  value={targetLang}
                  onChange={(e) => setTargetLang(e.target.value as LangCode)}
                >
                  <option value="en-CA">🇨🇦 Inglês Canadense (EN-CA · A1→C1)</option>
                  <option value="pt-BR">🇧🇷 Português Brasileiro (PT-BR · A1→C1)</option>
                </select>
              </div>
            </div>

            <div className="grid-3">
              <div>
                <label className="label">Nível inicial estimado</label>
                <select
                  className="select"
                  value={startLevel}
                  onChange={(e) => setStartLevel(e.target.value as CefrLevel)}
                >
                  <option value="A1">A1 · Bronze (560 pts)</option>
                  <option value="A2">A2 · Prata (1080 pts)</option>
                  <option value="B1">B1 · Ouro (1320 pts)</option>
                  <option value="B2">B2 · Platina (1680 pts)</option>
                </select>
              </div>
              <div>
                <label className="label">Origem / Badge</label>
                <select
                  className="select"
                  value={countryIdx}
                  onChange={(e) => setCountryIdx(Number(e.target.value))}
                >
                  {COUNTRY_PRESETS.map((c, i) => (
                    <option key={c.badge} value={i}>
                      {c.country} ({c.badge})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">PIN de 4 dígitos (opcional)</label>
                <input
                  className="input mono"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="Vazio = entrada livre"
                />
              </div>
            </div>

            <div className="row-between profile-gate-create-footer" style={{ paddingTop: 6, gap: 12 }}>
              <span className="xs muted row" style={{ gap: 6 }}>
                <ShieldCheck size={16} color="var(--success)" style={{ flexShrink: 0 }} /> Já vem com +250 flashcards prontos!
              </span>
              <button type="submit" className="btn btn-gold profile-gate-submit" disabled={creating || !name.trim()}>
                <UserPlus size={16} /> {creating ? 'Criando...' : 'Criar Perfil e Entrar'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
