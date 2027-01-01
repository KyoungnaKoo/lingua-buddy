import type { ReactNode } from 'react';
import { SCENE_LEVELS } from './scenes';

/* ------------------------------------------------------------------ */
/*  Gap Letters: negative space.                                       */
/*  Every piece is a black silhouette (a creature or a thing). The     */
/*  letter's strokes are cut out of each piece by a mask, so when one  */
/*  piece is laid over the other in the right place the paper-coloured */
/*  gap between them spells the letter. The pieces overlap everywhere  */
/*  else, so alone each is just a drawing with a few straight edges.   */
/*  Pieces are drawn in "solved" coordinates; the scene keeps an       */
/*  offset per piece and is solved when every offset agrees.           */
/* ------------------------------------------------------------------ */

// cut: extra mask content for this piece only (black = cut away from this piece).
export type Piece = { body: string; fillRule?: 'nonzero' | 'evenodd'; cut?: () => ReactNode; deco?: () => ReactNode };

export type LevelBase = {
  room: number;
  prompt: string;
  answer: string;
  note?: string;
  cut: () => ReactNode; // letter strokes, as mask content (black = cut away)
  pieces: Record<string, Piece>;
  // Stage geometry for this level: the SVG viewBox, the stage's aspect ratio, and where the loose
  // pieces wait (scene centre of each piece). Defaults depend on the level kind.
  layout?: { viewBox: string; aspect: string; slots: [number, number][] };
};
// grid: pick the letter that appeared. word: type the word that appeared.
export type Level = (LevelBase & { kind: 'grid'; options: string[] }) | (LevelBase & { kind: 'word' });

export const ROOMS = ['ROOM 1 · HOLES'];
export const INK = '#141414';
export const PAPER = '#e9e5dc';
const W = 16; // letter stroke width (the gap)

export const Eye = ({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={PAPER} stroke="none" />;
export const Smile = ({ x, y, w = 10 }: { x: number; y: number; w?: number }) => (
  <path d={`M${x - w / 2} ${y} q${w / 2} ${w * 0.5} ${w} 0`} stroke={PAPER} strokeWidth={2.2} fill="none" />
);
export const Cut = ({ d }: { d: string }) => <path d={d} stroke="black" strokeWidth={W} fill="none" strokeLinecap="butt" strokeLinejoin="miter" />;
export const Joint = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={W / 2} fill="black" stroke="none" />;

export const LEVELS: Level[] = SCENE_LEVELS;
