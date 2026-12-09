import { Component, Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Editor from '@monaco-editor/react';
import type * as Monaco from 'monaco-editor';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  HelpCircle,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  Target,
  Terminal,
  XCircle,
} from 'lucide-react';
import type {
  PracticePageId,
  PracticePageMeta,
  PublicLesson,
  RunResponse,
} from '../../../shared/types.ts';
import { resetPracticeState, runExercise } from '../api/client.ts';
import { PROGRESS_STORAGE_KEY } from '../state/progress.ts';

/**
 * Renders inline `code` and **bold** spans safely without dangerouslySetInnerHTML.
 */
export function InlineText({ text }: { text: string }) {
  const tokens = useMemo(() => text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g), [text]);
  return (
    <>
      {tokens.map((token, idx) => {
        if (token.startsWith('`') && token.endsWith('`') && token.length >= 2) {
          return (
            <code key={idx} className="inline-code">
              {token.slice(1, -1)}
            </code>
          );
        }
        if (token.startsWith('**') && token.endsWith('**') && token.length >= 4) {
          return <strong key={idx}>{token.slice(2, -2)}</strong>;
        }
        return <Fragment key={idx}>{token}</Fragment>;
      })}
    </>
  );
}

interface EditorErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface EditorErrorBoundaryState {
  hasError: boolean;
}

class EditorErrorBoundary extends Component<EditorErrorBoundaryProps, EditorErrorBoundaryState> {
  constructor(props: EditorErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): EditorErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface ExerciseWorkspaceProps {
  lesson: PublicLesson;
  practicePages: PracticePageMeta[];
  code: string;
  cliArgs: string;
  onCodeChange: (nextCode: string) => void;
  onCliArgsChange: (nextArgs: string) => void;
  onResetCode: () => void;
  onRunPassed: (lessonId: string) => void;
}

function formatDuration(durationMs: number): string {
  if (durationMs < 1000) return `${Math.max(1, Math.round(durationMs))}ms`;
  return `${(durationMs / 1000).toFixed(1)}s`;
}

function clearPreviewBrowserState(): void {
  try {
    document.cookie = 'pw_auth=; Path=/; Max-Age=0; SameSite=Lax';
  } catch {
    // Ignore cookie errors.
  }

  try {
    const keysToRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key !== PROGRESS_STORAGE_KEY) {
        keysToRemove.push(key);
      }
    }
    for (const key of keysToRemove) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors.
  }
}

export function ExerciseWorkspace({
  lesson,
  practicePages,
  code,
  cliArgs,
  onCodeChange,
  onCliArgsChange,
  onResetCode,
  onRunPassed,
}: ExerciseWorkspaceProps) {
  const [selectedPredictionId, setSelectedPredictionId] = useState<string>('');
  const [running, setRunning] = useState(false);
  const [runResult, setRunResult] = useState<RunResponse | null>(null);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [previewPageId, setPreviewPageId] = useState<PracticePageId>(lesson.practicePage);
  const [iframeKey, setIframeKey] = useState(0);
  const [resettingPreview, setResettingPreview] = useState(false);
  const [resetNotice, setResetNotice] = useState<string | null>(null);
  const [plainEditorFallback, setPlainEditorFallback] = useState(false);

  const runRef = useRef<() => void>(() => {});
  const resetNoticeTimerRef = useRef<number | null>(null);

  // Reset transient workspace state whenever the lesson changes.
  useEffect(() => {
    setSelectedPredictionId('');
    setRunResult(null);
    setConsoleOpen(false);
    setPreviewPageId(lesson.practicePage);
    setIframeKey((k) => k + 1);
  }, [lesson.id, lesson.practicePage]);

  useEffect(() => {
    return () => {
      if (resetNoticeTimerRef.current !== null) {
        window.clearTimeout(resetNoticeTimerRef.current);
      }
    };
  }, []);

  const currentPracticePage = useMemo(() => {
    return (
      practicePages.find((p) => p.id === previewPageId) ??
      practicePages.find((p) => p.id === lesson.practicePage) ??
      practicePages[0] ?? {
        id: 'home' as PracticePageId,
        title: 'Home / Sandbox Index',
        path: '/practice/',
        description: '',
      }
    );
  }, [practicePages, previewPageId, lesson.practicePage]);

  const isCodeModified = code !== lesson.starterCode || (lesson.cliInput ? cliArgs !== lesson.cliInput.defaultValue : false);

  const handleRun = async () => {
    if (running) return;
    setRunning(true);
    try {
      const response = await runExercise({
        lessonId: lesson.id,
        code,
        ...(lesson.cliInput ? { cliArgs } : {}),
        ...(lesson.predict ? { selectedPredictionId: selectedPredictionId || undefined } : {}),
      });
      setRunResult(response);
      setConsoleOpen(!response.passed);
      if (response.passed) {
        onRunPassed(lesson.id);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to reach the Playwright test runner.';
      setRunResult({
        passed: false,
        status: 'error',
        summaryMessage: message,
        checks: [],
        consoleOutput: message,
        durationMs: 0,
        testsRun: 0,
        testsPassed: 0,
        testsFailed: 0,
      });
      setConsoleOpen(true);
    } finally {
      setRunning(false);
    }
  };

  runRef.current = () => {
    void handleRun();
  };

  const handleResetCodeClick = () => {
    onResetCode();
    setRunResult(null);
    setConsoleOpen(false);
  };

  const handleResetPreview = async () => {
    if (resettingPreview) return;
    setResettingPreview(true);
    try {
      await resetPracticeState();
      clearPreviewBrowserState();
      setIframeKey((k) => k + 1);
      setResetNotice('Reset');
      if (resetNoticeTimerRef.current !== null) {
        window.clearTimeout(resetNoticeTimerRef.current);
      }
      resetNoticeTimerRef.current = window.setTimeout(() => {
        setResetNotice(null);
      }, 1600);
    } catch {
      clearPreviewBrowserState();
      setIframeKey((k) => k + 1);
    } finally {
      setResettingPreview(false);
    }
  };

  const handleCopyConsole = async () => {
    if (!runResult?.consoleOutput) return;
    try {
      await navigator.clipboard.writeText(runResult.consoleOutput);
      setCopiedOutput(true);
      window.setTimeout(() => setCopiedOutput(false), 1500);
    } catch {
      // Ignore clipboard failure.
    }
  };

  const handleMonacoBeforeMount = (monaco: typeof Monaco) => {
    const tsLang = monaco.typescript;
    if (tsLang?.typescriptDefaults) {
      tsLang.typescriptDefaults.setDiagnosticsOptions({
        noSemanticValidation: true,
        noSyntaxValidation: false,
      });
      tsLang.typescriptDefaults.setCompilerOptions({
        target: tsLang.ScriptTarget.ES2020,
        allowNonTsExtensions: true,
        moduleResolution: tsLang.ModuleResolutionKind.NodeJs,
        module: tsLang.ModuleKind.ESNext,
        noEmit: true,
      });
    }
  };

  const handleMonacoMount = (
    editor: Monaco.editor.IStandaloneCodeEditor,
    monaco: typeof Monaco
  ) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runRef.current();
    });
  };

  const renderFallbackTextarea = () => (
    <textarea
      className="fallback-code-textarea"
      value={code}
      onChange={(e) => onCodeChange(e.target.value)}
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
          e.preventDefault();
          runRef.current();
        }
      }}
      spellCheck={false}
      aria-label={`Code editor for ${lesson.filename}`}
    />
  );

  const verdictMeta = useMemo(() => {
    if (!runResult) return null;
    switch (runResult.status) {
      case 'passed':
        return {
          className: 'is-passed',
          title: 'All checks passed',
          icon: <CheckCircle2 size={18} strokeWidth={2.2} />,
        };
      case 'validation-error':
        return {
          className: 'is-warning',
          title: 'Sandbox validation blocked this run',
          icon: <ShieldAlert size={18} strokeWidth={2.2} />,
        };
      case 'timeout':
        return {
          className: 'is-failed',
          title: 'Test run timed out (30s limit)',
          icon: <Clock size={18} strokeWidth={2.2} />,
        };
      case 'error':
        return {
          className: 'is-failed',
          title: 'Runner error',
          icon: <AlertTriangle size={18} strokeWidth={2.2} />,
        };
      case 'failed':
      default:
        return {
          className: 'is-failed',
          title: 'Not quite yet — check details below',
          icon: <XCircle size={18} strokeWidth={2.2} />,
        };
    }
  }, [runResult]);

  return (
    <div className="exercise-workspace">
      <div className="exercise-prompt-banner">
        <div className="prompt-banner-label">
          <Target size={15} strokeWidth={2.2} />
          <span>Your Task</span>
        </div>
        <p className="prompt-banner-text">
          <InlineText text={lesson.exercisePrompt} />
        </p>
      </div>

      {lesson.predict && (
        <div className="predict-card" role="region" aria-label="Predict before you run">
          <div className="predict-card-header">
            <HelpCircle size={16} strokeWidth={2.2} className="predict-icon" />
            <span className="predict-kicker">Predict before you run</span>
          </div>
          <p className="predict-question">
            <InlineText text={lesson.predict.question} />
          </p>
          <div className="predict-options" role="radiogroup" aria-label={lesson.predict.question}>
            {lesson.predict.options.map((opt) => {
              const checked = selectedPredictionId === opt.id;
              return (
                <label
                  key={opt.id}
                  className={`predict-option ${checked ? 'is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name={`predict-${lesson.id}`}
                    value={opt.id}
                    checked={checked}
                    onChange={() => setSelectedPredictionId(opt.id)}
                  />
                  <span>
                    <InlineText text={opt.label} />
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {lesson.cliInput && (
        <div className="cli-input-card">
          <label className="cli-input-label" htmlFor="lesson-cli-args">
            <Terminal size={14} strokeWidth={2.2} />
            <span>{lesson.cliInput.label}</span>
          </label>
          <div className="cli-command-bar">
            <span className="cli-prompt" aria-hidden="true">$</span>
            <span className="cli-prefix">{lesson.cliInput.commandPrefix}</span>
            <input
              id="lesson-cli-args"
              type="text"
              className="cli-args-input"
              value={cliArgs}
              placeholder={lesson.cliInput.placeholder}
              onChange={(e) => onCliArgsChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void handleRun();
                }
              }}
              spellCheck={false}
              autoComplete="off"
            />
          </div>
        </div>
      )}

      <div className="workspace-split">
        <div className="workspace-pane editor-pane">
          <div className="editor-toolbar">
            <div className="editor-file-tab">
              <span className="editor-file-name">{lesson.filename}</span>
              {isCodeModified && (
                <span className="editor-dirty-dot" title="Edited from starter code" />
              )}
            </div>
            <div className="editor-toolbar-actions">
              <button
                type="button"
                className="editor-ghost-btn"
                onClick={() => setPlainEditorFallback((v) => !v)}
                title={plainEditorFallback ? 'Switch to Monaco code editor' : 'Switch to plain text editor'}
              >
                {plainEditorFallback ? 'Monaco' : 'Plain'}
              </button>
              <button
                type="button"
                className="editor-ghost-btn"
                onClick={handleResetCodeClick}
                disabled={running}
                title="Restore starter code"
              >
                <RotateCcw size={13} strokeWidth={2.2} />
                <span>Reset Code</span>
              </button>
              <button
                type="button"
                className="run-test-btn"
                onClick={() => void handleRun()}
                disabled={running}
              >
                {running ? (
                  <>
                    <Loader2 size={14} className="spin" />
                    <span>Running in Playwright...</span>
                  </>
                ) : (
                  <>
                    <Play size={14} fill="currentColor" strokeWidth={2} />
                    <span>Run Test</span>
                    <kbd className="run-shortcut-kbd">Ctrl+↵</kbd>
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="monaco-host">
            {plainEditorFallback ? (
              renderFallbackTextarea()
            ) : (
              <EditorErrorBoundary fallback={renderFallbackTextarea()}>
                <Editor
                  height="360px"
                  language="typescript"
                  theme="vs-dark"
                  path={`lesson-${lesson.id}/${lesson.filename}`}
                  value={code}
                  onChange={(val) => onCodeChange(val ?? '')}
                  beforeMount={handleMonacoBeforeMount}
                  onMount={handleMonacoMount}
                  loading={renderFallbackTextarea()}
                  options={{
                    fontSize: 13,
                    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace",
                    fontLigatures: false,
                    lineHeight: 21,
                    minimap: { enabled: false },
                    wordWrap: 'on',
                    scrollBeyondLastLine: false,
                    padding: { top: 14, bottom: 14 },
                    tabSize: 2,
                    automaticLayout: true,
                    renderLineHighlight: 'line',
                    smoothScrolling: true,
                    overviewRulerBorder: false,
                  }}
                />
              </EditorErrorBoundary>
            )}
          </div>

          <div className="output-panel" aria-live="polite">
            {running ? (
              <div className="output-running-bar">
                <Loader2 size={16} className="spin" />
                <span>Launching fresh Chromium session and running Playwright checks...</span>
              </div>
            ) : !runResult ? (
              <div className="output-idle-bar">
                <Terminal size={15} />
                <span>
                  Press <strong>Run Test</strong> (or <kbd>Ctrl+Enter</kbd>) to execute against a
                  fresh practice session.
                </span>
              </div>
            ) : (
              <>
                {verdictMeta && (
                  <div className={`verdict-banner ${verdictMeta.className}`}>
                    <div className="verdict-top">
                      <div className="verdict-title-row">
                        {verdictMeta.icon}
                        <strong>{verdictMeta.title}</strong>
                      </div>
                      <div className="verdict-stats">
                        {runResult.testsRun > 0 && (
                          <span>
                            {runResult.testsPassed} passed
                            {runResult.testsFailed > 0 ? `, ${runResult.testsFailed} failed` : ''}
                          </span>
                        )}
                        {runResult.durationMs > 0 && (
                          <span>{formatDuration(runResult.durationMs)}</span>
                        )}
                      </div>
                    </div>
                    <p className="verdict-summary">
                      <InlineText text={runResult.summaryMessage} />
                    </p>
                  </div>
                )}

                {runResult.predictionFeedback && (
                  <div
                    className={`prediction-feedback ${
                      runResult.predictionFeedback.correct ? 'is-correct' : 'is-incorrect'
                    }`}
                  >
                    <div className="prediction-feedback-title">
                      {runResult.predictionFeedback.correct ? (
                        <CheckCircle2 size={15} strokeWidth={2.2} />
                      ) : (
                        <AlertTriangle size={15} strokeWidth={2.2} />
                      )}
                      <strong>
                        {runResult.predictionFeedback.correct
                          ? 'Prediction matched!'
                          : 'Prediction did not match — here is why'}
                      </strong>
                    </div>
                    <p>
                      <InlineText text={runResult.predictionFeedback.explanation} />
                    </p>
                  </div>
                )}

                {runResult.checks.length > 0 && (
                  <ul className="check-details-list" aria-label="Automatic check results">
                    {runResult.checks.map((check, idx) => (
                      <li
                        key={`${check.name}-${idx}`}
                        className={`check-detail-row ${check.passed ? 'is-passed' : 'is-failed'}`}
                      >
                        <span className="check-detail-icon" aria-hidden="true">
                          {check.passed ? (
                            <CheckCircle2 size={15} strokeWidth={2.3} />
                          ) : (
                            <XCircle size={15} strokeWidth={2.3} />
                          )}
                        </span>
                        <div className="check-detail-body">
                          <span className="check-detail-name">{check.name}</span>
                          <span className="check-detail-msg">
                            <InlineText text={check.message} />
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}

                {runResult.consoleOutput && (
                  <div className="console-section">
                    <div className="console-header">
                      <button
                        type="button"
                        className="console-toggle-btn"
                        onClick={() => setConsoleOpen((open) => !open)}
                        aria-expanded={consoleOpen}
                      >
                        {consoleOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                        <Terminal size={13} />
                        <span>Playwright Console Output</span>
                      </button>
                      <button
                        type="button"
                        className="console-copy-btn"
                        onClick={() => void handleCopyConsole()}
                        title="Copy terminal output"
                      >
                        {copiedOutput ? <Check size={13} /> : <Copy size={13} />}
                        <span>{copiedOutput ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    {consoleOpen && (
                      <pre className="console-output-pre">
                        <code>{runResult.consoleOutput}</code>
                      </pre>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <div className="workspace-pane preview-pane">
          <div className="preview-chrome">
            <div className="preview-chrome-row">
              <label className="sr-only" htmlFor="practice-page-switcher">
                Practice page preview
              </label>
              <select
                id="practice-page-switcher"
                className="preview-page-select"
                value={currentPracticePage.id}
                onChange={(e) => {
                  setPreviewPageId(e.target.value as PracticePageId);
                  setIframeKey((k) => k + 1);
                }}
              >
                {practicePages.map((page) => (
                  <option key={page.id} value={page.id}>
                    {page.title}
                  </option>
                ))}
              </select>

              <div className="preview-chrome-actions">
                <button
                  type="button"
                  className="preview-action-btn"
                  onClick={() => void handleResetPreview()}
                  disabled={resettingPreview}
                  title="Reset practice page state and reload preview"
                >
                  <RefreshCw size={13} className={resettingPreview ? 'spin' : ''} />
                  <span>{resetNotice ?? 'Reset State'}</span>
                </button>
                <a
                  href={currentPracticePage.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="preview-action-btn preview-ext-link"
                  title="Open practice page in new tab"
                >
                  <ExternalLink size={13} />
                  <span className="preview-ext-label">Open</span>
                </a>
              </div>
            </div>

            <div className="preview-url-bar">
              <span className="preview-url-label">
                {currentPracticePage.id === lesson.practicePage ? 'LESSON TARGET' : 'LIVE PREVIEW'}
              </span>
              <code className="preview-url-path">{currentPracticePage.path}</code>
            </div>
          </div>

          <div className="preview-frame-wrap">
            <iframe
              key={`${currentPracticePage.path}-${iframeKey}`}
              src={currentPracticePage.path}
              title={`Practice Sandbox Preview — ${currentPracticePage.title}`}
              className="preview-iframe"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
