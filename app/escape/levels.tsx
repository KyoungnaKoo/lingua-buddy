import type { ReactNode } from 'react';
import { WORD_LEVELS } from './words';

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

export type Piece = { body: string; deco?: () => ReactNode };

export type LevelBase = {
  room: number;
  prompt: string;
  answer: string;
  note?: string;
  cut: () => ReactNode; // letter strokes, as mask content (black = cut away)
  pieces: Record<string, Piece>;
};
// grid: pick the letter that appeared. word: type the word that appeared.
export type Level = (LevelBase & { kind: 'grid'; options: string[] }) | (LevelBase & { kind: 'word' });

export const ROOMS = ['ROOM 1 · OVERLAP', 'ROOM 2 · WORDS'];
export const INK = '#141414';
export const PAPER = '#e9e5dc';
const W = 16; // letter stroke width (the gap)
const ABC = (s: string) => s.split('');

export const Eye = ({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={PAPER} stroke="none" />;
export const Smile = ({ x, y, w = 10 }: { x: number; y: number; w?: number }) => (
  <path d={`M${x - w / 2} ${y} q${w / 2} ${w * 0.5} ${w} 0`} stroke={PAPER} strokeWidth={2.2} fill="none" />
);
export const Cut = ({ d }: { d: string }) => <path d={d} stroke="black" strokeWidth={W} fill="none" strokeLinecap="butt" strokeLinejoin="miter" />;
export const Joint = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={W / 2} fill="black" stroke="none" />;

const RAW: (Omit<LevelBase, 'prompt'> & { options: string[] })[] = [
  /* ---------------- ROOM 1 · OVERLAP ----------------
     Two drawings that have nothing to do with each other. Lay one over the other in exactly the
     right place and the paper left between them is a letter. Every stroke of the letter has one
     side on each drawing, and the drawings overlap everywhere else, so neither shows the letter. */
  {
    room: 0, answer: 'T', options: ABC('TFILJYHKE'), note: '해파리를 토스터 위에 앉히면 촉수가 토스터를 감싸고, 틈이 T.',
    cut: () => <Cut d="M100 62 H220 M160 62 V170" />,
    pieces: {
      jelly: { body: 'M80 54 Q80 12 160 8 Q240 12 240 54 q-10 40 0 80 q6 30 -4 50 H216 q8 -24 2 -50 q-8 -40 0 -80 H102 q8 40 0 80 q-6 30 4 50 H82 q-8 -24 -2 -50 q-8 -40 0 -80 Z',
        deco: () => <><Eye x={138} y={34} r={4} /><Eye x={182} y={34} r={4} /><Smile x={160} y={44} w={12} /><Eye x={120} y={26} r={1.6} /><Eye x={200} y={26} r={1.6} /></> },
      toaster: { body: 'M92 70 H152 V170 H168 V70 H228 V186 Q228 196 218 196 H102 Q92 196 92 186 Z',
        deco: () => <><path d="M212 96 h8 v16 h-8 Z" fill={PAPER} stroke="none" /><circle cx={118} cy={184} r={3.4} fill="none" stroke={PAPER} strokeWidth={2} /><Smile x={118} y={183} w={4} /></> },
    },
  },
  {
    room: 0, answer: 'L', options: ABC('LIJTFEUCV'), note: '고양이를 안락의자에 앉히면 등받이와 팔걸이 사이 틈이 L.',
    cut: () => <Cut d="M120 36 V160 H214" />,
    pieces: {
      chair: { body: 'M92 24 Q92 14 102 14 H240 V44 H112 V168 H240 V190 H92 Z M206 110 Q206 100 216 100 H240 V190 H206 Z',
        deco: () => <><path d="M100 24 h130 M100 178 h130" stroke={PAPER} strokeWidth={1.6} fill="none" /><Eye x={223} y={112} r={2.2} /></> },
      cat: { body: 'M128 152 V74 Q128 52 150 52 L156 34 L168 48 H188 L200 34 L206 52 Q222 56 222 100 Q224 152 208 152 Z',
        deco: () => <><Eye x={154} y={78} /><Eye x={178} y={78} /><Smile x={166} y={88} w={8} /><path d="M140 92 h-10 M140 96 h-9 M192 92 h10 M192 96 h9" stroke={PAPER} strokeWidth={1.4} fill="none" /><Eye x={166} y={84} r={1.4} /></> },
    },
  },
  {
    room: 0, answer: 'V', options: ABC('VWUYXNAKM'), note: '피자 조각을 고래 꼬리 사이에 끼우면 크러스트가 꼬리를 덮고, 틈이 V.',
    cut: () => <Cut d="M120 44 L160 150 L200 44" />,
    pieces: {
      whale: { body: 'M120 44 L160 150 L200 44 Q214 16 244 28 Q274 56 240 108 Q212 160 160 198 Q108 160 80 108 Q46 56 76 28 Q106 16 120 44 Z',
        deco: () => <><Eye x={98} y={60} r={2} /><Eye x={90} y={74} r={1.6} /><Eye x={226} y={64} r={2} /><Eye x={234} y={78} r={1.6} /><path d="M150 168 q10 8 20 0" stroke={PAPER} strokeWidth={1.8} fill="none" /></> },
      pizza: { body: 'M120 44 H200 L160 150 Z M98 50 Q98 24 124 26 H196 Q222 24 222 50 Q160 62 98 50 Z',
        deco: () => <><Eye x={146} y={72} r={4} /><Eye x={172} y={84} r={4} /><Eye x={158} y={108} r={3.6} /><path d="M110 40 h14 M198 40 h14" stroke={PAPER} strokeWidth={1.4} fill="none" /></> },
    },
  },
  {
    room: 0, answer: 'U', options: ABC('UVWONCJHD'), note: '버섯을 컵에 꽂으면 갓이 컵 테두리를 덮고, 틈이 U.',
    cut: () => <Cut d="M124 44 V110 Q124 150 160 150 Q196 150 196 110 V44" />,
    pieces: {
      mushroom: { body: 'M96 50 Q96 6 160 4 Q224 6 224 50 Q160 62 96 50 Z M124 44 V110 Q124 150 160 150 Q196 150 196 110 V44 Z',
        deco: () => <><Eye x={132} y={30} r={5} /><Eye x={168} y={20} r={4} /><Eye x={198} y={36} r={3.4} /><Eye x={150} y={44} r={2.2} /><Eye x={152} y={104} r={2.2} /><Eye x={168} y={104} r={2.2} /><Smile x={160} y={114} w={8} /></> },
      cup: { body: 'M88 44 H232 V178 Q232 194 216 194 H104 Q88 194 88 178 Z M124 44 V110 Q124 150 160 150 Q196 150 196 110 V44 Z',
        deco: () => <><path d="M232 84 q44 0 44 34 q0 34 -44 34" stroke={INK} strokeWidth={12} fill="none" /><path d="M100 60 v100" stroke={PAPER} strokeWidth={1.6} fill="none" /><Eye x={214} y={176} r={1.8} /></> },
    },
  },
  {
    room: 0, answer: 'E', options: ABC('EFBPHLTCK'), note: '포크가 말굽자석에 달라붙으면 자석과 포크 날 사이 틈이 E.',
    cut: () => <Cut d="M204 40 H116 V160 H204 M116 100 H190" />,
    pieces: {
      magnet: { body: 'M94 20 H232 V62 H204 V32 H108 V168 H204 V138 H232 V180 H94 Q80 180 80 166 V34 Q80 20 94 20 Z',
        deco: () => <><path d="M212 40 h14 M212 48 h14 M212 152 h14 M212 160 h14" stroke={PAPER} strokeWidth={2} fill="none" /><Eye x={92} y={100} r={2} /></> },
      fork: { body: 'M124 48 H250 V152 H124 V108 H190 V92 H124 Z M250 82 H296 Q306 100 296 118 H250 Z',
        deco: () => <><path d="M258 100 h30" stroke={PAPER} strokeWidth={1.6} fill="none" /><Eye x={238} y={70} r={2.4} /><Eye x={238} y={130} r={2.4} /></> },
    },
  },
  {
    room: 0, answer: 'X', options: ABC('XKVYZTNWH'), note: '헤드폰을 모래시계에 씌우면 이어컵과 유리 사이 틈이 X.',
    cut: () => <Cut d="M124 50 L196 150 M196 50 L124 150" />,
    pieces: {
      hourglass: { body: 'M112 50 V36 Q112 26 122 26 H198 Q208 26 208 36 V50 Z M124 50 H196 L160 100 Z M160 100 L196 150 H124 Z M112 150 H208 V164 Q208 174 198 174 H122 Q112 174 112 164 Z M104 30 H114 V170 H104 Z M206 30 H216 V170 H206 Z',
        deco: () => <><path d="M150 141 L160 126 L170 141 Z" fill={PAPER} stroke="none" /><path d="M160 108 v14" stroke={PAPER} strokeWidth={1.6} fill="none" strokeDasharray="2 3" /><Eye x={150} y={70} r={1.4} /><Eye x={170} y={70} r={1.4} /></> },
      headphones: { body: 'M124 50 L160 100 L124 150 H100 Q90 150 90 140 V40 Q90 30 100 30 H124 Z M196 150 L160 100 L196 50 V30 H220 Q230 30 230 40 V140 Q230 150 220 150 Z M100 30 V26 Q100 -6 160 -8 Q220 -6 220 26 V30 H208 V28 Q208 4 160 2 Q112 4 112 28 V30 Z',
        deco: () => <><Eye x={104} y={100} r={4} /><Eye x={216} y={100} r={4} /><path d="M100 62 v76 M220 62 v76" stroke={PAPER} strokeWidth={1.4} fill="none" /></> },
    },
  },
];

export const LETTER_LEVELS: Level[] = RAW.map((l) => ({ ...l, kind: 'grid' as const, prompt: 'Lay one drawing over the other.' }));

// Letter rooms first, then the word room.
export const LEVELS: Level[] = [...LETTER_LEVELS, ...WORD_LEVELS];
