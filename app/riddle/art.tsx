import type { ReactNode } from 'react';

export const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
export const DIGITS = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

/* ------------------------------------------------------------------ */
/*  Ink drawing helpers (hand-drawn, black ink on paper)               */
/* ------------------------------------------------------------------ */

export const INK = '#141414';

export function Paper({ children, viewBox = '0 0 320 200' }: { children: ReactNode; viewBox?: string }) {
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
export function Face({ x, y, r = 18 }: { x: number; y: number; r?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={INK} stroke="none" />
      <circle cx={x - r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
      <circle cx={x + r * 0.3} cy={y - r * 0.1} r={r * 0.14} fill="#f4f1ea" stroke="none" />
    </g>
  );
}

export function Label({ x, y, size = 44, children }: { x: number; y: number; size?: number; children: ReactNode }) {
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

export function Plus({ x, y }: { x: number; y: number }) {
  return (
    <g strokeWidth={6}>
      <line x1={x - 12} y1={y} x2={x + 12} y2={y} />
      <line x1={x} y1={y - 12} x2={x} y2={y + 12} />
    </g>
  );
}

/* ---- individual drawings ----------------------------------------- */

export function Bee() {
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

export function Eye() {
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

export function Waves() {
  return (
    <Paper>
      <path d="M20 80 Q50 50 80 80 T140 80 T200 80 T260 80 T320 80" />
      <path d="M20 125 Q50 95 80 125 T140 125 T200 125 T260 125 T320 125" />
      <path d="M20 170 Q50 140 80 170 T140 170 T200 170 T260 170 T320 170" />
      <Face x={238} y={48} r={16} />
    </Paper>
  );
}

export function RainBow() {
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

export function SunFlower() {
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

export function Rebus({ top, bottom, size = 54 }: { top: string; bottom: string; size?: number }) {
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

export function FourGet() {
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

export function KeyShape({ x, y, profile, scale = 1 }: { x: number; y: number; profile: number[]; scale?: number }) {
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

export function LockAndKeys() {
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

export function CupCake() {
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

export function IUnderStand() {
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

export function Triangles() {
  return (
    <Paper>
      <path d="M160 20 L40 180 L280 180 Z" />
      <line x1={160} y1={20} x2={120} y2={180} />
      <line x1={160} y1={20} x2={200} y2={180} />
      <Face x={160} y={126} r={13} />
    </Paper>
  );
}

export function FireFly() {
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

export function Shapes() {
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

export function MoonLight() {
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

export function KeyBoard() {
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

export function MissingLetter() {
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

export function ILoveYou() {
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

export function TriCycle() {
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

export function SnowMan() {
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

export function TeaCup() {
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

export function Queue() {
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
/*  Reusable parts (drawn around the origin, placed with <At>)         */
/* ------------------------------------------------------------------ */

/** Places children so that their point (cx, cy) lands on (x, y), scaled by s. */
export function At({ x, y, cx = 0, cy = 0, s = 1, children }: { x: number; y: number; cx?: number; cy?: number; s?: number; children: ReactNode }) {
  return <g transform={`translate(${x - cx * s} ${y - cy * s}) scale(${s})`}>{children}</g>;
}

/** The bee from level 1, centred on (160, 115). */
export function BeeBody() {
  return (
    <g>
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
    </g>
  );
}

/** A sun with eight rays, centred on (0, 0), radius 34. */
export function SunBody() {
  return (
    <g>
      <circle cx={0} cy={0} r={34} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const rad = (a * Math.PI) / 180;
        return <line key={a} x1={Math.cos(rad) * 46} y1={Math.sin(rad) * 46} x2={Math.cos(rad) * 64} y2={Math.sin(rad) * 64} />;
      })}
      <Face x={0} y={0} r={14} />
    </g>
  );
}

/** A cloud, about 130 wide, whose bottom edge sits on y = 0 (x from -65 to 65). */
export function CloudBody() {
  return <path d="M-60 -6 Q-70 -36 -40 -38 Q-35 -66 0 -60 Q25 -76 40 -48 Q65 -46 58 -16 Q65 -1 40 0 L-40 0 Q-65 0 -60 -6 Z" />;
}

/** A light bulb, about 80 wide and 130 tall, centred on (0, 0). */
export function BulbBody() {
  return (
    <g>
      <path d="M0 -60 Q40 -60 40 -20 Q40 5 20 20 L20 40 L-20 40 L-20 20 Q-40 5 -40 -20 Q-40 -60 0 -60 Z" />
      <line x1={-18} y1={55} x2={18} y2={55} />
      <line x1={-12} y1={70} x2={12} y2={70} />
      <line x1={0} y1={-80} x2={0} y2={-94} strokeWidth={5} />
      <line x1={50} y1={-60} x2={60} y2={-70} strokeWidth={5} />
      <line x1={-50} y1={-60} x2={-60} y2={-70} strokeWidth={5} />
    </g>
  );
}

/** A housefly, centred on (0, 0). */
export function FlyBody() {
  return (
    <g>
      <ellipse cx={0} cy={0} rx={26} ry={20} />
      <ellipse cx={-16} cy={-33} rx={20} ry={11} transform="rotate(-30 -16 -33)" />
      <ellipse cx={18} cy={-33} rx={20} ry={11} transform="rotate(30 18 -33)" />
      <Face x={0} y={0} r={10} />
      <line x1={-22} y1={25} x2={-34} y2={43} />
      <line x1={0} y1={28} x2={0} y2={47} />
      <line x1={22} y1={25} x2={34} y2={43} />
    </g>
  );
}

/** A cat head, centred on (0, 0), radius 30. `whiskers` = [left count, right count]. */
export function CatHead({ whiskers = [3, 3] as [number, number] }: { whiskers?: [number, number] }) {
  const w = (side: 1 | -1, n: number) =>
    Array.from({ length: n }).map((_, i) => {
      const y = -4 + i * 10 - (n - 1) * 5;
      return <line key={`${side}${i}`} x1={side * 18} y1={2 + i * 4 - (n - 1) * 2} x2={side * 58} y2={y} strokeWidth={4} />;
    });
  return (
    <g>
      <circle cx={0} cy={0} r={30} />
      <path d="M-26 -16 L-30 -44 L-6 -29" />
      <path d="M26 -16 L30 -44 L6 -29" />
      <circle cx={-10} cy={-4} r={3.5} fill={INK} stroke="none" />
      <circle cx={10} cy={-4} r={3.5} fill={INK} stroke="none" />
      <path d="M-4 6 L4 6 L0 11 Z" fill={INK} stroke="none" />
      {w(-1, whiskers[0])}
      {w(1, whiskers[1])}
    </g>
  );
}

/** A dog head with floppy ears, centred on (0, 0). */
export function DogHead() {
  return (
    <g>
      <circle cx={0} cy={0} r={28} />
      <path d="M-24 -14 Q-46 -6 -40 26 Q-30 30 -22 12" />
      <path d="M24 -14 Q46 -6 40 26 Q30 30 22 12" />
      <circle cx={-10} cy={-6} r={3.5} fill={INK} stroke="none" />
      <circle cx={10} cy={-6} r={3.5} fill={INK} stroke="none" />
      <ellipse cx={0} cy={8} rx={6} ry={4.5} fill={INK} stroke="none" />
      <path d="M0 12 Q0 20 -8 20 M0 12 Q0 20 8 20" strokeWidth={4} />
    </g>
  );
}

/* ------------------------------------------------------------------ */
/*  New drawings                                                       */
/* ------------------------------------------------------------------ */

/** eye + a screaming face */
export function IceCream() {
  return (
    <Paper>
      <path d="M18 100 Q78 48 138 100 Q78 152 18 100 Z" />
      <circle cx={78} cy={100} r={17} fill={INK} stroke="none" />
      <Plus x={165} y={100} />
      <circle cx={248} cy={100} r={44} />
      <circle cx={234} cy={86} r={4.5} fill={INK} stroke="none" />
      <circle cx={262} cy={86} r={4.5} fill={INK} stroke="none" />
      <ellipse cx={248} cy={116} rx={12} ry={17} fill={INK} stroke="none" />
      <path d="M200 70 Q190 90 200 110" strokeWidth={5} />
      <path d="M296 70 Q306 90 296 110" strokeWidth={5} />
      <line x1={248} y1={22} x2={248} y2={40} strokeWidth={5} />
      <line x1={215} y1={38} x2={225} y2={52} strokeWidth={5} />
      <line x1={281} y1={38} x2={271} y2={52} strokeWidth={5} />
    </Paper>
  );
}

/** Nine bears; one of them is a cat. */
export function NineFaces() {
  const cells: [number, number][] = [];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) cells.push([70 + c * 90, 44 + r * 58]);
  return (
    <Paper>
      {cells.map(([x, y], i) =>
        i === 5 ? (
          <g key={i}>
            <path d={`M${x - 18} ${y - 10} L${x - 22} ${y - 30} L${x - 6} ${y - 20} Z`} fill={INK} stroke="none" />
            <path d={`M${x + 18} ${y - 10} L${x + 22} ${y - 30} L${x + 6} ${y - 20} Z`} fill={INK} stroke="none" />
            <Face x={x} y={y} r={20} />
          </g>
        ) : (
          <g key={i}>
            <circle cx={x - 15} cy={y - 16} r={8} fill={INK} stroke="none" />
            <circle cx={x + 15} cy={y - 16} r={8} fill={INK} stroke="none" />
            <Face x={x} y={y} r={20} />
          </g>
        ),
      )}
    </Paper>
  );
}

/** a block of butter + a fly */
export function ButterFly() {
  return (
    <Paper>
      <path d="M30 95 L55 70 L165 70 L140 95 Z" />
      <path d="M140 95 L165 70 L165 120 L140 145 Z" />
      <rect x={30} y={95} width={110} height={50} rx={4} />
      <Label x={85} y={130} size={24}>
        BUTTER
      </Label>
      <Plus x={190} y={108} />
      <At x={262} y={112}>
        <FlyBody />
      </At>
    </Paper>
  );
}

/** bee + leaf */
export function Believe() {
  return (
    <Paper>
      <At x={78} y={104} cx={160} cy={115} s={0.55}>
        <BeeBody />
      </At>
      <Plus x={160} y={104} />
      <path d="M200 160 Q190 90 290 42 Q300 130 200 160 Z" />
      <path d="M204 156 Q235 110 282 50" strokeWidth={4} />
    </Paper>
  );
}

/** star + fish */
export function StarFish() {
  const pts = Array.from({ length: 10 })
    .map((_, i) => {
      const r = i % 2 === 0 ? 52 : 22;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      return `${80 + Math.cos(a) * r} ${100 + Math.sin(a) * r}`;
    })
    .join(' L');
  return (
    <Paper>
      <path d={`M${pts} Z`} />
      <Face x={80} y={104} r={12} />
      <Plus x={160} y={100} />
      <path d="M195 100 Q240 45 290 100 Q240 155 195 100 Z" />
      <path d="M200 100 L180 78 L180 122 Z" />
      <circle cx={268} cy={94} r={5} fill={INK} stroke="none" />
      <path d="M232 62 Q248 50 262 66" strokeWidth={5} />
    </Paper>
  );
}

/** the word SECRET, alone at the top of the paper */
export function TopSecret() {
  return (
    <Paper>
      <Label x={160} y={44} size={50}>
        SECRET
      </Label>
      <Face x={288} y={176} r={14} />
    </Paper>
  );
}

/** pie + rat */
export function Pirate() {
  return (
    <Paper>
      <path d="M28 118 L40 156 L124 156 L136 118 Z" />
      <path d="M28 118 Q82 54 136 118 Z" />
      <path d="M52 100 L88 118 M74 86 L116 106 M100 82 L66 114 M120 96 L94 116" strokeWidth={4} />
      <path d="M62 44 Q70 30 62 16" strokeWidth={5} />
      <path d="M86 40 Q94 26 86 12" strokeWidth={5} />
      <path d="M110 44 Q118 30 110 16" strokeWidth={5} />
      <Plus x={160} y={118} />
      <path d="M192 124 Q196 92 236 90 Q276 88 300 112 L310 116 L300 126 Q286 146 236 146 Q200 146 192 124 Z" />
      <circle cx={262} cy={86} r={9} />
      <circle cx={282} cy={92} r={9} />
      <circle cx={292} cy={112} r={3.5} fill={INK} stroke="none" />
      <path d="M192 124 Q166 124 170 96 Q174 80 186 86" strokeWidth={5} />
      <line x1={220} y1={146} x2={216} y2={164} strokeWidth={5} />
      <line x1={270} y1={146} x2={274} y2={164} strokeWidth={5} />
      <path d="M302 118 L316 114 M302 122 L318 124" strokeWidth={3} />
    </Paper>
  );
}

/** Three words missing the same first word. */
export function Blanks({ words }: { words: [string, string, string] }) {
  return (
    <Paper>
      {words.map((w, i) => (
        <Label key={w} x={160} y={62 + i * 56} size={42}>
          {`____${w}`}
        </Label>
      ))}
    </Paper>
  );
}

/** a cloud with a big 9 on it */
export function CloudNine() {
  return (
    <Paper>
      <At x={160} y={168} s={1.7}>
        <CloudBody />
      </At>
      <Label x={160} y={140} size={96}>
        9
      </Label>
    </Paper>
  );
}

/** a clock with wings */
export function TimeFlies() {
  return (
    <Paper>
      <circle cx={160} cy={104} r={48} />
      <line x1={160} y1={104} x2={160} y2={70} />
      <line x1={160} y1={104} x2={186} y2={118} />
      <circle cx={160} cy={104} r={4} fill={INK} stroke="none" />
      <line x1={160} y1={62} x2={160} y2={68} strokeWidth={4} />
      <line x1={160} y1={140} x2={160} y2={146} strokeWidth={4} />
      <line x1={118} y1={104} x2={124} y2={104} strokeWidth={4} />
      <line x1={196} y1={104} x2={202} y2={104} strokeWidth={4} />
      <path d="M108 96 Q40 50 40 96 Q40 130 108 112" />
      <path d="M212 96 Q280 50 280 96 Q280 130 212 112" />
      <line x1={30} y1={140} x2={70} y2={140} strokeWidth={5} />
      <line x1={250} y1={140} x2={290} y2={140} strokeWidth={5} />
    </Paper>
  );
}

/** a potato sitting on a couch */
export function CouchPotato() {
  return (
    <Paper>
      <rect x={40} y={56} width={240} height={60} rx={16} />
      <rect x={24} y={104} width={272} height={44} rx={12} />
      <rect x={24} y={96} width={40} height={52} rx={12} />
      <rect x={256} y={96} width={40} height={52} rx={12} />
      <line x1={50} y1={148} x2={50} y2={172} />
      <line x1={270} y1={148} x2={270} y2={172} />
      <ellipse cx={160} cy={92} rx={40} ry={32} fill="#e9e5dc" />
      <Face x={160} y={90} r={12} />
      <circle cx={136} cy={78} r={2.5} fill={INK} stroke="none" />
      <circle cx={184} cy={104} r={2.5} fill={INK} stroke="none" />
      <circle cx={178} cy={72} r={2.5} fill={INK} stroke="none" />
      <circle cx={140} cy={108} r={2.5} fill={INK} stroke="none" />
    </Paper>
  );
}

/** 2 + lips */
export function Tulips() {
  return (
    <Paper>
      <Label x={80} y={150} size={120}>
        2
      </Label>
      <Plus x={160} y={106} />
      <path d="M196 106 Q222 78 248 100 Q274 78 300 106 Z" />
      <path d="M196 106 Q248 160 300 106 Z" />
    </Paper>
  );
}

/** a cucumber wearing sunglasses */
export function CoolCucumber() {
  return (
    <Paper>
      <g transform="rotate(-18 160 104)">
        <rect x={40} y={70} width={240} height={68} rx={34} />
        <circle cx={70} cy={98} r={3} fill={INK} stroke="none" />
        <circle cx={250} cy={120} r={3} fill={INK} stroke="none" />
        <circle cx={90} cy={122} r={3} fill={INK} stroke="none" />
        <circle cx={236} cy={88} r={3} fill={INK} stroke="none" />
        <rect x={120} y={84} width={34} height={22} rx={8} fill={INK} stroke="none" />
        <rect x={166} y={84} width={34} height={22} rx={8} fill={INK} stroke="none" />
        <line x1={154} y1={92} x2={166} y2={92} strokeWidth={4} />
        <line x1={120} y1={90} x2={104} y2={86} strokeWidth={4} />
        <line x1={200} y1={90} x2={216} y2={86} strokeWidth={4} />
        <path d="M140 122 Q160 134 180 122" strokeWidth={5} />
      </g>
      <line x1={286} y1={48} x2={300} y2={36} strokeWidth={5} />
      <line x1={300} y1={66} x2={316} y2={62} strokeWidth={5} />
    </Paper>
  );
}

/** A big word with the letters set at odd angles. */
export function Scrambled({ word, size = 84 }: { word: string; size?: number }) {
  const rots = [-14, 9, -7, 12, -10, 8, -12, 10];
  const step = Math.min(58, 280 / word.length);
  const x0 = 160 - (step * (word.length - 1)) / 2;
  return (
    <Paper>
      {word.split('').map((ch, i) => (
        <text
          key={i}
          x={x0 + i * step}
          y={128}
          fontSize={size}
          fontWeight={800}
          fill={INK}
          stroke="none"
          textAnchor="middle"
          transform={`rotate(${rots[i % rots.length]} ${x0 + i * step} 110)`}
          fontFamily="var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive"
        >
          {ch}
        </text>
      ))}
    </Paper>
  );
}

/** the word THINK, outside a box */
export function ThinkBox() {
  return (
    <Paper>
      <rect x={34} y={56} width={120} height={92} rx={4} />
      <line x1={34} y1={80} x2={154} y2={80} strokeWidth={4} />
      <Label x={236} y={118} size={50}>
        THINK
      </Label>
    </Paper>
  );
}

/** sea + sun */
export function Season() {
  return (
    <Paper>
      <path d="M20 80 Q40 60 60 80 T100 80 T140 80" />
      <path d="M20 110 Q40 90 60 110 T100 110 T140 110" />
      <path d="M20 140 Q40 120 60 140 T100 140 T140 140" />
      <Plus x={166} y={108} />
      <At x={252} y={104} s={0.85}>
        <SunBody />
      </At>
    </Paper>
  );
}

/** MILL1ON */
export function Million() {
  return (
    <Paper>
      <Label x={98} y={132} size={64}>
        MILL
      </Label>
      <Label x={176} y={136} size={92}>
        1
      </Label>
      <Label x={252} y={132} size={64}>
        ON
      </Label>
    </Paper>
  );
}

/** PA WALK RK */
export function WalkPark() {
  return (
    <Paper>
      <Label x={62} y={128} size={72}>
        PA
      </Label>
      <Label x={160} y={118} size={36}>
        WALK
      </Label>
      <Label x={258} y={128} size={72}>
        RK
      </Label>
    </Paper>
  );
}

/** a hammer hitting a cracked ice cube */
export function BreakIce() {
  return (
    <Paper>
      <rect x={176} y={86} width={90} height={90} rx={10} />
      <path d="M190 86 L210 112 L198 130 L216 150" strokeWidth={4} />
      <path d="M244 176 L236 150 L250 134" strokeWidth={4} />
      <Face x={232} y={122} r={10} />
      <line x1={252} y1={66} x2={262} y2={58} strokeWidth={4} />
      <line x1={274} y1={84} x2={286} y2={80} strokeWidth={4} />
      <line x1={232} y1={54} x2={232} y2={42} strokeWidth={4} />
      <g transform="rotate(35 120 80)">
        <rect x={84} y={44} width={72} height={34} rx={6} fill={INK} stroke="none" />
        <rect x={112} y={78} width={16} height={100} rx={6} />
      </g>
    </Paper>
  );
}

/** a pair of dice */
export function Paradise() {
  const pip = (x: number, y: number) => <circle key={`${x}${y}`} cx={x} cy={y} r={7} fill={INK} stroke="none" />;
  return (
    <Paper>
      <g transform="rotate(-12 90 104)">
        <rect x={40} y={54} width={100} height={100} rx={16} />
        {[pip(64, 78), pip(90, 104), pip(116, 130)]}
      </g>
      <g transform="rotate(10 230 104)">
        <rect x={180} y={54} width={100} height={100} rx={16} />
        {[pip(204, 78), pip(256, 78), pip(230, 104), pip(204, 130), pip(256, 130)]}
      </g>
    </Paper>
  );
}

/** a 3 x 3 grid of squares */
export function Squares() {
  return (
    <Paper>
      <rect x={100} y={40} width={120} height={120} />
      <line x1={140} y1={40} x2={140} y2={160} strokeWidth={5} />
      <line x1={180} y1={40} x2={180} y2={160} strokeWidth={5} />
      <line x1={100} y1={80} x2={220} y2={80} strokeWidth={5} />
      <line x1={100} y1={120} x2={220} y2={120} strokeWidth={5} />
      <Face x={288} y={170} r={14} />
    </Paper>
  );
}

/** T O W N, written downwards */
export function DownTown() {
  return (
    <Paper>
      {['T', 'O', 'W', 'N'].map((ch, i) => (
        <Label key={ch} x={160} y={56 + i * 46} size={44}>
          {ch}
        </Label>
      ))}
      <line x1={220} y1={40} x2={220} y2={160} strokeWidth={4} />
      <path d="M208 146 L220 162 L232 146" strokeWidth={4} />
    </Paper>
  );
}

/** two cats; the right one has lost a whisker */
export function SpotDifference() {
  return (
    <Paper>
      <At x={84} y={96}>
        <CatHead />
      </At>
      <At x={236} y={96}>
        <CatHead whiskers={[3, 2]} />
      </At>
      <path d="M52 126 Q36 168 64 176 M208 126 Q192 168 220 176" strokeWidth={5} />
      <line x1={160} y1={30} x2={160} y2={180} strokeWidth={3} strokeDasharray="8 10" />
    </Paper>
  );
}

/** RIGHT = RIGHT */
export function EqualRights() {
  return (
    <Paper>
      <Label x={84} y={120} size={44}>
        RIGHT
      </Label>
      <Label x={160} y={120} size={50}>
        =
      </Label>
      <Label x={238} y={120} size={44}>
        RIGHT
      </Label>
    </Paper>
  );
}

/** a bird with a worm, in front of a sunrise */
export function EarlyBird() {
  return (
    <Paper>
      <path d="M40 150 A58 58 0 0 1 156 150" />
      <line x1={98} y1={74} x2={98} y2={58} strokeWidth={5} />
      <line x1={56} y1={90} x2={44} y2={78} strokeWidth={5} />
      <line x1={140} y1={90} x2={152} y2={78} strokeWidth={5} />
      <line x1={20} y1={150} x2={300} y2={150} strokeWidth={5} />
      <ellipse cx={228} cy={118} rx={40} ry={24} />
      <line x1={190} y1={112} x2={166} y2={98} strokeWidth={5} />
      <line x1={190} y1={118} x2={164} y2={122} strokeWidth={5} />
      <circle cx={264} cy={90} r={19} />
      <circle cx={270} cy={86} r={3.5} fill={INK} stroke="none" />
      <path d="M281 86 L306 92 L281 98 Z" fill={INK} stroke="none" />
      <path d="M298 94 Q292 110 302 120 Q310 130 300 142" strokeWidth={5} />
      <path d="M210 116 Q228 102 248 118" strokeWidth={5} />
      <line x1={218} y1={142} x2={216} y2={150} strokeWidth={5} />
      <line x1={238} y1={142} x2={240} y2={150} strokeWidth={5} />
    </Paper>
  );
}

/** bee + 4 */
export function Before() {
  return (
    <Paper>
      <At x={84} y={104} cx={160} cy={115} s={0.55}>
        <BeeBody />
      </At>
      <Plus x={164} y={104} />
      <Label x={250} y={148} size={120}>
        4
      </Label>
    </Paper>
  );
}

/** NOON, then GOOD */
export function GoodAfternoon() {
  return (
    <Paper>
      <Label x={96} y={124} size={60}>
        NOON
      </Label>
      <Label x={236} y={124} size={60}>
        GOOD
      </Label>
    </Paper>
  );
}

/** the same word, stacked three times */
export function Thrice({ word, size = 44 }: { word: string; size?: number }) {
  return (
    <Paper>
      {[0, 1, 2].map((i) => (
        <Label key={i} x={160} y={75 + i * 50} size={size}>
          {word}
        </Label>
      ))}
    </Paper>
  );
}

/** a sad stick figure standing under a rain cloud */
export function UnderWeather() {
  return (
    <Paper>
      <At x={160} y={76} s={0.95}>
        <CloudBody />
      </At>
      {[112, 142, 178, 208].map((x) => (
        <line key={x} x1={x} y1={88} x2={x - 6} y2={106} strokeWidth={5} />
      ))}
      <circle cx={160} cy={126} r={15} />
      <circle cx={154} cy={123} r={2.5} fill={INK} stroke="none" />
      <circle cx={166} cy={123} r={2.5} fill={INK} stroke="none" />
      <path d="M152 135 Q160 129 168 135" strokeWidth={4} />
      <line x1={160} y1={141} x2={160} y2={168} />
      <line x1={160} y1={150} x2={142} y2={166} />
      <line x1={160} y1={150} x2={178} y2={166} />
      <line x1={160} y1={168} x2={148} y2={192} />
      <line x1={160} y1={168} x2={172} y2={192} />
    </Paper>
  );
}

/** 1 1 2 3 5 ? */
export function Fibonacci() {
  return (
    <Paper>
      <Label x={160} y={120} size={56}>
        1 1 2 3 5 ?
      </Label>
    </Paper>
  );
}

/** a tipped-over cup with beans pouring out */
export function SpillBeans() {
  return (
    <Paper>
      <g transform="rotate(-110 110 96)">
        <path d="M70 60 L82 140 L138 140 L150 60 Z" />
        <ellipse cx={110} cy={60} rx={40} ry={11} />
      </g>
      {[
        [150, 92],
        [172, 104],
        [192, 90],
        [214, 108],
        [236, 96],
        [256, 116],
        [178, 128],
        [224, 134],
        [270, 144],
        [246, 158],
        [200, 152],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={9} ry={6} fill={INK} stroke="none" transform={`rotate(${(i * 37) % 90} ${x} ${y})`} />
      ))}
    </Paper>
  );
}

/** KNEE ON + a light bulb */
export function NeonLight() {
  return (
    <Paper>
      <Label x={68} y={122} size={46}>
        KNEE
      </Label>
      <Label x={166} y={122} size={46}>
        ON
      </Label>
      <At x={262} y={100} s={0.62}>
        <BulbBody />
      </At>
    </Paper>
  );
}

/** a rain cloud dropping cats and dogs */
export function RainingCatsDogs() {
  return (
    <Paper>
      <At x={160} y={64} s={0.85}>
        <CloudBody />
      </At>
      {[112, 208].map((x) => (
        <line key={x} x1={x} y1={72} x2={x - 5} y2={88} strokeWidth={4} />
      ))}
      <At x={66} y={120} s={0.52}>
        <CatHead />
      </At>
      <At x={254} y={120} s={0.52}>
        <CatHead />
      </At>
      <At x={160} y={118} s={0.55}>
        <DogHead />
      </At>
      <At x={110} y={172} s={0.5}>
        <DogHead />
      </At>
      <At x={214} y={172} s={0.5}>
        <CatHead />
      </At>
    </Paper>
  );
}

/** READING, between two lines */
export function ReadBetween() {
  return (
    <Paper>
      <line x1={40} y1={62} x2={280} y2={62} strokeWidth={5} />
      <Label x={160} y={118} size={52}>
        READING
      </Label>
      <line x1={40} y1={140} x2={280} y2={140} strokeWidth={5} />
    </Paper>
  );
}

/** a heavy BLOOD over a thin WATER */
export function BloodWater() {
  return (
    <Paper>
      <text
        x={160}
        y={92}
        fontSize={62}
        fontWeight={800}
        fill={INK}
        stroke={INK}
        strokeWidth={6}
        textAnchor="middle"
        fontFamily="var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive"
      >
        BLOOD
      </text>
      <text
        x={160}
        y={164}
        fontSize={44}
        fontWeight={400}
        fill="none"
        stroke={INK}
        strokeWidth={1.2}
        textAnchor="middle"
        fontFamily="var(--font-ink), 'Patrick Hand', 'Comic Sans MS', cursive"
      >
        WATER
      </text>
    </Paper>
  );
}
