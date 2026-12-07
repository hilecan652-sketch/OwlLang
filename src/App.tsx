import { useCallback, useEffect, useState } from 'react';
import { AlphabetLearningView } from './components/AlphabetLearningView';
import { AuthScreen } from './components/AuthScreen';
import { BadgesView } from './components/BadgesView';
import { BrainGamesView } from './components/BrainGamesView';
import { DashboardView } from './components/DashboardView';
import { LanguagesView } from './components/LanguagesView';
import { LessonArenaView } from './components/LessonArenaView';
import { LessonBriefingView } from './components/LessonBriefingView';
import { LessonReportView } from './components/LessonReportView';
import { LessonSetupView } from './components/LessonSetupView';
import { TopNav, type AppTab } from './components/TopNav';
import {
  completeLessonRequest,
  fetchCurrentUser,
  generateLessonQuestions,
  logoutAccount,
  saveSelectedLanguage,
} from './services/api';
import type {
  AnsweredQuestionRecord,
  LessonConfig,
  LessonQuestion,
  LessonReport,
  UserProfile,
  UserProgress,
} from './types/app';

type ScreenMode =
  | 'main'
  | 'lesson-setup'
  | 'lesson-briefing'
  | 'lesson-active'
  | 'lesson-report';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [screenMode, setScreenMode] = useState<ScreenMode>('main');

  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);
  const [activeConfig, setActiveConfig] = useState<LessonConfig | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<LessonQuestion[]>([]);
  const [submittingLesson, setSubmittingLesson] = useState(false);
  const [latestReport, setLatestReport] = useState<LessonReport | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function restoreSession() {
      try {
        const res = await fetchCurrentUser();
        if (!cancelled) {
          setUser(res.user);
        }
      } catch {
        if (!cancelled) {
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setCheckingSession(false);
        }
      }
    }
    void restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleProgressUpdate = useCallback((updatedProgress: UserProgress) => {
    setUser((prev) => (prev ? { ...prev, progress: updatedProgress } : null));
  }, []);

  async function handleSelectLanguage(languageCode: string) {
    if (!user) return;
    // Optimistic update
    setUser((prev) =>
      prev
        ? {
            ...prev,
            progress: { ...prev.progress, selectedLanguageCode: languageCode },
          }
        : null
    );
    try {
      const res = await saveSelectedLanguage(languageCode);
      handleProgressUpdate(res.progress);
    } catch {
      // Keep local selection if temporary network blip
    }
  }

  async function handleStartLesson(config: LessonConfig, preferAi: boolean) {
    setLessonLoading(true);
    setLessonError(null);
    try {
      const res = await generateLessonQuestions({
        languageCode: config.languageCode,
        level: config.level,
        questionCount: config.questionCount,
        preferAi,
      });
      setActiveConfig(config);
      setActiveQuestions(res.questions);
      setScreenMode('lesson-briefing');
    } catch (err) {
      setLessonError(
        err instanceof Error ? err.message : 'Ders soruları hazırlanamadı.'
      );
    } finally {
      setLessonLoading(false);
    }
  }

  const handleFinishLesson = useCallback(
    async (params: {
      records: AnsweredQuestionRecord[];
      durationSeconds: number;
      timedOut: boolean;
    }) => {
      if (!activeConfig) return;
      setSubmittingLesson(true);
      try {
        const res = await completeLessonRequest({
          languageCode: activeConfig.languageCode,
          level: activeConfig.level,
          isTimed: activeConfig.isTimed,
          timedOut: params.timedOut,
          durationSeconds: params.durationSeconds,
          records: params.records,
        });
        handleProgressUpdate(res.progress);
        setLatestReport(res.report);
        setScreenMode('lesson-report');
      } catch (err) {
        setLessonError(
          err instanceof Error ? err.message : 'Başarı raporu kaydedilemedi.'
        );
        setScreenMode('lesson-setup');
      } finally {
        setSubmittingLesson(false);
      }
    },
    [activeConfig, handleProgressUpdate]
  );

  async function handleLogout() {
    try {
      await logoutAccount();
    } finally {
      setUser(null);
      setActiveTab('dashboard');
      setScreenMode('main');
      setLatestReport(null);
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#F8F7FB] flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#181326]">
            BilgeBaykuş yükleniyor...
          </p>
          <p className="text-sm text-[#574E6B]">
            Oturumun ve ilerlemen kontrol ediliyor.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen onAuthenticated={(profile) => setUser(profile)} />;
  }

  const activeLanguageCode = user.progress.selectedLanguageCode || 'en';
  const activeLangLevel = user.progress.languageLevels[activeLanguageCode] ?? 1;

  return (
    <div className="min-h-screen bg-[#F8F7FB] text-[#181326] flex flex-col">
      <TopNav
        activeTab={screenMode === 'main' ? activeTab : null}
        onNavigate={(tab) => {
          setActiveTab(tab);
          setScreenMode('main');
          setLessonError(null);
        }}
        onStartLessonClick={() => {
          setLessonError(null);
          setScreenMode('lesson-setup');
        }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {screenMode === 'lesson-setup' && (
          <LessonSetupView
            languageCode={activeLanguageCode}
            defaultLevel={activeLangLevel}
            loading={lessonLoading}
            error={lessonError}
            onBack={() => setScreenMode('main')}
            onChangeLanguage={() => {
              setScreenMode('main');
              setActiveTab('languages');
            }}
            onStart={handleStartLesson}
          />
        )}

        {screenMode === 'lesson-briefing' && activeConfig && (
          <LessonBriefingView
            config={activeConfig}
            questions={activeQuestions}
            onBack={() => setScreenMode('lesson-setup')}
            onStartTest={() => setScreenMode('lesson-active')}
          />
        )}

        {screenMode === 'lesson-active' && activeConfig && (
          <LessonArenaView
            config={activeConfig}
            questions={activeQuestions}
            submitting={submittingLesson}
            onExit={() => setScreenMode('lesson-setup')}
            onFinish={handleFinishLesson}
          />
        )}

        {screenMode === 'lesson-report' && latestReport && (
          <LessonReportView
            report={latestReport}
            onRepeatLesson={() => setScreenMode('lesson-setup')}
            onOpenGames={() => {
              setActiveTab('games');
              setScreenMode('main');
            }}
            onBackDashboard={() => {
              setActiveTab('dashboard');
              setScreenMode('main');
            }}
          />
        )}

        {screenMode === 'main' && activeTab === 'dashboard' && (
          <DashboardView
            user={user}
            onStartLesson={() => {
              setLessonError(null);
              setScreenMode('lesson-setup');
            }}
            onOpenAlphabet={() => setActiveTab('alphabet')}
            onOpenLanguages={() => setActiveTab('languages')}
            onOpenGames={() => setActiveTab('games')}
            onOpenBadges={() => setActiveTab('badges')}
            onLogout={handleLogout}
          />
        )}

        {screenMode === 'main' && activeTab === 'alphabet' && (
          <AlphabetLearningView
            languageCode={activeLanguageCode}
            onChangeLanguage={() => setActiveTab('languages')}
            onOpenGames={() => setActiveTab('games')}
            onStartLesson={() => {
              setLessonError(null);
              setScreenMode('lesson-setup');
            }}
          />
        )}

        {screenMode === 'main' && activeTab === 'languages' && (
          <LanguagesView
            selectedLanguageCode={activeLanguageCode}
            languageLevels={user.progress.languageLevels}
            onSelectLanguage={handleSelectLanguage}
            onStartLessonInLanguage={async (code) => {
              await handleSelectLanguage(code);
              setLessonError(null);
              setScreenMode('lesson-setup');
            }}
            onPlayGameInLanguage={async (code) => {
              await handleSelectLanguage(code);
              setActiveTab('games');
              setScreenMode('main');
            }}
          />
        )}

        {screenMode === 'main' && activeTab === 'games' && (
          <BrainGamesView
            languageCode={activeLanguageCode}
            userLevel={activeLangLevel}
            onChangeLanguage={() => setActiveTab('languages')}
            onOpenAlphabet={() => setActiveTab('alphabet')}
            onProgressUpdated={handleProgressUpdate}
          />
        )}

        {screenMode === 'main' && activeTab === 'badges' && (
          <BadgesView user={user} onLogout={handleLogout} />
        )}
      </main>
    </div>
  );
}
