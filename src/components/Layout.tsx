import React, { useState } from 'react';
import {
  BookOpen,
  Calendar,
  CloudRain,
  Compass,
  Flame,
  Home,
  Layers,
  LogOut,
  Mic,
  Moon,
  Settings,
  Skull,
  Sparkles,
  Sun,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { NavTab, PlayerId, RoomState } from '../types';
import { isCardDue } from '../utils/srs';
import { computeSharedStreak } from '../utils/progress';
import { getDefaultRating, getRankInfo } from '../utils/rating';
import { createInitialBossRaidState } from '../data/bosses';
import { RankCrestSvg } from './RankCrestSvg';
import { daysUntilEndOf2027 } from '../data/curriculum';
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
  const [sfxMuted, setSfxMuted] = useState(isSfxMuted);
  const [rainOn, setRainOn] = useState(isCozyRainOn);
  const me = room.players[activePlayer];
  const myRating = getDefaultRating(me);
  const myRank = getRankInfo(myRating);
  const playerLevel = Math.max(1, Math.floor((me.xp || 0) / 100) + 1);
  const dueCount = (room.cards[activePlayer] || []).filter((c) => isCardDue(c.srs)).length;
  const sharedStreak = computeSharedStreak(room);
  const daysLeft = daysUntilEndOf2027();
  const friendCount = Math.max(0, Object.keys(room.players).length - 1);
  const raid = room.bossRaid || createInitialBossRaidState();
  const bossHpPct = Math.max(0, Math.min(100, Math.round((raid.hp / Math.max(1, raid.maxHp)) * 100)));
  const partnerNotesCount = room.voiceNotes.filter(
    (vn) => vn.authorId !== activePlayer && vn.feedback.length === 0
  ).length;

  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: string | number }[] = [
    { id: 'today', label: t.navToday, icon: <Home size={17} /> },
    { id: 'trail', label: t.navTrail, icon: <Compass size={17} /> },
    { id: 'boss', label: t.navBoss, icon: <Skull size={17} />, badge: `${bossHpPct}%` },
    { id: 'flashcards', label: t.navCards, icon: <Layers size={17} />, badge: dueCount || undefined },
    { id: 'stories', label: t.navStories, icon: <BookOpen size={17} /> },
    { id: 'voice', label: t.navVoice, icon: <Mic size={17} />, badge: partnerNotesCount || undefined },
    { id: 'calendar', label: t.navCalendar, icon: <Calendar size={17} /> },
    { id: 'ai', label: t.navAi, icon: <Sparkles size={17} /> },
  ];

  return (
    <div className="app-shell">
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
              {friendCount + 1} {uiLang === 'pt' ? 'amigos' : 'friends'} · B2→C1
            </div>
          </div>
        </button>

        {/* SEPARATED LOGGED-IN PROFILE CARD + SWITCH / LOGOUT BUTTON */}
        <div className="profile-switch">
          <div className="row-between" style={{ marginBottom: 4 }}>
            <span className="profile-switch-label" style={{ margin: 0 }}>{t.studyingAs}</span>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              style={{ padding: '2px 7px', fontSize: 11, gap: 4 }}
              onClick={onLogoutProfile}
              title={uiLang === 'pt' ? 'Sair / trocar ou criar perfil' : 'Switch or create profile'}
            >
              <LogOut size={11} /> {uiLang === 'pt' ? 'Trocar' : 'Switch'}
            </button>
          </div>
          <div
            className="profile-btn active"
            style={{ cursor: 'default', alignItems: 'center' }}
          >
            <div className="row" style={{ gap: 9, minWidth: 0 }}>
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={30} />
              <div style={{ minWidth: 0 }}>
                <div className="profile-btn-name">{me.name}</div>
                <div className="profile-btn-meta">
                  {me.targetLang === 'en-CA' ? 'EN-CA' : 'PT-BR'} · {me.verifiedBandLabel || myRank.shortBand} · {myRating}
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
            <button
              key={item.id}
              className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => onSelectTab(item.id)}
            >
              <span className="nav-item-left">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {item.badge ? <span className="nav-badge">{item.badge}</span> : null}
            </button>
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
              {uiLang === 'pt' ? 'UI: PT' : 'UI: EN'}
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
          <div className="row-wrap" style={{ gap: 7 }}>
            <button
              type="button"
              className="hud-stat mobile-only"
              onClick={onLogoutProfile}
              title={uiLang === 'pt' ? 'Trocar ou criar perfil' : 'Switch or create profile'}
            >
              <LogOut size={12} /> <span>{me.name}</span>
            </button>
            <button
              type="button"
              className="hud-stat"
              style={{ borderColor: myRank.tier.color, color: 'var(--ink)' }}
              onClick={onOpenLevelTest}
              title={uiLang === 'pt' ? 'Clique para fazer o Exame A1–C1' : 'Click to take the A1–C1 Exam'}
            >
              <RankCrestSvg level={myRank.tier.level} division={myRank.division} size={18} />
              <span>{myRating} · {uiLang === 'pt' ? myRank.divisionLabelPt : myRank.divisionLabelEn}</span>
            </button>
            <span className="hud-stat desktop-only">
              <Zap size={13} color="var(--coop)" /> Lv.{playerLevel} · {me.xp} XP
            </span>
          </div>

          <div className="row" style={{ gap: 6 }}>
            <span className="hud-stat desktop-only" title="Target date: December 31, 2027">
              <Calendar size={12} color="var(--sky)" /> {daysLeft}d
            </span>
            <span className="pill pill-coop">
              <Flame size={13} /> {sharedStreak}d
            </span>
            <button
              className={`btn btn-sm ${rainOn ? 'btn-primary' : 'btn-ghost'} desktop-only`}
              style={{ padding: '5px 10px' }}
              onClick={() => setRainOn(toggleCozyRain())}
              title={uiLang === 'pt' ? 'Som aconchegante de chuva para focar' : 'Cozy rain ambience for focus'}
            >
              <CloudRain size={14} /> {rainOn ? (uiLang === 'pt' ? 'Chuva ON' : 'Rain ON') : (uiLang === 'pt' ? 'Chuva' : 'Rain')}
            </button>
            <button
              className="btn btn-icon btn-ghost mobile-only"
              onClick={onOpenSettings}
              aria-label="Settings"
            >
              <Settings size={15} />
            </button>
            <button
              className="btn btn-icon btn-ghost"
              onClick={() => {
                const next = toggleSfxMute();
                setSfxMuted(next);
                if (!next) playSfx('correct');
              }}
              title={sfxMuted ? 'Unmute game SFX' : 'Mute game SFX'}
              aria-label="Toggle sound effects"
            >
              {sfxMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          </div>
        </header>

        <main className="page-wrap">{children}</main>
      </div>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`mobile-nav-btn ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
};
