import React, { useEffect, useState } from 'react';
import { Check, Copy, Download, Link2, Lock, RefreshCw, RotateCcw, Upload, X } from 'lucide-react';
import { PlayerId, RoomState } from '../types';
import { putRoom } from '../utils/api';

interface SettingsModalProps {
  room: RoomState;
  roomCode: string;
  activePlayer: PlayerId;
  onClose: () => void;
  onChangeRoom: (code: string) => void;
  onUpdateMyProfile: (name: string, pin: string, badge: string) => Promise<void>;
  onResetRankings: () => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  room,
  roomCode,
  activePlayer,
  onClose,
  onChangeRoom,
  onUpdateMyProfile,
  onResetRankings,
}) => {
  const me = room.players[activePlayer];
  const [myName, setMyName] = useState(me?.name || '');
  const [myBadge, setMyBadge] = useState(me?.badge || 'BR');
  const [myPin, setMyPin] = useState(me?.pin || '');
  const [codeInput, setCodeInput] = useState(roomCode);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  // Where the server keeps the progress: a database, or only its own disk.
  const [database, setDatabase] = useState('');
  useEffect(() => { fetch('/api/health').then((r) => r.json()).then((d) => setDatabase(d?.database || 'off')).catch(() => setDatabase('')); }, []);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  const handleExportBackup = () => {
    const blob = new Blob([JSON.stringify(room, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dueto-quest-${roomCode}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMsg('Backup baixado com sucesso!');
    setTimeout(() => setBackupMsg(null), 2500);
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as RoomState;
      if (!parsed?.players) throw new Error('Arquivo inválido');
      await putRoom(roomCode, { ...parsed, roomCode });
      setBackupMsg('Sala restaurada com sucesso! Atualizando...');
      setTimeout(() => window.location.reload(), 800);
    } catch {
      setBackupMsg('Erro: arquivo de backup inválido.');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const roomInviteUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(
    roomCode
  )}`;

  const copyInvite = async () => {
    try {
      await navigator.clipboard.writeText(roomInviteUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const generatePrivateRoom = () => {
    const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
    setCodeInput(`DUETO-${rand}`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const cleaned = codeInput.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
    if (cleaned && cleaned !== roomCode) {
      onChangeRoom(cleaned);
    }
    await onUpdateMyProfile(myName, myPin, myBadge);
    setSaving(false);
    onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card quiz-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="row-between quiz-modal-header">
          <div style={{ minWidth: 0 }}>
            <h2 style={{ margin: 0, fontSize: 18 }}>Meu Perfil &amp; Sala de Amigos</h2>
            <p className="xs muted desktop-only" style={{ margin: '2px 0 0' }}>
              Compartilhe o link da sala para qualquer amigo criar seu perfil e aparecer conectado aqui.
            </p>
          </div>
          <button className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <form id="settings-modal-form" className="quiz-modal-body" onSubmit={handleSave}>
          <div className="grid-3">
            <div>
              <label className="label">Seu Nome ({me?.targetLang})</label>
              <input
                className="input"
                value={myName}
                onChange={(e) => setMyName(e.target.value)}
                placeholder="Seu nome"
              />
            </div>
            <div>
              <label className="label">Badge / País</label>
              <input
                className="input mono"
                maxLength={4}
                value={myBadge}
                onChange={(e) => setMyBadge(e.target.value.toUpperCase())}
                placeholder="BR"
              />
            </div>
            <div>
              <label className="label">
                <Lock size={12} style={{ verticalAlign: '-1px', marginRight: 3 }} />
                PIN (4 dígitos)
              </label>
              <input
                className="input mono"
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={myPin}
                onChange={(e) => setMyPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="Sem PIN"
              />
            </div>
          </div>

          <div>
            <label className="label">Código da Sala Compartilhada</label>
            <div className="row settings-room-row">
              <input
                className="input mono"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                placeholder="DUETO-BR-SCO"
              />
              <button
                type="button"
                className="btn settings-full-btn"
                onClick={generatePrivateRoom}
                title="Generate a fresh private room code"
              >
                <RefreshCw size={15} /> Nova
              </button>
            </div>
          </div>

          <div className="card-subtle stack-sm">
            <div className="row-between settings-invite-head" style={{ flexWrap: 'wrap', gap: 8 }}>
              <span className="xs" style={{ fontWeight: 600 }}>
                <Link2 size={14} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                Link de convite para amigos
              </span>
              <button type="button" className="btn btn-sm settings-full-btn" onClick={copyInvite}>
                {copied ? (
                  <>
                    <Check size={14} /> Copiado
                  </>
                ) : (
                  <>
                    <Copy size={14} /> Copiar Link
                  </>
                )}
              </button>
            </div>
            <div className="mono xs muted" style={{ wordBreak: 'break-all', userSelect: 'all' }}>
              {roomInviteUrl}
            </div>
          </div>

          <div className="card-subtle row-between settings-action-card" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong className="small">Seu progresso</strong>
              <div className="xs muted">
                {backupMsg || (database === 'on' ? 'Salvo no banco de dados. Você também pode baixar uma cópia de tudo.' : database === 'error' ? 'O banco de dados não está respondendo. O site tenta de novo sozinho.' : 'Fica no servidor e neste navegador. Baixe uma cópia de vez em quando.')}
              </div>
            </div>
            <div className="row settings-action-btns" style={{ gap: 8 }}>
              <button type="button" className="btn btn-sm" onClick={handleExportBackup}>
                <Download size={14} /> Exportar
              </button>
              <label className="btn btn-sm" style={{ cursor: 'pointer', margin: 0 }}>
                <Upload size={14} /> Restaurar
                <input type="file" accept="application/json" style={{ display: 'none' }} onChange={handleImportBackup} />
              </label>
            </div>
          </div>

          <div className="card-subtle row-between settings-action-card" style={{ flexWrap: 'wrap', gap: 10 }}>
            <div>
              <strong className="small">Resetar Temporada / Rankings</strong>
              <div className="xs muted">
                Zera histórico ranqueado de todos os perfis mantendo flashcards, calendário e Boss Raid.
              </div>
            </div>
            {!confirmReset ? (
              <button type="button" className="btn btn-sm settings-full-btn" onClick={() => setConfirmReset(true)}>
                <RotateCcw size={14} /> Resetar Rankings
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-sm settings-full-btn"
                style={{ background: 'var(--danger)', color: '#fff', borderColor: 'var(--danger)' }}
                onClick={async () => {
                  await onResetRankings();
                  setConfirmReset(false);
                  onClose();
                }}
              >
                Confirmar Reset
              </button>
            )}
          </div>
        </form>

        <div className="quiz-modal-footer">
          <span className="xs muted desktop-only">Tudo sincroniza em tempo real com seus amigos.</span>
          <button
            type="submit"
            form="settings-modal-form"
            className="btn btn-primary quiz-primary-next"
            disabled={saving}
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </div>
    </div>
  );
};
