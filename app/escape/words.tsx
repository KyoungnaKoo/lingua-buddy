import type { ReactNode } from 'react';
import { Cut, Joint, INK, PAPER, type LevelBase } from './levels';

/* ------------------------------------------------------------------ */
/*  Gap Words: a whole word hides between two jaws.                    */
/*  The black area between the letters' strokes is split, region by    */
/*  region, between an upper jaw and a lower jaw so that every stroke  */
/*  has one side on each jaw. A jaw's "teeth" are those regions: alone */
/*  the gaps between its teeth are far wider than a stroke, so no      */
/*  letter shows. Close the jaws and only the strokes stay open.       */
/*  Regions next to each other across a stroke must belong to         */
/*  different jaws, which is only possible for letters whose counters  */
/*  all touch the top or the bottom (I V W N M X U) and for words      */
/*  whose neighbouring letters agree on the jaw of the gap between     */
/*  them. `I` flips that jaw.                                          */
/* ------------------------------------------------------------------ */

type Jaw = 'upper' | 'lower';
// kind/at: what the region looks like and a point inside it that is well clear of every stroke,
// where the OTHER jaw may draw a small ornament (see Theme.ornaments).
type Kind = 'down' | 'up' | 'ur' | 'll' | 'gap';
type Region = { jaw: Jaw; d: string; kind?: Kind; at?: Pt };
type Pt = [number, number];
type Glyph = {
  w: number;
  left: Jaw | 'flip';
  right: Jaw | 'flip';
  strokes: (x: number) => string[];
  joints?: (x: number) => Pt[];
  regions: (x: number) => Region[];
};

const T = 50; // top of the letters
const B = 150; // bottom of the letters

// Polygon path, forced clockwise (screen coordinates) so every subpath of a jaw fills the same way.
function poly(pts: Pt[]): string {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    area += x1 * y2 - x2 * y1;
  }
  const p = area < 0 ? [...pts].reverse() : pts;
  return `M${p.map(([x, y]) => `${x} ${y}`).join(' L')} Z`;
}

const GLYPHS: Record<string, Glyph> = {
  I: { w: 0, left: 'flip', right: 'flip', strokes: (x) => [`M${x} ${T} V${B}`], regions: () => [] },
  V: {
    w: 60, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} L${x + 30} ${B}`, `M${x + 60} ${T} L${x + 30} ${B}`],
    joints: (x) => [[x + 30, B]],
    regions: (x) => [
      { jaw: 'upper', d: poly([[x, T], [x + 60, T], [x + 30, B]]), kind: 'down', at: [x + 30, 68] },
      { jaw: 'lower', d: poly([[x, T], [x + 30, B], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 60, T], [x + 60, B], [x + 30, B]]) },
    ],
  },
  W: {
    w: 80, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} L${x + 20} ${B}`, `M${x + 20} ${B} L${x + 40} ${T}`, `M${x + 40} ${T} L${x + 60} ${B}`, `M${x + 60} ${B} L${x + 80} ${T}`],
    joints: (x) => [[x + 20, B], [x + 40, T], [x + 60, B]],
    regions: (x) => [
      { jaw: 'upper', d: poly([[x, T], [x + 40, T], [x + 20, B]]), kind: 'down', at: [x + 20, 64] },
      { jaw: 'lower', d: poly([[x + 20, B], [x + 40, T], [x + 60, B]]), kind: 'up', at: [x + 40, 136] },
      { jaw: 'upper', d: poly([[x + 40, T], [x + 80, T], [x + 60, B]]), kind: 'down', at: [x + 60, 64] },
      { jaw: 'lower', d: poly([[x, T], [x + 20, B], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 80, T], [x + 80, B], [x + 60, B]]) },
    ],
  },
  N: {
    w: 70, left: 'upper', right: 'lower',
    strokes: (x) => [`M${x} ${T} V${B}`, `M${x} ${T} L${x + 70} ${B}`, `M${x + 70} ${T} V${B}`],
    joints: (x) => [[x, T], [x + 70, B]],
    regions: (x) => [
      { jaw: 'lower', d: poly([[x, T], [x + 70, B], [x, B]]), kind: 'll', at: [x + 26, 128] },
      { jaw: 'upper', d: poly([[x, T], [x + 70, T], [x + 70, B]]), kind: 'ur', at: [x + 51, 74] },
    ],
  },
  M: {
    w: 80, left: 'upper', right: 'upper',
    strokes: (x) => [`M${x} ${T} V${B}`, `M${x} ${T} L${x + 40} ${B}`, `M${x + 40} ${B} L${x + 80} ${T}`, `M${x + 80} ${T} V${B}`],
    joints: (x) => [[x, T], [x + 40, B], [x + 80, T]],
    regions: (x) => [
      { jaw: 'lower', d: poly([[x, T], [x + 40, B], [x, B]]), kind: 'll', at: [x + 17, 138] },
      { jaw: 'upper', d: poly([[x, T], [x + 80, T], [x + 40, B]]), kind: 'down', at: [x + 40, 70] },
      { jaw: 'lower', d: poly([[x + 80, T], [x + 80, B], [x + 40, B]]), kind: 'll', at: [x + 63, 138] },
    ],
  },
  X: {
    w: 60, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} L${x + 60} ${B}`, `M${x + 60} ${T} L${x} ${B}`],
    joints: (x) => [[x + 30, 100]],
    regions: (x) => [
      { jaw: 'upper', d: poly([[x, T], [x + 60, T], [x + 30, 100]]), kind: 'down', at: [x + 30, 64] },
      { jaw: 'lower', d: poly([[x + 30, 100], [x + 60, B], [x, B]]), kind: 'up', at: [x + 30, 136] },
      { jaw: 'lower', d: poly([[x, T], [x + 30, 100], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 60, T], [x + 60, B], [x + 30, 100]]) },
    ],
  },
  U: {
    w: 60, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} V110 Q${x} 142 ${x + 30} 142 Q${x + 60} 142 ${x + 60} 110 V${T}`],
    regions: (x) => [
      { jaw: 'upper', d: `M${x} ${T} H${x + 60} V110 Q${x + 60} 142 ${x + 30} 142 Q${x} 142 ${x} 110 Z`, kind: 'down', at: [x + 30, 90] },
      { jaw: 'lower', d: `M${x} 110 Q${x} 142 ${x + 30} 142 V${B} H${x} Z` },
      { jaw: 'lower', d: `M${x + 30} 142 Q${x + 60} 142 ${x + 60} 110 V${B} H${x + 30} Z` },
    ],
  },
};

/* ---------------- Themes: what the two jaws look like ---------------- */
// A theme only draws the parts that are free: the outer outline of each jaw's bar (anything above
// y=54 for the upper bar, below y=146 for the lower bar) and paper-coloured ornaments. The teeth
// between the strokes are fixed by the letters.
type Frame = { x0: number; x1: number; mid: number; total: number };
export type Theme = {
  name: string;
  prompt: string;
  upperBar: (f: Frame) => string;
  lowerBar: (f: Frame) => string;
  upperDeco: (f: Frame) => ReactNode;
  lowerDeco: (f: Frame) => ReactNode;
  // Ornament per region kind, drawn by the jaw that does NOT own the region (so it hides when closed).
  ornaments: Partial<Record<Kind, Orn>>;
  // Parts of each half that reach into the other half's territory, so the two drawings overlap when
  // closed (and look nothing like two halves of one board when apart). Must stay clear of the strokes.
  upperReach: (f: Frame) => string;
  lowerReach: (f: Frame) => string;
};
// Small ink line-art, at most ~14px, drawn by one jaw inside a gap the other jaw will cover.
type Orn = (x: number, y: number) => ReactNode;
const ink = (d: string, w = 2) => <path d={d} stroke={INK} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const ORN: Record<string, Orn> = {
  bird: (x, y) => ink(`M${x - 7} ${y} q3.5 -5 7 0 q3.5 -5 7 0`),
  birds: (x, y) => ink(`M${x - 6} ${y - 4} q3 -4 6 0 q3 -4 6 0 M${x - 3} ${y + 5} q2.5 -3.5 5 0 q2.5 -3.5 5 0`, 1.6),
  flower: (x, y) => <>{ink(`M${x} ${y + 8} v-6`, 1.6)}<circle cx={x} cy={y - 2} r={3.2} fill="none" stroke={INK} strokeWidth={1.6} /><circle cx={x} cy={y - 2} r={1} fill={INK} /></>,
  tulip: (x, y) => ink(`M${x} ${y + 8} v-6 M${x - 4} ${y + 2} v-6 q4 3 8 0 v6 Z`, 1.6),
  sun: (x, y) => <><circle cx={x} cy={y} r={4} fill="none" stroke={INK} strokeWidth={1.8} />{ink(`M${x} ${y - 8} v2 M${x} ${y + 6} v2 M${x - 8} ${y} h2 M${x + 6} ${y} h2 M${x - 5.5} ${y - 5.5} l1.4 1.4 M${x + 4} ${y + 4} l1.4 1.4 M${x + 5.5} ${y - 5.5} l-1.4 1.4 M${x - 4} ${y + 4} l-1.4 1.4`, 1.6)}</>,
  moon: (x, y) => ink(`M${x + 2} ${y - 6} a6 6 0 1 0 0 12 a4.5 4.5 0 1 1 0 -12 Z`, 1.6),
  star: (x, y) => ink(`M${x} ${y - 5} l1.5 3.5 l3.8 .4 l-2.9 2.6 l.9 3.8 l-3.3 -2 l-3.3 2 l.9 -3.8 l-2.9 -2.6 l3.8 -.4 Z`, 1.4),
  sparkle: (x, y) => ink(`M${x} ${y - 5} v10 M${x - 5} ${y} h10`, 1.6),
  bat: (x, y) => ink(`M${x - 8} ${y} q4 -6 7 -1 q1 -3 2 0 q3 -5 7 1 q-4 1 -5 4 q-2 -2 -4 0 q-1 -3 -7 -4 Z`, 1.4),
  mushroom: (x, y) => ink(`M${x - 6} ${y + 1} q6 -9 12 0 Z M${x - 2} ${y + 1} v6 h4 v-6`, 1.6),
  snail: (x, y) => <><circle cx={x + 2} cy={y + 1} r={4} fill="none" stroke={INK} strokeWidth={1.6} />{ink(`M${x - 2} ${y + 5} h-6 q-2 -6 2 -8 M${x - 6} ${y - 3} l-1 -3 M${x - 5} ${y - 3} l1 -3`, 1.6)}</>,
  crystal: (x, y) => ink(`M${x} ${y - 7} l5 6 l-5 8 l-5 -8 Z M${x - 5} ${y - 1} h10`, 1.4),
  pine: (x, y) => ink(`M${x} ${y + 8} v-4 M${x - 6} ${y + 4} l6 -12 l6 12 Z M${x - 4} ${y - 1} l4 -8 l4 8`, 1.6),
  snowflake: (x, y) => ink(`M${x} ${y - 6} v12 M${x - 5.2} ${y - 3} l10.4 6 M${x - 5.2} ${y + 3} l10.4 -6`, 1.4),
  snowman: (x, y) => <><circle cx={x} cy={y + 3} r={4.2} fill="none" stroke={INK} strokeWidth={1.6} /><circle cx={x} cy={y - 4} r={3} fill="none" stroke={INK} strokeWidth={1.6} /><circle cx={x - 1} cy={y - 4.5} r={0.6} fill={INK} /><circle cx={x + 1} cy={y - 4.5} r={0.6} fill={INK} /></>,
  diamond: (x, y) => ink(`M${x} ${y - 6} l5 4 l-5 8 l-5 -8 Z M${x - 5} ${y - 2} h10 M${x - 2.5} ${y - 6} l-2.5 4 l5 8`, 1.4),
  heart: (x, y) => ink(`M${x} ${y + 6} q-8 -6 -5 -10 q3 -3 5 1 q2 -4 5 -1 q3 4 -5 10 Z`, 1.6),
  fish: (x, y) => <>{ink(`M${x - 7} ${y} q6 -6 12 0 q-6 6 -12 0 Z M${x + 4} ${y} l4 -4 v8 Z`, 1.6)}<circle cx={x - 4} cy={y - 1} r={0.8} fill={INK} /></>,
  bubbles: (x, y) => <><circle cx={x - 3} cy={y + 3} r={2.4} fill="none" stroke={INK} strokeWidth={1.4} /><circle cx={x + 3} cy={y - 2} r={1.6} fill="none" stroke={INK} strokeWidth={1.4} /><circle cx={x - 1} cy={y - 6} r={1} fill="none" stroke={INK} strokeWidth={1.2} /></>,
  bone: (x, y) => ink(`M${x - 6} ${y} h12 M${x - 6} ${y} m-1 -2 a2 2 0 1 0 0 4 M${x - 6} ${y} m1 -2 a2 2 0 1 1 0 4 M${x + 6} ${y} m-1 -2 a2 2 0 1 0 0 4 M${x + 6} ${y} m1 -2 a2 2 0 1 1 0 4`, 1.4),
  droplet: (x, y) => ink(`M${x} ${y - 6} q5 7 0 11 q-5 -4 0 -11 Z`, 1.5),
  clover: (x, y) => ink(`M${x} ${y + 7} v-5 M${x} ${y + 2} q-6 -1 -4 -6 q4 -2 4 2 q0 -4 4 -2 q2 5 -4 6 Z`, 1.5),
};

const Dot = ({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={PAPER} stroke="none" />;
const PaperPath = ({ d, w = 2.2 }: { d: string; w?: number }) => <path d={d} stroke={PAPER} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Blob = ({ d }: { d: string }) => <path d={d} fill={INK} stroke="none" />;

export const THEMES: Record<string, Theme> = {
  // Stalactites hang from the ceiling, stalagmites rise from the floor; close the cave.
  cave: {
    name: 'cave', prompt: 'Close the cave.',
    upperReach: ({ x0, x1 }) => `M${x0 - 44} 40 H${x0 - 2} L${x0 - 20} 120 L${x0 - 28} 190 L${x0 - 36} 120 Z M${x1 + 2} 40 H${x1 + 44} L${x1 + 36} 130 L${x1 + 2} 196 L${x1 + 20} 130 Z`,
    lowerReach: ({ x0, x1 }) => `M${x0 - 44} 160 L${x0 - 36} 60 L${x0 - 30} 8 L${x0 - 2} 60 L${x0 - 2} 160 Z M${x1 + 2} 160 L${x1 + 2} 70 L${x1 + 30} 14 L${x1 + 38} 70 L${x1 + 44} 160 Z`,
    ornaments: { down: ORN.bat, up: ORN.mushroom, ur: ORN.crystal, ll: ORN.snail, gap: ORN.sparkle },
    upperBar: ({ x0, x1, mid }) => `M${x0 - 14} 54 V34 L${x0 + 10} 14 L${x0 + 50} 24 L${mid - 30} 4 L${mid + 24} 18 L${x1 - 50} 2 L${x1 - 14} 20 L${x1 + 14} 30 V54 Z`,
    lowerBar: ({ x0, x1, mid }) => `M${x0 - 14} 146 H${x1 + 14} V178 L${x1 - 30} 190 L${mid + 10} 182 L${mid - 40} 194 L${x0 + 20} 186 L${x0 - 14} 176 Z`,
    upperDeco: ({ mid }) => (
      <>
        <Dot x={mid - 6} y={36} r={2.2} /><Dot x={mid + 6} y={36} r={2.2} />
        <Blob d={`M${mid - 70} 30 q6 -10 12 0 q-6 4 -12 0 Z M${mid - 60} 30 q6 10 12 0 q-6 -4 -12 0 Z`} />
      </>
    ),
    lowerDeco: ({ x0, x1 }) => (
      <>
        <PaperPath d={`M${x0 + 30} 176 l6 -12 l6 12 Z M${x0 + 42} 176 l5 -8 l5 8 Z`} w={1.8} />
        <PaperPath d={`M${x1 - 52} 178 l7 -14 l7 14 Z`} w={1.8} />
        <Dot x={x1 - 30} y={170} r={1.6} /><Dot x={x1 - 22} y={166} r={1.2} />
      </>
    ),
  },
  // A thundercloud over a meadow: the lightning hides between them.
  storm: {
    name: 'storm', prompt: 'Bring the storm down.',
    upperReach: ({ x0, x1 }) => `M${x0 - 2} 40 H${x0 - 2} V150 Q${x0 - 27} 176 ${x0 - 2} 150 Z M${x1 + 2} 40 H${x1 + 40} V170 Q${x1 + 27} 196 ${x1 + 2} 170 Z`,
    lowerReach: ({ x0, x1 }) => `M${x0 - 46} 150 L${x0 - 27} 10 L${x0 - 2} 150 Z M${x0 - 31} 150 H${x0 - 23} V176 H${x0 - 31} Z M${x1 + 2} 150 L${x1 + 27} 24 L${x1 + 46} 150 Z M${x1 + 23} 150 H${x1 + 31} V176 H${x1 + 23} Z`,
    ornaments: { down: ORN.bird, up: ORN.tulip, ur: ORN.sun, ll: ORN.flower, gap: ORN.droplet },
    upperBar: ({ x0, x1, mid, total }) => {
      const a = x0 + total * 0.22, b = x1 - total * 0.22;
      return `M${x0 - 6} 54 V38 Q${x0 - 16} 14 ${x0 + 14} 12 Q${a - 10} -16 ${a + 26} 2 Q${mid} -22 ${b - 20} -2 Q${b + 20} -14 ${x1 - 10} 12 Q${x1 + 18} 16 ${x1 + 6} 40 V54 Z`;
    },
    lowerBar: ({ x0, x1, mid }) => `M${x0 - 6} 146 H${x1 + 6} V162 Q${x1 + 6} 196 ${mid} 200 Q${x0 - 6} 196 ${x0 - 6} 162 Z`,
    upperDeco: ({ mid }) => (
      <>
        <PaperPath d={`M${mid + 4} 8 l-8 14 h8 l-8 16`} w={2.6} />
        <Dot x={mid - 60} y={20} r={2} /><Dot x={mid + 58} y={16} r={2} />
      </>
    ),
    lowerDeco: ({ x0, x1 }) => (
      <>
        <PaperPath d={`M${x0 + 26} 178 v-10 M${x0 + 22} 170 q4 -8 8 0 M${x1 - 30} 180 v-12 M${x1 - 34} 170 q4 -8 8 0`} />
        <Dot x={x0 + 26} y={166} r={2.4} /><Dot x={x1 - 30} y={166} r={2.4} />
        <PaperPath d={`M${x0 + 50} 176 q6 -6 12 0 M${x1 - 60} 178 q6 -6 12 0`} />
      </>
    ),
  },
  // Icicles from a snowy roof meet the pines on the hill.
  winter: {
    name: 'winter', prompt: 'Let the icicles grow.',
    upperReach: ({ x0, x1 }) => `M${x0 - 44} 40 H${x0 - 2} L${x0 - 20} 110 L${x0 - 28} 180 L${x0 - 36} 110 Z M${x1 + 2} 40 H${x1 + 44} L${x1 + 36} 100 L${x1 + 2} 170 L${x1 + 20} 100 Z`,
    lowerReach: ({ x0, x1 }) => `M${x0 - 50} 156 L${x0 - 28} 70 L${x0 - 2} 156 Z M${x0 - 44} 110 L${x0 - 28} 30 L${x0 - 2} 110 Z M${x1 + 2} 156 L${x1 + 2} 60 L${x1 + 50} 156 Z M${x1 + 2} 104 L${x1 + 2} 20 L${x1 + 44} 104 Z`,
    ornaments: { down: ORN.snowflake, up: ORN.pine, ur: ORN.moon, ll: ORN.snowman, gap: ORN.star },
    upperBar: ({ x0, x1 }) => `M${x0 - 10} 54 V38 Q${x0 - 10} 26 ${x0 + 2} 26 H${x1 - 2} Q${x1 + 10} 26 ${x1 + 10} 38 V54 Z`,
    lowerBar: ({ x0, x1, mid }) => `M${x0 - 10} 146 H${x1 + 10} V170 Q${x1 + 10} 184 ${x1 - 4} 184 H${mid + 26} l-8 10 l-8 -10 H${x0 + 4} Q${x0 - 10} 184 ${x0 - 10} 170 Z`,
    upperDeco: ({ x0, x1, mid }) => (
      <>
        <PaperPath d={`M${x0 + 24} 34 v8 m-4 -4 h8 m-3 -3 l6 6 m0 -6 l-6 6`} w={1.4} />
        <PaperPath d={`M${x1 - 28} 36 v8 m-4 -4 h8 m-3 -3 l6 6 m0 -6 l-6 6`} w={1.4} />
        <Dot x={mid} y={40} r={1.6} />
      </>
    ),
    lowerDeco: ({ x0, x1 }) => (
      <>
        <Dot x={x0 + 30} y={172} r={5} /><Dot x={x0 + 30} y={162} r={3.4} />
        <circle cx={x0 + 29} cy={161} r={0.9} fill={INK} /><circle cx={x0 + 32} cy={161} r={0.9} fill={INK} />
        <PaperPath d={`M${x1 - 40} 180 l-6 -14 l-6 14 Z M${x1 - 28} 180 l-5 -10 l-5 10 Z`} w={1.6} />
      </>
    ),
  },
  // A crown rising to meet a chandelier.
  crown: {
    name: 'crown', prompt: 'Crown the king.',
    upperReach: ({ x0, x1 }) => `M${x0 - 36} 30 H${x0 - 2} V150 Q${x0 - 29} 164 ${x0 - 36} 150 Z M${x1 + 2} 30 H${x1 + 36} V150 Q${x1 + 29} 164 ${x1 + 2} 150 Z`,
    lowerReach: ({ x0, x1 }) => `M${x0 - 2} 170 V60 L${x0 - 24} 20 L${x0 - 2} 60 V170 Z M${x1 + 2} 170 V60 L${x1 + 24} 20 L${x1 + 40} 60 V170 Z`,
    ornaments: { down: ORN.diamond, up: ORN.heart, ur: ORN.star, ll: ORN.clover, gap: ORN.sparkle },
    upperBar: ({ x0, x1, mid }) => `M${x0 - 4} 54 V40 Q${x0 - 4} 30 ${x0 + 8} 30 H${mid - 4} V0 H${mid + 4} V30 H${x1 - 8} Q${x1 + 4} 30 ${x1 + 4} 40 V54 Z`,
    lowerBar: ({ x0, x1 }) => `M${x0 - 4} 146 H${x1 + 4} V186 Q${x1 + 4} 192 ${x1 - 2} 192 H${x0 + 2} Q${x0 - 4} 192 ${x0 - 4} 186 Z`,
    upperDeco: ({ x0, x1, mid, total }) => (
      <>
        {[0.18, 0.36, 0.64, 0.82].map((t) => <Blob key={t} d={`M${x0 + total * t} 30 v-10 M${x0 + total * t - 3} 20 q3 -9 6 0 q-3 3 -6 0 Z`} />)}
        {[0.18, 0.36, 0.64, 0.82].map((t) => <path key={`c${t}`} d={`M${x0 + total * t} 30 v-8`} stroke={INK} strokeWidth={2} />)}
        <PaperPath d={`M${x0 + 16} 42 h${x1 - x0 - 32}`} w={1.4} />
        <Dot x={mid} y={42} r={1.8} />
      </>
    ),
    lowerDeco: ({ x0, x1, mid, total }) => (
      <>
        <PaperPath d={`M${x0 + 10} 170 h${x1 - x0 - 20}`} w={1.6} />
        {[0.15, 0.5, 0.85].map((t) => <Dot key={t} x={x0 + total * t} y={180} r={3.2} />)}
        {[0.32, 0.68].map((t) => <PaperPath key={t} d={`M${x0 + total * t - 4} 180 l4 -4 l4 4 l-4 4 Z`} w={1.4} />)}
        <Dot x={mid} y={160} r={1.4} />
      </>
    ),
  },
  // The crocodile's snout and jaw.
  croc: {
    name: 'croc', prompt: 'Snap!',
    upperReach: ({ x0 }) => `M${x0 - 36} 34 Q${x0 - 90} 60 ${x0 - 70} 110 Q${x0 - 60} 150 ${x0 - 86} 190 Q${x0 - 60} 170 ${x0 - 50} 130 Q${x0 - 44} 100 ${x0 - 36} 60 Z`,
    lowerReach: ({ x1 }) => `M${x1 - 4} 54 H${x1 + 30} V146 H${x1 - 4} Z M${x1 + 24} 150 Q${x1 + 60} 120 ${x1 + 50} 70 Q${x1 + 46} 30 ${x1 + 70} 10 Q${x1 + 40} 20 ${x1 + 34} 60 Q${x1 + 30} 100 ${x1 + 24} 120 Z`,
    ornaments: { down: ORN.fish, up: ORN.bubbles, ur: ORN.birds, ll: ORN.bone, gap: ORN.droplet },
    upperBar: ({ x0, x1 }) => `M${x0 - 40} 54 V32 Q${x0 - 40} 14 ${x0 - 16} 14 H${x1 - 70} q10 -26 30 0 H${x1 + 4} Q${x1 + 28} 16 ${x1 + 28} 36 V54 Z`,
    lowerBar: ({ x0, x1 }) => `M${x0 - 40} 146 H${x1 + 28} V168 Q${x1 + 28} 186 ${x1 + 6} 186 H${x0 - 10} Q${x0 - 40} 186 ${x0 - 40} 160 Z`,
    upperDeco: ({ x0, x1 }) => (
      <>
        <Dot x={x1 - 55} y={10} r={3.6} /><circle cx={x1 - 54} cy={10} r={1.4} fill={INK} />
        <Dot x={x0 - 28} y={26} r={1.8} /><Dot x={x0 - 20} y={24} r={1.4} />
        <PaperPath d={`M${x0 + 10} 36 h10 M${x0 + 30} 36 h10 M${x0 + 50} 36 h10`} w={1.4} />
      </>
    ),
    lowerDeco: ({ x0, x1 }) => (
      <>
        <PaperPath d={`M${x0 + 6} 168 q10 -8 20 0 M${x0 + 32} 168 q10 -8 20 0 M${x1 - 54} 168 q10 -8 20 0 M${x1 - 28} 168 q10 -8 20 0`} w={1.6} />
        <Blob d={`M${x0 - 10} 186 q-8 14 6 18 q4 -10 -6 -18 Z M${x1 + 2} 186 q8 14 -6 18 q-4 -10 6 -18 Z`} />
      </>
    ),
  },
};

const MARGIN = 32; // board edge to first/last stroke
const GAP = 30; // between letters
const other = (j: Jaw): Jaw => (j === 'upper' ? 'lower' : 'upper');

export function wordLevel(word: string, note: string, theme: Theme = THEMES.croc, room = 0): LevelBase & { kind: 'word' } {
  const letters = word.split('').map((ch) => {
    const g = GLYPHS[ch];
    if (!g) throw new Error(`Gap Words: no glyph for "${ch}"`);
    return g;
  });
  const total = 2 * MARGIN + letters.reduce((s, g) => s + g.w, 0) + GAP * (letters.length - 1);
  const x0 = 160 - total / 2; // centre the board like the letter levels
  const x1 = x0 + total;

  const strokes: string[] = [];
  const joints: Pt[] = [];
  const regions: Region[] = [];
  let jaw: Jaw = letters[0].left === 'flip' ? 'lower' : letters[0].left;
  let x = x0 + MARGIN;
  let edge = x0; // left edge of the current gap region
  letters.forEach((g, i) => {
    if (g.left !== 'flip' && g.left !== jaw) throw new Error(`Gap Words: "${word}" cannot be split into two jaws at letter ${i + 1}`);
    regions.push({ jaw, d: poly([[edge, T], [x, T], [x, B], [edge, B]]), kind: 'gap', at: [(edge + x) / 2 - (i === 0 ? 4 : 0), jaw === 'upper' ? 84 : 116] });
    strokes.push(...g.strokes(x));
    joints.push(...(g.joints?.(x) ?? []));
    regions.push(...g.regions(x));
    jaw = g.right === 'flip' ? other(jaw) : g.right;
    edge = x + g.w;
    x = edge + GAP;
  });
  regions.push({ jaw, d: poly([[edge, T], [x1, T], [x1, B], [edge, B]]), kind: 'gap', at: [(edge + x1) / 2 + 4, jaw === 'upper' ? 84 : 116] });

  const frame: Frame = { x0, x1, mid: (x0 + x1) / 2, total };
  const body = (j: Jaw) =>
    [j === 'upper' ? theme.upperBar(frame) : theme.lowerBar(frame), j === 'upper' ? theme.upperReach(frame) : theme.lowerReach(frame), ...regions.filter((r) => r.jaw === j).map((r) => r.d)].join(' ');
  // Ornaments: jaw j draws inside the regions of the other jaw, which cover them once closed.
  const ornaments = (j: Jaw) =>
    regions
      .filter((r) => r.jaw !== j && r.kind && r.at && theme.ornaments[r.kind])
      .map((r, i) => <g key={i}>{theme.ornaments[r.kind!]!(r.at![0], r.at![1])}</g>);

  return {
    kind: 'word',
    room,
    answer: word,
    prompt: theme.prompt,
    note,
    cut: (): ReactNode => (
      <>
        {strokes.map((d) => <Cut key={d} d={d} />)}
        {joints.map(([jx, jy]) => <Joint key={`${jx}-${jy}`} x={jx} y={jy} />)}
      </>
    ),
    pieces: {
      lower: { body: body('lower'), deco: () => <>{theme.lowerDeco(frame)}{ornaments('lower')}</> },
      upper: { body: body('upper'), deco: () => <>{theme.upperDeco(frame)}{ornaments('upper')}</> },
    },
  };
}

export const WORD_LEVELS = [
  // Room 1: letter groups, not words. The pieces overlap at the sides, so they look nothing like two halves.
  wordLevel('NU', '종유석 둘 사이로 N, 그 옆 U. 두 글자뿐이지만 동굴은 돌려 봐야 닫혀요.', THEMES.cave, 0),
  wordLevel('NUX', '고드름 셋, 눈 덮인 봉우리 셋. 단어가 아니라 N·U·X 세 글자.', THEMES.winter, 0),
  wordLevel('MNU', '왕관과 샹들리에 사이에 M·N·U. 단어가 아니어도 돼요.', THEMES.crown, 0),
  wordLevel('WXW', '먹구름과 언덕 사이. 가운데 X가 양쪽 W를 붙잡고 있어요.', THEMES.storm, 0),
  wordLevel('UWU', '악어가 웃을 때 생기는 틈. 입을 닫아야만 보여요.', THEMES.croc, 0),
  // Room 2: real words.
  wordLevel('WIN', '먹구름을 언덕 위로 내리면 번개 대신 글자가 쳐요. 구름의 고드름과 언덕의 봉우리는 글자 사이 빈 공간.', THEMES.storm, 1),
  wordLevel('MIX', '종유석과 석순이 맞물리면 동굴 입구가 닫히고, 남은 틈이 MIX. 어둠 속 눈 두 개가 보고 있어요.', THEMES.cave, 1),
  wordLevel('VIM', '고드름과 눈 덮인 봉우리. 창밖의 겨울이 닫히면 VIM.', THEMES.winter, 1),
  wordLevel('NIM', '왕관을 샹들리에 아래 들어 올리면 보석 사이로 NIM.', THEMES.crown, 1),
  wordLevel('MIXIN', '악어가 입을 다물면 이빨 사이로 다섯 글자. 가장 긴 단어.', THEMES.croc, 1),
];
