import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import type { PublicLevelQuiz, QuizResult } from '../../../shared/types.ts';
import { fetchQuiz, submitQuiz } from '../api/client.ts';
import { InlineText } from './ExerciseWorkspace.tsx';

interface LevelQuizModalProps {
  level: number | null;
  availableLessonIds: string[];
  onClose: () => void;
  onQuizSubmitted: (result: QuizResult) => void;
  onJumpToLesson: (lessonId: string) => void;
}

export function LevelQuizModal({
  level,
  availableLessonIds,
  onClose,
  onQuizSubmitted,
  onJumpToLesson,
}: LevelQuizModalProps) {
  const [quiz, setQuiz] = useState<PublicLevelQuiz | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);

  const availableSet = new Set(availableLessonIds);

  useEffect(() => {
    if (level === null) {
      setQuiz(null);
      setAnswers({});
      setResult(null);
      setLoadError(null);
      setSubmitError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    setSubmitError(null);
    setAnswers({});
    setResult(null);

    fetchQuiz(level)
      .then((data) => {
        if (!cancelled) {
          setQuiz(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Failed to load level quiz.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [level]);

  useEffect(() => {
    if (level === null) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [level, onClose]);

  if (level === null) return null;

  const totalQuestions = quiz?.questions.length ?? 0;
  const answeredCount = quiz
    ? quiz.questions.filter((q) => Boolean(answers[q.id])).length
    : 0;
  const canSubmit = Boolean(quiz && !result && !submitting && answeredCount === totalQuestions);

  const handleSelectOption = (questionId: string, optionId: string) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
  };

  const handleSubmit = async () => {
    if (!quiz || !canSubmit) return;
    setSubmitting(true);
    setSubmitError(null);
    try {
      const graded = await submitQuiz(quiz.level, { answers });
      setResult(graded);
      onQuizSubmitted(graded);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : 'Could not submit answers.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setSubmitError(null);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="level-quiz-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="quiz-modal">
        <div className="quiz-modal-header">
          <div className="quiz-modal-title-group">
            <span className="quiz-badge">
              <Award size={14} strokeWidth={2.2} />
              Level {level} Check
            </span>
            <h2 id="level-quiz-title">
              {quiz ? quiz.title : `Level ${level} Common Mistakes Check`}
            </h2>
            <p className="quiz-subtitle">
              Drawn from this level&apos;s Common Mistake notes. Score at least{' '}
              <strong>{quiz?.passingScore ?? 4} / {totalQuestions || 5}</strong> to complete the level.
            </p>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close level check modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="quiz-modal-body">
          {loading ? (
            <div className="quiz-state-box">
              <Loader2 size={22} className="spin" />
              <span>Loading Level {level} questions...</span>
            </div>
          ) : loadError ? (
            <div className="quiz-state-box is-error">
              <AlertCircle size={20} />
              <span>{loadError}</span>
            </div>
          ) : quiz ? (
            <>
              {result && (
                <div className={`quiz-result-banner ${result.passed ? 'is-passed' : 'is-failed'}`}>
                  {result.passed ? (
                    <CheckCircle2 size={22} strokeWidth={2.2} />
                  ) : (
                    <XCircle size={22} strokeWidth={2.2} />
                  )}
                  <div>
                    <strong>
                      {result.score} / {result.total} —{' '}
                      {result.passed
                        ? 'Level Complete!'
                        : `Need ${quiz.passingScore}/${result.total} to complete level`}
                    </strong>
                    <p>
                      {result.passed
                        ? 'Great work avoiding the common Playwright pitfalls in this level.'
                        : 'Review the explanations below, jump back to any lesson if needed, and retake the check.'}
                    </p>
                  </div>
                </div>
              )}

              {submitError && (
                <div className="quiz-inline-error">
                  <AlertCircle size={16} />
                  <span>{submitError}</span>
                </div>
              )}

              <ol className="quiz-question-list">
                {quiz.questions.map((question, index) => {
                  const detail = result?.details.find((d) => d.questionId === question.id);
                  const selected = answers[question.id];
                  const canReview = availableSet.has(question.sourceLessonId);

                  return (
                    <li
                      key={question.id}
                      className={`quiz-question-card ${
                        detail ? (detail.correct ? 'is-correct' : 'is-incorrect') : ''
                      }`}
                    >
                      <div className="quiz-q-header">
                        <span className="quiz-q-num">Question {index + 1}</span>
                        {detail && (
                          <span
                            className={`quiz-q-verdict ${detail.correct ? 'is-correct' : 'is-incorrect'}`}
                          >
                            {detail.correct ? 'Correct' : 'Incorrect'}
                          </span>
                        )}
                      </div>

                      <p className="quiz-q-prompt">
                        <InlineText text={question.prompt} />
                      </p>

                      {question.codeSnippet && (
                        <pre className="quiz-code-snippet">
                          <code>{question.codeSnippet}</code>
                        </pre>
                      )}

                      <div className="quiz-options" role="radiogroup" aria-label={`Question ${index + 1}`}>
                        {question.options.map((opt) => {
                          const isSelected = selected === opt.id;
                          const isCorrectOption = detail?.correctOptionId === opt.id;
                          const isWrongSelection = Boolean(detail && isSelected && !detail.correct);

                          return (
                            <label
                              key={opt.id}
                              className={`quiz-option ${isSelected ? 'is-selected' : ''} ${
                                detail && isCorrectOption ? 'is-answer-correct' : ''
                              } ${isWrongSelection ? 'is-answer-wrong' : ''}`}
                            >
                              <input
                                type="radio"
                                name={`quiz-${question.id}`}
                                value={opt.id}
                                checked={isSelected}
                                disabled={Boolean(result)}
                                onChange={() => handleSelectOption(question.id, opt.id)}
                              />
                              <span className="quiz-option-text">
                                <InlineText text={opt.label} />
                              </span>
                            </label>
                          );
                        })}
                      </div>

                      {detail && (
                        <div className="quiz-explanation">
                          <p>
                            <InlineText text={detail.explanation} />
                          </p>
                          {canReview && (
                            <button
                              type="button"
                              className="quiz-source-link"
                              onClick={() => {
                                onClose();
                                onJumpToLesson(detail.sourceLessonId);
                              }}
                            >
                              Review Lesson {detail.sourceLessonId}
                              <ArrowRight size={13} />
                            </button>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </>
          ) : null}
        </div>

        <div className="quiz-modal-footer">
          {!result ? (
            <>
              <span className="quiz-progress-note">
                {answeredCount} of {totalQuestions} answered
              </span>
              <div className="quiz-footer-actions">
                <button type="button" className="btn-secondary" onClick={onClose}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  disabled={!canSubmit}
                  onClick={handleSubmit}
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="spin" />
                      Grading...
                    </>
                  ) : (
                    'Submit Answers'
                  )}
                </button>
              </div>
            </>
          ) : (
            <>
              <button type="button" className="btn-secondary" onClick={handleRetake}>
                <RotateCcw size={14} />
                Retake Quiz
              </button>
              <button type="button" className="btn-primary" onClick={onClose}>
                Done
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
