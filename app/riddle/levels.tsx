import type { ReactNode } from 'react';

/* ------------------------------------------------------------------ */
/*  Level data                                                         */
/* ------------------------------------------------------------------ */

export type GridLevel = {
  kind: 'grid';
  prompt: string;
  options: string[];
  answer: string;
  art: ReactNode;
  note?: string;
};

export type WordLevel = {
  kind: 'word';
  prompt: string;
  answer: string; // letters and spaces only, upper-case
  art: ReactNode;
  note?: string;
};

export type Level = GridLevel | WordLevel;

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/* ------------------------------------------------------------------ */
/*  Ink drawing helpers (hand-drawn, black ink on paper)               */
/* ------------------------------------------------------------------ */

const INK = '#141414';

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

/** Round black head with two white dots for eyes, like the game's characters. */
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
    <text
      x={x}
      y={y}
      fontSize={size}
      fontWeight={800}
      fill={INK}
      stroke="none"
      textAnchor="middle"
      fontFamily="var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive"
    >
      {children}
    </text>
  );
}

function Plus({ x, y }: { x: number; y: number }) {
  return (
    <g strokeWidth={6}>
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} />
      <line x1={x} y1={y - 12} x2={x} y2={y + 12} />
    </g>
  );
}

/* ---- individual drawings ----------------------------------------- */

function Bee() {
  return (
    <Paper>
      <ellipse cx={160} cy={115} rx={70} ry={42} />
      <line x1={135} y1={78} x2={135} y2={152} />
      <line x1={165} y1={75} x2={165} y2={155} />
      <line x1={195} y1={82} x2={195} y2={148} />
      <ellipse cx={135} cy={60} rx={30} ry={16} transform="rotate(-25 135 60)" />
      <ellipse cx={185} cy={58} rx={30} ry={16} transform="rotate(25 185 58)" />
      <line x1={230} y1={115} x2={262} y2={112} />
      <Face x={92} y={112} r={22} />
      <line x1={80} y1={92} x2={66} y2={70} />
      <line x1={104} y1={92} x2={118} y2={70} />
    </Paper>
  );
}

function Eye() {
  return (
    <Paper>
      <path d="M40 110 Q160 10 280 110 Q160 210 40 110 Z" />
      <circle cx={160} cy={110} r={38} />
      <circle cx={160} cy={110} r={18} fill={INK} stroke="none" />
      <circle cx={150} cy={100} r={5} fill="#f4f1ea" stroke="none" />
      <line x1={70} y1={60} x2={55} y2={45} />
      <line x1={160} y1={38} x2={160} y2={18} />
      <line x1={250} y1={60} x2={265} y2={45} />
    </Paper>
  );
}

function Waves() {
  return (
    <Paper>
      <path d="M20 80 Q50 50 80 80 T140 80 T200 80 T260 80 T320 80" />
      <path d="M20 125 Q50 95 80 125 T140 125 T200 125 T260 125 T320 125" />
      <path d="M20 170 Q50 140 80 170 T140 170 T200 170 T260 170 T320 170" />
      <Face x={238} y={48} r={16} />
    </Paper>
  );
}

function RainBow() {
  return (
    <Paper>
      {/* cloud with rain */}
      <path d="M40 90 Q30 60 60 58 Q65 30 100 36 Q125 20 140 48 Q165 50 158 80 Q165 95 140 96 L60 96 Q35 96 40 90 Z" />
      <line x1={70} y1={115} x2={62} y2={140} />
      <line x1={100} y1={115} x2={92} y2={140} />
      <line x1={130} y1={115} x2={122} y2={140} />
      <line x1={85} y1={150} x2={77} y2={175} />
      <line x1={115} y1={150} x2={107} y2={175} />
      <Face x={100} y={66} r={14} />
      <Plus x={180} y={110} />
      {/* bow and arrow */}
      <path d="M222 40 Q290 110 222 180" />
      <line x1={222} y1={40} x2={222} y2={180} strokeWidth={4} />
      <line x1={205} y1={110} x2={290} y2={110} strokeWidth={5} />
      <path d="M278 100 L292 110 L278 120" strokeWidth={5} />
    </Paper>
  );
}

function SunFlower() {
  return (
    <Paper>
      <circle cx={85} cy={90} r={34} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <line
            key={a}
            x1={85 + Math.cos(rad) * 46}
            y1={90 + Math.sin(rad) * 46}
            x2={85 + Math.cos(rad) * 64}
            y2={90 + Math.sin(rad) * 64}
          />
        );
      })}
      <Face x={85} y={90} r={14} />
      <Plus x={160} y={100} />
      {/* flower */}
      <circle cx={240} cy={80} r={16} fill={INK} stroke="none" />
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <ellipse
            key={a}
            cx={240 + Math.cos(rad) * 32}
            cy={80 + Math.sin(rad) * 32}
            rx={16}
            ry={11}
            transform={`rotate(${a} ${240 + Math.cos(rad) * 32} ${80 + Math.sin(rad) * 32})`}
          />
        );
      })}
      <path d="M240 118 Q238 150 240 185" />
      <path d="M240 150 Q215 140 212 160 Q230 165 240 150" />
    </Paper>
  );
}

function Rebus({ top, bottom, size = 54 }: { top: string; bottom: string; size?: number }) {
  return (
    <Paper>
      <Label x={160} y={88} size={size}>
        {top}
      </Label>
      <line x1={70} y1={108} x2={250} y2={108} strokeWidth={6} />
      <Label x={160} y={172} size={size}>
        {bottom}
      </Label>
    </Paper>
  );
}

function FourGet() {
  return (
    <Paper>
      <Label x={100} y={150} size={120}>
        4
      </Label>
      <Label x={220} y={135} size={70}>
        GET
      </Label>
    </Paper>
  );
}

/** A lock whose keyhole has a notch profile; nine keys below, one matches. */
const KEY_PROFILES: number[][] = [
  [1, 2, 1, 3, 2],
  [2, 1, 3, 1, 2],
  [3, 1, 2, 2, 1],
  [1, 3, 2, 1, 2],
  [2, 3, 1, 2, 3], // E - the one that matches
  [3, 2, 1, 3, 1],
  [1, 1, 3, 2, 2],
  [2, 2, 3, 1, 3],
  [3, 3, 2, 1, 1],
];

function KeyShape({ x, y, profile, scale = 1 }: { x: number; y: number; profile: number[]; scale?: number }) {
  // vertical key: head at top, blade going down with teeth on the right
  const w = 10 * scale;
  const teeth = profile
    .map((t, i) => {
      const ty = y + 30 * scale + i * 12 * scale;
      return `L${x + w + t * 5 * scale} ${ty} L${x + w + t * 5 * scale} ${ty + 8 * scale} L${x + w} ${ty + 8 * scale}`;
    })
    .join(' ');
  const bottom = y + 30 * scale + profile.length * 12 * scale;
  return (
    <g strokeWidth={3.5 * scale}>
      <circle cx={x + w / 2} cy={y + 10 * scale} r={11 * scale} fill={INK} stroke="none" />
      <circle cx={x + w / 2 - 3.5 * scale} cy={y + 8.5 * scale} r={1.6 * scale} fill="#f4f1ea" stroke="none" />
      <circle cx={x + w / 2 + 3.5 * scale} cy={y + 8.5 * scale} r={1.6 * scale} fill="#f4f1ea" stroke="none" />
      <path
        d={`M${x} ${y + 18 * scale} L${x} ${bottom + 4 * scale} L${x + w} ${bottom + 4 * scale} L${x + w} ${y + 30 * scale} ${teeth} L${x + w} ${y + 18 * scale} Z`}
        fill={INK}
        stroke="none"
      />
    </g>
  );
}

function LockAndKeys() {
  const match = KEY_PROFILES[4];
  // lock keyhole: the negative of the matching profile
  const hole = match
    .map((t, i) => {
      const ty = 70 + i * 12;
      return `L${60 + t * 5} ${ty} L${60 + t * 5} ${ty + 8} L${60} ${ty + 8}`;
    })
    .join(' ');
  return (
    <Paper viewBox="0 0 320 240">
      {/* lock body */}
      <rect x={14} y={48} width={100} height={120} rx={12} />
      <path d="M38 48 V30 Q38 6 64 6 Q90 6 90 30 V48" />
      <path d={`M50 58 L50 140 L60 140 L60 70 ${hole} L60 58 Z`} fill={INK} stroke="none" />
      {/* keys 3x3 */}
      {KEY_PROFILES.map((p, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const kx = 136 + col * 62;
        const ky = 6 + row * 78;
        return (
          <g key={i}>
            <KeyShape x={kx} y={ky} profile={p} scale={0.7} />
            <Label x={kx + 44} y={ky + 52} size={24}>
              {LETTERS[i]}
            </Label>
          </g>
        );
      })}
    </Paper>
  );
}

function CupCake() {
  return (
    <Paper>
      {/* cup */}
      <path d="M40 70 L52 160 L128 160 L140 70 Z" />
      <path d="M140 90 Q175 95 140 135" />
      <path d="M50 70 Q90 50 130 70" />
      <Face x={90} y={118} r={14} />
      <Plus x={172} y={110} />
      {/* cake slice */}
      <path d="M200 160 L200 100 L300 70 L300 130 Z" />
      <path d="M200 100 L300 70" />
      <line x1={200} y1={130} x2={300} y2={100} />
      <path d="M248 62 Q252 40 266 50" />
      <circle cx={270} cy={46} r={5} fill={INK} stroke="none" />
    </Paper>
  );
}

function IUnderStand() {
  return (
    <Paper>
      <Label x={160} y={85} size={64}>
        STAND
      </Label>
      <line x1={70} y1={108} x2={250} y2={108} strokeWidth={6} />
      <Label x={160} y={178} size={64}>
        I
      </Label>
    </Paper>
  );
}

function Triangles() {
  return (
    <Paper>
      <path d="M160 20 L40 180 L280 180 Z" />
      <line x1={160} y1={20} x2={120} y2={180} />
      <line x1={160} y1={20} x2={200} y2={180} />
      <Face x={160} y={126} r={13} />
    </Paper>
  );
}

function FireFly() {
  return (
    <Paper>
      {/* fire */}
      <path d="M90 170 Q40 150 60 100 Q70 120 85 108 Q75 70 110 40 Q105 80 130 95 Q140 60 150 70 Q165 120 140 150 Q125 175 90 170 Z" />
      <Face x={100} y={135} r={13} />
      <Plus x={178} y={110} />
      {/* fly (insect) */}
      <ellipse cx={248} cy={125} rx={26} ry={20} />
      <ellipse cx={232} cy={92} rx={20} ry={11} transform="rotate(-30 232 92)" />
      <ellipse cx={266} cy={92} rx={20} ry={11} transform="rotate(30 266 92)" />
      <Face x={248} y={125} r={10} />
      <line x1={226} y1={150} x2={214} y2={168} />
      <line x1={248} y1={153} x2={248} y2={172} />
      <line x1={270} y1={150} x2={282} y2={168} />
    </Paper>
  );
}

function Shapes() {
  return (
    <Paper>
      <circle cx={32} cy={100} r={19} />
      <path d="M68 120 L90 80 L112 120 Z" />
      <rect x={132} y={80} width={40} height={40} />
      <circle cx={212} cy={100} r={19} />
      <path d="M248 120 L270 80 L292 120 Z" />
      <Label x={160} y={178} size={40}>
        ?
      </Label>
    </Paper>
  );
}

function MoonLight() {
  return (
    <Paper>
      <path d="M110 40 Q50 60 60 120 Q70 170 120 170 Q80 150 85 100 Q90 55 110 40 Z" />
      <Face x={88} y={110} r={12} />
      <Plus x={170} y={110} />
      {/* light bulb */}
      <path d="M250 40 Q290 40 290 80 Q290 105 270 120 L270 140 L230 140 L230 120 Q210 105 210 80 Q210 40 250 40 Z" />
      <line x1={232} y1={155} x2={268} y2={155} />
      <line x1={238} y1={170} x2={262} y2={170} />
      <line x1={250} y1={20} x2={250} y2={6} strokeWidth={5} />
      <line x1={300} y1={40} x2={310} y2={30} strokeWidth={5} />
      <line x1={200} y1={40} x2={190} y2={30} strokeWidth={5} />
    </Paper>
  );
}

function KeyBoard() {
  return (
    <Paper>
      <g transform="translate(40 40)">
        <KeyShape x={30} y={0} profile={[2, 3, 1, 2]} scale={1.6} />
      </g>
      <Plus x={150} y={110} />
      {/* wooden board */}
      <rect x={190} y={60} width={110} height={100} rx={6} />
      <line x1={190} y1={85} x2={300} y2={85} strokeWidth={4} />
      <line x1={190} y1={110} x2={300} y2={110} strokeWidth={4} />
      <line x1={190} y1={135} x2={300} y2={135} strokeWidth={4} />
      <circle cx={225} cy={122} r={5} fill={INK} stroke="none" />
      <circle cx={270} cy={98} r={5} fill={INK} stroke="none" />
    </Paper>
  );
}

function MissingLetter() {
  const shown: [string, number, number, number][] = [
    ['A', 40, 70, -12],
    ['B', 100, 55, 8],
    ['C', 170, 75, -6],
    ['D', 240, 50, 14],
    ['E', 60, 150, 10],
    ['F', 130, 160, -14],
    ['H', 210, 150, 6],
    ['I', 280, 140, -10],
  ];
  return (
    <Paper>
      {shown.map(([ch, x, y, rot]) => (
        <text
          key={ch}
          x={x}
          y={y}
          fontSize={48}
          fontWeight={800}
          fill={INK}
          stroke="none"
          textAnchor="middle"
          transform={`rotate(${rot} ${x} ${y})`}
          fontFamily="var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive"
        >
          {ch}
        </text>
      ))}
      <Face x={290} y={60} r={14} />
    </Paper>
  );
}

function ILoveYou() {
  return (
    <Paper>
      {/* eye */}
      <path d="M20 100 Q75 50 130 100 Q75 150 20 100 Z" />
      <circle cx={75} cy={100} r={16} fill={INK} stroke="none" />
      {/* heart */}
      <path d="M200 150 L160 110 Q145 85 165 72 Q185 62 200 85 Q215 62 235 72 Q255 85 240 110 Z" />
      <Face x={200} y={105} r={11} />
      {/* U */}
      <Label x={285} y={125} size={70}>
        U
      </Label>
    </Paper>
  );
}

function TriCycle() {
  return (
    <Paper>
      <Label x={160} y={75} size={48}>
        CYCLE
      </Label>
      <Label x={160} y={125} size={48}>
        CYCLE
      </Label>
      <Label x={160} y={175} size={48}>
        CYCLE
      </Label>
    </Paper>
  );
}

function SnowMan() {
  return (
    <Paper>
      {/* snow: a snowflake */}
      {[0, 60, 120].map((a) => {
        const rad = (a * Math.PI) / 180;
        const dx = Math.cos(rad) * 50;
        const dy = Math.sin(rad) * 50;
        return <line key={a} x1={80 - dx} y1={100 - dy} x2={80 + dx} y2={100 + dy} />;
      })}
      {[0, 60, 120, 180, 240, 300].map((a) => {
        const rad = (a * Math.PI) / 180;
        const px = 80 + Math.cos(rad) * 32;
        const py = 100 + Math.sin(rad) * 32;
        const l = Math.cos(rad + 0.6) * 10;
        const m = Math.sin(rad + 0.6) * 10;
        const l2 = Math.cos(rad - 0.6) * 10;
        const m2 = Math.sin(rad - 0.6) * 10;
        return (
          <g key={a} strokeWidth={5}>
            <line x1={px} y1={py} x2={px + l} y2={py + m} />
            <line x1={px} y1={py} x2={px + l2} y2={py + m2} />
          </g>
        );
      })}
      <Plus x={160} y={110} />
      {/* stick man */}
      <Face x={250} y={50} r={20} />
      <line x1={250} y1={70} x2={250} y2={130} />
      <line x1={250} y1={90} x2={215} y2={115} />
      <line x1={250} y1={90} x2={285} y2={115} />
      <line x1={250} y1={130} x2={225} y2={178} />
      <line x1={250} y1={130} x2={275} y2={178} />
    </Paper>
  );
}

function TeaCup() {
  return (
    <Paper>
      <path d="M60 80 L72 165 L188 165 L200 80 Z" />
      <path d="M200 95 Q250 100 200 145" />
      <ellipse cx={130} cy={80} rx={70} ry={14} />
      <path d="M100 55 Q110 35 100 20" strokeWidth={5} />
      <path d="M130 50 Q140 30 130 15" strokeWidth={5} />
      <path d="M160 55 Q170 35 160 20" strokeWidth={5} />
      <Face x={130} y={125} r={14} />
    </Paper>
  );
}

function Queue() {
  return (
    <Paper>
      {[50, 110, 170, 230].map((x, i) => (
        <g key={x}>
          <Face x={x} y={60 + (i % 2) * 6} r={16} />
          <line x1={x} y1={76 + (i % 2) * 6} x2={x} y2={130} />
          <line x1={x} y1={95} x2={x - 22} y2={115} />
          <line x1={x} y1={95} x2={x + 22} y2={115} />
          <line x1={x} y1={130} x2={x - 16} y2={170} />
          <line x1={x} y1={130} x2={x + 16} y2={170} />
        </g>
      ))}
      <rect x={270} y={90} width={40} height={80} rx={4} />
      <circle cx={290} cy={130} r={4} fill={INK} stroke="none" />
    </Paper>
  );
}

/* ------------------------------------------------------------------ */
/*  Levels                                                             */
/* ------------------------------------------------------------------ */

export const LEVELS: Level[] = [
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: LETTERS,
    answer: 'B',
    art: <Bee />,
    note: 'bee(벌) 와 알파벳 B 는 발음이 같아요. "busy as a bee" = 아주 바쁘다',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: LETTERS,
    answer: 'I',
    art: <Eye />,
    note: 'eye(눈) 와 I 는 발음이 같아요. "I see" 는 "눈으로 본다"와 "이해했다" 두 뜻으로 쓰여요.',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'RAINBOW',
    art: <RainBow />,
    note: 'rain(비) + bow(활) = rainbow(무지개). 활처럼 휘어 있어서 bow!',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: LETTERS,
    answer: 'C',
    art: <Waves />,
    note: 'sea(바다) 와 C 는 발음이 같아요. "sea" 와 "see" 도 똑같이 들려요.',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'SUNFLOWER',
    art: <SunFlower />,
    note: 'sun + flower = sunflower(해바라기).',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'OVERBOARD',
    art: <Rebus top="MAN" bottom="BOARD" />,
    note: 'MAN 이 BOARD 위(over)에 있으니 "man overboard" = 사람이 배 밖으로 떨어졌다! "go overboard" 는 "너무 지나치게 하다"라는 뜻이에요.',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'FORGET',
    art: <FourGet />,
    note: 'four(4) 와 for 는 발음이 같아요. 4 + GET = forget(잊다).',
  },
  {
    kind: 'grid',
    prompt: 'Which key opens the lock?',
    options: LETTERS,
    answer: 'E',
    art: <LockAndKeys />,
    note: '열쇠의 이빨(teeth) 모양이 열쇠 구멍(keyhole)과 딱 맞아야 해요. "the key to success" = 성공의 열쇠',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'CUPCAKE',
    art: <CupCake />,
    note: 'cup + cake = cupcake. "a piece of cake" 는 "아주 쉬운 일"이라는 뜻!',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: LETTERS,
    answer: 'T',
    art: <TeaCup />,
    note: 'tea(차) 와 T 는 발음이 같아요. "not my cup of tea" = 내 취향이 아니다',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'I UNDERSTAND',
    art: <IUnderStand />,
    note: 'I 가 STAND 아래(under)에 있으니 I understand = 이해했어요!',
  },
  {
    kind: 'grid',
    prompt: 'How many triangles can you find?',
    options: DIGITS,
    answer: '6',
    art: <Triangles />,
    note: '작은 삼각형 3개 + 옆끼리 합친 삼각형 2개 + 큰 삼각형 1개 = 6개.',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'FIREFLY',
    art: <FireFly />,
    note: 'fire + fly(파리/날다) = firefly(반딧불이).',
  },
  {
    kind: 'grid',
    prompt: 'What comes next?',
    options: ['○', '△', '□', '◇', '☆', '♡', '⬠', '✕', '∞'],
    answer: '□',
    art: <Shapes />,
    note: '○ △ □ 가 반복되는 패턴(pattern)이에요. "What comes next?" = 다음에 뭐가 올까?',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'MOONLIGHT',
    art: <MoonLight />,
    note: 'moon + light = moonlight(달빛).',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'HEAD OVER HEELS',
    art: <Rebus top="HEAD" bottom="HEELS" size={60} />,
    note: '"head over heels (in love)" = 완전히 푹 빠진, 홀딱 반한.',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'KEYBOARD',
    art: <KeyBoard />,
    note: 'key + board = keyboard. 지금 쓰고 있는 바로 그것!',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is missing?',
    options: LETTERS,
    answer: 'G',
    art: <MissingLetter />,
    note: 'A B C D E F _ H I. "missing" = 빠진, 없어진.',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: ['O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W'],
    answer: 'Q',
    art: <Queue />,
    note: 'queue(줄) 와 Q 는 발음이 같아요. "wait in a queue" = 줄 서서 기다리다 (영국식 표현)',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'TRICYCLE',
    art: <TriCycle />,
    note: 'tri(셋) + cycle = tricycle(세발자전거). bi(둘) + cycle = bicycle!',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'SNOWMAN',
    art: <SnowMan />,
    note: 'snow + man = snowman(눈사람).',
  },
  {
    kind: 'word',
    prompt: 'Read the pictures.',
    answer: 'I LOVE YOU',
    art: <ILoveYou />,
    note: 'eye = I, heart = love, U = you. 끝까지 풀어줘서 고마워요!',
  },
];
