import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckSquare,
  Layers,
  Loader2,
  Lock,
  RefreshCw,
  Trophy,
} from 'lucide-react';
import type {
  CurriculumOverview,
  PublicLesson,
  QuizResult,
} from '../../shared/types.ts';
import { fetchCurriculum, fetchLesson } from './api/client.ts';
import {
  buildLessonOrderMap,
  clearCodeDraft,
  getCompletedMvpCount,
  getOrderedAvailableLessonIds,
  getResumeTargetLessonId,
  isReferenceEntryUnlocked,
  loadProgress,
  markLessonPassed,
  markSolutionViewed,
  recordLessonVisit,
  recordQuizResult,
  saveCodeDraft,
  saveProgress,
  type TrainingProgress,
} from './state/progress.ts';
import { TopNav } from './components/TopNav.tsx';
import { LevelMapSidebar, type RoadmapSelection } from './components/LevelMapSidebar.tsx';
import { LessonContent } from './components/LessonContent.tsx';
import { LevelQuizModal } from './components/LevelQuizModal.tsx';
import { ReferencePanel } from './components/ReferencePanel.tsx';

function getInitialLessonFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#lesson=([0-9]+\.[0-9]+)$/);
  return match ? match[1] : null;
}

export function App() {
  const [curriculum, setCurriculum] = useState<CurriculumOverview | null>(null);
  const [curriculumError, setCurriculumError] = useState<string | null>(null);
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);

  const [progress, setProgress] = useState<TrainingProgress>(() => loadProgress());

  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);
  const [currentLesson, setCurrentLesson] = useState<PublicLesson | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [lessonError, setLessonError] = useState<string | null>(null);

  const [editorCode, setEditorCode] = useState('');
  const [cliArgs, setCliArgs] = useState('');

  const [roadmapSelection, setRoadmapSelection] = useState<RoadmapSelection>(null);
  const [activeQuizLevel, setActiveQuizLevel] = useState<number | null>(null);
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1024 : true
  );

  // Persist progress changes to localStorage.
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const loadInitialCurriculum = useCallback(async () => {
    setLoadingCurriculum(true);
    setCurriculumError(null);
    try {
      const overview = await fetchCurriculum();
      setCurriculum(overview);

      const availableSet = new Set(overview.availableLessonIds);
      const fromHash = getInitialLessonFromHash();
      const initialId =
        fromHash && availableSet.has(fromHash)
          ? fromHash
          : getResumeTargetLessonId(loadProgress(), overview);

      setCurrentLessonId(initialId);
    } catch (err: unknown) {
      setCurriculumError(
        err instanceof Error ? err.message : 'Unable to connect to the training server.'
      );
    } finally {
      setLoadingCurriculum(false);
    }
  }, []);

  useEffect(() => {
    void loadInitialCurriculum();
  }, [loadInitialCurriculum]);

  const lessonOrderMap = useMemo(() => {
    if (!curriculum) return new Map<string, number>();
    return buildLessonOrderMap(curriculum.levels);
  }, [curriculum]);

  const lessonTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    if (!curriculum) return map;
    for (const lvl of curriculum.levels) {
      for (const item of lvl.plannedLessonTitles) {
        map.set(item.id, item.title);
      }
    }
    return map;
  }, [curriculum]);

  // Fetch active lesson whenever currentLessonId changes.
  useEffect(() => {
    if (!currentLessonId) return;

    let cancelled = false;
    setLoadingLesson(true);
    setLessonError(null);

    fetchLesson(currentLessonId)
      .then((lessonData) => {
        if (cancelled) return;
        setCurrentLesson(lessonData);

        const latestProgress = loadProgress();
        const savedDraft = latestProgress.lessons[lessonData.id];
        setEditorCode(savedDraft?.codeDraft ?? lessonData.starterCode);
        setCliArgs(savedDraft?.cliArgsDraft ?? lessonData.cliInput?.defaultValue ?? '');

        const orderIdx = lessonOrderMap.get(lessonData.id) ?? -1;
        setProgress((prev) => recordLessonVisit(prev, lessonData.id, orderIdx));

        try {
          window.history.replaceState(null, '', `#lesson=${lessonData.id}`);
        } catch {
          // Ignore history errors in restricted contexts.
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLessonError(err instanceof Error ? err.message : 'Failed to load lesson.');
          setCurrentLesson(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingLesson(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [currentLessonId, lessonOrderMap]);

  const orderedAvailableIds = useMemo(() => {
    if (!curriculum) return [];
    return getOrderedAvailableLessonIds(curriculum);
  }, [curriculum]);

  const { prevLesson, nextLesson } = useMemo(() => {
    if (!currentLessonId || orderedAvailableIds.length === 0) {
      return { prevLesson: null, nextLesson: null };
    }
    const idx = orderedAvailableIds.indexOf(currentLessonId);
    if (idx === -1) return { prevLesson: null, nextLesson: null };
    const prevId = idx > 0 ? orderedAvailableIds[idx - 1] : null;
    const nextId = idx < orderedAvailableIds.length - 1 ? orderedAvailableIds[idx + 1] : null;
    return {
      prevLesson: prevId ? { id: prevId, title: lessonTitleMap.get(prevId) ?? prevId } : null,
      nextLesson: nextId ? { id: nextId, title: lessonTitleMap.get(nextId) ?? nextId } : null,
    };
  }, [currentLessonId, orderedAvailableIds, lessonTitleMap]);

  const currentLevelMeta = useMemo(() => {
    if (!curriculum || !currentLesson) return undefined;
    return curriculum.levels.find((lvl) => lvl.level === currentLesson.level);
  }, [curriculum, currentLesson]);

  const isLastLessonInLevel = useMemo(() => {
    if (!currentLevelMeta || !currentLesson) return false;
    const lastPlanned =
      currentLevelMeta.plannedLessonTitles[currentLevelMeta.plannedLessonTitles.length - 1];
    return lastPlanned?.id === currentLesson.id;
  }, [currentLevelMeta, currentLesson]);

  const completedMvpStats = useMemo(() => {
    if (!curriculum) return { completed: 0, total: 36 };
    return getCompletedMvpCount(progress, curriculum);
  }, [progress, curriculum]);

  const resumeLessonId = useMemo(() => {
    if (!curriculum) return null;
    return getResumeTargetLessonId(progress, curriculum);
  }, [progress, curriculum]);

  const unlockedReferenceCount = useMemo(() => {
    if (!curriculum) return 0;
    return curriculum.referenceEntries.filter((entry) =>
      isReferenceEntryUnlocked(entry, progress, lessonOrderMap, currentLessonId)
    ).length;
  }, [curriculum, progress, lessonOrderMap, currentLessonId]);

  const handleSelectLesson = useCallback((lessonId: string) => {
    setRoadmapSelection(null);
    setCurrentLessonId(lessonId);
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelectRoadmap = useCallback((selection: NonNullable<RoadmapSelection>) => {
    setRoadmapSelection(selection);
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 1024) {
        setIsSidebarOpen(false);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleResume = useCallback(() => {
    if (!resumeLessonId) return;
    handleSelectLesson(resumeLessonId);
  }, [resumeLessonId, handleSelectLesson]);

  const handleGoHome = useCallback(() => {
    setRoadmapSelection(null);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleCodeChange = useCallback(
    (nextCode: string) => {
      setEditorCode(nextCode);
      if (currentLesson) {
        setProgress((prev) => saveCodeDraft(prev, currentLesson.id, nextCode));
      }
    },
    [currentLesson]
  );

  const handleCliArgsChange = useCallback(
    (nextArgs: string) => {
      setCliArgs(nextArgs);
      if (currentLesson) {
        setProgress((prev) => saveCodeDraft(prev, currentLesson.id, editorCode, nextArgs));
      }
    },
    [currentLesson, editorCode]
  );

  const handleResetCode = useCallback(() => {
    if (!currentLesson) return;
    setEditorCode(currentLesson.starterCode);
    setCliArgs(currentLesson.cliInput?.defaultValue ?? '');
    setProgress((prev) => clearCodeDraft(prev, currentLesson.id));
  }, [currentLesson]);

  const handleRunPassed = useCallback((lessonId: string) => {
    setProgress((prev) => markLessonPassed(prev, lessonId));
  }, []);

  const handleSolutionViewed = useCallback((lessonId: string) => {
    setProgress((prev) => markSolutionViewed(prev, lessonId));
  }, []);

  const handleCopySolutionToEditor = useCallback(
    (solutionCode: string) => {
      setEditorCode(solutionCode);
      if (currentLesson) {
        let nextCliArgs: string | undefined;
        if (currentLesson.cliInput) {
          const cliMatch = solutionCode.match(/^\s*\/\/\s*CLI:\s*(.+)$/m);
          if (cliMatch) {
            nextCliArgs = cliMatch[1].trim();
            setCliArgs(nextCliArgs);
          }
        }
        setProgress((prev) => saveCodeDraft(prev, currentLesson.id, solutionCode, nextCliArgs));
      }
    },
    [currentLesson]
  );

  const handleQuizSubmitted = useCallback((result: QuizResult) => {
    setProgress((prev) => recordQuizResult(prev, result));
  }, []);

  const roadmapTitle = useMemo(() => {
    if (!roadmapSelection) return null;
    if (roadmapSelection.kind === 'level') {
      return `Level ${roadmapSelection.level.level}: ${roadmapSelection.level.title}`;
    }
    return roadmapSelection.capstone.title;
  }, [roadmapSelection]);

  return (
    <div className="app-shell">
      <TopNav
        currentLesson={currentLesson}
        roadmapTitle={roadmapTitle}
        completedMvpCount={completedMvpStats.completed}
        totalMvpCount={completedMvpStats.total}
        resumeLessonId={resumeLessonId}
        unlockedReferenceCount={unlockedReferenceCount}
        isSidebarOpen={isSidebarOpen}
        isReferenceOpen={isReferenceOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
        onToggleReference={() => setIsReferenceOpen((open) => !open)}
        onResume={handleResume}
        onGoHome={handleGoHome}
      />

      <div className="app-body">
        {curriculum && (
          <LevelMapSidebar
            curriculum={curriculum}
            progress={progress}
            currentLessonId={currentLessonId}
            roadmapSelection={roadmapSelection}
            isOpen={isSidebarOpen}
            onSelectLesson={handleSelectLesson}
            onSelectRoadmap={handleSelectRoadmap}
            onOpenQuiz={(lvl) => setActiveQuizLevel(lvl)}
            onClose={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="main-stage">
          {loadingCurriculum ? (
            <div className="stage-status-card">
              <Loader2 size={24} className="spin" />
              <h2>Loading Playwright Practice Lab...</h2>
              <p>Fetching curriculum levels, hosted practice pages, and interactive exercises.</p>
            </div>
          ) : curriculumError || !curriculum ? (
            <div className="stage-status-card is-error">
              <AlertCircle size={26} />
              <h2>Could not load curriculum</h2>
              <p>{curriculumError ?? 'The backend API did not return curriculum data.'}</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => void loadInitialCurriculum()}
              >
                <RefreshCw size={15} />
                Retry Connection
              </button>
            </div>
          ) : roadmapSelection ? (
            <div className="roadmap-view">
              <button
                type="button"
                className="roadmap-back-btn"
                onClick={() => setRoadmapSelection(null)}
              >
                <ArrowLeft size={15} />
                <span>Back to active lesson</span>
              </button>

              {roadmapSelection.kind === 'level' ? (
                <section className="roadmap-card">
                  <div className="roadmap-card-badges">
                    <span className="meta-pill meta-pill-level">
                      <Layers size={13} /> Level {roadmapSelection.level.level}
                    </span>
                    <span className="stage4-pill stage4-pill-lg">
                      <Lock size={12} /> Stage 4 Expansion
                    </span>
                  </div>
                  <h1>{roadmapSelection.level.title}</h1>
                  <p className="roadmap-lead">{roadmapSelection.level.goal}</p>

                  <div className="roadmap-outcome-box">
                    <span className="roadmap-outcome-kicker">What you will be able to do</span>
                    <p>{roadmapSelection.level.outcome}</p>
                  </div>

                  <h2 className="roadmap-subhead">
                    Planned Lessons ({roadmapSelection.level.totalLessons})
                  </h2>
                  <ol className="roadmap-planned-grid">
                    {roadmapSelection.level.plannedLessonTitles.map((item) => (
                      <li key={item.id} className="roadmap-planned-item">
                        <span className="roadmap-planned-id">{item.id}</span>
                        <span className="roadmap-planned-title">{item.title}</span>
                      </li>
                    ))}
                  </ol>
                </section>
              ) : (
                <section className="roadmap-card">
                  <div className="roadmap-card-badges">
                    <span className="meta-pill meta-pill-level">
                      <Trophy size={13} /> Recommended after Level{' '}
                      {roadmapSelection.capstone.recommendedAfterLevel}
                    </span>
                    <span className="stage4-pill stage4-pill-lg">
                      <Lock size={12} /> Stage 4 Capstone
                    </span>
                  </div>
                  <h1>{roadmapSelection.capstone.title}</h1>
                  <p className="roadmap-lead">{roadmapSelection.capstone.summary}</p>

                  <h2 className="roadmap-subhead">Required Technique Checklist</h2>
                  <ul className="roadmap-checklist">
                    {roadmapSelection.capstone.checklist.map((item) => (
                      <li key={item}>
                        <CheckSquare size={16} strokeWidth={2.1} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>
          ) : loadingLesson ? (
            <div className="stage-status-card">
              <Loader2 size={24} className="spin" />
              <h2>Loading Lesson {currentLessonId}...</h2>
              <p>Preparing starter code, worked example, and hosted practice page.</p>
            </div>
          ) : lessonError || !currentLesson ? (
            <div className="stage-status-card is-error">
              <AlertCircle size={26} />
              <h2>Unable to open lesson</h2>
              <p>{lessonError ?? 'No interactive lesson is currently available.'}</p>
              {resumeLessonId && (
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => handleSelectLesson(resumeLessonId)}
                >
                  Open Lesson {resumeLessonId}
                </button>
              )}
            </div>
          ) : (
            <LessonContent
              lesson={currentLesson}
              levelMeta={currentLevelMeta}
              practicePages={curriculum.practicePages}
              lessonProgress={progress.lessons[currentLesson.id]}
              code={editorCode}
              cliArgs={cliArgs}
              prevLesson={prevLesson}
              nextLesson={nextLesson}
              isLastLessonInLevel={isLastLessonInLevel}
              levelQuizAvailable={curriculum.availableQuizLevels.includes(currentLesson.level)}
              levelQuizPassed={Boolean(progress.quizScores[currentLesson.level]?.passed)}
              onCodeChange={handleCodeChange}
              onCliArgsChange={handleCliArgsChange}
              onResetCode={handleResetCode}
              onRunPassed={handleRunPassed}
              onSolutionViewed={handleSolutionViewed}
              onCopySolutionToEditor={handleCopySolutionToEditor}
              onNavigateLesson={handleSelectLesson}
              onOpenLevelQuiz={(lvl) => setActiveQuizLevel(lvl)}
            />
          )}
        </main>
      </div>

      {curriculum && (
        <ReferencePanel
          isOpen={isReferenceOpen}
          entries={curriculum.referenceEntries}
          progress={progress}
          lessonOrderMap={lessonOrderMap}
          currentLessonId={currentLessonId}
          availableLessonIds={curriculum.availableLessonIds}
          onClose={() => setIsReferenceOpen(false)}
          onJumpToLesson={(id) => {
            handleSelectLesson(id);
            if (typeof window !== 'undefined' && window.innerWidth < 1200) {
              setIsReferenceOpen(false);
            }
          }}
        />
      )}

      {curriculum && (
        <LevelQuizModal
          level={activeQuizLevel}
          availableLessonIds={curriculum.availableLessonIds}
          onClose={() => setActiveQuizLevel(null)}
          onQuizSubmitted={handleQuizSubmitted}
          onJumpToLesson={handleSelectLesson}
        />
      )}
    </div>
  );
}
