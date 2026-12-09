import { BookOpen, PanelLeft, PlayCircle } from 'lucide-react';
import type { PublicLesson } from '../../../shared/types.ts';

interface TopNavProps {
  currentLesson: PublicLesson | null;
  roadmapTitle: string | null;
  completedMvpCount: number;
  totalMvpCount: number;
  resumeLessonId: string | null;
  unlockedReferenceCount: number;
  isSidebarOpen: boolean;
  isReferenceOpen: boolean;
  onToggleSidebar: () => void;
  onToggleReference: () => void;
  onResume: () => void;
  onGoHome: () => void;
}

export function TopNav({
  currentLesson,
  roadmapTitle,
  completedMvpCount,
  totalMvpCount,
  resumeLessonId,
  unlockedReferenceCount,
  isSidebarOpen,
  isReferenceOpen,
  onToggleSidebar,
  onToggleReference,
  onResume,
  onGoHome,
}: TopNavProps) {
  const pct = totalMvpCount > 0 ? Math.round((completedMvpCount / totalMvpCount) * 100) : 0;

  return (
    <header className="top-nav">
      <div className="top-nav-left">
        <button
          type="button"
          className="nav-icon-btn sidebar-toggle-btn"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Hide curriculum sidebar' : 'Show curriculum sidebar'}
          aria-expanded={isSidebarOpen}
          title={isSidebarOpen ? 'Hide curriculum' : 'Show curriculum'}
        >
          <PanelLeft size={18} strokeWidth={2} />
          <span className="sidebar-toggle-label">Curriculum</span>
        </button>

        <button
          type="button"
          className="brand-btn"
          onClick={onGoHome}
          aria-label="Playwright Practice Lab home"
        >
          <span className="brand-mark" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="7" fill="#0d9488" />
              <path
                d="M9 11.5L13.5 16L9 20.5M15.5 20.5H23"
                stroke="#ffffff"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="brand-title">Playwright Practice Lab</span>
        </button>
      </div>

      <div className="top-nav-center" aria-label="Current location">
        {roadmapTitle ? (
          <div className="breadcrumb">
            <span className="breadcrumb-level">Stage 4 Roadmap</span>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-title">{roadmapTitle}</span>
          </div>
        ) : currentLesson ? (
          <div className="breadcrumb">
            <span className="breadcrumb-level">Level {currentLesson.level}</span>
            <span className="breadcrumb-sep" aria-hidden="true">/</span>
            <span className="breadcrumb-id">{currentLesson.id}</span>
            <span className="breadcrumb-title">{currentLesson.title}</span>
          </div>
        ) : (
          <div className="breadcrumb">
            <span className="breadcrumb-title">Interactive Playwright Curriculum</span>
          </div>
        )}
      </div>

      <div className="top-nav-right">
        <div
          className="progress-pill"
          title={`${completedMvpCount} of ${totalMvpCount} MVP lessons completed (${pct}%)`}
        >
          <span className="progress-pill-text">
            <strong>{completedMvpCount}</strong> / {totalMvpCount} MVP Lessons
          </span>
          <span className="progress-pill-track" aria-hidden="true">
            <span className="progress-pill-fill" style={{ width: `${pct}%` }} />
          </span>
        </div>

        <button
          type="button"
          className="nav-action-btn"
          onClick={onResume}
          disabled={!resumeLessonId}
          title={resumeLessonId ? `Jump to Lesson ${resumeLessonId}` : 'No available lesson to resume'}
        >
          <PlayCircle size={15} strokeWidth={2.1} />
          <span>Resume</span>
        </button>

        <button
          type="button"
          className={`nav-action-btn nav-reference-btn ${isReferenceOpen ? 'is-active' : ''}`}
          onClick={onToggleReference}
          aria-expanded={isReferenceOpen}
          aria-controls="reference-panel-drawer"
        >
          <BookOpen size={15} strokeWidth={2.1} />
          <span>Reference</span>
          <span className="nav-count-badge">{unlockedReferenceCount}</span>
        </button>
      </div>
    </header>
  );
}
