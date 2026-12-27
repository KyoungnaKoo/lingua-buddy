import type { ReactNode } from 'react';
import { Cut, Joint, Eye, Smile, INK, type LevelBase } from './levels';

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
type Region = { jaw: Jaw; d: string };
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
      { jaw: 'upper', d: poly([[x, T], [x + 60, T], [x + 30, B]]) },
      { jaw: 'lower', d: poly([[x, T], [x + 30, B], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 60, T], [x + 60, B], [x + 30, B]]) },
    ],
  },
  W: {
    w: 80, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} L${x + 20} ${B}`, `M${x + 20} ${B} L${x + 40} ${T}`, `M${x + 40} ${T} L${x + 60} ${B}`, `M${x + 60} ${B} L${x + 80} ${T}`],
    joints: (x) => [[x + 20, B], [x + 40, T], [x + 60, B]],
    regions: (x) => [
      { jaw: 'upper', d: poly([[x, T], [x + 40, T], [x + 20, B]]) },
      { jaw: 'lower', d: poly([[x + 20, B], [x + 40, T], [x + 60, B]]) },
      { jaw: 'upper', d: poly([[x + 40, T], [x + 80, T], [x + 60, B]]) },
      { jaw: 'lower', d: poly([[x, T], [x + 20, B], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 80, T], [x + 80, B], [x + 60, B]]) },
    ],
  },
  N: {
    w: 70, left: 'upper', right: 'lower',
    strokes: (x) => [`M${x} ${T} V${B}`, `M${x} ${T} L${x + 70} ${B}`, `M${x + 70} ${T} V${B}`],
    joints: (x) => [[x, T], [x + 70, B]],
    regions: (x) => [
      { jaw: 'lower', d: poly([[x, T], [x + 70, B], [x, B]]) },
      { jaw: 'upper', d: poly([[x, T], [x + 70, T], [x + 70, B]]) },
    ],
  },
  M: {
    w: 80, left: 'upper', right: 'upper',
    strokes: (x) => [`M${x} ${T} V${B}`, `M${x} ${T} L${x + 40} ${B}`, `M${x + 40} ${B} L${x + 80} ${T}`, `M${x + 80} ${T} V${B}`],
    joints: (x) => [[x, T], [x + 40, B], [x + 80, T]],
    regions: (x) => [
      { jaw: 'lower', d: poly([[x, T], [x + 40, B], [x, B]]) },
      { jaw: 'upper', d: poly([[x, T], [x + 80, T], [x + 40, B]]) },
      { jaw: 'lower', d: poly([[x + 80, T], [x + 80, B], [x + 40, B]]) },
    ],
  },
  X: {
    w: 60, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} L${x + 60} ${B}`, `M${x + 60} ${T} L${x} ${B}`],
    joints: (x) => [[x + 30, 100]],
    regions: (x) => [
      { jaw: 'upper', d: poly([[x, T], [x + 60, T], [x + 30, 100]]) },
      { jaw: 'lower', d: poly([[x + 30, 100], [x + 60, B], [x, B]]) },
      { jaw: 'lower', d: poly([[x, T], [x + 30, 100], [x, B]]) },
      { jaw: 'lower', d: poly([[x + 60, T], [x + 60, B], [x + 30, 100]]) },
    ],
  },
  U: {
    w: 60, left: 'lower', right: 'lower',
    strokes: (x) => [`M${x} ${T} V110 Q${x} 142 ${x + 30} 142 Q${x + 60} 142 ${x + 60} 110 V${T}`],
    regions: (x) => [
      { jaw: 'upper', d: `M${x} ${T} H${x + 60} V110 Q${x + 60} 142 ${x + 30} 142 Q${x} 142 ${x} 110 Z` },
      { jaw: 'lower', d: `M${x} 110 Q${x} 142 ${x + 30} 142 V${B} H${x} Z` },
      { jaw: 'lower', d: `M${x + 30} 142 Q${x + 60} 142 ${x + 60} 110 V${B} H${x + 30} Z` },
    ],
  },
};

const MARGIN = 26; // board edge to first/last stroke
const GAP = 26; // between letters
const other = (j: Jaw): Jaw => (j === 'upper' ? 'lower' : 'upper');

export function wordLevel(word: string, note: string, room = 3): LevelBase & { kind: 'word' } {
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
    regions.push({ jaw, d: poly([[edge, T], [x, T], [x, B], [edge, B]]) });
    strokes.push(...g.strokes(x));
    joints.push(...(g.joints?.(x) ?? []));
    regions.push(...g.regions(x));
    jaw = g.right === 'flip' ? other(jaw) : g.right;
    edge = x + g.w;
    x = edge + GAP;
  });
  regions.push({ jaw, d: poly([[edge, T], [x1, T], [x1, B], [edge, B]]) });

  const upperBar = `M${x0} 30 Q${x0} 18 ${x0 + 12} 18 H${x1 - 12} Q${x1} 18 ${x1} 30 V54 H${x0} Z`;
  const lowerBar = `M${x0} 146 H${x1} V170 Q${x1} 182 ${x1 - 12} 182 H${x0 + 12} Q${x0} 182 ${x0} 170 Z`;
  const body = (j: Jaw) => [j === 'upper' ? upperBar : lowerBar, ...regions.filter((r) => r.jaw === j).map((r) => r.d)].join(' ');
  const mid = (x0 + x1) / 2;

  return {
    kind: 'word',
    room,
    answer: word,
    prompt: 'Close the jaws.',
    note,
    cut: (): ReactNode => (
      <>
        {strokes.map((d) => <Cut key={d} d={d} />)}
        {joints.map(([jx, jy]) => <Joint key={`${jx}-${jy}`} x={jx} y={jy} />)}
      </>
    ),
    pieces: {
      lower: {
        body: body('lower'),
        deco: () => (
          <>
            <path d={`M${x0} 160 q-16 8 -10 24 M${x1} 160 q16 8 10 24`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />
            <Smile x={mid} y={168} w={16} />
          </>
        ),
      },
      upper: {
        body: body('upper'),
        deco: () => (
          <>
            <path d={`M${x0 + 20} 18 l-6 -22 l18 10 Z M${x1 - 20} 18 l6 -22 l-18 10 Z`} fill={INK} stroke="none" />
            <Eye x={x0 + 0.3 * total} y={36} r={4.5} />
            <Eye x={x1 - 0.3 * total} y={36} r={4.5} />
          </>
        ),
      },
    },
  };
}

export const WORD_LEVELS = [
  wordLevel('WIN', '위턱·아래턱의 이빨은 사실 글자 사이의 빈 공간이에요. 맞물리면 이빨 틈만 남고, 그 틈이 W·I·N.'),
  wordLevel('MIX', 'M의 지붕과 X의 윗삼각은 위턱, 나머지는 아래턱. 조각 하나만 보면 송곳니일 뿐이에요.'),
  wordLevel('VIM', 'V 안쪽 삼각 이빨과 M 지붕 이빨이 위턱. 맞물리면 VIM.'),
  wordLevel('NIM', '쐐기 이빨 둘이 맞물리면 N, 가운데 틈이 I, 그리고 M. 님(NIM)은 돌 가져가기 게임 이름이기도 해요.'),
  wordLevel('MIXIN', '다섯 글자도 턱 두 개면 충분해요. 모든 획이 위턱과 아래턱 사이 틈이니까요. 탈출 성공!'),
];
