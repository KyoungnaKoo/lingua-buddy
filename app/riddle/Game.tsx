'use client';

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CHAPTERS, LEVELS, chapterOf, type Level } from './levels';

const MAX_MISTAKES = 3;
const START_FEATHERS = 5;
const STORAGE_KEY = 'lingua-buddy:riddle:v2';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

/** TEMPORARY: review mode shows a SKIP button on every level and unlocks the whole level map. */
const REVIEW_MODE = true;

type Status = 'playing' | 'solved' | 'failed';

type Saved = { level: number; feathers: number; unlocked: number };

const FRESH: Saved = { level: 0, feathers: START_FEATHERS, unlocked: 0 };

function loadSaved(): Saved {
  if (typeof window === 'undefined') return FRESH;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return FRESH;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    const level = Math.min(Math.max(parsed.level ?? 0, 0), LEVELS.length - 1);
    const feathers = Math.max(parsed.feathers ?? START_FEATHERS, 0);
    const unlocked = Math.min(Math.max(parsed.unlocked ?? level, level), LEVELS.length - 1);
    return { level, feathers, unlocked };
  } catch {
    return FRESH;
  }
}

const noopSubscribe = () => () => {};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Options of a level that is answered by tapping (grid options or picture spots). */
function choicesOf(level: Level): string[] {
  if (level.kind === 'grid') return level.options;
  if (level.kind === 'tap') return level.spots.map((s) => s.id);
  return [];
}

export default function Game({ home }: { home?: ReactNode }) {
  // Saved progress lives in localStorage, so the first client render differs from the
  // server render. Gate on `mounted` so hydration always sees the same placeholder.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [levelIndex, setLevelIndex] = useState(() => loadSaved().level);
  const [feathers, setFeathers] = useState(() => loadSaved().feathers);
  const [unlocked, setUnlocked] = useState(() => loadSaved().unlocked);

  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<Status>('playing');
  const [usedHint, setUsedHint] = useState(false);
  const [shake, setShake] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // word mode
  const [typed, setTyped] = useState('');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [removedKeys, setRemovedKeys] = useState<Set<string>>(new Set());

  // grid / tap mode
  const [crossed, setCrossed] = useState<Set<string>>(new Set());

  const level: Level = LEVELS[levelIndex];
  const chapter = chapterOf(levelIndex);
  const finished = levelIndex >= LEVELS.length - 1 && status === 'solved';
  const choices = choicesOf(level);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: levelIndex, feathers, unlocked }));
    } catch {
      /* storage unavailable */
    }
  }, [mounted, levelIndex, feathers, unlocked]);

  const resetLevelState = useCallback(() => {
    setMistakes(0);
    setStatus('playing');
    setUsedHint(false);
    setTyped('');
    setRevealed(new Set());
    setRemovedKeys(new Set());
    setCrossed(new Set());
  }, []);

  /* ---------- word mode helpers ---------- */

  // positions of letters (non-space) in the answer
  const answerLetters = useMemo(
    () => (level.kind === 'word' ? level.answer.split('').map((ch, i) => ({ ch, i })).filter((x) => x.ch !== ' ') : []),
    [level],
  );
  const freeSlots = useMemo(() => answerLetters.filter((x) => !revealed.has(x.i)), [answerLetters, revealed]);

  const bump = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 450);
  }, []);

  const registerMistake = useCallback(() => {
    bump();
    setMistakes((m) => {
      const next = m + 1;
      if (next >= MAX_MISTAKES) setStatus('failed');
      return next;
    });
  }, [bump]);

  const solve = useCallback(() => {
    setStatus('solved');
    if (!usedHint) setFeathers((f) => f + 1);
    setUnlocked((u) => Math.max(u, Math.min(levelIndex + 1, LEVELS.length - 1)));
  }, [usedHint, levelIndex]);

  const submitWord = useCallback(() => {
    if (level.kind !== 'word' || status !== 'playing') return;
    if (typed.length < freeSlots.length) return;
    // assemble full guess
    const guess = level.answer.split('');
    freeSlots.forEach((slot, k) => {
      guess[slot.i] = typed[k];
    });
    const word = guess.join('');
    const alsoOk = revealed.size === 0 && (level.also ?? []).some((alt) => alt.replace(/ /g, '') === typed);
    if (word === level.answer || alsoOk) solve();
    else {
      registerMistake();
      setTyped('');
    }
  }, [level, status, typed, freeSlots, revealed.size, solve, registerMistake]);

  const pressKey = useCallback(
    (key: string) => {
      if (status !== 'playing' || level.kind !== 'word') return;
      if (key === 'BACK') {
        setTyped((t) => t.slice(0, -1));
        return;
      }
      if (key === 'ENTER') {
        submitWord();
        return;
      }
      if (removedKeys.has(key)) return;
      setTyped((t) => (t.length >= freeSlots.length ? t : t + key));
    },
    [status, level.kind, removedKeys, freeSlots.length, submitWord],
  );

  // physical keyboard support
  useEffect(() => {
    if (level.kind !== 'word') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') pressKey('BACK');
      else if (e.key === 'Enter') pressKey('ENTER');
      else if (/^[a-zA-Z]$/.test(e.key)) pressKey(e.key.toUpperCase());
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [level.kind, pressKey]);

  /* ---------- grid / tap mode ---------- */

  const pickOption = (opt: string) => {
    if (status !== 'playing' || level.kind === 'word' || crossed.has(opt)) return;
    if (opt === level.answer) solve();
    else {
      setCrossed((c) => new Set(c).add(opt));
      registerMistake();
    }
  };

  /* ---------- hints ---------- */

  const spendFeather = (cost: number) => {
    if (feathers < cost) {
      bump();
      return false;
    }
    setFeathers((f) => f - cost);
    setUsedHint(true);
    return true;
  };

  // Hammer: remove wrong options / wrong keys
  const useHammer = () => {
    if (status !== 'playing') return;
    if (level.kind !== 'word') {
      const wrong = shuffle(choices.filter((o) => o !== level.answer && !crossed.has(o)));
      if (wrong.length === 0) return;
      if (!spendFeather(1)) return;
      setCrossed((c) => {
        const n = new Set(c);
        wrong.slice(0, 3).forEach((o) => n.add(o));
        return n;
      });
    } else {
      const inAnswer = new Set(level.answer.replace(/ /g, '').split(''));
      const wrong = shuffle(KEY_ROWS.join('').split('').filter((k) => !inAnswer.has(k) && !removedKeys.has(k)));
      if (wrong.length === 0) return;
      if (!spendFeather(1)) return;
      setRemovedKeys((r) => {
        const n = new Set(r);
        wrong.slice(0, 5).forEach((k) => n.add(k));
        return n;
      });
    }
  };

  // Wand: reveal a letter (word) or cut to two options (grid / tap)
  const useWand = () => {
    if (status !== 'playing') return;
    if (level.kind === 'word') {
      const next = answerLetters.find((x) => !revealed.has(x.i));
      if (!next) return;
      if (!spendFeather(2)) return;
      setTyped('');
      setRevealed((r) => {
        const n = new Set(r).add(next.i);
        // if everything is revealed, the mystery is solved
        if (n.size === answerLetters.length) {
          setStatus('solved');
          setUnlocked((u) => Math.max(u, Math.min(levelIndex + 1, LEVELS.length - 1)));
        }
        return n;
      });
    } else {
      const wrong = shuffle(choices.filter((o) => o !== level.answer && !crossed.has(o)));
      if (wrong.length <= 1) return;
      if (!spendFeather(2)) return;
      setCrossed((c) => {
        const n = new Set(c);
        wrong.slice(0, wrong.length - 1).forEach((o) => n.add(o));
        return n;
      });
    }
  };

  /* ---------- navigation ---------- */

  const goTo = (i: number) => {
    setLevelIndex(i);
    resetLevelState();
    setShowMap(false);
  };

  const nextLevel = () => goTo(Math.min(levelIndex + 1, LEVELS.length - 1));

  const retry = () => resetLevelState();

  // Review mode: show the answer without spending or earning feathers, then move on.
  const skipLevel = () => {
    if (status !== 'playing') return;
    setUsedHint(true);
    setStatus('solved');
    setUnlocked((u) => Math.max(u, Math.min(levelIndex + 1, LEVELS.length - 1)));
  };

  const restartAll = () => {
    setFeathers(START_FEATHERS);
    setUnlocked(0);
    goTo(0);
  };

  /* ---------- render ---------- */

  // build display slots for word mode
  let typedCursor = 0;
  const wordSlots =
    level.kind === 'word'
      ? level.answer.split(' ').map((word, w) => {
          const offset = level.answer.split(' ').slice(0, w).reduce((n, x) => n + x.length + 1, 0);
          return word.split('').map((ch, k) => {
            const i = offset + k;
            if (revealed.has(i)) return { kind: 'revealed' as const, i, ch };
            const t = typed[typedCursor++];
            return { kind: 'typed' as const, i, ch: t ?? '' };
          });
        })
      : [];
  const longAnswer = level.kind === 'word' && level.answer.replace(/ /g, '').length > 12;
  const wideOptions = level.kind === 'grid' && level.options.some((o) => o.length > 1);

  if (!mounted) {
    return <main className="min-h-screen bg-[#1c1b19]" aria-busy="true" />;
  }

  const mood = status === 'solved' ? 'bg-[#3aa84a]' : status === 'failed' ? 'bg-[#c9463a]' : 'bg-[#121212]';

  return (
    <main className="min-h-screen bg-[#1c1b19] flex items-start justify-center sm:py-6">
      <div className="relative w-full max-w-[420px] min-h-screen sm:min-h-0 sm:rounded-[28px] overflow-hidden bg-[#f6efe4] shadow-2xl flex flex-col">
        {/* top bar */}
        <header className="bg-white px-4 pt-3 pb-2">
          <div className="grid grid-cols-3 items-center">
            <div className="text-[#b08a6a] text-[11px] font-extrabold tracking-wider truncate">{home}</div>
            <div className="text-center">
              <div className="text-[#c7a98f] text-[10px] font-extrabold tracking-[0.2em]">MISTAKES</div>
              <div className="flex gap-1.5 mt-1 justify-center">
                {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-6 h-6 rounded-full border-[3px] transition-colors duration-300 ${
                      i < mistakes ? 'bg-[#e0583a] border-[#e0583a]' : 'bg-white border-[#e4cdb8]'
                    }`}
                  />
                ))}
              </div>
            </div>
            <button
              onClick={() => setShowMap(true)}
              className="justify-self-end text-[#b08a6a] text-[11px] font-extrabold tracking-wider hover:text-[#8a6b4f] px-2 py-1 -mr-2 rounded-lg active:bg-[#f3e6d4]"
            >
              LEVELS ▦
            </button>
          </div>
          <div className="flex items-end justify-between mt-2">
            <button onClick={() => setShowMap(true)} className="text-left leading-none">
              <div className="ink-font text-[28px] text-[#5b4636] leading-none">LEVEL {levelIndex + 1}</div>
              <div className="text-[#c7a98f] text-[10px] font-extrabold tracking-[0.18em] uppercase mt-1">
                Chapter {chapter + 1} · {CHAPTERS[chapter].title}
              </div>
            </button>
            <div className="flex items-center gap-1 rounded-full bg-[#f3e6d4] px-3 py-1 text-[#8a6b4f] font-extrabold text-sm">
              🪶 {feathers}
            </div>
          </div>
        </header>

        {/* prompt banner */}
        <div
          className={`px-4 py-2 text-center ink-font text-xl tracking-wide transition-colors duration-500 ${
            status === 'solved' ? 'bg-[#2e9b2e] text-white' : status === 'failed' ? 'bg-[#c7382b] text-white' : 'bg-[#f3e6d4] text-[#5b4636]'
          }`}
        >
          {status === 'solved' ? 'MYSTERY SOLVED' : status === 'failed' ? 'MYSTERY UNSOLVED' : level.prompt}
        </div>

        {/* play area */}
        <section className={`relative flex-1 flex flex-col items-center px-4 pt-4 pb-3 transition-colors duration-500 ${mood}`}>
          <div key={levelIndex} className="w-full rounded-[22px] bg-[#121212] p-3 shadow-[0_0_40px_rgba(0,0,0,0.6)] animate-pop">
            <div
              className={`w-full aspect-[8/5] rounded-md bg-[#e9e5dc] paper-grain overflow-hidden flex items-center justify-center p-3 ${
                shake ? 'animate-shake' : ''
              }`}
            >
              <div className="relative w-full h-full">
                {level.art}
                {level.kind === 'tap' &&
                  level.spots.map((s) => {
                    const isCrossed = crossed.has(s.id);
                    const isAnswer = status === 'solved' && s.id === level.answer;
                    return (
                      <button
                        key={s.id}
                        onClick={() => pickOption(s.id)}
                        disabled={status !== 'playing' || isCrossed}
                        aria-label={`spot ${s.id}`}
                        style={{
                          left: `${(s.x / 320) * 100}%`,
                          top: `${(s.y / 200) * 100}%`,
                          width: `${(s.w / 320) * 100}%`,
                          height: `${(s.h / 200) * 100}%`,
                        }}
                        className={`absolute rounded-xl border-2 border-dashed transition-all ${
                          isAnswer
                            ? 'border-[#2e9b2e] bg-[#2e9b2e]/20'
                            : isCrossed
                              ? 'border-[#e0583a] bg-[#e0583a]/15'
                              : 'border-[#141414]/25 hover:border-[#141414]/60 active:scale-95'
                        }`}
                      >
                        {isCrossed && <span className="text-[#e0583a] text-2xl font-black leading-none">✕</span>}
                      </button>
                    );
                  })}
              </div>
            </div>

            {/* answer area */}
            <div className="text-white text-center mt-2 min-h-[124px] flex flex-col items-center justify-center">
              {level.kind === 'grid' ? (
                <div className={`grid grid-cols-3 ink-font ${wideOptions ? 'gap-x-5 gap-y-2' : 'gap-x-8 gap-y-2'}`}>
                  {level.options.map((opt) => {
                    const isCrossed = crossed.has(opt);
                    const isAnswer = status === 'solved' && opt === level.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() => pickOption(opt)}
                        disabled={status !== 'playing' || isCrossed}
                        className={`${wideOptions ? 'w-14 text-2xl' : 'w-11 text-3xl'} h-11 leading-none rounded-full transition-all ${
                          isAnswer
                            ? 'border-2 border-dashed border-white scale-110'
                            : isCrossed
                              ? 'opacity-25 line-through'
                              : 'hover:bg-white/10 active:scale-95'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : level.kind === 'tap' ? (
                <div className="text-white/60 text-sm font-semibold px-6">
                  <div className="text-2xl mb-1">☝️</div>
                  {status === 'playing' ? 'Tap the right spot on the picture.' : status === 'solved' ? 'Found it!' : 'Not that one.'}
                </div>
              ) : (
                <>
                  <span className="text-lg opacity-60 leading-none">↓</span>
                  <div className={`flex flex-wrap justify-center mt-2 px-1 ink-font ${longAnswer ? 'gap-x-3 gap-y-2' : 'gap-x-4 gap-y-3'}`}>
                    {wordSlots.map((word, w) => (
                      <span key={w} className={`flex ${longAnswer ? 'gap-1' : 'gap-1.5'}`}>
                        {word.map((s) => (
                          <span
                            key={s.i}
                            className={`${longAnswer ? 'w-5 h-8 text-2xl' : 'w-7 h-10 text-3xl'} flex items-end justify-center leading-none border-b-[3px] ${
                              s.kind === 'revealed' ? 'border-[#ffd166] text-[#ffd166]' : 'border-white/70'
                            }`}
                          >
                            {s.ch}
                          </span>
                        ))}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          {/* hint buttons */}
          <div className="w-full flex items-center justify-between mt-3 gap-3">
            <div className="text-white/70 text-[11px] font-semibold leading-snug">
              <div>🔨 {level.kind === 'word' ? 'Remove 5 wrong letters' : 'Remove 3 wrong answers'}</div>
              <div>🪄 {level.kind === 'word' ? 'Reveal one letter' : 'Leave only 2 answers'}</div>
              {REVIEW_MODE && (
                <button onClick={skipLevel} disabled={status !== 'playing'} className="mt-1 text-[#ffd166] underline underline-offset-2 disabled:opacity-40">
                  SKIP (review) →
                </button>
              )}
            </div>
            <div className="flex gap-2.5 shrink-0">
              <HintButton icon="🔨" cost={1} onPress={useHammer} disabled={status !== 'playing'} canPay={feathers >= 1} />
              <HintButton icon="🪄" cost={2} onPress={useWand} disabled={status !== 'playing'} canPay={feathers >= 2} />
            </div>
          </div>

          {/* overlays */}
          {status !== 'playing' && (
            <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-center p-4 pointer-events-none">
              <div className="pointer-events-auto w-full bg-white rounded-2xl p-4 shadow-xl text-[#5b4636] animate-rise">
                {status === 'solved' ? (
                  <>
                    <div className="flex items-baseline justify-between">
                      <div className="text-xl font-black text-[#2e9b2e]">{finished ? '🎉 ALL MYSTERIES SOLVED!' : '✅ MYSTERY SOLVED'}</div>
                      {!usedHint && <span className="text-sm font-extrabold text-[#b58a5a]">+1 🪶</span>}
                    </div>
                    {level.kind !== 'tap' && (
                      <div className="mt-1 text-sm">
                        Answer: <b className="ink-font text-xl">{level.answer}</b>
                      </div>
                    )}
                    {level.note && <p className="mt-2 text-sm leading-snug text-[#7a5c44]">💡 {level.note}</p>}
                    <button
                      onClick={finished ? restartAll : nextLevel}
                      className="mt-3 w-full py-3 rounded-xl bg-[#2e9b2e] text-white font-extrabold text-lg shadow-[0_4px_0_#1f6e1f] active:translate-y-1 active:shadow-none"
                    >
                      {finished ? 'PLAY AGAIN' : 'NEXT →'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-xl font-black text-[#c7382b]">❌ MYSTERY UNSOLVED</div>
                    <p className="mt-1 text-sm text-[#7a5c44]">Three mistakes. Take another look at the picture!</p>
                    <button
                      onClick={retry}
                      className="mt-3 w-full py-3 rounded-xl bg-[#c7382b] text-white font-extrabold text-lg shadow-[0_4px_0_#8f2419] active:translate-y-1 active:shadow-none"
                    >
                      TRY AGAIN
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        {/* keyboard */}
        <footer className="bg-[#f3e6d4] px-1.5 pt-3 pb-[max(20px,env(safe-area-inset-bottom))] select-none">
          {level.kind === 'word' ? (
            <div className="flex flex-col gap-2">
              {KEY_ROWS.map((row, r) => (
                <div key={row} className={`flex justify-center gap-1.5 ${r === 1 ? 'px-5' : ''}`}>
                  {r === 2 && <KeyCap label="⌫" wide onPress={() => pressKey('BACK')} />}
                  {row.split('').map((k) => (
                    <KeyCap key={k} label={k} removed={removedKeys.has(k)} onPress={() => pressKey(k)} />
                  ))}
                  {r === 2 && (
                    <KeyCap label="GO" wide accent={typed.length === freeSlots.length && freeSlots.length > 0} onPress={() => pressKey('ENTER')} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center text-[#8a6b4f] text-sm font-semibold py-4">
              {level.kind === 'tap' ? 'Tap the picture above.' : 'Tap the answer above.'}
            </p>
          )}
        </footer>

        {/* level map */}
        {showMap && (
          <div className="absolute inset-0 z-10 bg-[#f6efe4] flex flex-col animate-rise">
            <div className="bg-white px-4 py-3 flex items-center justify-between">
              <div>
                <div className="ink-font text-2xl text-[#5b4636] leading-none">ALL LEVELS</div>
                <div className="text-[#c7a98f] text-[10px] font-extrabold tracking-[0.18em] mt-1">
                  {unlocked + (finished ? 1 : 0)} / {LEVELS.length} SOLVED · 🪶 {feathers}
                </div>
              </div>
              <button onClick={() => setShowMap(false)} className="text-[#8a6b4f] text-xs font-extrabold tracking-wider px-3 py-2 rounded-lg bg-[#f3e6d4]">
                CLOSE ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {CHAPTERS.map((ch, c) => {
                const end = c + 1 < CHAPTERS.length ? CHAPTERS[c + 1].start : LEVELS.length;
                const doneCount = Math.max(0, Math.min(end, unlocked + (finished ? 1 : 0)) - ch.start);
                return (
                  <div key={ch.title} className="mb-5">
                    <div className="flex items-baseline justify-between mb-2">
                      <div className="text-[#8a6b4f] text-[11px] font-extrabold tracking-[0.18em] uppercase">
                        Chapter {c + 1} · {ch.title}
                      </div>
                      <div className="text-[#c7a98f] text-[11px] font-bold">
                        {doneCount}/{end - ch.start}
                      </div>
                    </div>
                    <div className="grid grid-cols-5 gap-2">
                      {LEVELS.slice(ch.start, end).map((_, k) => {
                        const i = ch.start + k;
                        const done = i < unlocked || (i === LEVELS.length - 1 && finished);
                        const locked = !REVIEW_MODE && i > unlocked;
                        const current = i === levelIndex;
                        return (
                          <button
                            key={i}
                            onClick={() => !locked && goTo(i)}
                            disabled={locked}
                            className={`h-12 rounded-xl ink-font text-xl transition-transform active:translate-y-[2px] active:shadow-none ${
                              locked
                                ? 'bg-[#e9dfcf] text-[#c7a98f]'
                                : done
                                  ? 'bg-[#2e9b2e] text-white shadow-[0_3px_0_#1f6e1f]'
                                  : 'bg-white text-[#9c4b2f] shadow-[0_3px_0_#d9c3ab]'
                            } ${current ? 'ring-4 ring-[#ffd166]' : ''}`}
                          >
                            {locked ? '🔒' : i + 1}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              <button onClick={restartAll} className="w-full mt-2 py-3 rounded-xl text-[#c7382b] text-xs font-extrabold tracking-wider bg-white">
                RESET ALL PROGRESS
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function HintButton({ icon, cost, onPress, disabled, canPay }: { icon: string; cost: number; onPress: () => void; disabled: boolean; canPay: boolean }) {
  return (
    <button
      onClick={onPress}
      disabled={disabled}
      title={`${cost} feather${cost > 1 ? 's' : ''}`}
      className={`relative w-16 h-16 rounded-2xl bg-[#f3e6d4] text-[28px] leading-none shadow-[0_4px_0_#c9a98a] active:translate-y-1 active:shadow-none disabled:opacity-40 ${
        canPay ? '' : 'grayscale'
      }`}
    >
      {icon}
      <span className="absolute -top-2 -right-2 rounded-full bg-[#5b4636] text-white text-[11px] font-extrabold px-1.5 py-0.5 leading-none">
        {cost}🪶
      </span>
    </button>
  );
}

function KeyCap({
  label,
  onPress,
  wide,
  removed,
  accent,
}: {
  label: string;
  onPress: () => void;
  wide?: boolean;
  removed?: boolean;
  accent?: boolean;
}) {
  return (
    <button
      onClick={onPress}
      disabled={removed}
      className={`${wide ? 'flex-[1.6] max-w-14' : 'flex-1 max-w-9'} min-w-0 h-11 rounded-lg font-black text-lg active:translate-y-[2px] active:shadow-none transition-colors ${
        removed
          ? 'bg-white text-[#9c4b2f] opacity-20 cursor-not-allowed shadow-[0_3px_0_#d9c3ab]'
          : accent
            ? 'bg-[#2e9b2e] text-white shadow-[0_3px_0_#1f6e1f]'
            : 'bg-white text-[#9c4b2f] shadow-[0_3px_0_#d9c3ab]'
      }`}
    >
      {label}
    </button>
  );
}
