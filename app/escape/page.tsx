'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { INK, LEVELS, ROOMS, type Level } from './levels';

const STORAGE_KEY = 'lingua-buddy:escape:v1';
const MAX_MISTAKES = 3;
const START_FEATHERS = 3;
const SNAP = 18;

type Saved = { level: number; feathers: number };

function loadSaved(): Saved {
  const fallback = { level: 0, feathers: START_FEATHERS };
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<Saved>;
    const level = typeof parsed.level === 'number' && parsed.level >= 0 && parsed.level < LEVELS.length ? parsed.level : 0;
    const feathers = typeof parsed.feathers === 'number' && parsed.feathers >= 0 ? parsed.feathers : START_FEATHERS;
    return { level, feathers };
  } catch {
    return fallback;
  }
}

function shuffle<T>(arr: T[]): T[] {
  const r = [...arr];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Offset = { x: number; y: number };
type SceneState = { off: Record<string, Offset>; top: string[] };
type HitBox = { x: number; y: number; w: number; h: number };

function initScene(level: Level): SceneState {
  const off: Record<string, Offset> = {};
  for (const [id, p] of Object.entries(level.pieces)) off[id] = { x: p.start[0], y: p.start[1] };
  return { off, top: Object.keys(level.pieces) };
}

function isSolved(off: Record<string, Offset>) {
  const ids = Object.keys(off);
  const a = off[ids[0]];
  return ids.every((id) => Math.abs(off[id].x - a.x) < 4 && Math.abs(off[id].y - a.y) < 4);
}

/* ------------------------------------------------------------------ */
/*  Interactive scene: drag the drawings onto each other               */
/* ------------------------------------------------------------------ */
function Scene({ level, revealed, onReveal, locked }: { level: Level; revealed: boolean; onReveal: () => void; locked: boolean }) {
  const [s, setS] = useState<SceneState>(() => initScene(level));
  const [hit, setHit] = useState<Record<string, HitBox>>({});
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ id: string; dx: number; dy: number } | null>(null);

  // Measure each drawing once so the whole piece (strokes included) is grabbable.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const next: Record<string, HitBox> = {};
    svg.querySelectorAll<SVGGElement>('g[data-piece]').forEach((g) => {
      const b = g.getBBox();
      next[g.dataset.piece!] = { x: b.x - 12, y: b.y - 12, w: b.width + 24, h: b.height + 24 };
    });
    setHit(next);
  }, [level]);

  useEffect(() => {
    if (!revealed && isSolved(s.off)) onReveal();
  }, [s, revealed, onReveal]);

  const toSvg = (e: PointerEvent) => {
    const svg = svgRef.current!;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM()!.inverse());
  };

  const onDown = (id: string) => (e: PointerEvent<SVGGElement>) => {
    if (locked) return;
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    const p = toSvg(e);
    const o = s.off[id];
    drag.current = { id, dx: p.x - o.x, dy: p.y - o.y };
    setS((st) => ({ ...st, top: [...st.top.filter((t) => t !== id), id] }));
  };

  const onMove = (e: PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const p = toSvg(e);
    const nx = clamp(p.x - d.dx, -150, 150);
    const ny = clamp(p.y - d.dy, -95, 95);
    setS((st) => ({ ...st, off: { ...st.off, [d.id]: { x: nx, y: ny } } }));
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    setS((st) => {
      const me = st.off[d.id];
      for (const [id, o] of Object.entries(st.off)) {
        if (id !== d.id && Math.hypot(o.x - me.x, o.y - me.y) < SNAP) return { ...st, off: { ...st.off, [d.id]: { ...o } } };
      }
      return st;
    });
  };

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 320 200"
      className="w-full h-full"
      fill="none"
      stroke={INK}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
      style={{ touchAction: 'none' }}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {s.top.map((id) => (
        <g key={id} transform={`translate(${s.off[id].x} ${s.off[id].y})`} style={{ cursor: 'grab' }} onPointerDown={onDown(id)}>
          {hit[id] && <rect x={hit[id].x} y={hit[id].y} width={hit[id].w} height={hit[id].h} fill="transparent" stroke="none" />}
          <g data-piece={id}>{level.pieces[id].draw()}</g>
        </g>
      ))}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Game shell                                                         */
/* ------------------------------------------------------------------ */
const noopSubscribe = () => () => {};

export default function EscapePage() {
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [levelIndex, setLevelIndex] = useState(() => loadSaved().level);
  const [feathers, setFeathers] = useState(() => loadSaved().feathers);
  const [attempt, setAttempt] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState<'playing' | 'solved' | 'failed'>('playing');
  const [usedHint, setUsedHint] = useState(false);
  const [shake, setShake] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [crossed, setCrossed] = useState<Set<string>>(() => new Set());

  const level = LEVELS[levelIndex];
  const finished = levelIndex >= LEVELS.length - 1 && status === 'solved';

  useEffect(() => {
    if (!mounted) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ level: levelIndex, feathers })); } catch { /* ignore */ }
  }, [mounted, levelIndex, feathers]);

  const resetLevelState = useCallback(() => {
    setMistakes(0);
    setStatus('playing');
    setUsedHint(false);
    setRevealed(false);
    setCrossed(new Set());
    setAttempt((a) => a + 1);
  }, []);

  const bump = useCallback(() => {
    setShake(true);
    setTimeout(() => setShake(false), 450);
  }, []);
  const onReveal = useCallback(() => setRevealed(true), []);

  const pickOption = (opt: string) => {
    if (status !== 'playing' || crossed.has(opt)) return;
    if (opt === level.answer) {
      setStatus('solved');
      if (!usedHint) setFeathers((f) => f + 1);
    } else {
      setCrossed((c) => new Set(c).add(opt));
      bump();
      setMistakes((m) => {
        const next = m + 1;
        if (next >= MAX_MISTAKES) setStatus('failed');
        return next;
      });
    }
  };

  const spendFeather = (cost: number) => {
    if (feathers < cost) {
      bump();
      return false;
    }
    setFeathers((f) => f - cost);
    setUsedHint(true);
    return true;
  };
  const useHammer = () => {
    if (status !== 'playing') return;
    const wrong = shuffle(level.options.filter((o) => o !== level.answer && !crossed.has(o)));
    if (wrong.length === 0 || !spendFeather(1)) return;
    setCrossed((c) => {
      const n = new Set(c);
      wrong.slice(0, 3).forEach((o) => n.add(o));
      return n;
    });
  };
  const useWand = () => {
    if (status !== 'playing') return;
    const wrong = shuffle(level.options.filter((o) => o !== level.answer && !crossed.has(o)));
    if (wrong.length <= 1 || !spendFeather(2)) return;
    setCrossed((c) => {
      const n = new Set(c);
      wrong.slice(0, wrong.length - 1).forEach((o) => n.add(o));
      return n;
    });
  };

  const nextLevel = () => {
    if (levelIndex < LEVELS.length - 1) setLevelIndex((i) => i + 1);
    resetLevelState();
  };
  const restartAll = () => {
    setLevelIndex(0);
    setFeathers(START_FEATHERS);
    resetLevelState();
  };

  if (!mounted) return <main className="min-h-screen bg-[#1c1b19]" aria-busy="true" />;

  const bg = status === 'solved' ? 'bg-[#4bd34b]' : status === 'failed' ? 'bg-[#d8453a]' : 'bg-[#111]';
  const headline = status === 'solved' ? 'Mystery solved' : status === 'failed' ? 'Mystery unsolved' : revealed ? 'Which letter appeared?' : level.prompt;

  return (
    <main className="min-h-screen bg-[#1c1b19] flex items-start justify-center sm:py-6">
      <div className="w-full max-w-[420px] min-h-screen sm:min-h-0 sm:rounded-[28px] overflow-hidden bg-[#f6efe4] shadow-2xl flex flex-col">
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
                    className={`w-7 h-7 rounded-full border-[3px] border-[#e4cdb8] transition-colors ${i < mistakes ? 'bg-[#e0583a] border-[#e0583a]' : 'bg-white'}`}
                  />
                ))}
              </div>
            </div>
            <button onClick={restartAll} title="Restart from level 1" className="text-[#c7a98f] text-xs font-bold hover:text-[#8a6b4f]">
              RESET
            </button>
          </div>
          <div className="flex items-center justify-between mt-3 text-[#8a6b4f] font-extrabold text-sm tracking-wide">
            <span>
              LEVEL {levelIndex + 1} <span className="ml-2">🪶 {feathers}</span>
            </span>
            <span className={`uppercase ${revealed && status === 'playing' ? 'text-[#2e9b2e]' : ''}`}>{headline}</span>
          </div>
        </header>

        <section className={`relative flex-1 flex flex-col items-center px-5 pt-5 pb-4 transition-colors duration-500 ${bg}`}>
          <div className="w-full rounded-[22px] bg-[#111] p-3 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
            <div className={`w-full aspect-[8/5] rounded-md bg-[#e9e5dc] paper-grain overflow-hidden flex items-center justify-center p-3 select-none ${shake ? 'animate-shake' : ''}`}>
              <Scene key={`${levelIndex}-${attempt}`} level={level} revealed={revealed} onReveal={onReveal} locked={status !== 'playing'} />
            </div>
            <div className="text-white text-center mt-3 min-h-[128px] flex flex-col items-center justify-center">
              <span className="text-xl opacity-80">↓</span>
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
                        isAnswer ? 'border-2 border-dashed border-white scale-110' : isCrossed ? 'opacity-25 line-through' : 'hover:bg-white/10 active:scale-95'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="w-full flex items-center justify-between mt-4">
            <div className="text-white/80 text-xs font-semibold leading-tight">
              <div>🔨 remove 3 wrong · 1🪶</div>
              <div>🪄 leave 2 options · 2🪶</div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={useHammer}
                disabled={status !== 'playing'}
                title="Hammer: remove wrong options (1 feather)"
                className="w-14 h-14 rounded-2xl bg-[#f3e6d4] text-3xl shadow-[0_4px_0_#c9a98a] active:translate-y-1 active:shadow-none disabled:opacity-40"
              >
                🔨
              </button>
              <button
                onClick={useWand}
                disabled={status !== 'playing'}
                title="Wand: leave two options (2 feathers)"
                className="w-14 h-14 rounded-2xl bg-[#f3e6d4] text-3xl shadow-[0_4px_0_#c9a98a] active:translate-y-1 active:shadow-none disabled:opacity-40"
              >
                🪄
              </button>
            </div>
          </div>

          {status !== 'playing' && (
            <div className="absolute inset-x-0 bottom-0 top-0 flex items-end justify-center p-5 pointer-events-none">
              <div className="pointer-events-auto w-full bg-white rounded-2xl p-4 shadow-xl text-[#5b4636]">
                {status === 'solved' ? (
                  <>
                    <div className="text-2xl font-black text-[#2e9b2e]">{finished ? '🎉 YOU ESCAPED!' : '✅ MYSTERY SOLVED'}</div>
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
                    <p className="mt-1 text-sm text-[#7a5c44]">Three mistakes. Try overlapping the drawings differently!</p>
                    <button onClick={resetLevelState} className="mt-3 w-full py-3 rounded-xl bg-[#c7382b] text-white font-extrabold text-lg active:scale-[0.98]">
                      TRY AGAIN
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </section>

        <footer className="bg-[#f3e6d4] px-2 pt-3 pb-5 select-none">
          <p className="text-center text-[#8a6b4f] text-sm font-semibold py-4">Drag the drawings onto each other. A letter will appear.</p>
        </footer>
      </div>
    </main>
  );
}
