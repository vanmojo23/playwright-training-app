import { useEffect, useState } from 'react';
import {
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  KeyRound,
  Lock,
  Trophy,
  X,
} from 'lucide-react';
import type { CapstoneMeta, CurriculumOverview, LevelMeta } from '../../../shared/types.ts';
import {
  getCompletedMvpCount,
  getLevelCompletionStats,
  type TrainingProgress,
} from '../state/progress.ts';

export type RoadmapSelection =
  | { kind: 'level'; level: LevelMeta }
  | { kind: 'capstone'; capstone: CapstoneMeta }
  | null;

interface LevelMapSidebarProps {
  curriculum: CurriculumOverview;
  progress: TrainingProgress;
  currentLessonId: string | null;
  roadmapSelection: RoadmapSelection;
  isOpen: boolean;
  onSelectLesson: (lessonId: string) => void;
  onSelectRoadmap: (selection: NonNullable<RoadmapSelection>) => void;
  onOpenQuiz: (level: number) => void;
  onClose: () => void;
}

export function LevelMapSidebar({
  curriculum,
  progress,
  currentLessonId,
  roadmapSelection,
  isOpen,
  onSelectLesson,
  onSelectRoadmap,
  onOpenQuiz,
  onClose,
}: LevelMapSidebarProps) {
  const availableLessonSet = new Set(curriculum.availableLessonIds);
  const availableQuizSet = new Set(curriculum.availableQuizLevels);
  const { completed: completedMvp, total: totalMvp } = getCompletedMvpCount(progress, curriculum);
  const mvpPercent = totalMvp > 0 ? Math.round((completedMvp / totalMvp) * 100) : 0;

  const [expandedLevels, setExpandedLevels] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    for (const lvl of curriculum.levels) {
      initial[lvl.level] = lvl.level === 0;
    }
    return initial;
  });

  const [expandedCapstones, setExpandedCapstones] = useState<Record<string, boolean>>({});

  // Automatically expand the level that holds the active lesson.
  useEffect(() => {
    if (!currentLessonId) return;
    const owner = curriculum.levels.find((lvl) =>
      lvl.plannedLessonTitles.some((item) => item.id === currentLessonId)
    );
    if (owner) {
      setExpandedLevels((prev) => (prev[owner.level] ? prev : { ...prev, [owner.level]: true }));
    }
  }, [currentLessonId, curriculum.levels]);

  const toggleLevel = (levelNum: number) => {
    setExpandedLevels((prev) => ({ ...prev, [levelNum]: !prev[levelNum] }));
  };

  const toggleCapstone = (capstoneId: string) => {
    setExpandedCapstones((prev) => ({ ...prev, [capstoneId]: !prev[capstoneId] }));
  };

  const mvpLevels = curriculum.levels.filter((lvl) => lvl.availableInMvp);
  const stage4Levels = curriculum.levels.filter((lvl) => !lvl.availableInMvp);

  return (
    <>
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        className={`curriculum-sidebar ${isOpen ? 'is-open' : 'is-collapsed'}`}
        aria-label="Curriculum level map"
      >
        <div className="sidebar-header">
          <div className="sidebar-header-top">
            <div>
              <h2 className="sidebar-heading">Curriculum Map</h2>
              <p className="sidebar-sub">17 Levels · 106 Lessons · 3 Capstones</p>
            </div>
            <button
              type="button"
              className="sidebar-mobile-close"
              onClick={onClose}
              aria-label="Close curriculum sidebar"
            >
              <X size={18} />
            </button>
          </div>
          <div className="sidebar-progress-box">
            <div className="sidebar-progress-meta">
              <span>MVP Track (Levels 0–4)</span>
              <strong>
                {completedMvp}/{totalMvp}
              </strong>
            </div>
            <div className="sidebar-progress-track">
              <div className="sidebar-progress-fill" style={{ width: `${mvpPercent}%` }} />
            </div>
          </div>
        </div>

        <nav className="sidebar-scroll" aria-label="Course levels">
          <div className="sidebar-section-label">MVP Foundation · Levels 0–4</div>

          {mvpLevels.map((lvl) => {
            const isExpanded = Boolean(expandedLevels[lvl.level]);
            const stats = getLevelCompletionStats(progress, lvl);
            const quizScore = progress.quizScores[lvl.level];
            const quizAvailable = availableQuizSet.has(lvl.level);
            const levelComplete = stats.allLessonsComplete && stats.quizPassed;

            return (
              <div key={lvl.level} className={`level-group ${levelComplete ? 'is-complete' : ''}`}>
                <button
                  type="button"
                  className="level-header-btn"
                  onClick={() => toggleLevel(lvl.level)}
                  aria-expanded={isExpanded}
                >
                  <span className="level-chevron" aria-hidden="true">
                    {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </span>
                  <span className="level-header-text">
                    <span className="level-kicker">
                      Level {lvl.level}
                      {levelComplete && <span className="level-complete-tag">Complete</span>}
                    </span>
                    <span className="level-name">{lvl.title}</span>
                  </span>
                  <span className="level-fraction" aria-label={`${stats.completed} of ${stats.total} lessons complete`}>
                    {stats.completed}/{stats.total}
                  </span>
                </button>

                {isExpanded && (
                  <div className="level-body">
                    <p className="level-goal-hint">{lvl.outcome}</p>
                    <ul className="lesson-list">
                      {lvl.plannedLessonTitles.map((item) => {
                        const isAvailable = availableLessonSet.has(item.id);
                        const isActive = !roadmapSelection && currentLessonId === item.id;
                        const entry = progress.lessons[item.id];
                        const isCompleted = Boolean(entry?.completed);
                        const isSolutionAssisted = Boolean(entry?.completed && entry.completedWithSolution);

                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              className={`lesson-item-btn ${isActive ? 'is-active' : ''} ${
                                !isAvailable ? 'is-unavailable' : ''
                              }`}
                              onClick={() => {
                                if (isAvailable) {
                                  onSelectLesson(item.id);
                                }
                              }}
                              disabled={!isAvailable}
                              aria-current={isActive ? 'page' : undefined}
                              title={
                                !isAvailable
                                  ? 'Lesson content loads in Stage 3'
                                  : isSolutionAssisted
                                    ? 'Completed with solution'
                                    : isCompleted
                                      ? 'Completed independently'
                                      : `${item.id} ${item.title}`
                              }
                            >
                              <span className="lesson-status-icon" aria-hidden="true">
                                {isSolutionAssisted ? (
                                  <span
                                    className="status-solution-icon"
                                    title="Completed with solution"
                                  >
                                    <KeyRound size={12} strokeWidth={2.4} />
                                  </span>
                                ) : isCompleted ? (
                                  <CheckCircle2
                                    size={16}
                                    strokeWidth={2.3}
                                    className="status-passed-icon"
                                  />
                                ) : (
                                  <Circle size={15} strokeWidth={1.8} className="status-empty-icon" />
                                )}
                              </span>
                              <span className="lesson-item-id">{item.id}</span>
                              <span className="lesson-item-title">{item.title}</span>
                              {!isAvailable && <span className="lesson-soon-pill">Soon</span>}
                            </button>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="level-quiz-row">
                      <button
                        type="button"
                        className={`level-quiz-btn ${
                          quizScore?.passed
                            ? 'is-passed'
                            : stats.allLessonsComplete && quizAvailable
                              ? 'is-ready'
                              : ''
                        }`}
                        disabled={!quizAvailable}
                        onClick={() => onOpenQuiz(lvl.level)}
                        title={
                          !quizAvailable
                            ? 'Level Check quiz will unlock when Stage 3 lessons are loaded'
                            : `Take the 5-question Level ${lvl.level} check (4/5 to complete level)`
                        }
                      >
                        <Award size={14} strokeWidth={2.2} />
                        {quizScore?.passed ? (
                          <span>
                            Passed {quizScore.bestScore}/{quizScore.total}
                          </span>
                        ) : quizScore ? (
                          <span>
                            Level Check · Best {quizScore.bestScore}/{quizScore.total}
                          </span>
                        ) : stats.allLessonsComplete && quizAvailable ? (
                          <span>Ready · Level Check (5Q)</span>
                        ) : (
                          <span>Level Check (5Q)</span>
                        )}
                        {!quizAvailable && <span className="quiz-pending-tag">Stage 3</span>}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="sidebar-section-label sidebar-section-roadmap">
            Advanced Track · Levels 5–16 (Stage 4)
          </div>

          {stage4Levels.map((lvl) => {
            const isExpanded = Boolean(expandedLevels[lvl.level]);
            const isSelected =
              roadmapSelection?.kind === 'level' && roadmapSelection.level.level === lvl.level;

            return (
              <div
                key={lvl.level}
                className={`level-group is-roadmap ${isSelected ? 'is-roadmap-selected' : ''}`}
              >
                <button
                  type="button"
                  className="level-header-btn"
                  onClick={() => toggleLevel(lvl.level)}
                  aria-expanded={isExpanded}
                >
                  <span className="level-chevron" aria-hidden="true">
                    {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </span>
                  <span className="level-header-text">
                    <span className="level-kicker">
                      Level {lvl.level}
                      <span className="stage4-pill">Stage 4</span>
                    </span>
                    <span className="level-name">{lvl.title}</span>
                  </span>
                  <span className="level-fraction">{lvl.totalLessons}L</span>
                </button>

                {isExpanded && (
                  <div className="level-body roadmap-body">
                    <p className="level-goal-hint">{lvl.goal}</p>
                    <p className="roadmap-outcome-line">
                      <strong>Outcome:</strong> {lvl.outcome}
                    </p>
                    <ul className="roadmap-lesson-list">
                      {lvl.plannedLessonTitles.map((item) => (
                        <li key={item.id}>
                          <button
                            type="button"
                            className="roadmap-lesson-btn"
                            onClick={() => onSelectRoadmap({ kind: 'level', level: lvl })}
                          >
                            <Lock size={12} className="roadmap-lock-icon" aria-hidden="true" />
                            <span className="lesson-item-id">{item.id}</span>
                            <span className="lesson-item-title">{item.title}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            );
          })}

          <div className="sidebar-section-label sidebar-section-roadmap">
            Capstone Projects (Stage 4)
          </div>

          {curriculum.capstones.map((cap) => {
            const isExpanded = Boolean(expandedCapstones[cap.id]);
            const isSelected =
              roadmapSelection?.kind === 'capstone' && roadmapSelection.capstone.id === cap.id;

            return (
              <div
                key={cap.id}
                className={`level-group is-roadmap ${isSelected ? 'is-roadmap-selected' : ''}`}
              >
                <button
                  type="button"
                  className="level-header-btn"
                  onClick={() => toggleCapstone(cap.id)}
                  aria-expanded={isExpanded}
                >
                  <span className="level-chevron" aria-hidden="true">
                    {isExpanded ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
                  </span>
                  <span className="level-header-text">
                    <span className="level-kicker">
                      <Trophy size={11} strokeWidth={2.2} aria-hidden="true" /> After Level{' '}
                      {cap.recommendedAfterLevel}
                      <span className="stage4-pill">Stage 4</span>
                    </span>
                    <span className="level-name">{cap.title}</span>
                  </span>
                </button>

                {isExpanded && (
                  <div className="level-body roadmap-body">
                    <p className="level-goal-hint">{cap.summary}</p>
                    <ul className="capstone-mini-checklist">
                      {cap.checklist.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className="roadmap-preview-btn"
                      onClick={() => onSelectRoadmap({ kind: 'capstone', capstone: cap })}
                    >
                      View Capstone Checklist
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </nav>
      </aside>
    </>
  );
}
