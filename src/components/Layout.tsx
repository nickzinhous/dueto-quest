import React, { useEffect, useState } from 'react';
import { todaysMissions } from '../lessons/missions';
import {
  BookOpen,
  Calendar,
  ChevronRight,
  CloudRain,
  Compass,
  Target,
  Flame,
  Headphones,
  Globe,
  Home,
  Layers,
  LayoutGrid,
  LogOut,
  Mic,
  Moon,
  Settings,
  Skull,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { NavTab, PlayerId, RoomState } from '../types';
import { isCardDue } from '../utils/srs';
import { computeSharedStreak } from '../utils/progress';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { createInitialBossRaidState } from '../data/bosses';
import { RankCrestSvg } from './RankCrestSvg';
import { UI_TEXT, UiLang } from '../utils/i18n';
import { isCozyRainOn, isSfxMuted, playSfx, toggleCozyRain, toggleSfxMute } from '../utils/gameFx';

interface LayoutProps {
  room: RoomState;
  activePlayer: PlayerId;
  activeTab: NavTab;
  uiLang: UiLang;
  syncStatus: 'connecting' | 'live' | 'offline';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onToggleUiLang: () => void;
  onSelectTab: (tab: NavTab) => void;
  onLogoutProfile: () => void;
  onOpenSettings: () => void;
  onOpenLevelTest: () => void;
  children: React.ReactNode;
}

const MORE_TABS: NavTab[] = ['missions', 'flashcards', 'stories', 'voice', 'calendar', 'ai'];

export const Layout: React.FC<LayoutProps> = ({
  room,
  activePlayer,
  activeTab,
  uiLang,
  syncStatus,
  theme,
  onToggleTheme,
  onToggleUiLang,
  onSelectTab,
  onLogoutProfile,
  onOpenSettings,
  onOpenLevelTest,
  children,
}) => {
  const t = UI_TEXT[uiLang];
  const isPt = uiLang === 'pt';
  const [sfxMuted, setSfxMuted] = useState(isSfxMuted);
  const [rainOn, setRainOn] = useState(isCozyRainOn);
  const [moreOpen, setMoreOpen] = useState(false);

  const me = room.players[activePlayer];
  const myRating = getDefaultRating(me);
  const myRank = getRankInfo(myRating);
  const playerLevel = Math.max(1, Math.floor((me.xp || 0) / 100) + 1);
  const dueCount = (room.cards[activePlayer] || []).filter((c) => isCardDue(c.srs)).length;
  const missionsLeft = todaysMissions(me, room.cards[activePlayer] || [], isPt).filter((m) => !m.done).length;
  const sharedStreak = computeSharedStreak(room);
  const friendCount = Math.max(0, Object.keys(room.players).length - 1);
  const raid = room.bossRaid || createInitialBossRaidState();
  const bossHpPct = Math.max(0, Math.min(100, Math.round((raid.hp / Math.max(1, raid.maxHp)) * 100)));
  const partnerNotesCount = room.voiceNotes.filter(
    (vn) => vn.authorId !== activePlayer && vn.feedback.length === 0
  ).length;

  useEffect(() => {
    if (!moreOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMoreOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [moreOpen]);

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'today', label: t.navToday, icon: <Home size={17} /> },
    { id: 'missions', label: t.navMissions, icon: <Target size={17} />, badge: missionsLeft || undefined },
    { id: 'trail', label: t.navTrail, icon: <Compass size={17} /> },
    { id: 'boss', label: t.navBoss, icon: <Skull size={17} />, badge: `${bossHpPct}%` },
    { id: 'listening', label: t.navListening, icon: <Headphones size={17} /> },
    { id: 'flashcards', label: t.navCards, icon: <Layers size={17} />, badge: dueCount ? Math.min(12, dueCount) : undefined },
    { id: 'stories', label: t.navStories, icon: <BookOpen size={17} /> },
    { id: 'voice', label: t.navVoice, icon: <Mic size={17} />, badge: partnerNotesCount || undefined },
    { id: 'calendar', label: t.navCalendar, icon: <Calendar size={17} /> },
    { id: 'ai', label: t.navAi, icon: <Sparkles size={17} /> },
  ];

  // Primary 5-slot mobile bottom navigation (Hoje, Ranqueada, Boss, Cards, Mais)
  const primaryMobileNav: {
    id: NavTab | 'more';
    label: string;
    icon: React.ReactNode;
    badge?: string | number;
    active: boolean;
  }[] = [
    {
      id: 'today',
      label: isPt ? 'Hoje' : 'Today',
      icon: <Home size={20} />,
      active: activeTab === 'today' && !moreOpen,
    },
    {
      id: 'trail',
      label: isPt ? 'Ranqueada' : 'Ranked',
      icon: <Compass size={20} />,
      active: activeTab === 'trail' && !moreOpen,
    },
    {
      id: 'listening',
      label: t.navListening,
      icon: <Headphones size={20} />,
      active: activeTab === 'listening' && !moreOpen,
    },
    {
      id: 'boss',
      label: 'Boss',
      icon: <Skull size={20} />,
      badge: `${bossHpPct}%`,
      active: activeTab === 'boss' && !moreOpen,
    },
    {
      id: 'more',
      label: isPt ? 'Mais' : 'More',
      icon: <LayoutGrid size={20} />,
      badge: partnerNotesCount || undefined,
      active: moreOpen || MORE_TABS.includes(activeTab),
    },
  ];

  const moreStudyItems: {
    id: NavTab;
    label: string;
    desc: string;
    icon: React.ReactNode;
    accent: string;
    badge?: number;
  }[] = [
    {
      id: 'missions',
      label: t.navMissions,
      desc: isPt ? 'As de hoje, as da semana e o plano até dezembro de 2027' : 'Today, this week, and the plan to December 2027',
      icon: <Target size={20} />,
      accent: 'var(--coop)',
      badge: missionsLeft || undefined,
    },
    {
      id: 'flashcards',
      label: t.navCards,
      desc: isPt ? 'Revisão das expressões que você está aprendendo' : 'Review the expressions you are learning',
      icon: <Layers size={20} />,
      accent: 'var(--coop)',
    },
    {
      id: 'stories',
      label: t.navStories,
      desc: isPt ? 'Leituras curtas e histórias com áudio' : 'Short reads and stories with audio',
      icon: <BookOpen size={20} />,
      accent: 'var(--sky)',
    },
    {
      id: 'voice',
      label: t.navVoice,
      desc: isPt ? 'Fala em três rodadas, pronúncia, ditado e áudios' : 'Timed speaking, pronunciation, dictation & voice notes',
      icon: <Mic size={20} />,
      accent: 'var(--voice)',
      badge: partnerNotesCount || undefined,
    },
    {
      id: 'calendar',
      label: t.navCalendar,
      desc: isPt ? 'Dias estudados, ritmo da semana e cronômetro' : 'Study days, weekly rhythm & timer',
      icon: <Calendar size={20} />,
      accent: 'var(--br)',
    },
    {
      id: 'ai',
      label: t.navAi,
      desc: isPt ? 'Conversa, correção de texto e histórias sob medida' : 'Conversation, writing coach & custom stories',
      icon: <Sparkles size={20} />,
      accent: 'var(--coop)',
    },
  ];

  const handleMobileNavTap = (id: NavTab | 'more') => {
    playSfx('click');
    if (id === 'more') {
      setMoreOpen((v) => !v);
      return;
    }
    setMoreOpen(false);
    onSelectTab(id);
  };

  return (
    <div className="app-shell">
      {/* DESKTOP SIDEBAR (100% preserved) */}
      <aside className="sidebar">
        <button
          type="button"
          className="brand"
          onClick={() => onSelectTab('today')}
          title="Dueto Quest"
        >
          <div className="brand-mark">
            <img src="/dueto-logo.jpg" alt="Dueto Quest logo" />
          </div>
          <div>
            <div className="brand-title">Dueto Quest</div>
            <div className="brand-sub">
              {friendCount + 1} {isPt ? 'amigos · Meta B2–C1' : 'friends · Goal B2–C1'}
            </div>
          </div>
        </button>

        <div className="profile-switch">
          <div className="row-between" style={{ marginBottom: 4 }}>
            <span className="profile-switch-label" style={{ margin: 0 }}>{t.studyingAs}</span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              style={{ padding: '2px 7px', fontSize: 11.5, gap: 4 }}
              onClick={onLogoutProfile}
              title={isPt ? 'Sair / trocar ou criar perfil' : 'Switch or create profile'}
            >
              <LogOut size={11} /> {isPt ? 'Trocar' : 'Switch'}
            </button>
          </div>
          <div
            className="profile-btn active"
            style={{ cursor: 'default', alignItems: 'center' }}
          >
            <div className="row" style={{ gap: 9, minWidth: 0 }}>
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={32} />
              <div style={{ minWidth: 0 }}>
                <div className="profile-btn-name">{me.name}</div>
                <div className="profile-btn-meta">
                  {me.targetLang === 'en-CA' ? 'EN-CA' : 'PT-BR'} · {isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn}
                </div>
              </div>
            </div>
            <span className={`pill ${me.targetLang === 'en-CA' ? 'pill-ca' : 'pill-br'}`}>
              {me.targetBadge}
            </span>
          </div>
        </div>

        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map((item) => (
            <React.Fragment key={item.id}>
            {item.id === 'listening' && <div className="nav-split" aria-hidden="true" />}
            <button
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </button>
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button className="sync-pill" onClick={onOpenSettings} title="Room code & friends invite">
            <span className="row" style={{ gap: 7, minWidth: 0 }}>
              <span className={`sync-dot ${syncStatus}`} />
              <span className="mono xs" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {room.roomCode}
              </span>
            </span>
            <span className="xs muted">
              {syncStatus === 'live' ? t.synced : t.local}
            </span>
          </button>

          <div className="row-between">
            <button className="btn btn-sm btn-ghost" onClick={onToggleUiLang} title="Switch UI language">
              {isPt ? 'UI: PT' : 'UI: EN'}
            </button>
            <div className="row" style={{ gap: 4 }}>
              <button
                className="btn btn-icon btn-ghost"
                onClick={onOpenSettings}
                title={t.roomBtn}
                aria-label={t.roomBtn}
              >
                <Settings size={15} />
              </button>
              <button
                className="btn btn-icon btn-ghost"
                onClick={onToggleTheme}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                aria-label="Toggle theme"
              >
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="hud-stat mobile-only topbar-profile-btn"
              onClick={onLogoutProfile}
              aria-label={isPt ? 'Trocar ou criar perfil' : 'Switch or create profile'}
              title={isPt ? 'Trocar ou criar perfil' : 'Switch or create profile'}
            >
              <span className="topbar-avatar">
                <img src="/dueto-logo.jpg" alt="" />
              </span>
              <span className="topbar-name">{me.name}</span>
            </button>

            <button
              type="button"
              className="hud-stat topbar-rank-btn"
              style={{ borderColor: myRank.tier.color, color: 'var(--ink)' }}
              onClick={onOpenLevelTest}
              title={isPt ? 'Clique para fazer o Exame A1–C1' : 'Click to take the A1–C1 Exam'}
            >
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={18} />
              <span>
                {activeTab === 'trail'
                  ? isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn
                  : `${myRating} · ${isPt ? myRank.divisionLabelPt : myRank.divisionLabelEn}`}
              </span>
            </button>

            <span className="hud-stat desktop-only">
              <Zap size={13} color="var(--coop)" /> Lv.{playerLevel} · {me.xp} XP
            </span>
          </div>

          <div className="topbar-right">
            <span className="pill pill-coop topbar-streak" title={isPt ? 'Sequência de dias juntos' : 'Shared streak'}>
              <Flame size={14} /> {sharedStreak}d
            </span>

            <button
              className={`btn btn-sm ${rainOn ? 'btn-primary' : 'btn-ghost'} desktop-only`}
              style={{ padding: '5px 10px' }}
              onClick={() => setRainOn(toggleCozyRain())}
              title={isPt ? 'Som aconchegante de chuva para focar' : 'Cozy rain ambience for focus'}
            >
              <CloudRain size={14} /> {rainOn ? (isPt ? 'Chuva ON' : 'Rain ON') : (isPt ? 'Chuva' : 'Rain')}
            </button>

            <button
              className="btn btn-icon btn-ghost topbar-sfx-btn"
              onClick={() => {
                const next = toggleSfxMute();
                setSfxMuted(next);
                if (!next) playSfx('correct');
              }}
              title={sfxMuted ? 'Unmute game SFX' : 'Mute game SFX'}
              aria-label="Toggle sound effects"
            >
              {sfxMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
        </header>

        <main className="page-wrap">{children}</main>
      </div>

      {/* MOBILE 5-SLOT FIXED BOTTOM NAV */}
      <nav className="mobile-nav" aria-label={isPt ? 'Navegação principal' : 'Primary navigation'}>
        {primaryMobileNav.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-btn ${item.active ? 'active' : ''}`}
            aria-current={item.active && item.id !== 'more' ? 'page' : undefined}
            aria-expanded={item.id === 'more' ? moreOpen : undefined}
            onClick={() => handleMobileNavTap(item.id)}
          >
            {item.badge ? <span className="mobile-nav-badge">{item.badge}</span> : null}
            <span className="mobile-nav-icon-wrap">{item.icon}</span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {/* MOBILE "MAIS" BOTTOM SHEET DRAWER */}
      {moreOpen && (
        <div
          className="mobile-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={isPt ? 'Mais opções e modos de estudo' : 'More study modes & settings'}
          onClick={() => setMoreOpen(false)}
        >
          <div className="mobile-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="mobile-sheet-handle" aria-hidden="true" />

            <div className="mobile-sheet-header">
              <div className="row" style={{ gap: 10, minWidth: 0 }}>
                <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={34} />
                <div style={{ minWidth: 0 }}>
                  <strong className="mobile-sheet-title">{me.name}</strong>
                  <div className="mobile-sheet-sub">
                    {me.targetLang === 'en-CA' ? 'EN-CA' : 'PT-BR'} · Lv.{playerLevel} · {me.xp} XP
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-icon btn-ghost"
                onClick={() => setMoreOpen(false)}
                aria-label={isPt ? 'Fechar menu' : 'Close menu'}
              >
                <X size={20} />
              </button>
            </div>

            <div className="mobile-sheet-section-label">
              {isPt ? 'Modos de Estudo' : 'Study Modes'}
            </div>

            <div className="mobile-sheet-list">
              {moreStudyItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`mobile-sheet-item ${isActive ? 'active' : ''}`}
                    onClick={() => {
                      playSfx('click');
                      setMoreOpen(false);
                      onSelectTab(item.id);
                    }}
                  >
                    <span
                      className="mobile-sheet-item-icon"
                      style={{
                        color: item.accent,
                        background: `color-mix(in srgb, ${item.accent} 16%, transparent)`,
                      }}
                    >
                      {item.icon}
                    </span>
                    <span className="mobile-sheet-item-copy">
                      <span className="mobile-sheet-item-title">{item.label}</span>
                      <span className="mobile-sheet-item-desc">{item.desc}</span>
                    </span>
                    {item.badge ? (
                      <span className="nav-badge">{item.badge}</span>
                    ) : (
                      <ChevronRight size={18} color="var(--ink-soft)" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mobile-sheet-section-label">
              {isPt ? 'Preferências & Conta' : 'Preferences & Account'}
            </div>

            <div className="mobile-sheet-prefs">
              <button
                type="button"
                className="btn mobile-sheet-pref-btn"
                onClick={() => {
                  playSfx('click');
                  onToggleTheme();
                }}
              >
                {theme === 'dark' ? <Sun size={18} color="var(--coop)" /> : <Moon size={18} color="var(--voice)" />}
                <span>{theme === 'dark' ? (isPt ? 'Tema Claro' : 'Light Mode') : (isPt ? 'Tema Escuro' : 'Dark Mode')}</span>
              </button>

              <button
                type="button"
                className="btn mobile-sheet-pref-btn"
                onClick={() => {
                  playSfx('click');
                  onToggleUiLang();
                }}
              >
                <Globe size={18} color="var(--sky)" />
                <span>{isPt ? 'Interface: PT' : 'Interface: EN'}</span>
              </button>

              <button
                type="button"
                className={`btn mobile-sheet-pref-btn ${rainOn ? 'btn-primary' : ''}`}
                onClick={() => setRainOn(toggleCozyRain())}
              >
                <CloudRain size={18} />
                <span>{rainOn ? (isPt ? 'Chuva: ON' : 'Rain: ON') : (isPt ? 'Chuva: OFF' : 'Rain: OFF')}</span>
              </button>

              <button
                type="button"
                className="btn mobile-sheet-pref-btn"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSettings();
                }}
              >
                <Settings size={18} color="var(--ink-muted)" />
                <span>{isPt ? 'Configurações' : 'Settings'}</span>
              </button>
            </div>

            <div className="mobile-sheet-footer">
              <button
                type="button"
                className="sync-pill mobile-sheet-sync"
                onClick={() => {
                  setMoreOpen(false);
                  onOpenSettings();
                }}
              >
                <span className="row" style={{ gap: 8, minWidth: 0 }}>
                  <span className={`sync-dot ${syncStatus}`} />
                  <span className="mono" style={{ fontSize: 14, fontWeight: 700 }}>
                    {room.roomCode}
                  </span>
                </span>
                <span style={{ fontSize: 14, color: 'var(--ink-muted)' }}>
                  {syncStatus === 'live' ? t.synced : t.local}
                </span>
              </button>

              <button
                type="button"
                className="btn btn-ghost mobile-sheet-switch"
                onClick={() => {
                  setMoreOpen(false);
                  onLogoutProfile();
                }}
              >
                <LogOut size={18} />
                <span>{isPt ? 'Trocar ou Criar Perfil' : 'Switch / Create Profile'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
