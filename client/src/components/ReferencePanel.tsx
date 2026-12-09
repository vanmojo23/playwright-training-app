import { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Lock, Search, X } from 'lucide-react';
import type { ReferenceCategory, ReferenceEntry } from '../../../shared/types.ts';
import { isReferenceEntryUnlocked, type TrainingProgress } from '../state/progress.ts';

const CATEGORIES: Array<'All' | ReferenceCategory> = [
  'All',
  'Locators',
  'Actions',
  'Assertions',
  'Test Structure',
  'Config & CLI',
];

interface ReferencePanelProps {
  isOpen: boolean;
  entries: ReferenceEntry[];
  progress: TrainingProgress;
  lessonOrderMap: Map<string, number>;
  currentLessonId: string | null;
  availableLessonIds: string[];
  onClose: () => void;
  onJumpToLesson: (lessonId: string) => void;
}

export function ReferencePanel({
  isOpen,
  entries,
  progress,
  lessonOrderMap,
  currentLessonId,
  availableLessonIds,
  onClose,
  onJumpToLesson,
}: ReferencePanelProps) {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ReferenceCategory>('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const availableSet = useMemo(() => new Set(availableLessonIds), [availableLessonIds]);

  const { unlockedEntries, nextLockedEntry } = useMemo(() => {
    const unlocked: ReferenceEntry[] = [];
    const locked: ReferenceEntry[] = [];

    for (const entry of entries) {
      if (isReferenceEntryUnlocked(entry, progress, lessonOrderMap, currentLessonId)) {
        unlocked.push(entry);
      } else {
        locked.push(entry);
      }
    }

    locked.sort((a, b) => {
      const orderA = lessonOrderMap.get(a.lessonId) ?? 999;
      const orderB = lessonOrderMap.get(b.lessonId) ?? 999;
      return orderA - orderB;
    });

    return {
      unlockedEntries: unlocked,
      nextLockedEntry: locked[0] ?? null,
    };
  }, [entries, progress, lessonOrderMap, currentLessonId]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    return unlockedEntries.filter((entry) => {
      if (selectedCategory !== 'All' && entry.category !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        entry.method.toLowerCase().includes(q) ||
        entry.signature.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q) ||
        entry.example.toLowerCase().includes(q) ||
        entry.lessonId.toLowerCase().includes(q) ||
        entry.category.toLowerCase().includes(q)
      );
    });
  }, [unlockedEntries, query, selectedCategory]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleCopy = async (entry: ReferenceEntry) => {
    try {
      await navigator.clipboard.writeText(entry.example);
      setCopiedId(entry.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === entry.id ? null : prev));
      }, 1500);
    } catch {
      // Clipboard API may be unavailable in restricted contexts.
    }
  };

  if (!isOpen) return null;

  const lockedCount = entries.length - unlockedEntries.length;

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        id="reference-panel-drawer"
        className="reference-drawer"
        role="dialog"
        aria-modal="false"
        aria-label="Playwright Reference Cheat-Sheet"
      >
        <div className="reference-header">
          <div className="reference-header-title">
            <BookOpen size={18} strokeWidth={2.1} className="reference-icon" />
            <div>
              <h2>Playwright Reference</h2>
              <p className="reference-unlock-subtitle">
                Showing <strong>{unlockedEntries.length}</strong> of <strong>{entries.length}</strong>{' '}
                reference entries unlocked so far (unlock more as you advance)
              </p>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close reference panel"
          >
            <X size={18} />
          </button>
        </div>

        <div className="reference-controls">
          <div className="reference-search-wrap">
            <Search size={15} className="reference-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="reference-search-input"
              placeholder="Search unlocked methods, assertions, CLI..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search reference entries"
            />
            {query && (
              <button
                type="button"
                className="reference-search-clear"
                onClick={() => setQuery('')}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="reference-category-pills" role="tablist" aria-label="Filter by category">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={selectedCategory === category}
                className={`category-pill ${selectedCategory === category ? 'is-active' : ''}`}
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        <div className="reference-body">
          {unlockedEntries.length === 0 ? (
            <div className="reference-empty">
              <Lock size={22} strokeWidth={1.8} className="reference-empty-icon" />
              <h3>Your cheat-sheet grows as you learn</h3>
              <p>
                Methods only appear here once you have met their lesson, keeping the reference
                focused on what you already know.
              </p>
              {nextLockedEntry && (
                <p className="reference-next-hint">
                  Next unlock at <strong>Lesson {nextLockedEntry.lessonId}</strong> (
                  <code>{nextLockedEntry.method}</code>).
                </p>
              )}
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="reference-empty">
              <h3>No unlocked entries match</h3>
              <p>
                Try clearing your search or switching back to <strong>All</strong> categories.
              </p>
            </div>
          ) : (
            <div className="reference-list">
              {filteredEntries.map((entry) => {
                const canJump = availableSet.has(entry.lessonId);
                return (
                  <article key={entry.id} className="reference-card">
                    <div className="reference-card-top">
                      <span className="reference-cat-badge">{entry.category}</span>
                      {canJump ? (
                        <button
                          type="button"
                          className="reference-lesson-link"
                          onClick={() => onJumpToLesson(entry.lessonId)}
                        >
                          Lesson {entry.lessonId}
                        </button>
                      ) : (
                        <span className="reference-lesson-static">Lesson {entry.lessonId}</span>
                      )}
                    </div>
                    <h3 className="reference-method">{entry.method}</h3>
                    <div className="reference-signature">{entry.signature}</div>
                    <p className="reference-summary">{entry.summary}</p>
                    <div className="reference-example-box">
                      <pre>
                        <code>{entry.example}</code>
                      </pre>
                      <button
                        type="button"
                        className="code-copy-mini"
                        onClick={() => handleCopy(entry)}
                        aria-label={`Copy ${entry.method} example`}
                        title="Copy example"
                      >
                        {copiedId === entry.id ? <Check size={13} /> : <Copy size={13} />}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {lockedCount > 0 && unlockedEntries.length > 0 && (
            <div className="reference-locked-footer">
              <Lock size={14} strokeWidth={2} />
              <span>
                {lockedCount} more {lockedCount === 1 ? 'entry unlocks' : 'entries unlock'} as you
                advance through upcoming lessons
                {nextLockedEntry ? ` (next: Lesson ${nextLockedEntry.lessonId})` : ''}.
              </span>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
