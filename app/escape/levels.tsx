import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/*  Level data                                                         */
/* ------------------------------------------------------------------ */

export type GridLevel = {
  room: number;
  kind: 'grid';
  prompt: string;
  options: string[];
  answer: string;
  art: ReactNode;
  note?: string;
};

export type WordLevel = {
  room: number;
  kind: 'word';
  prompt: string;
  answer: string; // letters and spaces only, upper-case
  art: ReactNode;
  note?: string;
};

export type Level = GridLevel | WordLevel;

export const ROOMS = ['ROOM 1 · EASY', 'ROOM 2 · MEDIUM', 'ROOM 3 · HARD'];

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const ABC = (s: string) => s.split('');

/* ------------------------------------------------------------------ */
/*  Ink drawing helpers (hand-drawn, black ink on paper)               */
/* ------------------------------------------------------------------ */

const INK = '#141414';
const PAPER = '#e9e5dc';
const INKFONT = "var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive";

function Paper({ children, viewBox = '0 0 320 200' }: { children: ReactNode; viewBox?: string }) {
  return (
    <svg
      viewBox={viewBox}
      className="w-full h-full"
      fill="none"
      stroke={INK}
      strokeWidth={7}
      strokeLinecap="round"
      strokeLinejoin="round"
      role="img"
    >
      {children}
    </svg>
  );
}

function Face({ x, y, r = 18 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
      <circle cx={x - r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
      <circle cx={x + r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
    </g>
  );
}

function Label({ x, y, size = 44, children }: { x: number; y: number; size?: number; children: ReactNode }) {
  return (
    <text x={x} y={y} fontSize={size} fontWeight={800} fill={INK} stroke="none" textAnchor="middle" fontFamily={INKFONT}>
      {children}
    </text>
  );
}

/* ---- individual drawings (hidden-letter deduction puzzles) ------- */

function Apples() {
  return (
    <Paper>
      {[60, 130, 200, 270].map((x, i) => {
        const dy = (i % 2) * 14;
        return (
          <g key={x}>
            <circle cx={x} cy={110 + dy} r={28} />
            <path d={`M${x} ${82 + dy} Q${x + 6} ${64 + dy} ${x + 16} ${60 + dy}`} strokeWidth={5} />
            <path d={`M${x + 4} ${74 + dy} Q${x + 24} ${62 + dy} ${x + 20} ${80 + dy} Q${x + 8} ${82 + dy} ${x + 4} ${74 + dy}`} strokeWidth={4} />
          </g>
        );
      })}
      <Face x={60} y={110} r={11} />
    </Paper>
  );
}

function HoleL() {
  return (
    <Paper>
      <path d="M70 30 Q160 10 250 30 Q290 100 250 170 Q160 190 70 170 Q30 100 70 30 Z" fill={INK} stroke="none" />
      <path d="M125 60 L125 140 L195 140" stroke={PAPER} strokeWidth={22} strokeLinecap="butt" strokeLinejoin="miter" />
      <Face x={250} y={48} r={12} />
    </Paper>
  );
}

function Dice() {
  return (
    <Paper>
      <rect x={95} y={35} width={130} height={130} rx={22} />
      {[[125, 65], [195, 65], [160, 100], [125, 135], [195, 135]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={11} fill={INK} stroke="none" />
      ))}
      <Face x={262} y={150} r={14} />
    </Paper>
  );
}

function Sequence() {
  return (
    <Paper>
      <Label x={55} y={120} size={64}>A</Label>
      <Label x={125} y={120} size={64}>D</Label>
      <Label x={195} y={120} size={64}>G</Label>
      <rect x={235} y={68} width={56} height={64} rx={8} strokeDasharray="8 8" strokeWidth={4} />
      <Label x={263} y={118} size={48}>?</Label>
    </Paper>
  );
}

function RotateZ() {
  return (
    <Paper>
      <Label x={130} y={140} size={120}>Z</Label>
      <path d="M205 60 A45 45 0 1 1 200 140" strokeWidth={6} />
      <path d="M190 128 L202 144 L214 128" strokeWidth={6} />
      <Label x={262} y={100} size={30}>90°</Label>
    </Paper>
  );
}

function Tally() {
  return (
    <Paper>
      {[70, 95, 120, 145].map((x) => (
        <line key={x} x1={x} y1={60} x2={x} y2={150} />
      ))}
      <line x1={55} y1={145} x2={160} y2={65} strokeWidth={6} />
      <line x1={215} y1={60} x2={215} y2={150} />
      <line x1={245} y1={60} x2={245} y2={150} />
      <Face x={285} y={70} r={12} />
    </Paper>
  );
}

function Clock() {
  return (
    <Paper>
      <circle cx={160} cy={100} r={80} />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((h) => {
        const a = (h * Math.PI) / 6;
        return (
          <line
            key={h}
            x1={160 + Math.sin(a) * 66}
            y1={100 - Math.cos(a) * 66}
            x2={160 + Math.sin(a) * 74}
            y2={100 - Math.cos(a) * 74}
            strokeWidth={4}
          />
        );
      })}
      <line x1={160} y1={100} x2={160 + Math.sin(-Math.PI / 3) * 50} y2={100 - Math.cos(-Math.PI / 3) * 50} strokeWidth={9} />
      <line x1={160} y1={100} x2={160 + Math.sin(Math.PI / 3) * 62} y2={100 - Math.cos(Math.PI / 3) * 62} strokeWidth={9} />
      <circle cx={160} cy={100} r={6} fill={INK} stroke="none" />
    </Paper>
  );
}

/** Two keys facing each other; the paper-colored gap between the blades forms a letter. */
function KeysGap({ xl, xr }: { xl: number[]; xr: number[] }) {
  const top = 62;
  const rh = 18;
  const bottom = top + xl.length * rh;
  const stairs = (xs: number[]) => xs.map((x, i) => `L${x} ${top + i * rh} L${x} ${top + (i + 1) * rh}`).join(' ');
  const dL = `M108 ${top} ${stairs(xl)} L108 ${bottom} Z`;
  const dR = `M212 ${top} ${stairs(xr)} L212 ${bottom} Z`;
  const lastL = xl[xl.length - 1];
  const lastR = xr[xr.length - 1];
  return (
    <Paper>
      <path d={dL} fill={INK} stroke="none" />
      <path d={dR} fill={INK} stroke="none" />
      <rect x={108} y={bottom - 2} width={lastL - 108} height={10} rx={3} fill={INK} stroke="none" />
      <rect x={lastR} y={bottom - 2} width={212 - lastR} height={10} rx={3} fill={INK} stroke="none" />
      <Face x={119} y={30} r={18} />
      <Face x={201} y={30} r={18} />
      <rect x={112} y={40} width={14} height={top - 38} fill={INK} stroke="none" />
      <rect x={194} y={40} width={14} height={top - 38} fill={INK} stroke="none" />
    </Paper>
  );
}

function Dots({ pts }: { pts: [number, number][] }) {
  return (
    <Paper>
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={7} fill={INK} stroke="none" />
          <Label x={x + 18} y={y - 10} size={26}>{i + 1}</Label>
        </g>
      ))}
    </Paper>
  );
}

function Mirror({ text, size = 110, w = 150 }: { text: string; size?: number; w?: number }) {
  return (
    <Paper>
      <rect x={160 - w / 2} y={22} width={w} height={156} rx={14} strokeWidth={6} />
      <rect x={160 - w / 2 + 10} y={32} width={w - 20} height={136} rx={8} strokeWidth={2} strokeDasharray="4 6" />
      <g transform="translate(320 0) scale(-1 1)">
        <Label x={160} y={100 + size * 0.36} size={size}>{text}</Label>
      </g>
    </Paper>
  );
}

/** A key whose blade lists the moves; start at the ringed dot of the 3x3 grid. */
function ArrowKey({ start, arrows }: { start: number; arrows: string[] }) {
  return (
    <Paper>
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const idx = r * 3 + c;
          const x = 60 + c * 44;
          const y = 56 + r * 44;
          return (
            <g key={idx}>
              <circle cx={x} cy={y} r={7} fill={INK} stroke="none" />
              {idx === start && <circle cx={x} cy={y} r={16} strokeWidth={4} strokeDasharray="5 4" />}
            </g>
          );
        }),
      )}
      <Face x={235} y={30} r={18} />
      <rect x={222} y={46} width={26} height={34 + arrows.length * 28} fill={INK} stroke="none" />
      {arrows.map((a, i) => (
        <text key={i} x={235} y={86 + i * 28} fontSize={26} fontWeight={800} fill={PAPER} stroke="none" textAnchor="middle">
          {a}
        </text>
      ))}
      <path d={`M248 ${60 + arrows.length * 28} h14 v12 h-14`} fill={INK} stroke="none" />
    </Paper>
  );
}

function SevenSeg({ lit }: { lit: string[] }) {
  const segs: Record<string, string> = {
    a: 'M110 40 h100',
    b: 'M212 46 v50',
    c: 'M212 104 v50',
    d: 'M110 160 h100',
    e: 'M108 104 v50',
    f: 'M108 46 v50',
    g: 'M110 100 h100',
  };
  return (
    <Paper>
      {Object.entries(segs).map(([k, d]) => (
        <path key={k} d={d} strokeWidth={14} strokeLinecap="round" stroke={lit.includes(k) ? INK : '#cfc9bd'} />
      ))}
      <Face x={272} y={150} r={13} />
    </Paper>
  );
}

function DotBoxes() {
  return (
    <Paper>
      {[[3, 55], [1, 160], [2, 265]].map(([n, cx]) => (
        <g key={cx}>
          <rect x={cx - 40} y={50} width={80} height={100} rx={10} />
          {Array.from({ length: n }).map((_, i) => (
            <circle key={i} cx={cx} cy={100 - (n - 1) * 14 + i * 28} r={9} fill={INK} stroke="none" />
          ))}
        </g>
      ))}
    </Paper>
  );
}

function FoldV() {
  return (
    <Paper>
      <path d="M70 50 L115 150 L160 50" strokeWidth={12} />
      <line x1={160} y1={20} x2={160} y2={180} strokeWidth={4} strokeDasharray="8 8" />
      <path d="M190 100 h60" strokeWidth={6} />
      <path d="M238 86 L254 100 L238 114" strokeWidth={6} />
      <Label x={222} y={80} size={22}>unfold</Label>
    </Paper>
  );
}

function OddOne() {
  return (
    <Paper>
      {Array.from({ length: 15 }).map((_, i) => {
        const r = Math.floor(i / 5);
        const c = i % 5;
        return (
          <Label key={i} x={55 + c * 52} y={70 + r * 50} size={40}>
            {i === 8 ? 'Q' : 'O'}
          </Label>
        );
      })}
    </Paper>
  );
}

function HoleX() {
  return (
    <Paper>
      <path d="M60 40 Q160 0 260 40 Q300 100 260 160 Q160 200 60 160 Q20 100 60 40 Z" fill={INK} stroke="none" />
      <path d="M118 58 L202 142 M202 58 L118 142" stroke={PAPER} strokeWidth={20} strokeLinecap="butt" />
    </Paper>
  );
}

function Pieces() {
  return (
    <Paper>
      <rect x={40} y={40} width={22} height={110} rx={4} fill={INK} stroke="none" transform="rotate(-18 51 95)" />
      <rect x={250} y={50} width={22} height={110} rx={4} fill={INK} stroke="none" transform="rotate(22 261 105)" />
      <rect x={130} y={110} width={70} height={22} rx={4} fill={INK} stroke="none" transform="rotate(-8 165 121)" />
      <Face x={160} y={50} r={13} />
    </Paper>
  );
}

/* ------------------------------------------------------------------ */
/*  Levels: three rooms (easy / medium / hard)                         */
/* ------------------------------------------------------------------ */

export const LEVELS: Level[] = [
  // ---- room 1: easy ----
  { room: 0, kind: 'grid', prompt: 'Count, then find the letter.', options: LETTERS, answer: 'D', art: <Apples />, note: '사과 4개 → 알파벳 4번째 글자 D' },
  { room: 0, kind: 'grid', prompt: 'A letter is hiding.', options: ABC('EFHILTVXY'), answer: 'L', art: <HoleL />, note: '검은 덩어리 속 빈 공간이 L 모양이에요.' },
  { room: 0, kind: 'grid', prompt: 'Count, then find the letter.', options: LETTERS, answer: 'E', art: <Dice />, note: '주사위 5 → 알파벳 5번째 글자 E' },
  { room: 0, kind: 'grid', prompt: 'What comes next?', options: ABC('HIJKLMNOP'), answer: 'J', art: <Sequence />, note: 'A → D → G 는 세 칸씩 건너뛰어요. 다음은 J.' },
  { room: 0, kind: 'grid', prompt: 'Turn it as the arrow says.', options: ABC('HKMNSWXZR'), answer: 'N', art: <RotateZ />, note: 'Z 를 시계 방향으로 90° 돌리면 N 이 돼요.' },
  { room: 0, kind: 'grid', prompt: 'Count, then find the letter.', options: LETTERS, answer: 'G', art: <Tally />, note: '바를 정 7개 → 알파벳 7번째 글자 G' },
  { room: 0, kind: 'grid', prompt: 'What letter do the hands make?', options: ABC('ALTVXYKNW'), answer: 'V', art: <Clock />, note: '10시 10분, 두 바늘이 V 모양이에요.' },
  { room: 0, kind: 'grid', prompt: 'Which letter fits between the keys?', options: ABC('FHILTYKEP'), answer: 'T', art: <KeysGap xl={[128, 150, 150, 150, 150]} xr={[192, 170, 170, 170, 170]} />, note: '두 열쇠 사이 빈 공간을 보세요. T 가 숨어 있어요.' },
  // ---- room 2: medium ----
  { room: 1, kind: 'grid', prompt: 'Connect the dots in order.', options: ABC('NSZLVWMKX'), answer: 'Z', art: <Dots pts={[[80, 55], [240, 55], [80, 150], [240, 150]]} />, note: '1→2→3→4 로 이으면 Z.' },
  { room: 1, kind: 'grid', prompt: 'What letter stands in front of the mirror?', options: ABC('BKPRNDQFH'), answer: 'R', art: <Mirror text="R" />, note: '거울에 비친 모습이니 좌우를 뒤집으면 R.' },
  { room: 1, kind: 'grid', prompt: 'Start at the circled dot. Follow the key.', options: LETTERS, answer: 'I', art: <ArrowKey start={4} arrows={['↑', '→', '↓', '↓']} />, note: 'E 에서 출발: ↑B →C ↓F ↓I. 아래 글자판이 바로 그 3×3 격자예요.' },
  { room: 1, kind: 'grid', prompt: 'Read the display.', options: ABC('ABCDEFGHI'), answer: 'F', art: <SevenSeg lit={['a', 'f', 'g', 'e']} />, note: '켜진 막대만 읽으면 F.' },
  { room: 1, kind: 'word', prompt: 'Count each box, then read the letters.', answer: 'CAB', art: <DotBoxes />, note: '3·1·2 → C·A·B. 세 글자를 이어 읽으면 CAB(택시).' },
  { room: 1, kind: 'grid', prompt: 'Unfold the paper.', options: ABC('MNVWXYAUK'), answer: 'W', art: <FoldV />, note: '점선을 축으로 펼치면 V 가 두 개 붙어 W.' },
  { room: 1, kind: 'grid', prompt: 'One of these is not like the others.', options: ABC('CDGOPQRUB'), answer: 'Q', art: <OddOne />, note: 'O 사이에 꼬리 달린 Q 하나가 숨어 있어요.' },
  // ---- room 3: hard ----
  { room: 2, kind: 'grid', prompt: 'Which letter fits between the keys?', options: ABC('EFHILTJKY'), answer: 'I', art: <KeysGap xl={[128, 150, 150, 150, 128]} xr={[192, 170, 170, 170, 192]} />, note: '위아래가 넓고 가운데가 좁은 빈 공간 = I.' },
  { room: 2, kind: 'grid', prompt: 'Put the pieces together.', options: ABC('EFHILTAKN'), answer: 'H', art: <Pieces />, note: '긴 막대 2개 + 짧은 막대 1개 = H.' },
  { room: 2, kind: 'grid', prompt: 'A letter is hiding.', options: ABC('KVXYZNWTH'), answer: 'X', art: <HoleX />, note: '빈 공간이 X 모양이에요.' },
  { room: 2, kind: 'word', prompt: 'Read it in the mirror.', answer: 'LOVE', art: <Mirror text="LOVE" size={72} w={260} />, note: '거울이라 글자도, 순서도 뒤집혔어요. 원래 단어는 LOVE.' },
  { room: 2, kind: 'grid', prompt: 'Start at the circled dot. Follow the key.', options: LETTERS, answer: 'C', art: <ArrowKey start={0} arrows={['↓', '→', '→', '↑']} />, note: 'A 에서 출발: ↓D →E →F ↑C.' },
  { room: 2, kind: 'grid', prompt: 'Connect the dots in order.', options: ABC('AMNVWXKHZ'), answer: 'M', art: <Dots pts={[[60, 160], [60, 45], [160, 120], [260, 45], [260, 160]]} />, note: '1→2→3→4→5 로 이으면 M.' },
  { room: 2, kind: 'grid', prompt: 'Which letter fits between the keys?', options: ABC('BCEFHLKPR'), answer: 'E', art: <KeysGap xl={[138, 138, 138, 138, 138]} xr={[192, 158, 192, 158, 192]} />, note: '왼쪽 세로줄에 가로줄 세 개 = E. 모든 방을 탈출했어요!' },
];
