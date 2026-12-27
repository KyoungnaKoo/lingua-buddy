import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/*  Overlap Letters: each piece is a complete little drawing on its    */
/*  own. Drag them onto each other and a letter appears.               */
/*  Pieces are drawn in "solved" coordinates; the scene keeps an       */
/*  offset per piece and the level is solved when every offset is the  */
/*  same (the composition may sit anywhere on the paper).              */
/* ------------------------------------------------------------------ */

export type Piece = { start: [number, number]; draw: () => ReactNode };

export type Level = {
  room: number;
  prompt: string;
  answer: string;
  options: string[];
  note?: string;
  pieces: Record<string, Piece>;
};

export const ROOMS = ['ROOM 1 · EASY', 'ROOM 2 · MEDIUM', 'ROOM 3 · HARD'];
export const INK = '#141414';
export const PAPER = '#e9e5dc';
const W = 14; // letter stroke width
const ABC = (s: string) => s.split('');

const Thick = ({ d }: { d: string }) => <path d={d} strokeWidth={W} stroke={INK} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
const Thin = ({ d, w = 3.5, fill = 'none', color = INK }: { d: string; w?: number; fill?: string; color?: string }) => (
  <path d={d} strokeWidth={w} stroke={color} fill={fill} strokeLinecap="round" strokeLinejoin="round" />
);
const Eye = ({ x, y, r = 3.2 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />;
const Leaf = ({ x, y, angle = 0, len = 26 }: { x: number; y: number; angle?: number; len?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    <Thin d={`M0 0 Q${len * 0.5} ${-len * 0.42} ${len} 0 Q${len * 0.5} ${len * 0.42} 0 0 Z`} fill={PAPER} />
    <Thin d={`M3 0 H${len - 4}`} w={2} />
  </g>
);
const Roots = ({ x, y }: { x: number; y: number }) => <Thin d={`M${x} ${y} l-16 12 M${x} ${y} l16 12 M${x} ${y} l-5 16`} w={5} />;
const Trunk = ({ x = 130, top = 56, bottom = 146 }: { x?: number; top?: number; bottom?: number }) => (
  <g>
    <Thick d={`M${x} ${top} V${bottom}`} />
    <Roots x={x} y={bottom} />
    <ellipse cx={x} cy={(top + bottom) / 2 + 10} rx={2.2} ry={4} fill={PAPER} stroke="none" />
  </g>
);
const Post = ({ x = 128, top = 54, bottom = 148, w = 20 }: { x?: number; top?: number; bottom?: number; w?: number }) => (
  <g>
    <rect x={x} y={top} width={w} height={bottom - top} rx={3} fill={INK} stroke="none" />
    <path d={`M${x - 2} ${top} L${x + w / 2} ${top - 10} L${x + w + 2} ${top} Z`} fill={INK} stroke="none" />
    <Thin d={`M${x + 5} ${top + 14} v30 M${x + w - 5} ${top + 40} v30`} w={1.5} color={PAPER} />
  </g>
);
const Moon = () => (
  <g>
    <Thick d="M160 60 A40 40 0 0 0 160 140" />
    <Eye x={128} y={94} />
    <Thin d="M126 106 q4 4 8 0" w={2.5} />
  </g>
);
const Banana = () => (
  <g>
    <Thick d="M160 60 A40 40 0 0 1 160 140" />
    <Thin d="M160 60 l-4 -10" w={5} />
    <Eye x={196} y={86} r={2} /><Eye x={199} y={104} r={2} /><Eye x={194} y={120} r={2} />
  </g>
);

const RAW: Omit<Level, 'prompt'>[] = [
  /* ---------------- ROOM 1 ---------------- */
  {
    room: 0, answer: 'T', options: ABC('TFILEYJHK'), note: '나뭇가지와 줄기를 포개면 T.',
    pieces: {
      branch: { start: [-62, 64], draw: () => (
        <g>
          <Thick d="M116 62 H204" />
          <Thin d="M140 62 l-6 -12 M184 62 l6 -12" w={5} />
          <Leaf x={128} y={55} angle={-60} len={24} /><Leaf x={196} y={55} angle={-120} len={24} />
        </g>
      ) },
      trunk: { start: [74, -18], draw: () => <Trunk x={160} top={62} bottom={146} /> },
    },
  },
  {
    room: 0, answer: 'V', options: ABC('VWUYXNAKM'), note: '이파리 두 장의 잎맥을 겹치면 V.',
    pieces: {
      a: { start: [-70, -8], draw: () => (
        <g>
          <Thin d="M126 52 Q110 100 160 138 Q172 90 126 52 Z" fill={PAPER} />
          <Thick d="M132 62 L160 138" />
          <Thin d="M139 80 l-10 -2 M146 98 l-11 -1 M153 116 l-10 0" w={2.5} />
        </g>
      ) },
      b: { start: [72, 6], draw: () => (
        <g>
          <Thin d="M194 52 Q210 100 160 138 Q148 90 194 52 Z" fill={PAPER} />
          <Thick d="M188 62 L160 138" />
          <Thin d="M181 80 l10 -2 M174 98 l11 -1 M167 116 l10 0" w={2.5} />
          <Eye x={196} y={70} r={2.5} /><Thin d="M191 72 l-6 4" w={2} />
        </g>
      ) },
    },
  },
  {
    room: 0, answer: 'O', options: ABC('OCDGQUJSB'), note: '달과 바나나를 포개면 둥근 O.',
    pieces: { moon: { start: [-64, 0], draw: () => <Moon /> }, banana: { start: [66, 8], draw: () => <Banana /> } },
  },
  {
    room: 0, answer: 'A', options: ABC('AVMNHWXRK'), note: '산 중턱에 통나무를 걸치면 A.',
    pieces: {
      mountain: { start: [-10, -22], draw: () => (
        <g>
          <Thick d="M116 146 L160 56 L204 146" />
          <Thin d="M148 80 l6 4 l6 -4 l6 4 l6 -4" w={2.5} color={PAPER} />
          <Thin d="M160 56 v-16 h12 l-12 6" w={3} />
        </g>
      ) },
      log: { start: [60, 52], draw: () => (
        <g>
          <Thick d="M132 112 H188" />
          <circle cx={130} cy={112} r={7} fill={PAPER} stroke={INK} strokeWidth={3} /><circle cx={130} cy={112} r={2.5} fill={INK} stroke="none" />
          <Thin d="M150 106 h8 M164 118 h10" w={1.5} color={PAPER} />
        </g>
      ) },
    },
  },

  /* ---------------- ROOM 2 ---------------- */
  {
    room: 1, answer: 'H', options: ABC('HNMKAUTXE'), note: '울타리 말뚝 두 개 사이에 애벌레를 놓으면 H.',
    pieces: {
      p1: { start: [-80, 0], draw: () => <g><Thick d="M130 60 V146" /><path d="M121 62 L130 46 L139 62 Z" fill={INK} stroke="none" /></g> },
      p2: { start: [78, 6], draw: () => <g><Thick d="M190 60 V146" /><path d="M181 62 L190 46 L199 62 Z" fill={INK} stroke="none" /></g> },
      bug: { start: [-6, 60], draw: () => (
        <g>
          <Thick d="M136 100 H184" />
          <circle cx={180} cy={98} r={2.2} fill={PAPER} stroke="none" />
          <Thin d="M184 104 l6 8 M186 96 l8 -6 M142 107 v6 M152 107 v6 M162 107 v6 M172 107 v6" w={2.5} />
        </g>
      ) },
    },
  },
  {
    room: 1, answer: 'B', options: ABC('BDPRSEOGK'), note: '눈사람 앞에 말뚝을 세우면 왼쪽이 가려져 B.',
    pieces: {
      snowman: { start: [50, -14], draw: () => (
        <g>
          <circle cx={166} cy={78} r={24} fill={PAPER} stroke={INK} strokeWidth={12} />
          <circle cx={170} cy={124} r={28} fill={PAPER} stroke={INK} strokeWidth={12} />
          <Eye x={160} y={74} /><Eye x={172} y={74} /><Thin d="M166 80 l8 2 l-8 3" w={3} />
          <Eye x={170} y={118} r={2.5} /><Eye x={170} y={130} r={2.5} />
        </g>
      ) },
      post: { start: [-66, 30], draw: () => <Post x={130} top={42} bottom={156} w={20} /> },
    },
  },
  {
    room: 1, answer: 'Y', options: ABC('YVTXKWILF'), note: '나는 새 아래에 줄기를 붙이면 Y.',
    pieces: {
      bird: { start: [-10, -36], draw: () => (
        <g>
          <Thick d="M130 60 L160 98 L190 60" />
          <circle cx={157} cy={88} r={2} fill={PAPER} stroke="none" />
          <path d="M160 100 l-5 7 h10 Z" fill={INK} stroke="none" />
        </g>
      ) },
      trunk: { start: [72, 32], draw: () => <Trunk x={160} top={98} bottom={148} /> },
    },
  },
  {
    room: 1, answer: 'C', options: ABC('CGOQDUSEB'), note: '검은 고양이가 튜브의 오른쪽을 가리면 C.',
    pieces: {
      ring: { start: [-66, 0], draw: () => (
        <g>
          <circle cx={160} cy={100} r={40} fill="none" stroke={INK} strokeWidth={W} />
          <Thin d="M160 53 v14 M160 133 v14 M113 100 h14 M193 100 h14" w={3} color={PAPER} />
        </g>
      ) },
      cat: { start: [70, 10], draw: () => (
        <g>
          <ellipse cx={216} cy={104} rx={36} ry={48} fill={INK} stroke="none" />
          <circle cx={216} cy={48} r={20} fill={INK} stroke="none" />
          <path d="M200 36 l-4 -18 l14 10 Z M232 36 l4 -18 l-14 10 Z" fill={INK} stroke="none" />
          <Thin d="M250 130 q22 -6 16 -34" w={8} />
          <circle cx={209} cy={46} r={3} fill="#f4f1ea" stroke="none" /><circle cx={223} cy={46} r={3} fill="#f4f1ea" stroke="none" />
        </g>
      ) },
    },
  },

  /* ---------------- ROOM 3 ---------------- */
  {
    room: 2, answer: 'E', options: ABC('EFBLHTPKD'), note: '줄기 하나에 잔가지 세 개를 붙이면 E.',
    pieces: {
      trunk: { start: [-84, 0], draw: () => <Trunk x={130} top={56} bottom={146} /> },
      t1: { start: [44, -36], draw: () => <g><Thick d="M134 56 H192" /><Leaf x={192} y={50} angle={-70} len={22} /></g> },
      t2: { start: [60, 10], draw: () => <g><Thick d="M134 100 H182" /><Leaf x={182} y={100} angle={-20} len={22} /><Eye x={196} y={94} r={2} /></g> },
      t3: { start: [30, 44], draw: () => <g><Thick d="M134 146 H192" /><Leaf x={192} y={146} angle={20} len={22} /><Thin d="M160 140 q-4 -8 4 -8 q6 0 2 8" w={2} /></g> },
    },
  },
  {
    room: 2, answer: 'R', options: ABC('RPBKDHNAF'), note: '말뚝, 타이어, 기대 세운 막대기를 포개면 R.',
    pieces: {
      tire: { start: [70, -34], draw: () => (
        <g>
          <circle cx={164} cy={78} r={24} fill="none" stroke={INK} strokeWidth={W} />
          <Thin d="M164 48 v8 M164 100 v8 M134 78 h8 M186 78 h8" w={2.5} color={PAPER} />
        </g>
      ) },
      stick: { start: [66, 38], draw: () => <g><Thick d="M150 102 L192 148" /><circle cx={150} cy={102} r={6} fill={INK} stroke="none" /><Thin d="M172 126 l6 -5" w={3} /></g> },
      post: { start: [-70, 8], draw: () => <Post x={128} top={54} bottom={148} w={20} /> },
    },
  },
  {
    room: 2, answer: 'K', options: ABC('KXHNYVWAM'), note: '줄기 옆에 옆으로 나는 새를 붙이면 K.',
    pieces: {
      trunk: { start: [-70, 0], draw: () => <Trunk x={130} top={56} bottom={146} /> },
      bird: { start: [60, 6], draw: () => (
        <g>
          <Thick d="M184 60 L136 100 L184 146" />
          <circle cx={146} cy={100} r={2.2} fill={PAPER} stroke="none" />
          <path d="M134 100 l-8 -4 v8 Z" fill={INK} stroke="none" />
        </g>
      ) },
    },
  },
  {
    room: 2, answer: 'Q', options: ABC('QOGCDUPRB'), note: '달, 바나나, 지렁이를 모두 포개면 Q. 탈출 성공!',
    pieces: {
      moon: { start: [-70, -8], draw: () => <Moon /> },
      banana: { start: [70, -8], draw: () => <Banana /> },
      worm: { start: [-30, 44], draw: () => <g><Thick d="M176 124 L198 148" /><circle cx={196} cy={144} r={2.2} fill={PAPER} stroke="none" /><circle cx={194} cy={149} r={2.2} fill={PAPER} stroke="none" /></g> },
    },
  },
];

export const LEVELS: Level[] = RAW.map((l) => ({
  ...l,
  prompt: Object.keys(l.pieces).length > 2 ? 'Overlap the drawings.' : 'Overlap the two drawings.',
}));
