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
import { GrammarView, grammarPractice, nextGrammar } from './lessons/GrammarView';
import { ListeningView } from './lessons/ListeningView';
import { MissionsView } from './lessons/MissionsView';
import { MissionStrip } from './lessons/MissionStrip';
import { ExpressRun } from './lessons/ExpressRun';
import { ExpressView, VoiceTool } from './lessons/ExpressView';
import { ExpressTask, nextTask } from './data/express';
import { TrainingRun } from './lessons/TrainingRun';
import { TrainingView } from './lessons/TrainingView';
import { MIX, TrainingId, TRAININGS } from './data/trainings';
import { PracticeRun } from './lessons/PracticeRun';
import { LESSONS, lessonPractice, nextLesson, Practice, reviewPractice } from './lessons/lessons';
import { MISSION_TAB, MissionId } from './lessons/missions';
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
  const [voiceTool, setVoiceTool] = useState<VoiceTool | null>(null);
  const [express, setExpress] = useState<ExpressTask | null>(null);
  useEffect(() => { window.scrollTo(0, 0); }, [activeTab]);
  const [randomAiLevel, setRandomAiLevel] = useState<CefrLevel | null>(null);
  const [aiScenarioJump, setAiScenarioJump] = useState<string | null>(null);

  const [practice, setPractice] = useState<Practice | null>(null);
  const [training, setTraining] = useState<{ id: TrainingId; round: number } | null>(null);
  /** The page should open straight in its activity. */
  const [startNow, setStartNow] = useState<MissionId | null>(null);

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
    setVoiceTool(null);
    setAiScenarioJump(null);
  };

  /** An old link to an audio now opens that lesson; anything else goes to the speaking page. */
  const openVoice = (episodeId?: string, subTab?: 'listening' | 'fluency') => {
    const lesson = LESSONS.find((l) => l.id === episodeId);
    if (lesson) return setPractice(lessonPractice(lesson));
    if (subTab === 'listening') return setActiveTab('listening');
    setVoiceTool(subTab || null);
    setActiveTab('voice');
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

  const isPt = uiLang === 'pt';
  /** Each mission opens the exact thing to do, not just the page it lives on. */
  const startMission = (id: MissionId) => {
    if (id === 'review') {
      const review = reviewPractice(activeProfile, isPt);
      if (review.questions.length) setPractice(review);
      return;
    }
    if (id === 'listening') return setPractice(lessonPractice(nextLesson(activeProfile, 'listening')));
    if (id === 'grammar') return setPractice(grammarPractice(nextGrammar(activeProfile)));
    if (id === 'training') return setTraining({ id: 'mix', round: Date.now() });
    if (id === 'ranked' || id === 'cards') setStartNow(id);
    if (id === 'writing' || id === 'speaking') return setExpress(nextTask(activeProfile, id === 'writing' ? 'write' : 'speak'));
    setActiveTab(MISSION_TAB[id]);
  };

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
        setVoiceTool(null);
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
          onStartMission={startMission}
          onJumpToDeck={(deckName) => {
            setSelectedDeckJump(deckName);
            setActiveTab('flashcards');
          }}
          onJumpToStory={(storyId) => {
            setSelectedStoryJump(storyId);
            setActiveTab('stories');
          }}
          onJumpToVoice={openVoice}
          onJumpToAiScenario={(scenarioId, lvl) => {
            setAiScenarioJump(scenarioId || null);
            setRandomAiLevel(lvl || null);
            setActiveTab('ai');
          }}
          onOpenLevelTest={() => setLevelTestOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />
      )}

      {activeTab === 'training' && (
        <TrainingView me={activeProfile} room={room} pt={isPt} onOpen={(id) => setTraining({ id, round: Date.now() })} onOpenBoss={() => setActiveTab('boss')} />
      )}

      {activeTab === 'grammar' && <GrammarView me={activeProfile} pt={isPt} onOpen={setPractice} />}

      {activeTab === 'listening' && <ListeningView me={activeProfile} pt={isPt} onOpen={setPractice} />}

      {activeTab === 'trail' && (
        <TrailView
          startNow={startNow === 'ranked'}
          onStarted={() => setStartNow(null)}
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
          onJumpToListening={openVoice}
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
          startNow={startNow === 'cards'}
          onClearInitialDeck={() => { setSelectedDeckJump(null); setStartNow(null); }}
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
          onOpenPractice={setPractice}
          onAction={sendAction}
        />
      )}

      {activeTab === 'voice' && !voiceTool && <ExpressView me={activeProfile} pt={isPt} onOpen={setExpress} onTool={setVoiceTool} />}
      {activeTab === 'voice' && voiceTool && (
        <VoiceStudioView
          tool={voiceTool}
          onBack={() => setVoiceTool(null)}
          room={room}
          activePlayer={activePlayer}
          uiLang={uiLang}
          onAction={sendAction}
        />
      )}

      {activeTab === 'calendar' && <MissionsView me={activeProfile} pt={isPt} onOpenLevelTest={() => setLevelTestOpen(true)} />}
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

      {practice && <PracticeRun key={practice.title + (practice.lesson?.id || '')} me={activeProfile} cards={room.cards[activePlayer] || []} practice={practice} pt={isPt} onAction={sendAction} onOpen={setPractice} onClose={() => setPractice(null)} />}

      {express && <ExpressRun key={express.id} me={activeProfile} task={express} pt={isPt} onAction={sendAction} onNext={() => { const next = nextTask(activeProfile, express.mode); setExpress(next.id === express.id ? null : next); }} onClose={() => setExpress(null)} />}

      {training && <TrainingRun key={training.round} me={activeProfile} room={room} training={TRAININGS.find((t) => t.id === training.id) || MIX} pt={isPt} onAction={sendAction} onAgain={() => setTraining({ id: training.id, round: Date.now() })} onClose={() => setTraining(null)} />}

      <MissionStrip key={`${activePlayer}${syncStatus === 'live'}`} me={activeProfile} cards={room.cards[activePlayer] || []} pt={isPt} onStart={startMission} />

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
