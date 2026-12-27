import React, { useEffect, useState } from 'react';
import { CefrLevel, NavTab, PlayerId } from './types';
import { useRoom } from './hooks/useRoom';
import { Layout } from './components/Layout';
import { ProfileGate } from './components/ProfileGate';
import { Dashboard } from './components/Dashboard';
import { TrailView } from './components/TrailView';
import { BossRaidView } from './components/BossRaidView';
import { FlashcardsView } from './components/FlashcardsView';
import { StoriesView } from './components/StoriesView';
import { VoiceStudioView } from './components/VoiceStudioView';
import { CalendarView } from './components/CalendarView';
import { AiTutorView } from './components/AiTutorView';
import { SettingsModal } from './components/SettingsModal';
import { LevelTestModal } from './components/LevelTestModal';
import { TrainingHome } from './training/TrainingHome';
import { TrainingRun } from './training/TrainingRun';
import { RunMode } from './training/engine';
import { GameFxOverlay } from './components/GameFxOverlay';
import { UiLang } from './utils/i18n';

export default function App() {
  const {
    room,
    roomCode,
    activePlayer,
    syncStatus,
    setActivePlayer,
    logoutProfile,
    setRoomCode,
    sendAction,
  } = useRoom();

  const [activeTab, setActiveTab] = useState<NavTab>('today');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [levelTestOpen, setLevelTestOpen] = useState(false);
  const [selectedDeckJump, setSelectedDeckJump] = useState<string | null>(null);
  const [selectedStoryJump, setSelectedStoryJump] = useState<string | null>(null);
  const [voiceJump, setVoiceJump] = useState<{
    episodeId?: string | null;
    subTab?: 'listening' | 'fluency' | 'shadowing' | 'notes' | null;
  } | null>(null);
  const [randomAiLevel, setRandomAiLevel] = useState<CefrLevel | null>(null);
  const [aiScenarioJump, setAiScenarioJump] = useState<string | null>(null);

  const [run, setRun] = useState<RunMode | null>(null);

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return localStorage.getItem('dueto_game_theme') === 'light' ? 'light' : 'dark';
  });

  const [uiLangOverride, setUiLangOverride] = useState<UiLang | null>(null);
  const activeProfile = activePlayer ? room.players[activePlayer] : null;
  const uiLang: UiLang =
    uiLangOverride ?? (activeProfile?.nativeLang === 'en-CA' ? 'en' : 'pt');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('dueto_game_theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  const toggleUiLang = () => setUiLangOverride(uiLang === 'pt' ? 'en' : 'pt');

  const handleLogin = (id: PlayerId) => {
    setActivePlayer(id);
    setUiLangOverride(null);
    setActiveTab('today');
    setSelectedDeckJump(null);
    setSelectedStoryJump(null);
    setVoiceJump(null);
    setAiScenarioJump(null);
  };

  if (!activePlayer || !activeProfile) {
    return (
      <>
        <ProfileGate
          room={room}
          onLogin={handleLogin}
          onCreateProfile={(payload) => sendAction('CREATE_PROFILE', payload)}
        />
        <GameFxOverlay />
      </>
    );
  }

  return (
    <Layout
      room={room}
      activePlayer={activePlayer}
      activeTab={activeTab}
      uiLang={uiLang}
      syncStatus={syncStatus}
      theme={theme}
      onToggleTheme={toggleTheme}
      onToggleUiLang={toggleUiLang}
      onSelectTab={(tab) => {
        setActiveTab(tab);
        if (tab !== 'stories') setSelectedStoryJump(null);
      }}
      onLogoutProfile={logoutProfile}
      onOpenSettings={() => setSettingsOpen(true)}
      onOpenLevelTest={() => setLevelTestOpen(true)}
    >
      {activeTab === 'today' && (
        <Dashboard
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
          onNavigate={setActiveTab}
          onTrain={setRun}
          onJumpToDeck={(deckName) => {
            setSelectedDeckJump(deckName);
            setActiveTab('flashcards');
          }}
          onJumpToStory={(storyId) => {
            setSelectedStoryJump(storyId);
            setActiveTab('stories');
          }}
          onJumpToVoice={(episodeId, subTab) => {
            setVoiceJump({ episodeId: episodeId || null, subTab: subTab || 'listening' });
            setActiveTab('voice');
          }}
          onJumpToAiScenario={(scenarioId, lvl) => {
            setAiScenarioJump(scenarioId || null);
            setRandomAiLevel(lvl || null);
            setActiveTab('ai');
          }}
          onOpenLevelTest={() => setLevelTestOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeTab === 'train' && (
        <TrainingHome room={room} activePlayer={activePlayer} uiLang={uiLang} onStart={setRun} />
      )}

      {activeTab === 'trail' && (
        <TrailView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
          onJumpToDeck={(deckName) => {
            setSelectedDeckJump(deckName);
            setActiveTab('flashcards');
          }}
          onJumpToStory={(storyId) => {
            setSelectedStoryJump(storyId);
            setActiveTab('stories');
          }}
          onJumpToListening={(episodeId, subTab) => {
            setVoiceJump({ episodeId: episodeId || null, subTab: subTab || 'listening' });
            setActiveTab('voice');
          }}
          onJumpToRandomAi={(lvl, scenarioId) => {
            setAiScenarioJump(scenarioId || null);
            setRandomAiLevel(lvl || 'B1');
            setActiveTab('ai');
          }}
          onJumpToCoop={() => setActiveTab('boss')}
          onOpenLevelTest={() => setLevelTestOpen(true)}
        />
      )}

      {activeTab === 'boss' && (
        <BossRaidView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
        />
      )}

      {activeTab === 'flashcards' && (
        <FlashcardsView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          initialDeck={selectedDeckJump}
          onClearInitialDeck={() => setSelectedDeckJump(null)}
          onAction={sendAction}
        />
      )}

      {activeTab === 'stories' && (
        <StoriesView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          initialStoryId={selectedStoryJump}
          onClearInitialStory={() => setSelectedStoryJump(null)}
          onAction={sendAction}
        />
      )}

      {activeTab === 'voice' && (
        <VoiceStudioView
          room={room}
          activePlayer={activePlayer}
          initialEpisodeId={voiceJump?.episodeId}
          initialSubTab={voiceJump?.subTab}
          onClearInitialVoice={() => setVoiceJump(null)}
          onTrain={() => setRun('listening')}
          uiLang={uiLang}
          onAction={sendAction}
        />
      )}

      {activeTab === 'calendar' && (
        <CalendarView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
        />
      )}

      {activeTab === 'ai' && (
        <AiTutorView
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          randomTriggerLevel={randomAiLevel}
          initialScenarioId={aiScenarioJump}
          onClearRandomTrigger={() => {
            setRandomAiLevel(null);
            setAiScenarioJump(null);
          }}
          onAction={sendAction}
          onOpenStory={(storyId) => {
            setSelectedStoryJump(storyId);
            setActiveTab('stories');
          }}
        />
      )}

      {run && <TrainingRun me={activeProfile} mode={run} pt={uiLang === 'pt'} onAction={sendAction} onClose={() => setRun(null)} />}

      {settingsOpen && (
        <SettingsModal
          room={room}
          roomCode={roomCode}
          activePlayer={activePlayer}
          onClose={() => setSettingsOpen(false)}
          onChangeRoom={setRoomCode}
          onUpdateMyProfile={async (name, pin, badge) => {
            await sendAction('UPDATE_PROFILES', { playerId: activePlayer, name, pin, badge });
          }}
          onResetRankings={async () => {
            await sendAction('RESET_RANKINGS', { scope: 'ALL' });
          }}
        />
      )}

      {levelTestOpen && (
        <LevelTestModal
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
          onClose={() => setLevelTestOpen(false)}
        />
      )}

      <GameFxOverlay />
    </Layout>
  );
}
