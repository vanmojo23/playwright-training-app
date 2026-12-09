import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  KeyRound,
  Lightbulb,
  Sparkles,
} from 'lucide-react';
import type {
  ExerciseType,
  LevelMeta,
  PracticePageMeta,
  PublicLesson,
} from '../../../shared/types.ts';
import type { LessonProgressEntry } from '../state/progress.ts';
import { ExerciseWorkspace, InlineText } from './ExerciseWorkspace.tsx';

const EXERCISE_TYPE_LABELS: Record<ExerciseType, string> = {
  'edit-and-run': 'Edit and run',
  'fill-in-the-blank': 'Fill in the blank',
  'fix-the-broken-test': 'Fix the broken test',
  'predict-then-run': 'Predict, then run',
  'build-from-scratch': 'Build from scratch',
};

interface LessonContentProps {
  lesson: PublicLesson;
  levelMeta: LevelMeta | undefined;
  practicePages: PracticePageMeta[];
  lessonProgress: LessonProgressEntry | undefined;
  code: string;
  cliArgs: string;
  prevLesson: { id: string; title: string } | null;
  nextLesson: { id: string; title: string } | null;
  isLastLessonInLevel: boolean;
  levelQuizAvailable: boolean;
  levelQuizPassed: boolean;
  onCodeChange: (nextCode: string) => void;
  onCliArgsChange: (nextArgs: string) => void;
  onResetCode: () => void;
  onRunPassed: (lessonId: string) => void;
  onSolutionViewed: (lessonId: string) => void;
  onCopySolutionToEditor: (solutionCode: string) => void;
  onNavigateLesson: (lessonId: string) => void;
  onOpenLevelQuiz: (level: number) => void;
}

export function LessonContent({
  lesson,
  levelMeta,
  practicePages,
  lessonProgress,
  code,
  cliArgs,
  prevLesson,
  nextLesson,
  isLastLessonInLevel,
  levelQuizAvailable,
  levelQuizPassed,
  onCodeChange,
  onCliArgsChange,
  onResetCode,
  onRunPassed,
  onSolutionViewed,
  onCopySolutionToEditor,
  onNavigateLesson,
  onOpenLevelQuiz,
}: LessonContentProps) {
  const [hintOpen, setHintOpen] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [copiedExample, setCopiedExample] = useState(false);
  const [copiedSolution, setCopiedSolution] = useState(false);
  const [appliedSolution, setAppliedSolution] = useState(false);

  // Always collapse hint and solution by default when moving to a lesson.
  useEffect(() => {
    setHintOpen(false);
    setSolutionOpen(false);
    setCopiedExample(false);
    setCopiedSolution(false);
    setAppliedSolution(false);
  }, [lesson.id]);

  const handleToggleSolution = () => {
    if (!solutionOpen) {
      setSolutionOpen(true);
      onSolutionViewed(lesson.id);
    } else {
      setSolutionOpen(false);
    }
  };

  const handleCopyText = async (text: string, which: 'example' | 'solution') => {
    try {
      await navigator.clipboard.writeText(text);
      if (which === 'example') {
        setCopiedExample(true);
        window.setTimeout(() => setCopiedExample(false), 1500);
      } else {
        setCopiedSolution(true);
        window.setTimeout(() => setCopiedSolution(false), 1500);
      }
    } catch {
      // Ignore clipboard unavailability.
    }
  };

  const handleApplySolution = () => {
    onSolutionViewed(lesson.id);
    onCopySolutionToEditor(lesson.solution);
    setAppliedSolution(true);
    window.setTimeout(() => setAppliedSolution(false), 1800);
  };

  const isCompleted = Boolean(lessonProgress?.completed);
  const isSolutionAssisted = Boolean(
    lessonProgress?.completed && lessonProgress.completedWithSolution
  );
  const isIndependentPass = isCompleted && !isSolutionAssisted;

  const workedLines = lesson.workedExample.code.trimEnd().split('\n');
  const solutionLines = lesson.solution.trimEnd().split('\n');

  return (
    <article className="lesson-canvas">
      <header className="lesson-header">
        <div className="lesson-header-top">
          <div className="lesson-meta-pills">
            <span className="meta-pill meta-pill-level">
              Level {lesson.level}
              {levelMeta ? ` · ${levelMeta.title}` : ''}
            </span>
            <span className="meta-pill meta-pill-type">
              {EXERCISE_TYPE_LABELS[lesson.exerciseType]}
            </span>
            <span className="meta-pill meta-pill-time">
              <Clock size={12} strokeWidth={2.2} />
              ~{lesson.estimatedMinutes} min
            </span>
            {isIndependentPass && (
              <span className="meta-pill meta-pill-passed">
                <CheckCircle2 size={13} strokeWidth={2.3} />
                Completed
              </span>
            )}
            {isSolutionAssisted && (
              <span className="meta-pill meta-pill-solution">
                <KeyRound size={12} strokeWidth={2.3} />
                Completed with solution
              </span>
            )}
          </div>

          <div className="lesson-nav-buttons">
            <button
              type="button"
              className="lesson-nav-btn"
              disabled={!prevLesson}
              onClick={() => prevLesson && onNavigateLesson(prevLesson.id)}
              title={prevLesson ? `Previous: ${prevLesson.id} ${prevLesson.title}` : 'First available lesson'}
            >
              <ArrowLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="lesson-nav-btn"
              disabled={!nextLesson}
              onClick={() => nextLesson && onNavigateLesson(nextLesson.id)}
              title={nextLesson ? `Next: ${nextLesson.id} ${nextLesson.title}` : 'Last available lesson'}
            >
              <span>Next</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        <h1 className="lesson-title">
          <span className="lesson-title-id">{lesson.id}</span>{' '}
          <span>{lesson.title}</span>
        </h1>
      </header>

      {/* Step 1 — Concept & Common Mistake */}
      <section className="lesson-step" aria-labelledby="step-concept-heading">
        <div className="step-eyebrow">
          <span className="step-num">Step 1</span>
          <h2 id="step-concept-heading">Concept</h2>
        </div>

        <div className="concept-card">
          <p className="concept-prose">
            <InlineText text={lesson.concept} />
          </p>

          <div className="common-mistake-callout" role="note" aria-label="Common mistake">
            <div className="common-mistake-header">
              <AlertTriangle size={16} strokeWidth={2.2} />
              <span>Common Mistake</span>
            </div>
            <h3 className="common-mistake-title">
              <InlineText text={lesson.commonMistake.title} />
            </h3>
            <p className="common-mistake-detail">
              <InlineText text={lesson.commonMistake.detail} />
            </p>
          </div>
        </div>
      </section>

      {/* Step 2 — Worked Example */}
      <section className="lesson-step" aria-labelledby="step-example-heading">
        <div className="step-eyebrow">
          <span className="step-num">Step 2</span>
          <h2 id="step-example-heading">Worked Example</h2>
        </div>

        <div className="worked-example-card">
          <div className="code-block-header">
            <div className="code-block-filename">
              <Code2 size={14} strokeWidth={2.1} />
              <span>{lesson.workedExample.filename}</span>
            </div>
            <button
              type="button"
              className="code-copy-btn"
              onClick={() => void handleCopyText(lesson.workedExample.code, 'example')}
            >
              {copiedExample ? <Check size={13} /> : <Copy size={13} />}
              <span>{copiedExample ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <pre className="dark-code-block">
            <code>
              {workedLines.map((line, i) => (
                <span key={i} className="code-line">
                  <span className="code-line-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="code-line-text">{line || ' '}</span>
                </span>
              ))}
            </code>
          </pre>

          {lesson.workedExample.lineNotes.length > 0 && (
            <div className="line-notes-section">
              <h3 className="line-notes-heading">Line-by-line explanation</h3>
              <div className="line-notes-table" role="list">
                {lesson.workedExample.lineNotes.map((note, idx) => (
                  <div key={idx} className="line-note-row" role="listitem">
                    <code className="line-note-code">{note.code}</code>
                    <p className="line-note-exp">
                      <InlineText text={note.explanation} />
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Steps 3 & 4 — Interactive Try It Workspace & Automatic Check */}
      <section className="lesson-step lesson-step-workspace" aria-labelledby="step-tryit-heading">
        <div className="step-eyebrow">
          <span className="step-num">Steps 3 &amp; 4</span>
          <h2 id="step-tryit-heading">Try It &amp; Automatic Check</h2>
        </div>

        <ExerciseWorkspace
          lesson={lesson}
          practicePages={practicePages}
          code={code}
          cliArgs={cliArgs}
          onCodeChange={onCodeChange}
          onCliArgsChange={onCliArgsChange}
          onResetCode={onResetCode}
          onRunPassed={onRunPassed}
        />
      </section>

      {/* Step 5 — Hint, then Solution */}
      <section className="lesson-step" aria-labelledby="step-help-heading">
        <div className="step-eyebrow">
          <span className="step-num">Step 5</span>
          <h2 id="step-help-heading">Hint &amp; Solution</h2>
        </div>

        <div className="help-card">
          <div className="help-controls">
            <button
              type="button"
              className={`help-toggle-btn help-hint-btn ${hintOpen ? 'is-open' : ''}`}
              onClick={() => setHintOpen((open) => !open)}
              aria-expanded={hintOpen}
            >
              <Lightbulb size={15} strokeWidth={2.2} />
              <span>{hintOpen ? 'Hide Hint' : 'Show Hint'}</span>
            </button>

            <button
              type="button"
              className={`help-toggle-btn help-solution-btn ${solutionOpen ? 'is-open' : ''}`}
              onClick={handleToggleSolution}
              aria-expanded={solutionOpen}
            >
              <KeyRound size={15} strokeWidth={2.2} />
              <span>{solutionOpen ? 'Hide Solution' : 'Show Solution'}</span>
            </button>

            <span className="help-policy-note">
              {isIndependentPass
                ? 'You already completed this lesson independently.'
                : "Viewing the solution marks this lesson as 'Completed with solution'."}
            </span>
          </div>

          {hintOpen && (
            <div className="hint-reveal-box">
              <div className="hint-reveal-label">
                <Lightbulb size={14} strokeWidth={2.3} />
                <span>Hint</span>
              </div>
              <p>
                <InlineText text={lesson.hint} />
              </p>
            </div>
          )}

          {solutionOpen && (
            <div className="solution-reveal-box">
              <div className="code-block-header">
                <div className="code-block-filename">
                  <KeyRound size={14} strokeWidth={2.1} />
                  <span>Solution · {lesson.filename}</span>
                </div>
                <div className="solution-code-actions">
                  <button
                    type="button"
                    className="code-copy-btn solution-apply-btn"
                    onClick={handleApplySolution}
                  >
                    {appliedSolution ? <Check size={13} /> : <Sparkles size={13} />}
                    <span>{appliedSolution ? 'Loaded into Editor' : 'Copy Solution to Editor'}</span>
                  </button>
                  <button
                    type="button"
                    className="code-copy-btn"
                    onClick={() => void handleCopyText(lesson.solution, 'solution')}
                  >
                    {copiedSolution ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedSolution ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

              <pre className="dark-code-block">
                <code>
                  {solutionLines.map((line, i) => (
                    <span key={i} className="code-line">
                      <span className="code-line-num" aria-hidden="true">
                        {i + 1}
                      </span>
                      <span className="code-line-text">{line || ' '}</span>
                    </span>
                  ))}
                </code>
              </pre>

              <div className="why-solution-box">
                <h3>Why this works</h3>
                <p>
                  <InlineText text={lesson.whySolutionWorks} />
                </p>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Step 6 — Quick Recap */}
      <section className="lesson-step" aria-labelledby="step-recap-heading">
        <div className="step-eyebrow">
          <span className="step-num">Step 6</span>
          <h2 id="step-recap-heading">Quick Recap</h2>
        </div>

        <div className="recap-card">
          <ul className="recap-list">
            {lesson.recap.map((point, idx) => (
              <li key={idx}>
                <CheckCircle2 size={16} strokeWidth={2.2} className="recap-bullet-icon" />
                <span>
                  <InlineText text={point} />
                </span>
              </li>
            ))}
          </ul>

          <div className="recap-footer">
            {isLastLessonInLevel && levelQuizAvailable ? (
              <>
                <button
                  type="button"
                  className="btn-primary recap-cta-btn"
                  onClick={() => onOpenLevelQuiz(lesson.level)}
                >
                  <Award size={16} strokeWidth={2.2} />
                  <span>
                    {levelQuizPassed
                      ? `Review Level ${lesson.level} Check (5 Questions)`
                      : `Take Level ${lesson.level} Check (5 Questions)`}
                  </span>
                </button>
                {nextLesson && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => onNavigateLesson(nextLesson.id)}
                  >
                    <span>
                      Next: {nextLesson.id} {nextLesson.title}
                    </span>
                    <ArrowRight size={15} />
                  </button>
                )}
              </>
            ) : nextLesson ? (
              <button
                type="button"
                className="btn-primary recap-cta-btn"
                onClick={() => onNavigateLesson(nextLesson.id)}
              >
                <span>
                  Next Lesson: {nextLesson.id} {nextLesson.title}
                </span>
                <ArrowRight size={16} />
              </button>
            ) : levelQuizAvailable ? (
              <button
                type="button"
                className="btn-primary recap-cta-btn"
                onClick={() => onOpenLevelQuiz(lesson.level)}
              >
                <Award size={16} strokeWidth={2.2} />
                <span>Take Level {lesson.level} Check (5 Questions)</span>
              </button>
            ) : (
              <span className="recap-end-note">
                You&apos;ve reached the end of currently loaded lessons.
              </span>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}
