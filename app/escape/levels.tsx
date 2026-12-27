import type { ReactNode } from 'react';
import { WORD_LEVELS } from './words';

/* ------------------------------------------------------------------ */
/*  Gap Letters: negative space.                                       */
/*  Every piece is a black silhouette (a creature or a thing). The     */
/*  letter's strokes are cut out of each piece by a mask, so when the  */
/*  pieces are fitted together the paper-coloured gap between them     */
/*  spells the letter. Alone, a piece only shows a few straight edges. */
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

export const ROOMS = ['ROOM 1 · EASY', 'ROOM 2 · MEDIUM', 'ROOM 3 · HARD', 'ROOM 4 · WORDS'];
export const INK = '#141414';
export const PAPER = '#e9e5dc';
const W = 16; // letter stroke width (the gap)
const ABC = (s: string) => s.split('');

export const Eye = ({ x, y, r = 3.4 }: { x: number; y: number; r?: number }) => <circle cx={x} cy={y} r={r} fill={PAPER} stroke="none" />;
export const Smile = ({ x, y, w = 10 }: { x: number; y: number; w?: number }) => (
  <path d={`M${x - w / 2} ${y} q${w / 2} ${w * 0.5} ${w} 0`} stroke={PAPER} strokeWidth={2.2} fill="none" />
);
const Ear = ({ x, y, dir = 1, size = 14 }: { x: number; y: number; dir?: number; size?: number }) => (
  <path d={`M${x} ${y} l${dir * size * 0.6} ${-size} l${dir * size * 0.8} ${size * 0.85} Z`} fill={INK} stroke="none" />
);
const Tail = ({ d }: { d: string }) => <path d={d} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
export const Cut = ({ d }: { d: string }) => <path d={d} stroke="black" strokeWidth={W} fill="none" strokeLinecap="butt" strokeLinejoin="miter" />;
export const Joint = ({ x, y }: { x: number; y: number }) => <circle cx={x} cy={y} r={W / 2} fill="black" stroke="none" />;

const RAW: (Omit<LevelBase, 'prompt'> & { options: string[] })[] = [
  /* ---------------- ROOM 1 ---------------- */
  {
    room: 0, answer: 'T', options: ABC('TFILJYHKE'), note: '박쥐 아래에 고양이 두 마리를 나란히 붙이면 틈이 T.',
    cut: () => <><Cut d="M100 62 H220" /><Cut d="M160 62 V170" /></>,
    pieces: {
      bat: { body: 'M100 62 H220 Q238 60 236 40 Q232 16 200 20 Q180 6 160 14 Q140 6 120 20 Q88 16 84 40 Q82 60 100 62 Z',
        deco: () => <><Eye x={148} y={40} /><Eye x={172} y={40} /><Ear x={112} y={22} /><Ear x={190} y={22} dir={-1} /></> },
      catL: { body: 'M100 62 H160 V166 H110 Q94 168 92 150 Q88 110 100 62 Z',
        deco: () => <><Eye x={126} y={96} /><Eye x={142} y={96} /><Smile x={134} y={106} /><Tail d="M92 150 q-18 8 -10 26" /></> },
      catR: { body: 'M160 62 H220 Q232 110 228 150 Q226 168 210 166 H160 Z',
        deco: () => <><Eye x={178} y={96} /><Eye x={194} y={96} /><Smile x={186} y={106} /><Tail d="M228 150 q18 8 10 26" /></> },
    },
  },
  {
    room: 0, answer: 'V', options: ABC('VWUYXNAKM'), note: '상어 지느러미 두 개 사이에 피자 조각을 끼우면 V.',
    cut: () => <><Cut d="M120 40 L160 150" /><Cut d="M200 40 L160 150" /><Joint x={160} y={150} /></>,
    pieces: {
      slice: { body: 'M120 40 Q160 26 200 40 L160 150 Z', deco: () => <><Eye x={150} y={64} /><Eye x={170} y={64} /><Smile x={160} y={76} /></> },
      finL: { body: 'M120 40 L160 150 Q150 168 130 162 Q92 152 90 100 Q86 58 120 40 Z', deco: () => <Eye x={116} y={104} /> },
      finR: { body: 'M200 40 L160 150 Q170 168 190 162 Q228 152 230 100 Q234 58 200 40 Z', deco: () => <Eye x={204} y={104} /> },
    },
  },
  {
    room: 0, answer: 'O', options: ABC('OCDGQUJSB'), note: '공을 가운데 두고 초승달 두 개로 감싸면 둥근 틈이 O.',
    cut: () => <circle cx={160} cy={100} r={42} stroke="black" strokeWidth={W} fill="none" />,
    pieces: {
      ball: { body: 'M160 64 A36 36 0 1 1 159.9 64 Z', deco: () => <><Eye x={150} y={94} /><Eye x={170} y={94} /><Smile x={160} y={106} /></> },
      moonL: { body: 'M160 50 A50 50 0 0 0 160 150 Q130 172 100 150 Q70 100 100 50 Q130 28 160 50 Z', deco: () => <><Eye x={110} y={92} /><Smile x={112} y={104} w={8} /></> },
      moonR: { body: 'M160 50 A50 50 0 0 1 160 150 Q190 172 220 150 Q250 100 220 50 Q190 28 160 50 Z', deco: () => <><Eye x={210} y={92} /><Smile x={208} y={104} w={8} /></> },
    },
  },

  /* ---------------- ROOM 2 ---------------- */
  {
    room: 1, answer: 'A', options: ABC('AVMNHWXRK'), note: '지느러미 둘, 보석, 텐트. 네 조각을 맞추면 A.',
    cut: () => <><Cut d="M160 46 L116 158" /><Cut d="M160 46 L204 158" /><Cut d="M132 118 H188" /><Joint x={160} y={46} /></>,
    pieces: {
      gem: { body: 'M160 46 L132 118 H188 Z', deco: () => <><Eye x={153} y={102} r={2.6} /><Eye x={167} y={102} r={2.6} /></> },
      tent: { body: 'M132 118 H188 L204 158 Q160 178 116 158 Z', deco: () => <><Eye x={150} y={142} /><Eye x={170} y={142} /><Smile x={160} y={154} /></> },
      finL: { body: 'M160 46 L116 158 Q100 172 86 156 Q70 110 100 70 Q120 40 160 46 Z', deco: () => <Eye x={114} y={110} /> },
      finR: { body: 'M160 46 L204 158 Q220 172 234 156 Q250 110 220 70 Q200 40 160 46 Z', deco: () => <Eye x={206} y={110} /> },
    },
  },
  {
    room: 1, answer: 'X', options: ABC('XKVYZTNWH'), note: '네 마리 박쥐가 코를 맞대면 X.',
    cut: () => <><Cut d="M116 46 L204 154" /><Cut d="M204 46 L116 154" /></>,
    pieces: {
      top: { body: 'M116 46 L160 100 L204 46 Q160 22 116 46 Z',
        deco: () => <><Eye x={148} y={56} /><Eye x={172} y={56} /><Ear x={126} y={36} size={12} /><Ear x={178} y={36} dir={-1} size={12} /></> },
      bottom: { body: 'M116 154 L160 100 L204 154 Q160 178 116 154 Z', deco: () => <><Eye x={148} y={146} /><Eye x={172} y={146} /><Smile x={160} y={158} /></> },
      left: { body: 'M116 46 L160 100 L116 154 Q92 100 116 46 Z', deco: () => <><Eye x={118} y={100} /><Tail d="M100 86 q-16 -6 -14 -22" /></> },
      right: { body: 'M204 46 L160 100 L204 154 Q228 100 204 46 Z', deco: () => <><Eye x={202} y={100} /><Tail d="M220 86 q16 -6 14 -22" /></> },
    },
  },
  {
    room: 1, answer: 'Y', options: ABC('YVTXKWILF'), note: '피자 조각 아래 양옆에 긴 조각 둘을 붙이면 Y.',
    cut: () => <><Cut d="M120 40 L160 104" /><Cut d="M200 40 L160 104" /><Cut d="M160 104 V170" /><Joint x={160} y={104} /></>,
    pieces: {
      slice: { body: 'M120 40 Q160 26 200 40 L160 104 Z', deco: () => <><Eye x={150} y={58} /><Eye x={170} y={58} /></> },
      left: { body: 'M120 40 L160 104 V166 H118 Q90 162 92 120 Q90 70 120 40 Z', deco: () => <><Eye x={122} y={112} /><Smile x={126} y={124} w={8} /></> },
      right: { body: 'M200 40 L160 104 V166 H202 Q230 162 228 120 Q230 70 200 40 Z', deco: () => <><Eye x={198} y={112} /><Smile x={194} y={124} w={8} /></> },
    },
  },
  {
    room: 1, answer: 'K', options: ABC('KXHNYVWAM'), note: '기둥, 새, 물고기, 두더지. 네 조각을 맞추면 K.',
    cut: () => <><Cut d="M120 36 V164" /><Cut d="M120 100 L204 40" /><Cut d="M120 100 L204 160" /><Joint x={120} y={100} /></>,
    pieces: {
      pillar: { body: 'M120 36 V164 H100 Q82 160 84 140 Q80 100 84 60 Q82 40 100 36 Z', deco: () => <><Eye x={104} y={86} /><Eye x={104} y={100} r={2.6} /></> },
      bird: { body: 'M120 36 V100 L204 40 Q220 30 216 16 Q200 4 180 14 Q150 14 120 36 Z', deco: () => <><Eye x={150} y={60} /><Eye x={166} y={54} /></> },
      fish: { body: 'M120 100 L204 40 Q226 60 228 100 Q226 140 204 160 Z', deco: () => <><Eye x={150} y={100} /><Tail d="M228 100 l14 -10 M228 100 l14 10" /></> },
      mole: { body: 'M120 100 V164 Q150 186 180 186 Q200 196 216 184 Q220 170 204 160 Z', deco: () => <><Eye x={150} y={146} /><Eye x={166} y={150} /></> },
    },
  },

  /* ---------------- ROOM 3 ---------------- */
  {
    room: 2, answer: 'Z', options: ABC('ZNSKXMWVA'), note: '새, 삼각 조각 둘, 땅. 네 조각을 맞추면 Z.',
    cut: () => <><Cut d="M116 52 H204" /><Cut d="M204 52 L116 148" /><Cut d="M116 148 H204" /></>,
    pieces: {
      bird: { body: 'M100 52 H220 Q236 40 226 22 Q200 8 160 14 Q120 8 94 22 Q84 40 100 52 Z',
        deco: () => <><Eye x={148} y={32} /><Eye x={172} y={32} /><Ear x={108} y={22} size={10} /><Ear x={196} y={22} dir={-1} size={10} /></> },
      triA: { body: 'M116 52 H204 L116 148 Q100 110 116 52 Z', deco: () => <><Eye x={136} y={80} /><Smile x={142} y={92} w={8} /></> },
      triB: { body: 'M204 52 Q220 90 204 148 H116 Z', deco: () => <><Eye x={184} y={120} /><Smile x={178} y={132} w={8} /></> },
      ground: { body: 'M100 148 H220 Q236 160 226 178 Q200 192 160 186 Q120 192 94 178 Q84 160 100 148 Z', deco: () => <><Eye x={148} y={168} /><Eye x={172} y={168} /></> },
    },
  },
  {
    room: 2, answer: 'N', options: ABC('NMHKZVWXU'), note: '기둥 둘과 삼각 조각 둘을 맞추면 N.',
    cut: () => <><Cut d="M120 40 V160" /><Cut d="M120 40 L200 160" /><Cut d="M200 40 V160" /></>,
    pieces: {
      left: { body: 'M120 40 V160 H104 Q86 150 90 120 Q84 70 92 48 Q98 36 120 40 Z', deco: () => <><Eye x={106} y={96} /><Eye x={106} y={110} r={2.6} /></> },
      top: { body: 'M120 40 Q160 22 200 40 V160 Z', deco: () => <><Eye x={184} y={70} /><Smile x={186} y={82} w={8} /></> },
      bottom: { body: 'M120 40 L200 160 Q160 178 120 160 Z', deco: () => <><Eye x={136} y={130} /><Smile x={134} y={142} w={8} /></> },
      right: { body: 'M200 40 V160 H216 Q234 150 230 120 Q236 70 228 48 Q222 36 200 40 Z', deco: () => <><Eye x={214} y={96} /><Eye x={214} y={110} r={2.6} /></> },
    },
  },
  {
    room: 2, answer: 'M', options: ABC('MNWHKAVXU'), note: '기둥 둘 사이에 지붕과 이빨 조각을 넣으면 M. 탈출 성공!',
    cut: () => <><Cut d="M116 40 V160" /><Cut d="M116 40 L160 120" /><Cut d="M204 40 L160 120" /><Cut d="M204 40 V160" /><Joint x={160} y={120} /></>,
    pieces: {
      left: { body: 'M116 40 V160 H100 Q82 150 86 120 Q80 70 88 48 Q94 36 116 40 Z', deco: () => <><Eye x={102} y={96} /><Eye x={102} y={110} r={2.6} /></> },
      roof: { body: 'M116 40 L160 120 L204 40 Q160 18 116 40 Z', deco: () => <><Eye x={150} y={52} /><Eye x={170} y={52} /><Smile x={160} y={64} /></> },
      tooth: { body: 'M116 40 L160 120 L204 40 V160 Q160 178 116 160 Z', deco: () => <><Eye x={138} y={140} /><Eye x={182} y={140} /></> },
      right: { body: 'M204 40 V160 H220 Q238 150 234 120 Q240 70 232 48 Q226 36 204 40 Z', deco: () => <><Eye x={218} y={96} /><Eye x={218} y={110} r={2.6} /></> },
    },
  },
];

export const LETTER_LEVELS: Level[] = RAW.map((l) => ({ ...l, kind: 'grid' as const, prompt: 'Fit the shapes together.' }));

// Letter rooms first, then the word room.
export const LEVELS: Level[] = [...LETTER_LEVELS, ...WORD_LEVELS];
