import { PAPER, type Level } from './levels';

/* ------------------------------------------------------------------ */
/*  Hole scenes, three pieces each.                                    */
/*  A top drawing and a bottom drawing (a rock and the seabed, a       */
/*  cloud and a hill, a tree and the bushes) each have the letters'    */
/*  outer shapes cut away where they reach into them, so alone each    */
/*  shows only a few bays along one edge. The third piece is a bunch   */
/*  of round things (bubbles, suns, berries) that fit the letters'     */
/*  counters exactly. Laid together, the black closes around the       */
/*  round things and the paper left between them is the word.         */
/* ------------------------------------------------------------------ */

type Dot = [number, number, number]; // cx, cy, r
type Glyph = { sil: string; counters: Dot[] };

const circ = (cx: number, cy: number, r: number) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;

// Letters stand on y=145 and reach y=55. Every counter is a circle, so a round thing can fill it.
const B = (x: number): Glyph => ({
  sil: `M${x} 55 H${x + 30} A22.5 22.5 0 0 1 ${x + 30} 100 A22.5 22.5 0 0 1 ${x + 30} 145 H${x} Z`,
  counters: [[x + 28, 77.5, 13], [x + 28, 122.5, 13]],
});
const O = (x: number): Glyph => ({ sil: circ(x + 45, 100, 45), counters: [[x + 45, 100, 32]] });
const P = (x: number): Glyph => ({
  sil: `M${x} 55 H${x + 30} A25 25 0 0 1 ${x + 30} 105 H${x + 16} V145 H${x} Z`,
  counters: [[x + 30, 80, 13]],
});
const A = (x: number): Glyph => ({
  sil: `M${x} 145 V82 A27 27 0 0 1 ${x + 54} 82 V145 H${x + 38} V106 H${x + 16} V145 Z`,
  counters: [[x + 27, 80, 13]],
});

type Drawing = { id: string; over: string; deco?: () => React.ReactNode }; // over: the far side of the drawing, as a path segment
type Round = { id: string; extra: Dot[]; deco: (dots: Dot[]) => React.ReactNode };

/* The seam between the top and the bottom drawing. Both run along y≈100 and overlap a little; in
   the columns between letters one of them sends a spike into a bay of the other, so each edge is
   a row of notches of which only some are letters. A bay is always a little smaller than the spike
   that fills it. */
type Notch = { x: number; w: number; deep: number; from: 'top' | 'bottom' };
const Y_TOP = 104; // the top drawing reaches down to here
const Y_BOT = 96; // the bottom drawing reaches up to here
function seam(x0: number, x1: number, notches: Notch[]) {
  const spike = (n: Notch, y: number, dir: 1 | -1, rtl: boolean) => {
    const pts: [number, number][] = [[n.x - n.w / 2, y], [n.x - n.w / 5, y + dir * n.deep], [n.x + n.w / 5, y + dir * n.deep], [n.x + n.w / 2, y]];
    return (rtl ? pts.reverse() : pts).map(([px, py]) => `L${px} ${py}`).join(' ');
  };
  const bay = (n: Notch, y: number, dir: 1 | -1, rtl: boolean) => {
    const pts: [number, number][] = [[n.x - n.w / 2 + 3, y], [n.x - n.w / 5 + 2, y + dir * (n.deep - 8)], [n.x + n.w / 5 - 2, y + dir * (n.deep - 8)], [n.x + n.w / 2 - 3, y]];
    return (rtl ? pts.reverse() : pts).map(([px, py]) => `L${px} ${py}`).join(' ');
  };
  const sorted = [...notches].sort((p, q) => p.x - q.x);
  // top drawing's lower edge, drawn right to left; bottom drawing's upper edge, left to right
  const topEdge = [...sorted].reverse().map((n) => (n.from === 'top' ? spike(n, Y_TOP, 1, true) : bay(n, Y_TOP, -1, true))).join(' ') + ` L${x0} ${Y_TOP}`;
  const bottomEdge = sorted.map((n) => (n.from === 'bottom' ? spike(n, Y_BOT, -1, false) : bay(n, Y_BOT, 1, false))).join(' ') + ` L${x1} ${Y_BOT}`;
  return { topEdge, bottomEdge };
}

const scene = (
  answer: string,
  gs: Glyph[],
  o: { prompt: string; note: string; span: [number, number]; notches: Notch[]; top: Drawing; bottom: Drawing; round: Round },
): Level => {
  const sils = gs.map((g) => g.sil).join(' ');
  const counters = gs.flatMap((g) => g.counters);
  const dots: Dot[] = [...counters, ...o.round.extra];
  const cutSils = () => <path d={sils} fill="black" stroke="none" />;
  const [x0, x1] = o.span;
  const { topEdge, bottomEdge } = seam(x0, x1, o.notches);
  return {
    kind: 'word',
    room: 0,
    answer,
    prompt: o.prompt,
    note: o.note,
    cut: () => null,
    layout: { viewBox: '-110 -170 540 580', aspect: '540 / 580', slots: [[150, -100], [150, 140], [150, 310]] },
    pieces: {
      [o.top.id]: { body: `M${x0} ${Y_TOP} ${o.top.over} L${x1} ${Y_TOP} ${topEdge} Z`, cut: cutSils, deco: o.top.deco },
      [o.bottom.id]: { body: `M${x0} ${Y_BOT} ${bottomEdge} ${o.bottom.over} Z`, cut: cutSils, deco: o.bottom.deco },
      [o.round.id]: { body: dots.map(([x, y, r]) => circ(x, y, r)).join(' '), deco: () => o.round.deco(dots) },
    },
  };
};

const Dotp = ({ x, y, r = 2.4 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={PAPER} stroke="none" />;
const Line = ({ d, w = 2 }: { d: string; w?: number }) => <path d={d} stroke={PAPER} strokeWidth={w} fill="none" strokeLinecap="round" />;
const Shine = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <Line d={`M${x - r * 0.45} ${y - r * 0.2} a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.25} ${-r * 0.42}`} w={Math.max(1.4, r * 0.16)} />
);
const Face = ({ x, y, r }: { x: number; y: number; r: number }) => (
  <>
    <Dotp x={x - r * 0.32} y={y - r * 0.15} r={r * 0.13} /><Dotp x={x + r * 0.32} y={y - r * 0.15} r={r * 0.13} />
    <Line d={`M${x - r * 0.3} ${y + r * 0.25} q${r * 0.3} ${r * 0.3} ${r * 0.6} 0`} w={Math.max(1.4, r * 0.12)} />
  </>
);

export const SCENE_LEVELS: Level[] = [
  scene('BOB', [B(10), O(95), B(218)], {
    prompt: 'Bubbles between the rock and the sand.',
    note: '바위를 모래 위에 내려놓고 거품을 빈자리에 넣으면, 남는 종이색이 글자. 큰 거품이 O, 작은 거품 둘씩이 B.',
    span: [-30, 336],
    notches: [
      { x: -8, w: 20, deep: 50, from: 'bottom' }, { x: 79, w: 26, deep: 56, from: 'top' },
      { x: 201, w: 26, deep: 54, from: 'bottom' }, { x: 300, w: 30, deep: 60, from: 'top' },
    ],
    top: {
      id: 'rock',
      over: 'C-40 40 20 -10 90 -4 C130 -26 190 -22 220 -2 C282 -18 340 22 336 104',
      deco: () => (
        <>
          <Dotp x={16} y={70} /><Dotp x={40} y={30} r={3} /><Dotp x={102} y={22} /><Dotp x={160} y={12} r={3} /><Dotp x={234} y={18} />
          <Dotp x={300} y={60} r={3} /><Dotp x={282} y={30} /><Dotp x={8} y={50} /><Dotp x={196} y={34} /><Dotp x={130} y={40} />
        </>
      ),
    },
    bottom: {
      id: 'sand',
      over: 'L336 204 C300 228 200 214 160 224 C100 214 20 230 -30 208',
      deco: () => (
        <>
          <Line d="M-20 190 q20 -10 40 0 M60 202 q16 -8 32 0 M230 196 q18 -10 36 0 M300 186 q14 -8 28 0" w={1.8} />
          <Dotp x={120} y={196} r={2} /><Dotp x={180} y={204} r={2.6} /><Dotp x={20} y={176} r={2} /><Dotp x={280} y={176} r={2.2} />
          <Line d="M206 184 l6 -12 l6 12 l-12 -8 l12 0 l-12 8 Z" w={1.4} />
        </>
      ),
    },
    round: {
      id: 'bubbles',
      extra: [[70, 28, 7], [204, 36, 9], [30, 170, 6], [270, 196, 5], [128, 178, 5], [216, 184, 6]],
      deco: (dots) => <>{dots.map(([x, y, r], i) => <Shine key={i} x={x} y={y} r={r} />)}</>,
    },
  }),
  scene('PAPA', [P(20), A(96), P(172), A(248)], {
    prompt: 'Four suns between the cloud and the hill.',
    note: '구름을 언덕 위에 내리고 해 넷을 빈자리에 넣으면 PAPA. 아빠가 나타나요.',
    span: [-30, 336],
    notches: [
      { x: 0, w: 22, deep: 50, from: 'top' }, { x: 85.5, w: 18, deep: 50, from: 'bottom' }, { x: 161, w: 18, deep: 52, from: 'top' },
      { x: 237.5, w: 18, deep: 48, from: 'bottom' }, { x: 318, w: 22, deep: 56, from: 'top' },
    ],
    top: {
      id: 'cloud',
      over: 'C-44 56 -10 22 30 32 C40 -8 96 -18 124 10 C150 -24 214 -20 232 14 C270 -6 324 18 318 62 C352 76 350 104 336 104',
      deco: () => (
        <>
          <Line d="M-6 70 q14 -22 34 -14 M140 30 q16 -14 34 -2 M270 44 q12 -10 26 -2" w={2} />
        </>
      ),
    },
    bottom: {
      id: 'hill',
      over: 'L336 206 C280 232 180 218 120 228 C60 218 0 236 -30 212',
      deco: () => (
        <>
          <Line d="M10 150 l6 -14 l6 14 M60 178 l6 -14 l6 14 M150 166 l6 -14 l6 14 M230 180 l6 -14 l6 14 M300 160 l6 -14 l6 14" w={1.8} />
          <Line d="M90 198 q10 -8 20 0 M200 206 q10 -8 20 0" w={1.8} />
        </>
      ),
    },
    round: {
      id: 'suns',
      extra: [[318, 36, 11]],
      deco: (dots) => <>{dots.map(([x, y, r], i) => <Face key={i} x={x} y={y} r={r} />)}</>,
    },
  }),
  scene('ABBA', [A(14), B(90), B(164), A(238)], {
    prompt: 'Berries between the tree and the bushes.',
    note: '나무를 덤불 위에 내리고 열매 여섯 알을 빈자리에 넣으면 ABBA.',
    span: [-30, 336],
    notches: [
      { x: -6, w: 22, deep: 52, from: 'bottom' }, { x: 79, w: 18, deep: 50, from: 'top' }, { x: 153, w: 18, deep: 50, from: 'bottom' },
      { x: 227, w: 18, deep: 52, from: 'top' }, { x: 312, w: 24, deep: 56, from: 'bottom' },
    ],
    top: {
      id: 'tree',
      over: 'C-50 60 -20 20 20 26 C24 -14 80 -30 112 -4 C140 -36 200 -34 226 -6 C262 -30 318 -8 314 34 C352 48 350 100 336 104',
      deco: () => (
        <>
          <Line d="M40 60 q10 -16 26 -8 M120 30 q12 -14 28 -4 M230 28 q12 -12 26 -2 M290 70 q8 -12 20 -6" w={2} />
          <Dotp x={70} y={28} r={1.8} /><Dotp x={180} y={14} r={1.8} /><Dotp x={262} y={48} r={1.8} />
        </>
      ),
    },
    bottom: {
      id: 'bushes',
      over: 'L336 210 C280 232 190 216 120 228 C60 218 -10 234 -30 214',
      deco: () => (
        <>
          <Dotp x={20} y={160} r={2} /><Dotp x={90} y={184} r={2.4} /><Dotp x={160} y={170} r={2} /><Dotp x={240} y={190} r={2.4} /><Dotp x={310} y={166} r={2} />
          <Line d="M40 196 q12 -10 24 0 M200 200 q12 -10 24 0 M280 206 q12 -10 24 0" w={1.8} />
        </>
      ),
    },
    round: {
      id: 'berries',
      extra: [[120, 24, 11], [250, 24, 10], [-6, 40, 8], [180, 184, 10], [40, 182, 9], [290, 178, 10]],
      deco: (dots) => <>{dots.map(([x, y, r], i) => <Dotp key={i} x={x - r * 0.3} y={y - r * 0.3} r={r * 0.2} />)}</>,
    },
  }),
];
