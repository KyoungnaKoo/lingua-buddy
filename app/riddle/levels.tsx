import type { ReactNode } from 'react';
import {
  LETTERS,
  DIGITS,
  Bee,
  Eye,
  Waves,
  RainBow,
  SunFlower,
  Rebus,
  FourGet,
  LockAndKeys,
  CupCake,
  IUnderStand,
  Triangles,
  FireFly,
  Shapes,
  MoonLight,
  KeyBoard,
  MissingLetter,
  ILoveYou,
  SnowMan,
  TeaCup,
  Queue,
  IceCream,
  NineFaces,
  ButterFly,
  Believe,
  StarFish,
  TopSecret,
  Pirate,
  Blanks,
  CloudNine,
  TimeFlies,
  CouchPotato,
  Tulips,
  CoolCucumber,
  Scrambled,
  ThinkBox,
  Season,
  Million,
  WalkPark,
  BreakIce,
  Paradise,
  Squares,
  DownTown,
  SpotDifference,
  EqualRights,
  EarlyBird,
  Before,
  GoodAfternoon,
  Thrice,
  UnderWeather,
  Fibonacci,
  SpillBeans,
  NeonLight,
  RainingCatsDogs,
  ReadBetween,
  BloodWater,
} from './art';

/* ------------------------------------------------------------------ */
/*  Level data                                                         */
/* ------------------------------------------------------------------ */

/** Tap one of several options shown under the picture. */
export type GridLevel = {
  kind: 'grid';
  prompt: string;
  options: string[];
  answer: string;
  art: ReactNode;
  note?: string;
};

/** Type the answer on the keyboard. */
export type WordLevel = {
  kind: 'word';
  prompt: string;
  answer: string; // letters and spaces only, upper-case
  also?: string[]; // other spellings that also count
  art: ReactNode;
  note?: string;
};

/** A region of the picture, in the paper's 320 x 200 coordinates. */
export type Spot = { id: string; x: number; y: number; w: number; h: number };

/** Tap the right spot on the picture itself. */
export type TapLevel = {
  kind: 'tap';
  prompt: string;
  spots: Spot[];
  answer: string; // a spot id
  art: ReactNode;
  note?: string;
};

export type Level = GridLevel | WordLevel | TapLevel;

export type Chapter = { title: string; start: number };

export const CHAPTERS: Chapter[] = [
  { title: 'Warm-up', start: 0 },
  { title: 'Picture Words', start: 10 },
  { title: 'Hidden Meanings', start: 20 },
  { title: 'Word Play', start: 30 },
  { title: 'Brain Teasers', start: 40 },
  { title: 'Master Detective', start: 50 },
];

export function chapterOf(levelIndex: number): number {
  let c = 0;
  CHAPTERS.forEach((ch, i) => {
    if (levelIndex >= ch.start) c = i;
  });
  return c;
}

const SQUARE_OPTIONS = ['9', '10', '12', '13', '14', '16', '18', '20', '24'];

/* ------------------------------------------------------------------ */
/*  Levels                                                             */
/* ------------------------------------------------------------------ */

export const LEVELS: Level[] = [
  /* ---------- Chapter 1 · Warm-up ---------- */
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: LETTERS,
    answer: 'B',
    art: <Bee />,
    note: 'bee(벌) 와 알파벳 B 는 발음이 같아요. "busy as a bee" = 아주 바쁘다',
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
    answer: 'I',
    art: <Eye />,
    note: 'eye(눈) 와 I 는 발음이 같아요. "I see" 는 "눈으로 본다"와 "이해했다" 두 뜻으로 쓰여요.',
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
    prompt: 'Combine the pictures.',
    answer: 'CUPCAKE',
    art: <CupCake />,
    note: 'cup + cake = cupcake. "a piece of cake" 는 "아주 쉬운 일"이라는 뜻!',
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
    prompt: 'Say the pictures out loud.',
    answer: 'ICE CREAM',
    art: <IceCream />,
    note: 'eye(I) + scream(비명) = "I scream" 은 ice cream 과 똑같이 들려요. "I scream, you scream, we all scream for ice cream!"',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'FORGET',
    art: <FourGet />,
    note: 'four(4) 와 for 는 발음이 같아요. 4 + GET = forget(잊다).',
  },
  {
    kind: 'tap',
    prompt: 'Tap the one that is different.',
    spots: Array.from({ length: 9 }).map((_, i) => ({
      id: `f${i}`,
      x: 70 + (i % 3) * 90 - 40,
      y: 44 + Math.floor(i / 3) * 58 - 30,
      w: 80,
      h: 56,
    })),
    answer: 'f5',
    art: <NineFaces />,
    note: '여덟 마리는 bear(곰), 한 마리는 cat(고양이). "the odd one out" = 나머지와 다른 하나',
  },

  /* ---------- Chapter 2 · Picture Words ---------- */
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
    answer: 'BUTTERFLY',
    art: <ButterFly />,
    note: 'butter(버터) + fly(파리) = butterfly(나비). "butterflies in my stomach" = 긴장돼서 속이 울렁거린다',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'I UNDERSTAND',
    art: <IUnderStand />,
    note: 'I 가 STAND 아래(under)에 있으니 I understand = 이해했어요!',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'BELIEVE',
    art: <Believe />,
    note: 'bee + leaf(잎) = "bee-leaf" → believe(믿다). "Believe it or not" = 믿거나 말거나',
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
    answer: 'STARFISH',
    art: <StarFish />,
    note: 'star + fish = starfish(불가사리).',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'TOP SECRET',
    art: <TopSecret />,
    note: 'SECRET 이 종이 맨 위(top)에 있어요. top secret = 1급 비밀',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'FIREFLY',
    art: <FireFly />,
    note: 'fire + fly(파리/날다) = firefly(반딧불이).',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'PIRATE',
    art: <Pirate />,
    note: 'pie(파이) + rat(쥐) = "pie-rat" → pirate(해적)!',
  },
  {
    kind: 'word',
    prompt: 'One word fits all three.',
    answer: 'FOOT',
    art: <Blanks words={['BALL', 'PRINT', 'STEP']} />,
    note: 'football, footprint(발자국), footstep(발걸음). "put your foot down" = 단호하게 반대하다',
  },

  /* ---------- Chapter 3 · Hidden Meanings ---------- */
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'ON CLOUD NINE',
    art: <CloudNine />,
    note: '"on cloud nine" = 구름 위에 뜬 듯 너무 행복한. "I was on cloud nine when I passed the test."',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'ONCE UPON A TIME',
    art: <Rebus top="ONCE" bottom="TIME" />,
    note: 'ONCE 가 TIME 위(upon)에 있어요. "Once upon a time" = 옛날 옛적에. 동화의 첫 문장!',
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
    prompt: 'Read the picture.',
    answer: 'TIME FLIES',
    art: <TimeFlies />,
    note: '"Time flies" = 시간이 쏜살같이 지나간다. "Time flies when you\'re having fun!"',
  },
  {
    kind: 'grid',
    prompt: 'Which letter is this?',
    options: ['P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X'],
    answer: 'T',
    art: <TeaCup />,
    note: 'tea(차) 와 T 는 발음이 같아요. "not my cup of tea" = 내 취향이 아니다',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'COUCH POTATO',
    art: <CouchPotato />,
    note: '"couch potato" = 소파에 누워 TV만 보는 게으름뱅이. couch = 소파',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'HEAD OVER HEELS',
    art: <Rebus top="HEAD" bottom="HEELS" />,
    note: '"head over heels (in love)" = 완전히 푹 빠진, 홀딱 반한.',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'TULIPS',
    art: <Tulips />,
    note: 'two(2) + lips(입술) = "two-lips" → tulips(튤립)!',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'COOL AS A CUCUMBER',
    art: <CoolCucumber />,
    note: '"cool as a cucumber" = (긴장되는 상황에서도) 아주 침착한. 오이는 속이 늘 시원하대요.',
  },
  {
    kind: 'grid',
    prompt: 'What comes next?',
    options: ['○', '△', '□', '◇', '☆', '♡', '⬠', '✕', '∞'],
    answer: '□',
    art: <Shapes />,
    note: '○ △ □ 가 반복되는 패턴(pattern)이에요. "What comes next?" = 다음에 뭐가 올까?',
  },

  /* ---------- Chapter 4 · Word Play ---------- */
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'SCRAMBLED EGGS',
    art: <Scrambled word="GEGS" />,
    note: 'EGGS 의 글자가 뒤섞여(scrambled) 있어요. scrambled eggs = 스크램블 에그. scramble = 뒤섞다, 휘젓다',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'KEYBOARD',
    art: <KeyBoard />,
    note: 'key + board = keyboard. 지금 쓰고 있는 바로 그것!',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'THINK OUTSIDE THE BOX',
    art: <ThinkBox />,
    note: 'THINK 가 상자 바깥(outside the box)에 있어요. "think outside the box" = 틀에 박히지 않게 창의적으로 생각하다',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'SEASON',
    art: <Season />,
    note: 'sea(바다) + sun(해) = "sea-sun" → season(계절)!',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'ONE IN A MILLION',
    art: <Million />,
    note: 'MILLION 안에 1(one)이 들어 있어요. "one in a million" = 백만 명 중 하나, 아주 특별한 사람',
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
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'WALK IN THE PARK',
    art: <WalkPark />,
    note: 'WALK 가 PARK 안(in)에 있어요. "a walk in the park" = 식은 죽 먹기, 아주 쉬운 일',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'BREAK THE ICE',
    art: <BreakIce />,
    note: '"break the ice" = 어색한 분위기를 깨다. 처음 만난 자리에서 꺼내는 가벼운 농담이 icebreaker!',
  },
  {
    kind: 'word',
    prompt: 'Say the picture out loud.',
    answer: 'PARADISE',
    art: <Paradise />,
    note: 'a pair of dice(주사위 한 쌍) = "pair-a-dice" → paradise(낙원)!',
  },
  {
    kind: 'word',
    prompt: 'Rearrange the letters: a good listener is...',
    answer: 'SILENT',
    art: <Scrambled word="LISTEN" size={76} />,
    note: 'LISTEN(듣다) 의 글자를 바꾸면 SILENT(조용한). 잘 들으려면 조용해야죠! 이런 단어 쌍을 anagram 이라고 해요.',
  },

  /* ---------- Chapter 5 · Brain Teasers ---------- */
  {
    kind: 'grid',
    prompt: 'How many squares can you find?',
    options: SQUARE_OPTIONS,
    answer: '14',
    art: <Squares />,
    note: '작은 정사각형 9개 + 2×2 정사각형 4개 + 큰 정사각형 1개 = 14개. square = 정사각형',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'DOWNTOWN',
    art: <DownTown />,
    note: 'TOWN 이 아래로(down) 쓰여 있어요. downtown = 시내, 도심',
  },
  {
    kind: 'word',
    prompt: 'Combine the pictures.',
    answer: 'SNOWMAN',
    art: <SnowMan />,
    note: 'snow + man = snowman(눈사람).',
  },
  {
    kind: 'tap',
    prompt: 'Spot the difference. Tap it.',
    spots: [
      { id: 'ears', x: 200, y: 44, w: 72, h: 30 },
      { id: 'eyes', x: 212, y: 78, w: 48, h: 22 },
      { id: 'nose', x: 220, y: 100, w: 32, h: 20 },
      { id: 'left', x: 164, y: 80, w: 38, h: 42 },
      { id: 'right', x: 270, y: 80, w: 38, h: 42 },
      { id: 'tail', x: 186, y: 124, w: 44, h: 58 },
    ],
    answer: 'right',
    art: <SpotDifference />,
    note: '오른쪽 고양이는 수염(whisker)이 하나 적어요. "spot the difference" = 다른 그림 찾기',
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
    answer: 'EQUAL RIGHTS',
    art: <EqualRights />,
    note: 'RIGHT = RIGHT, 같은(equal) 권리(rights). equal rights = 평등한 권리',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'EARLY BIRD',
    art: <EarlyBird />,
    note: '"The early bird catches the worm." = 일찍 일어나는 새가 벌레를 잡는다. early bird = 아침형 인간',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'BEFORE',
    art: <Before />,
    note: 'bee + four(4) = "bee-four" → before(~전에)!',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'GOOD AFTERNOON',
    art: <GoodAfternoon />,
    note: 'GOOD 이 NOON 뒤(after)에 있어요. good afternoon = 안녕하세요 (오후 인사)',
  },
  {
    kind: 'word',
    prompt: 'One word fits all three.',
    answer: 'WATER',
    art: <Blanks words={['FALL', 'MELON', 'PROOF']} />,
    note: 'waterfall(폭포), watermelon(수박), waterproof(방수). "like water off a duck\'s back" = 아무렇지도 않게',
  },

  /* ---------- Chapter 6 · Master Detective ---------- */
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'HISTORY REPEATS ITSELF',
    art: <Thrice word="HISTORY" />,
    note: 'HISTORY 가 반복(repeat)돼요. "History repeats itself." = 역사는 되풀이된다.',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'UNDER THE WEATHER',
    art: <UnderWeather />,
    note: '"under the weather" = 몸이 좀 안 좋은. "I\'m feeling a bit under the weather today."',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'BACKWARD GLANCE',
    art: <Scrambled word="ECNALG" size={70} />,
    note: 'GLANCE(흘끗 봄) 가 거꾸로(backward) 쓰여 있어요. "a backward glance" = 뒤돌아봄',
  },
  {
    kind: 'grid',
    prompt: 'What comes next?',
    options: DIGITS,
    answer: '8',
    art: <Fibonacci />,
    note: '앞의 두 수를 더하면 다음 수: 3 + 5 = 8. 피보나치 수열(Fibonacci sequence)이에요.',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'SPILL THE BEANS',
    art: <SpillBeans />,
    note: '"spill the beans" = 비밀을 털어놓다. spill = 쏟다, bean = 콩',
  },
  {
    kind: 'word',
    prompt: 'Say the pictures out loud.',
    answer: 'NEON LIGHT',
    art: <NeonLight />,
    note: 'knee(무릎) + on + light = "knee-on light" → neon light(네온 불빛)!',
  },
  {
    kind: 'word',
    prompt: 'Read the picture.',
    answer: 'RAINING CATS AND DOGS',
    art: <RainingCatsDogs />,
    note: '"It\'s raining cats and dogs." = 비가 억수같이 쏟아진다.',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'READ BETWEEN THE LINES',
    art: <ReadBetween />,
    note: 'READING 이 선(lines) 사이(between)에 있어요. "read between the lines" = 숨은 뜻을 읽다',
  },
  {
    kind: 'word',
    prompt: 'Read the rebus.',
    answer: 'BLOOD IS THICKER THAN WATER',
    art: <BloodWater />,
    note: 'BLOOD 는 굵게(thick), WATER 는 가늘게. "Blood is thicker than water." = 피는 물보다 진하다.',
  },
  {
    kind: 'word',
    prompt: 'Read the pictures.',
    answer: 'I LOVE YOU',
    art: <ILoveYou />,
    note: 'eye = I, heart = love, U = you. 끝까지 풀어줘서 고마워요!',
  },
];
