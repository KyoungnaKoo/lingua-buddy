import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/*  Hidden Letters: every scene is interactive. Drag, slide or tap     */
/*  things in the picture to make a hidden letter appear.              */
/* ------------------------------------------------------------------ */

export type Piece = {
  x: number;
  y: number;
  kind: 'drag' | 'tap';
  axis?: 'x' | 'y';
  bounds?: { minX: number; maxX: number; minY: number; maxY: number };
  target?: { x: number; y: number };
  snap?: number;
  step?: number; // degrees per tap
};

export type SceneState = {
  pos: Record<string, { x: number; y: number }>;
  taps: Record<string, number>;
  placed: Record<string, boolean>;
};

export type PieceRenderer = (id: string, children: ReactNode) => ReactNode;

export type Level = {
  room: number;
  prompt: string;
  answer: string;
  options: string[];
  note?: string;
  pieces: Record<string, Piece>;
  reveal: (s: SceneState) => boolean;
  draw: (s: SceneState, P: PieceRenderer, revealed: boolean) => ReactNode;
};

export const ROOMS = ['ROOM 1 · EASY', 'ROOM 2 · MEDIUM', 'ROOM 3 · HARD'];

export const INK = '#141414';
export const PAPER = '#e9e5dc';
const GHOST = '#b9b2a4';
const INKFONT = "var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive";
const ABC = (s: string) => s.split('');
const B = (minX: number, maxX: number, minY: number, maxY: number) => ({ minX, maxX, minY, maxY });
const dist = (a: { x: number; y: number }, b: { x: number; y: number }) => Math.hypot(a.x - b.x, a.y - b.y);

function Face({ x, y, r = 18 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
      <circle cx={x - r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
      <circle cx={x + r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
    </g>
  );
}

function Label({ x, y, size = 44, color = INK, transform, children }: { x: number; y: number; size?: number; color?: string; transform?: string; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={color} stroke="none" textAnchor="middle" fontFamily={INKFONT} transform={transform} style={{ pointerEvents: 'none' }}>
      {children}
    </text>
  );
}

function Glow({ on, children }: { on: boolean; children: ReactNode }) {
  return <g style={{ opacity: on ? 1 : 0, transition: 'opacity .45s', pointerEvents: 'none' }}>{children}</g>;
}

function Cloud() {
  return (
    <g>
      <path d="M-70 10 C-90 10 -90 -20 -65 -22 C-62 -50 -20 -55 -8 -32 C5 -60 55 -52 52 -22 C80 -24 82 10 60 12 Z" fill={PAPER} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <Face x={10} y={-8} r={12} />
    </g>
  );
}

const Bar = ({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) => (
  <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={14} stroke={INK} strokeLinecap="round" />
);
const RotateHint = () => (
  <g>
    <circle cx={160} cy={100} r={78} strokeWidth={3} strokeDasharray="6 8" stroke={GHOST} />
    <path d="M262 60 a30 30 0 0 1 10 30" strokeWidth={5} stroke={GHOST} />
    <path d="M264 84 l8 8 l8 -10" strokeWidth={5} stroke={GHOST} />
  </g>
);

export const LEVELS: Level[] = [
  /* ---------------- ROOM 1 ---------------- */
  {
    room: 0, prompt: 'Something is in the way.', answer: 'S', options: ABC('SCGOQBDPR'),
    note: '구름을 끌어서 치우면 해 위에 S 가 있어요.',
    pieces: { cloud: { x: 160, y: 108, kind: 'drag', bounds: B(-60, 380, -40, 240) } },
    reveal: (s) => dist(s.pos.cloud, { x: 160, y: 108 }) > 110,
    draw: (s, P) => (
      <g>
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <line key={a} x1={160 + Math.cos((a * Math.PI) / 180) * 72} y1={100 + Math.sin((a * Math.PI) / 180) * 72} x2={160 + Math.cos((a * Math.PI) / 180) * 88} y2={100 + Math.sin((a * Math.PI) / 180) * 88} strokeWidth={6} />
        ))}
        <circle cx={160} cy={100} r={58} />
        <Label x={160} y={124} size={72}>S</Label>
        {P('cloud', <g transform="scale(1.45)"><Cloud /></g>)}
      </g>
    ),
  },
  {
    room: 0, prompt: 'What is under the rug?', answer: 'K', options: ABC('KHLMNRVXY'),
    note: '카펫을 끌어 옮기면 바닥에 K 가 숨어 있어요.',
    pieces: { rug: { x: 160, y: 112, kind: 'drag', bounds: B(-80, 400, -60, 260) } },
    reveal: (s) => dist(s.pos.rug, { x: 160, y: 112 }) > 110,
    draw: (s, P) => (
      <g>
        {[40, 80, 120, 160, 200, 240, 280].map((x) => <line key={x} x1={x} y1={30} x2={x} y2={190} strokeWidth={2} stroke={GHOST} />)}
        <Label x={160} y={140} size={86}>K</Label>
        {P('rug', (
          <g>
            <rect x={-80} y={-48} width={160} height={96} rx={10} fill={PAPER} stroke={INK} strokeWidth={7} />
            <rect x={-62} y={-30} width={124} height={60} rx={6} strokeWidth={4} strokeDasharray="10 8" />
            {[-72, 72].map((x) => (
              <g key={x}>{[-36, -18, 0, 18, 36].map((y) => <line key={y} x1={x} y1={y - 3} x2={x + (x < 0 ? -9 : 9)} y2={y + 3} strokeWidth={3} />)}</g>
            ))}
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 0, prompt: 'Open it.', answer: 'E', options: ABC('EFBDHLPRT'),
    note: '서랍을 오른쪽으로 끌어 열면 안에 E 가 들어 있어요.',
    pieces: { door: { x: 160, y: 108, kind: 'drag', axis: 'x', bounds: B(160, 300, 108, 108) } },
    reveal: (s) => s.pos.door.x > 235,
    draw: (s, P) => (
      <g>
        <rect x={60} y={34} width={200} height={150} rx={8} />
        <rect x={60} y={34} width={200} height={22} fill={INK} stroke="none" />
        <rect x={80} y={66} width={160} height={84} fill="#cfc8ba" stroke="none" />
        <Label x={160} y={136} size={72}>E</Label>
        <rect x={70} y={162} width={180} height={14} fill={INK} stroke="none" />
        {P('door', (
          <g>
            <rect x={-78} y={-46} width={156} height={92} rx={4} fill={PAPER} stroke={INK} strokeWidth={7} />
            <circle cx={0} cy={0} r={9} fill={INK} stroke="none" />
            <path d="M-60 -30 l0 60 M60 -30 l0 60" strokeWidth={3} stroke={GHOST} />
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 0, prompt: 'Tap to turn it.', answer: 'N', options: ABC('NHKMSWXZV'),
    note: '탭해서 90° 돌리면 Z 가 N 이 돼요.',
    pieces: { z: { x: 160, y: 100, kind: 'tap', step: 90 } },
    reveal: (s) => (s.taps.z || 0) % 2 === 1,
    draw: (s, P) => (
      <g>
        <RotateHint />
        {P('z', (
          <g>
            <circle r={62} fill={PAPER} stroke="none" />
            <path d="M-40 -42 H40 L-40 42 H40" strokeWidth={16} stroke={INK} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 0, prompt: 'Put the pieces together.', answer: 'B', options: ABC('BDEFHKPRS'),
    note: '막대 조각을 점선 자리에 끌어다 놓으면 B 가 완성돼요.',
    pieces: { bar: { x: 60, y: 100, kind: 'drag', target: { x: 141, y: 100 }, bounds: B(0, 320, 0, 200) } },
    reveal: (s) => !!s.placed.bar,
    draw: (s, P) => (
      <g>
        <line x1={141} y1={56} x2={141} y2={144} strokeWidth={14} stroke={GHOST} strokeDasharray="4 7" />
        <path d="M148 56 H176 A22 22 0 0 1 176 100 H148 M176 100 A22 22 0 0 1 176 144 H148" strokeWidth={14} />
        <Face x={262} y={150} r={13} />
        {P('bar', <Bar x1={0} y1={-44} x2={0} y2={44} />)}
      </g>
    ),
  },
  {
    room: 0, prompt: 'Look closer.', answer: 'Q', options: ABC('QOCGDUBRP'),
    note: '돋보기를 종이 가운데로 가져가면 숨은 글자 Q 가 보여요.',
    pieces: { lens: { x: 255, y: 150, kind: 'drag', bounds: B(0, 320, 0, 200) } },
    reveal: (s) => dist(s.pos.lens, { x: 160, y: 98 }) < 34,
    draw: (s, P) => (
      <g>
        <rect x={60} y={36} width={200} height={128} rx={6} strokeWidth={5} />
        {[60, 80, 100, 120, 140].map((y) => <line key={y} x1={78} y1={y} x2={242} y2={y} strokeWidth={2} stroke={GHOST} />)}
        <clipPath id="lensClip"><circle cx={s.pos.lens.x} cy={s.pos.lens.y} r={30} /></clipPath>
        <g clipPath="url(#lensClip)"><Label x={160} y={126} size={84}>Q</Label></g>
        {P('lens', (
          <g>
            <circle r={31} fill="rgba(255,255,255,0.18)" stroke={INK} strokeWidth={8} />
            <line x1={22} y1={22} x2={54} y2={54} strokeWidth={13} stroke={INK} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },

  /* ---------------- ROOM 2 ---------------- */
  {
    room: 1, prompt: 'It is dark in here.', answer: 'F', options: ABC('FEPBRHLTK'),
    note: '손전등을 옮겨 벽을 비추면 F 가 보여요.',
    pieces: { torch: { x: 60, y: 170, kind: 'drag', bounds: B(0, 320, 40, 230) } },
    reveal: (s) => dist({ x: s.pos.torch.x, y: s.pos.torch.y - 58 }, { x: 205, y: 88 }) < 40,
    draw: (s, P) => (
      <g>
        <Label x={205} y={118} size={86}>F</Label>
        <rect x={40} y={40} width={80} height={60} strokeWidth={4} />
        <mask id="beamMask">
          <rect x={-20} y={-20} width={360} height={240} fill="white" />
          <circle cx={s.pos.torch.x} cy={s.pos.torch.y - 58} r={52} fill="black" />
        </mask>
        <rect x={-20} y={-20} width={360} height={240} fill={INK} mask="url(#beamMask)" style={{ pointerEvents: 'none' }} />
        {P('torch', (
          <g>
            <circle cy={-58} r={52} fill="rgba(255,230,140,0.25)" stroke="none" />
            <rect x={-10} y={4} width={20} height={34} rx={4} fill={PAPER} stroke={INK} strokeWidth={5} />
            <path d="M-16 4 L-10 -10 H10 L16 4 Z" fill={PAPER} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 1, prompt: 'Rebuild the letter.', answer: 'A', options: ABC('AHKMNVWXY'),
    note: '세 조각을 점선 자리에 맞추면 A 가 돼요.',
    pieces: {
      l: { x: 44, y: 150, kind: 'drag', target: { x: 134, y: 100 }, bounds: B(0, 320, 0, 200) },
      r: { x: 276, y: 150, kind: 'drag', target: { x: 186, y: 100 }, bounds: B(0, 320, 0, 200) },
      b: { x: 160, y: 30, kind: 'drag', target: { x: 160, y: 118 }, bounds: B(0, 320, 0, 200) },
    },
    reveal: (s) => !!(s.placed.l && s.placed.r && s.placed.b),
    draw: (s, P) => (
      <g>
        <g stroke={GHOST} strokeWidth={14} strokeDasharray="4 7" strokeLinecap="round">
          <line x1={114} y1={145} x2={154} y2={55} /><line x1={166} y1={55} x2={206} y2={145} /><line x1={126} y1={118} x2={194} y2={118} />
        </g>
        {P('l', <Bar x1={-20} y1={45} x2={20} y2={-45} />)}
        {P('r', <Bar x1={-20} y1={-45} x2={20} y2={45} />)}
        {P('b', <Bar x1={-34} y1={0} x2={34} y2={0} />)}
      </g>
    ),
  },
  {
    room: 1, prompt: 'Unlock the chest.', answer: 'U', options: ABC('UVWOCJDNQ'),
    note: '열쇠를 자물쇠에 끌어다 꽂으면 상자가 열리고 U 가 나와요.',
    pieces: { key: { x: 60, y: 40, kind: 'drag', target: { x: 160, y: 104 }, snap: 26, bounds: B(0, 320, 0, 200) } },
    reveal: (s) => !!s.placed.key,
    draw: (s, P, R) => (
      <g>
        <rect x={70} y={96} width={180} height={84} rx={8} fill={R ? '#cfc8ba' : PAPER} />
        {R ? (
          <g>
            <path d="M70 96 Q70 50 160 50 Q250 50 250 96 Z" fill={PAPER} transform="translate(0 -62)" strokeDasharray="6 6" strokeWidth={5} />
            <line x1={70} y1={96} x2={250} y2={96} strokeWidth={5} />
            <Label x={160} y={160} size={64}>U</Label>
          </g>
        ) : (
          <g>
            <path d="M70 96 Q70 50 160 50 Q250 50 250 96 Z" fill={PAPER} />
            <line x1={70} y1={96} x2={250} y2={96} />
            <circle cx={160} cy={104} r={14} fill={INK} stroke={INK} strokeWidth={5} />
            <rect x={155} y={100} width={10} height={16} fill={PAPER} stroke="none" />
          </g>
        )}
        {P('key', (
          <g style={{ opacity: R ? 0 : 1, transition: 'opacity .3s' }}>
            <circle cx={-26} cy={0} r={14} fill={PAPER} stroke={INK} strokeWidth={6} />
            <line x1={-12} y1={0} x2={30} y2={0} strokeWidth={8} stroke={INK} strokeLinecap="round" />
            <path d="M18 0 v10 M28 0 v12" strokeWidth={6} stroke={INK} strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 1, prompt: 'Open the curtains.', answer: 'W', options: ABC('WMNVXYAUK'),
    note: '커튼 두 장을 양옆으로 끌어 열면 창문에 W 가 있어요.',
    pieces: {
      lc: { x: 118, y: 104, kind: 'drag', axis: 'x', bounds: B(20, 118, 104, 104) },
      rc: { x: 202, y: 104, kind: 'drag', axis: 'x', bounds: B(202, 300, 104, 104) },
    },
    reveal: (s) => s.pos.lc.x < 62 && s.pos.rc.x > 258,
    draw: (s, P) => (
      <g>
        <rect x={76} y={40} width={168} height={130} rx={4} strokeWidth={6} />
        <line x1={160} y1={40} x2={160} y2={170} strokeWidth={4} /><line x1={76} y1={105} x2={244} y2={105} strokeWidth={4} />
        <Label x={160} y={130} size={78}>W</Label>
        <rect x={40} y={26} width={240} height={12} rx={6} fill={INK} stroke="none" />
        {['lc', 'rc'].map((id) => P(id, (
          <g>
            <rect x={-44} y={-66} width={88} height={132} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
            {[-30, -15, 0, 15, 30].map((x) => <path key={x} d={`M${x} -58 q4 60 0 118`} strokeWidth={3} stroke={GHOST} fill="none" />)}
          </g>
        )))}
      </g>
    ),
  },
  {
    room: 1, prompt: 'Stamp it.', answer: 'R', options: ABC('RBKPDFHNQ'),
    note: '도장을 종이 위에 끌어다 찍으면 R 이 찍혀요. 도장 바닥의 글자는 거울상이에요.',
    pieces: { stamp: { x: 250, y: 62, kind: 'drag', target: { x: 120, y: 104 }, snap: 30, bounds: B(0, 320, 0, 200) } },
    reveal: (s) => !!s.placed.stamp,
    draw: (s, P, R) => (
      <g>
        <rect x={50} y={48} width={140} height={112} rx={5} strokeWidth={5} />
        <Glow on={R}><Label x={120} y={130} size={74} color="#b3382a">R</Label></Glow>
        {P('stamp', (
          <g transform={R ? 'translate(0 -70)' : undefined} style={{ transition: 'transform .35s' }}>
            <rect x={-24} y={-40} width={48} height={30} rx={8} fill={PAPER} stroke={INK} strokeWidth={6} />
            <rect x={-34} y={-10} width={68} height={18} rx={4} fill={INK} stroke="none" />
            <g transform="scale(-1 1)"><Label x={0} y={4} size={22} color={PAPER}>R</Label></g>
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 1, prompt: 'Tap to turn it.', answer: 'L', options: ABC('LJTFEIYVC'),
    note: '탭해서 180° 돌리면 L 이에요.',
    pieces: { g: { x: 160, y: 100, kind: 'tap', step: 90 } },
    reveal: (s) => (s.taps.g || 0) % 4 === 2,
    draw: (s, P) => (
      <g>
        <RotateHint />
        {P('g', (
          <g>
            <circle r={62} fill={PAPER} stroke="none" />
            <path d="M30 42 V-42 H-30" strokeWidth={16} stroke={INK} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        ))}
      </g>
    ),
  },

  /* ---------------- ROOM 3 ---------------- */
  {
    room: 2, prompt: 'Rebuild the letter. One piece is a fake.', answer: 'E', options: ABC('EFBHLTPKA'),
    note: '막대 네 개를 맞추면 E. 대각선 막대는 가짜예요.',
    pieces: {
      v: { x: 40, y: 50, kind: 'drag', target: { x: 130, y: 100 }, bounds: B(0, 320, 0, 200) },
      t: { x: 60, y: 170, kind: 'drag', target: { x: 162, y: 56 }, bounds: B(0, 320, 0, 200) },
      m: { x: 270, y: 40, kind: 'drag', target: { x: 157, y: 100 }, bounds: B(0, 320, 0, 200) },
      d: { x: 260, y: 170, kind: 'drag', target: { x: 162, y: 144 }, bounds: B(0, 320, 0, 200) },
      x: { x: 290, y: 100, kind: 'drag', bounds: B(0, 320, 0, 200) },
    },
    reveal: (s) => !!(s.placed.v && s.placed.t && s.placed.m && s.placed.d),
    draw: (s, P) => (
      <g>
        <g stroke={GHOST} strokeWidth={14} strokeDasharray="4 7" strokeLinecap="round">
          <line x1={130} y1={56} x2={130} y2={144} /><line x1={134} y1={56} x2={190} y2={56} /><line x1={134} y1={100} x2={180} y2={100} /><line x1={134} y1={144} x2={190} y2={144} />
        </g>
        {P('v', <Bar x1={0} y1={-44} x2={0} y2={44} />)}
        {P('t', <Bar x1={-28} y1={0} x2={28} y2={0} />)}
        {P('m', <Bar x1={-23} y1={0} x2={23} y2={0} />)}
        {P('d', <Bar x1={-28} y1={0} x2={28} y2={0} />)}
        {P('x', <Bar x1={-18} y1={-18} x2={18} y2={18} />)}
      </g>
    ),
  },
  {
    room: 2, prompt: 'Take an X-ray.', answer: 'Y', options: ABC('YVTXKWIFL'),
    note: '엑스레이 판을 손 위로 옮기면 뼈가 Y 모양이에요.',
    pieces: { plate: { x: 262, y: 140, kind: 'drag', bounds: B(0, 320, 0, 200) } },
    reveal: (s) => dist(s.pos.plate, { x: 150, y: 100 }) < 34,
    draw: (s, P) => (
      <g>
        <rect x={122} y={92} width={60} height={78} rx={18} strokeWidth={6} />
        {[[132, 92, 128, 44], [148, 92, 146, 36], [164, 92, 166, 38], [180, 96, 184, 52]].map(([x1, y1, x2, y2]) => (
          <path key={x1} d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={14} stroke={INK} />
        ))}
        <path d="M122 118 L96 100" strokeWidth={14} />
        <clipPath id="plateClip"><rect x={s.pos.plate.x - 48} y={s.pos.plate.y - 58} width={96} height={116} rx={6} /></clipPath>
        {P('plate', <rect x={-48} y={-58} width={96} height={116} rx={6} fill={INK} fillOpacity={0.92} stroke={INK} strokeWidth={6} />)}
        <g clipPath="url(#plateClip)" style={{ pointerEvents: 'none' }}>
          <path d="M150 150 V110 M150 110 L128 72 M150 110 L172 72" strokeWidth={12} stroke={PAPER} fill="none" />
          {[[150, 150], [150, 110], [128, 72], [172, 72]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={7} fill={PAPER} stroke="none" />)}
        </g>
      </g>
    ),
  },
  {
    room: 2, prompt: 'Loosen every bolt.', answer: 'P', options: ABC('PBDRFOQEK'),
    note: '볼트 네 개를 각각 두 번씩 탭해서 빼면 판이 떨어지고 P 가 보여요.',
    pieces: {
      b1: { x: 92, y: 52, kind: 'tap', step: 45 }, b2: { x: 228, y: 52, kind: 'tap', step: 45 },
      b3: { x: 92, y: 148, kind: 'tap', step: 45 }, b4: { x: 228, y: 148, kind: 'tap', step: 45 },
    },
    reveal: (s) => ['b1', 'b2', 'b3', 'b4'].every((b) => (s.taps[b] || 0) >= 2),
    draw: (s, P, R) => (
      <g>
        <Label x={160} y={130} size={84}>P</Label>
        <rect x={70} y={30} width={180} height={140} rx={8} fill={PAPER} stroke={INK} strokeWidth={7}
          style={{ transition: 'transform .5s, opacity .5s', transform: R ? 'translateY(220px)' : 'none', opacity: R ? 0 : 1, pointerEvents: 'none' }} />
        {['b1', 'b2', 'b3', 'b4'].map((id) => P(id, (
          <g style={{ opacity: (s.taps[id] || 0) >= 2 ? 0 : 1, transition: 'opacity .25s' }}>
            <circle r={13} fill={PAPER} stroke={INK} strokeWidth={5} />
            <line x1={-7} y1={0} x2={7} y2={0} strokeWidth={4} stroke={INK} />
          </g>
        )))}
      </g>
    ),
  },
  {
    room: 2, prompt: 'Water the plant.', answer: 'V', options: ABC('VYUWTXALK'),
    note: '물뿌리개를 화분 위로 옮기면 새싹이 V 모양으로 자라요.',
    pieces: { can: { x: 64, y: 60, kind: 'drag', bounds: B(0, 320, 0, 200) } },
    reveal: (s) => dist(s.pos.can, { x: 150, y: 70 }) < 36,
    draw: (s, P, R) => (
      <g>
        <path d="M120 130 H200 L190 185 H130 Z" fill={PAPER} />
        <rect x={112} y={120} width={96} height={14} rx={3} fill={PAPER} />
        <Glow on={R}><path d="M160 122 V95 M160 110 L128 62 M160 110 L192 62" strokeWidth={12} fill="none" /></Glow>
        {!R && <line x1={160} y1={122} x2={160} y2={110} strokeWidth={8} />}
        {P('can', (
          <g>
            <rect x={-26} y={-14} width={52} height={40} rx={6} fill={PAPER} stroke={INK} strokeWidth={6} />
            <path d="M-26 -4 L-50 12" strokeWidth={7} stroke={INK} strokeLinecap="round" />
            <path d="M-6 -14 Q0 -34 20 -24" strokeWidth={6} stroke={INK} fill="none" />
            {R && <g stroke={INK} strokeWidth={4}><line x1={-52} y1={18} x2={-56} y2={34} /><line x1={-44} y1={20} x2={-46} y2={36} /></g>}
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 2, prompt: 'The note says 3.', answer: 'J', options: ABC('JGCLIUTSQ'),
    note: '다이얼을 세 번 탭해서 눈금 3에 맞추면 금고가 열리고 J 가 있어요.',
    pieces: { dial: { x: 160, y: 104, kind: 'tap', step: 45 } },
    reveal: (s) => (s.taps.dial || 0) % 8 === 3,
    draw: (s, P, R) => (
      <g>
        <rect x={80} y={26} width={160} height={156} rx={10} fill={PAPER} />
        <rect x={240} y={30} width={56} height={40} rx={4} strokeWidth={4} transform="rotate(8 268 50)" />
        <Label x={268} y={62} size={28} transform="rotate(8 268 50)">3</Label>
        <Glow on={R}><rect x={96} y={40} width={128} height={128} rx={8} fill="#cfc8ba" stroke="none" /><Label x={160} y={132} size={74}>J</Label></Glow>
        <g style={{ opacity: R ? 0 : 1, transition: 'opacity .4s' }}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = ((i * 45 - 90) * Math.PI) / 180;
            return <Label key={i} x={160 + Math.cos(a) * 62} y={104 + Math.sin(a) * 62 + 8} size={22}>{i}</Label>;
          })}
          <path d="M160 36 l-7 -12 h14 z" fill={INK} stroke="none" />
        </g>
        {P('dial', (
          <g style={{ opacity: R ? 0 : 1, transition: 'opacity .4s' }}>
            <circle r={42} fill={PAPER} stroke={INK} strokeWidth={7} />
            <line x1={0} y1={-36} x2={0} y2={-12} strokeWidth={8} stroke={INK} strokeLinecap="round" />
            <circle r={6} fill={INK} stroke="none" />
          </g>
        ))}
      </g>
    ),
  },
  {
    room: 2, prompt: 'Rebuild the letter. Two pieces are fakes.', answer: 'H', options: ABC('HAKMNUXYT'),
    note: '세로 막대 두 개와 짧은 가로 막대를 맞추면 H. 곡선과 대각선은 가짜예요. 탈출 성공!',
    pieces: {
      a: { x: 36, y: 150, kind: 'drag', target: { x: 130, y: 100 }, bounds: B(0, 320, 0, 200) },
      b: { x: 284, y: 150, kind: 'drag', target: { x: 190, y: 100 }, bounds: B(0, 320, 0, 200) },
      c: { x: 160, y: 30, kind: 'drag', target: { x: 160, y: 100 }, bounds: B(0, 320, 0, 200) },
      f1: { x: 60, y: 50, kind: 'drag', bounds: B(0, 320, 0, 200) },
      f2: { x: 268, y: 50, kind: 'drag', bounds: B(0, 320, 0, 200) },
    },
    reveal: (s) => !!(s.placed.a && s.placed.b && s.placed.c),
    draw: (s, P) => (
      <g>
        <g stroke={GHOST} strokeWidth={14} strokeDasharray="4 7" strokeLinecap="round">
          <line x1={130} y1={56} x2={130} y2={144} /><line x1={190} y1={56} x2={190} y2={144} /><line x1={137} y1={100} x2={183} y2={100} />
        </g>
        {P('a', <Bar x1={0} y1={-44} x2={0} y2={44} />)}
        {P('b', <Bar x1={0} y1={-44} x2={0} y2={44} />)}
        {P('c', <Bar x1={-23} y1={0} x2={23} y2={0} />)}
        {P('f1', <path d="M-22 18 Q0 -30 22 18" strokeWidth={14} stroke={INK} fill="none" strokeLinecap="round" />)}
        {P('f2', <Bar x1={-20} y1={-20} x2={20} y2={20} />)}
      </g>
    ),
  },
];
