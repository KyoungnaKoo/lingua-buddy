'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { LEVELS, ROOMS, type Level } from './levels';

const MAX_MISTAKES = 3;
const START_FEATHERS = 5;
const STORAGE_KEY = 'lingua-buddy:escape:v1';

const KEY_ROWS = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

type Status = 'playing' | 'solved' | 'failed';

type Saved = { level: number; feathers: number };

function loadSaved(): Saved {
  if (typeof window === 'undefined') return { level: 0, feathers: START_FEATHERS };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { level: 0, feathers: START_FEATHERS };
    const parsed = JSON.parse(raw) as Partial<Saved>;
    const level = Math.min(Math.max(parsed.level ?? 0, 0), LEVELS.length - 1);
    const feathers = Math.max(parsed.feathers ?? START_FEATHERS, 0);
    return { level, feathers };
  } catch {
    return { level: 0, feathers: START_FEATHERS };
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

export default function EscapePage() {
  // Saved progress lives in localStorage, so the first client render differs from the
  // server render. Gate on `mounted` so hydration always sees the same placeholder.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [levelIndex, setLevelIndex] = useState(() => loadSaved().level);
  const [feathers, setFeathers] = useState(() => loadSaved().feathers);

  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<Status>('playing');
  const [usedHint, setUsedHint] = useState(false);
  const [shake, setShake] = useState(false);

  // word mode
  const [typed, setTyped] = useState('');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [removedKeys, setRemovedKeys] = useState<Set<string>>(new Set());

  // grid mode
  const [crossed, setCrossed] = useState<Set<string>>(new Set());

  const level: Level = LEVELS[levelIndex];
  const finished = levelIndex >= LEVELS.length - 1 && status === 'solved';

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: levelIndex, feathers }));
    } catch {
      /* storage unavailable */
    }
  }, [mounted, levelIndex, feathers]);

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
  }, [usedHint]);

  const submitWord = useCallback(() => {
    if (level.kind !== 'word' || status !== 'playing') return;
    if (typed.length < freeSlots.length) return;
    // assemble full guess
    const guess = level.answer.split('');
    freeSlots.forEach((slot, k) => {
      guess[slot.i] = typed[k];
    });
    if (guess.join('') === level.answer) solve();
    else {
      registerMistake();
      setTyped('');
    }
  }, [level, status, typed, freeSlots, solve, registerMistake]);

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

  /* ---------- grid mode ---------- */

  const pickOption = (opt: string) => {
    if (status !== 'playing' || level.kind !== 'grid' || crossed.has(opt)) return;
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
    if (level.kind === 'grid') {
      const wrong = shuffle(level.options.filter((o) => o !== level.answer && !crossed.has(o)));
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

  // Wand: reveal a letter (word) or cut to two options (grid)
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
        if (n.size === answerLetters.length) setStatus('solved');
        return n;
      });
    } else {
      const wrong = shuffle(level.options.filter((o) => o !== level.answer && !crossed.has(o)));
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

  const nextLevel = () => {
    if (levelIndex < LEVELS.length - 1) setLevelIndex((i) => i + 1);
    resetLevelState();
  };

  const retry = () => resetLevelState();

  const restartAll = () => {
    setLevelIndex(0);
    setFeathers(START_FEATHERS);
    resetLevelState();
  };

  /* ---------- render ---------- */

  // build display slots for word mode
  let typedCursor = 0;
  const wordSlots =
    level.kind === 'word'
      ? level.answer.split('').map((ch, i) => {
          if (ch === ' ') return { kind: 'gap' as const, i };
          if (revealed.has(i)) return { kind: 'revealed' as const, i, ch };
          const t = typed[typedCursor++];
          return { kind: 'typed' as const, i, ch: t ?? '' };
        })
      : [];

  if (!mounted) {
    return <main className="min-h-screen bg-[#1c1b19]" aria-busy="true" />;
  }

  return (
    <main className="min-h-screen bg-[#1c1b19] flex items-start justify-center sm:py-6">
      <div className="w-full max-w-[420px] min-h-screen sm:min-h-0 sm:rounded-[28px] overflow-hidden bg-[#f6efe4] shadow-2xl flex flex-col">
        {/* top bar */}
        <header className="bg-white px-4 pt-4 pb-3">
          <div className="flex items-center justify-between">
            <Link href="/" className="text-[#8a6b4f] text-xs font-bold tracking-wide hover:underline">
              {ROOMS[level.room]}
            </Link>
            <div className="text-center">
              <div className="text-[#c7a98f] text-[11px] font-extrabold tracking-widest">MISTAKES</div>
              <div className="flex gap-2 mt-1 justify-center">
                {Array.from({ length: MAX_MISTAKES }).map((_, i) => (
                  <span
                    key={i}
                    className={`w-7 h-7 rounded-full border-[3px] border-[#e4cdb8] transition-colors ${
                      i < mistakes ? 'bg-[#e0583a] border-[#e0583a]' : 'bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>
            <button
              onClick={restartAll}
              title="Restart from level 1"
              className="text-[#c7a98f] text-xs font-bold hover:text-[#8a6b4f]"
            >
              RESET
            </button>
          </div>
          <div className="flex items-center justify-between mt-3 text-[#8a6b4f] font-extrabold text-sm tracking-wide">
            <span>
              LEVEL {levelIndex + 1} <span className="ml-2">🪶 {feathers}</span>
            </span>
            <span className="uppercase">{status === 'solved' ? 'Mystery solved' : status === 'failed' ? 'Mystery unsolved' : level.prompt}</span>
          </div>
        </header>

        {/* play area */}
        <section
          className={`relative flex-1 flex flex-col items-center px-5 pt-5 pb-4 transition-colors duration-500 ${
            status === 'solved' ? 'bg-[#4bd34b]' : status === 'failed' ? 'bg-[#d8453a]' : 'bg-[#111]'
          }`}
        >
          <div className="w-full rounded-[22px] bg-[#111] p-3 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
            <div
              className={`w-full aspect-[8/5] rounded-md bg-[#e9e5dc] paper-grain overflow-hidden flex items-center justify-center p-3 ${
                shake ? 'animate-shake' : ''
              }`}
            >
              {level.art}
            </div>

            {/* answer area */}
            <div className="text-white text-center mt-3 min-h-[128px] flex flex-col items-center justify-center">
              <span className="text-xl opacity-80">↓</span>
              {level.kind === 'grid' ? (
                <div className="grid grid-cols-3 gap-x-9 gap-y-3 mt-2 ink-font">
                  {level.options.map((opt) => {
                    const isCrossed = crossed.has(opt);
                    const isAnswer = status === 'solved' && opt === level.answer;
                    return (
                      <button
                        key={opt}
                        onClick={() => pickOption(opt)}
                        disabled={status !== 'playing' || isCrossed}
                        className={`w-11 h-11 text-3xl leading-none rounded-full transition-all ${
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
              ) : (
                <div className="flex flex-wrap justify-center gap-x-1.5 gap-y-3 mt-3 px-2 ink-font">
                  {wordSlots.map((s) =>
                    s.kind === 'gap' ? (
                      <span key={s.i} className="w-4" />
                    ) : (
                      <span
                        key={s.i}
                        className={`w-7 h-10 flex items-end justify-center text-3xl leading-none border-b-[3px] ${
                          s.kind === 'revealed' ? 'border-[#ffd166] text-[#ffd166]' : 'border-white/70'
                        }`}
                      >
                        {s.ch}
                      </span>
                    ),
                  )}
                </div>
              )}
            </div>
          </div>

          {/* hint buttons */}
          <div className="w-full flex items-center justify-between mt-4">
            <div className="text-white/80 text-xs font-semibold leading-tight">
              <div>🔨 {level.kind === 'grid' ? 'remove 3 wrong' : 'remove 5 letters'} · 1🪶</div>
              <div>🪄 {level.kind === 'grid' ? 'leave 2 options' : 'reveal a letter'} · 2🪶</div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={useHammer}
                disabled={status !== 'playing'}
                className="w-14 h-14 rounded-2xl bg-[#f3e6d4] text-3xl shadow-[0_4px_0_#c9a98a] active:translate-y-1 active:shadow-none disabled:opacity-40"
                title="Hammer: remove wrong options (1 feather)"
              >
                🔨
              </button>
              <button
                onClick={useWand}
                disabled={status !== 'playing'}
                className="w-14 h-14 rounded-2xl bg-[#f3e6d4] text-3xl shadow-[0_4px_0_#c9a98a] active:translate-y-1 active:shadow-none disabled:opacity-40"
                title="Wand: reveal (2 feathers)"
              >
                🪄
              </button>
            </div>
          </div>

          {/* overlays */}
          {status !== 'playing' && (
            <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-center p-5 pointer-events-none">
              <div className="pointer-events-auto w-full bg-white rounded-2xl p-4 shadow-xl text-[#5b4636]">
                {status === 'solved' ? (
                  <>
                    <div className="text-2xl font-black text-[#2e9b2e]">
                      {finished ? '🎉 YOU ESCAPED!' : '✅ MYSTERY SOLVED'}
                    </div>
                    <div className="mt-1 text-sm">
                      Answer: <b className="ink-font text-lg">{level.answer}</b>
                      {!usedHint && <span className="ml-2 text-[#b58a5a]">+1 🪶</span>}
                    </div>
                    {level.note && <p className="mt-2 text-sm leading-snug text-[#7a5c44]">💡 {level.note}</p>}
                    <button
                      onClick={finished ? restartAll : nextLevel}
                      className="mt-3 w-full py-3 rounded-xl bg-[#2e9b2e] text-white font-extrabold text-lg active:scale-[0.98]"
                    >
                      {finished ? 'PLAY AGAIN' : 'NEXT →'}
                    </button>
                  </>
                ) : (
                  <>
                    <div className="text-2xl font-black text-[#c7382b]">❌ MYSTERY UNSOLVED</div>
                    <p className="mt-1 text-sm text-[#7a5c44]">Three mistakes. Take another look at the picture!</p>
                    <button
                      onClick={retry}
                      className="mt-3 w-full py-3 rounded-xl bg-[#c7382b] text-white font-extrabold text-lg active:scale-[0.98]"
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
        <footer className="bg-[#f3e6d4] px-2 pt-3 pb-5 select-none">
          {level.kind === 'word' ? (
            <div className="flex flex-col gap-2">
              {KEY_ROWS.map((row, r) => (
                <div key={row} className="flex justify-center gap-1.5">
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
            <p className="text-center text-[#8a6b4f] text-sm font-semibold py-4">Tap the answer above.</p>
          )}
        </footer>
      </div>
    </main>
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
      className={`${wide ? 'w-14' : 'w-8'} h-11 rounded-lg bg-white font-black text-lg shadow-[0_3px_0_#d9c3ab] active:translate-y-[2px] active:shadow-none transition-colors ${
        removed ? 'opacity-20 cursor-not-allowed' : accent ? 'text-white bg-[#2e9b2e] shadow-[0_3px_0_#1f6e1f]' : 'text-[#9c4b2f]'
      }`}
    >
      {label}
    </button>
  );
}
