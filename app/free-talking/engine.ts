/* =====================================================================
   구조:  입력(귀) → 엔진(차례 판단) → 튜터(머리) → 출력(입)

   서비스를 바꿀 때는 아래 세 곳만 고치면 됩니다.
     연결 지점 1  음성 인식(STT)     MicInput      브라우저 내장 인식
     연결 지점 2  대화와 교정(LLM)   ClaudeTutor   /api/chat 의 free-talking 모드
     연결 지점 3  음성 합성(TTS)     BrowserVoice  운영체제에 설치된 음성
   ===================================================================== */
export type State = 'idle' | 'opening' | 'listening' | 'user' | 'holding' | 'thinking' | 'speaking';
export type Correction = { from: string; to: string; why: string };
type Turn = { role: 'user' | 'ai'; text: string; heard?: string };

/** 입력이 엔진에 알리거나 물어보는 것 */
type InputEvents = {
  voice(level: number): void; // 목소리가 들리는 동안 계속 호출 (0~1)
  partial(text: string): void; // 이번 차례에 지금까지 인식된 전체 문장
  fail(message: string): void; // 도중에 끊겼을 때
  note(message: string): void; // 동작 기록에 남길 말
  done(): void;
  state(): State;
  waitMs(): number;
  aiTurns(): number;
  speakingFor(): number;
  aiText(): string;
  interruptedText(): string;
};

export interface SpeechInput {
  start(ev: InputEvents): Promise<void>; // 실패하면 예외를 던진다
  reset(): void; // 차례가 넘어갔다. 다음 partial은 빈 문장부터
  stop(): void;
  interrupt?(): void;
  aiSpeaking?(on: boolean): void; // AI가 말하기 시작했거나 멈췄다
  retry?(): void; // '다시 듣기' 버튼을 눌렀다
  diagnosis?(): string; // 어느 단계까지 됐는지
}

export interface EngineUI {
  state(s: State): void;
  event(message: string): void;
  draft(text: string): void;
  commit(text: string): void;
  reopen(): void;
  corrections(list: Correction[]): void;
  ai(text: string): void;
  interrupted(spoken: number): void;
  unheard(): void;
  notHearing(diagnosis: string): void;
  hearing(): void; // 안 들리다가 들리기 시작했다
  replyFailed(): void;
  fail(message: string): void;
  scriptDone(): void;
  frame(f: { me: number; ai: boolean; hold: number; need: number }): void;
}

const now = () => performance.now();
const words = (s: string) => s.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);

/* ---------- 연결 지점 1: 음성 인식 (STT) ---------------------------- */
// TypeScript 기본 타입에 없는 브라우저 음성 인식에서 쓰는 부분만 적는다.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onend: (() => void) | null;
  start(): void;
  abort(): void;
}
type RecognitionWindow = { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const recognitionClass = () => {
  const w = window as unknown as RecognitionWindow;
  return w.SpeechRecognition || w.webkitSpeechRecognition;
};

/* 휴대폰은 소리를 재생하면 음성 인식이 조용히 끊기곤 한다.
   그래서 AI가 말하는 동안 마이크를 끄고, 말이 끝나면 새로 켠다. 이때 끼어들기는 버튼으로 한다. */
export const isPhone = () => /Android|iPhone|iPad/i.test(navigator.userAgent)
  || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // iPad는 Mac이라고 알린다

const MIC_ERROR: Record<string, string> = {
  'not-allowed': '마이크나 음성 인식이 허용되지 않았습니다. 브라우저 설정에서 이 사이트의 마이크를 허용해 주세요.',
  'service-not-allowed': '이 브라우저에서 음성 인식을 쓸 수 없습니다. 아이폰이면 Safari로 열고, 설정 > 일반 > 키보드에서 받아쓰기를 켜 주세요.',
  'audio-capture': '마이크를 찾지 못했습니다. 다른 앱이 마이크를 쓰고 있지 않은지 확인해 주세요.',
  network: '음성 인식 서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.',
};
const micError = (code: string) => `${MIC_ERROR[code] ?? '음성 인식이 멈췄습니다.'} (${code})`;

export class MicInput implements SpeechInput {
  private ev!: InputEvents;
  private on = false;
  private errors = 0;
  private rec: Recognition | null = null;
  private phone = isPhone();
  private paused = false;
  private continuous = !isPhone(); // 휴대폰은 한 마디씩 듣고 다시 켜는 쪽이 안정적이다
  private watchdog?: ReturnType<typeof setTimeout>;
  private seen = { on: 0, audio: 0, sound: 0, speech: 0, result: 0, error: '-' };
  private timer?: ReturnType<typeof setTimeout>;
  private opened?: { ok(): void; no(e: Error): void }; // 첫 허용을 기다리는 동안만 있다
  private stream?: MediaStream;
  private ctx?: AudioContext;
  private vad?: ReturnType<typeof setInterval>;
  private kept = ''; // 인식기가 재시작되기 전까지 이번 차례에 들은 말
  private heard = ''; // kept + 지금 인식기가 들은 말

  static supported() { return !!recognitionClass() && !!navigator.mediaDevices; }

  async start(ev: InputEvents) {
    this.ev = ev; this.on = true;
    if (this.phone) { // 버튼을 누른 그 순간에 인식기를 켜야 허용 창이 뜬다
      // 소리 재생 뒤에도 마이크가 살아 있도록 둘 다 쓴다고 알린다 (Safari 16.4 이상)
      const session = (navigator as { audioSession?: { type: string } }).audioSession;
      if (session) session.type = 'play-and-record';
      await new Promise<void>((ok, no) => { this.opened = { ok, no }; this.listen(); });
      return;
    }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    if (!this.on) { stream.getTracks().forEach(t => t.stop()); return; }
    this.stream = stream; this.watchVolume(stream);
    this.listen();
  }

  private watchVolume(stream: MediaStream) {
    const ctx = this.ctx = new AudioContext(); ctx.resume();
    const an = ctx.createAnalyser(); an.fftSize = 1024;
    ctx.createMediaStreamSource(stream).connect(an);
    const buf = new Float32Array(an.fftSize); let floor = 0.006, loud = 0;
    this.vad = setInterval(() => {
      an.getFloatTimeDomainData(buf);
      let sum = 0; for (const v of buf) sum += v * v;
      const rms = Math.sqrt(sum / buf.length), ai = this.ev.aiText();
      // AI가 말하는 동안은 스피커 소리가 새어 들어오므로 기준을 높인다.
      const limit = ai ? Math.max(0.035, floor * 5) : Math.max(0.012, floor * 3);
      if (!ai) floor += (rms - floor) * (rms < floor ? 0.2 : 0.004);
      loud = rms > limit ? loud + 1 : 0;
      if (loud >= 4) this.ev.voice(Math.min(1, rms * 7)); // 약 120ms 이어지면 목소리
    }, 30);
  }

  private listen() {
    const SR = recognitionClass()!;
    const rec = this.rec = new SR();
    rec.lang = 'en-US'; rec.continuous = this.continuous; rec.interimResults = true;
    rec.onstart = () => {
      if (rec !== this.rec) return;
      this.seen.on++; this.ev.note('음성 인식 켜짐' + (this.continuous ? ' (이어 듣기)' : ''));
      this.opened?.ok(); this.opened = undefined;
    };
    rec.onaudiostart = () => { this.seen.audio++; };
    rec.onsoundstart = () => { this.seen.sound++; };
    rec.onspeechstart = () => { this.seen.speech++; };
    rec.onresult = e => {
      if (rec !== this.rec) return;
      this.seen.result++; clearTimeout(this.watchdog);
      this.errors = 0;
      const text = this.dropEcho(Array.from(e.results, r => r[0].transcript).join(' ').trim());
      if (!text) return;
      if (this.ev.aiText() && words(text).length < 2 && !/^(stop|wait|sorry|no|yes|okay)$/i.test(text)) return;
      this.heard = (this.kept + ' ' + text).trim();
      this.ev.partial(this.heard);
    };
    rec.onerror = e => {
      if (rec !== this.rec || e.error === 'aborted') return;
      this.seen.error = e.error; this.ev.note('음성 인식 알림: ' + e.error);
      if (e.error === 'no-speech') return;
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed' || ++this.errors >= 3) {
        this.on = false;
        if (this.opened) { this.opened.no(new Error(micError(e.error))); this.opened = undefined; }
        else this.ev.fail(micError(e.error));
      }
    };
    rec.onend = () => {
      if (rec !== this.rec) return;
      // 새 인식기는 빈 결과로 시작하므로, 말하는 도중이면 앞말을 남겨 둔다.
      this.kept = this.heard; this.rec = null; this.listenIn(150);
    };
    try { rec.start(); } catch { this.rec = null; this.listenIn(400); } // 앞 인식기가 덜 꺼졌다
  }
  private listenIn(ms: number) {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => { if (this.on && !this.paused && !this.rec) this.listen(); }, ms);
  }
  private drop() { clearTimeout(this.watchdog); this.watchdog = undefined; const old = this.rec; this.rec = null; old?.abort(); }

  // 켜졌다고 하고는 아무 결과도 주지 않으면, 듣는 방식을 바꿔 새로 켠다.
  private watch() {
    clearTimeout(this.watchdog);
    this.watchdog = setTimeout(() => {
      if (!this.on || this.paused) return;
      this.ev.note('8초 동안 인식 결과가 없어 다시 켬');
      this.continuous = !this.continuous; this.kept = this.heard; this.drop(); this.listenIn(300); this.watch();
    }, 8000);
  }

  retry() { // 버튼을 누른 그 순간에 켠다
    if (!this.on || this.paused) return;
    clearTimeout(this.timer); this.kept = this.heard; this.drop(); this.listen(); this.watch();
  }

  diagnosis() {
    const s = this.seen;
    return `켜짐 ${s.on} · 마이크 ${s.audio} · 소리 ${s.sound} · 말 ${s.speech} · 글자 ${s.result} · 오류 ${s.error}`;
  }

  aiSpeaking(on: boolean) {
    if (!this.phone) return;
    this.paused = on;
    if (on) this.drop(); else { this.listenIn(300); this.watch(); }
  }

  // AI 목소리가 마이크로 되돌아와 인식된 앞부분(3단어 이상 일치)을 지운다.
  private dropEcho(text: string) {
    const ai = this.ev.aiText() || this.ev.interruptedText(); if (!ai) return text;
    const a = ' ' + words(ai).join(' ') + ' ', t = text.split(/\s+/);
    for (let n = t.length; n >= 1; n--) {
      if (n < 3 && n < t.length) break;
      if (a.includes(' ' + words(t.slice(0, n).join(' ')).join(' ') + ' ')) return t.slice(n).join(' ');
    }
    return text;
  }

  reset() { this.kept = this.heard = ''; this.drop(); this.listenIn(120); }

  stop() {
    this.on = false; clearInterval(this.vad); clearTimeout(this.timer); this.drop();
    this.stream?.getTracks().forEach(t => t.stop());
    this.ctx?.close();
  }
}

/* 대본 데모 입력: MicInput과 같은 약속을 지키는 가짜 학습자. AI의 답은 실제 Claude가 한다.
   숫자는 쉼이며 '기다리는 시간'의 배수다. during은 AI가 말하기 시작한 뒤 끼어드는 시점(ms). */
const SCRIPT: { during?: number; say: (string | number)[] }[] = [
  { say: ['Yesterday I go to', 1.4, 'a new cafe with my friend', 0.6, 'and it was more better than my usual place'] },
  { during: 2600, say: ['Sorry, wait', 0.5, 'can you explain me the word atmosphere'] },
  { say: ['Okay I am agree', 0.6, 'I want to discuss about the atmosphere with my friend'] },
];

export class ScriptInput implements SpeechInput {
  private ev!: InputEvents;
  private on = false;
  private jump = false;

  async start(ev: InputEvents) { this.ev = ev; this.on = true; this.run(); }
  private sleep(ms: number) { return new Promise(r => setTimeout(r, ms)); }

  private async run() {
    for (const line of SCRIPT) {
      const spokenBefore = this.ev.aiTurns();
      // AI가 말을 마쳐 조용해지면 말한다. during이 있으면 그 전에 끼어든다.
      let calm = 0;
      while (this.on && calm < 900 && !this.jump) {
        if (line.during && this.ev.state() === 'speaking' && this.ev.speakingFor() >= line.during) break;
        await this.sleep(50); calm = this.ev.state() === 'listening' ? calm + 50 : 0;
      }
      this.jump = false;
      let text = '';
      for (const part of line.say) {
        if (typeof part === 'number') { await this.sleep(part * this.ev.waitMs()); continue; }
        for (const w of part.split(' ')) {
          if (!this.on) return;
          text += (text ? ' ' : '') + w; this.ev.partial(text);
          for (let i = 0; i < 5; i++) { if (!this.on) return; this.ev.voice(0.35 + Math.random() * 0.6); await this.sleep(50); }
        }
      }
      while (this.on && this.ev.aiTurns() === spokenBefore) await this.sleep(50); // 답이 시작될 때까지
    }
    while (this.on && this.ev.state() !== 'listening') await this.sleep(100);
    if (this.on) { this.on = false; this.ev.done(); }
  }

  interrupt() { this.jump = true; }
  reset() {}
  stop() { this.on = false; }
}

/* ---------- 연결 지점 2: 대화와 교정 (LLM) -------------------------- */
class ClaudeTutor {
  greeting() { return 'Hi! What did you do yesterday?'; }

  async reply(history: Turn[], signal: AbortSignal): Promise<{ reply: string; corrections: Correction[] }> {
    const messages = history.flatMap(h => {
      if (h.role === 'user') return [{ role: 'user', content: h.text }];
      const heard = (h.heard ?? h.text).trim();
      if (!heard) return []; // 한 마디도 들리기 전에 끊겼다
      return [{ role: 'assistant', content: heard === h.text.trim() ? heard : heard + '…' }];
    });
    const r = await fetch('/api/chat', {
      method: 'POST', signal,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'free-talking', messages }),
    });
    if (!r.ok) throw new Error('/api/chat ' + r.status);
    return r.json();
  }
}

/* ---------- 연결 지점 3: 음성 합성 (TTS) ---------------------------- */
type SpeakOptions = { signal: AbortSignal; onProgress(spoken: number): void };

export class BrowserVoice {
  private keep?: SpeechSynthesisUtterance; // Chrome이 재생 중인 발화를 버리지 않게 붙잡아 둔다
  constructor(private onMuted: () => void) {}

  /** 시작 버튼을 누른 순간 한 번 호출 (모바일 소리 허용용) */
  unlock() {
    if (!window.speechSynthesis) return;
    speechSynthesis.cancel(); speechSynthesis.getVoices();
    const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u);
  }

  async speak(text: string, { signal, onProgress }: SpeakOptions) {
    if (window.speechSynthesis) { // 앞 발화를 비우고, 휴대폰은 마이크에서 스피커로 바뀔 틈을 준다
      speechSynthesis.cancel(); await new Promise(r => setTimeout(r, isPhone() ? 300 : 60));
    }
    let at = 0;
    for (const s of text.match(/[^.!?]+[.!?]*\s*/g) || [text]) { // 긴 문장이 도중에 끊기는 Chrome 문제 회피
      if (signal.aborted) return;
      await this.sentence(s, signal, n => onProgress(at + n));
      at += s.length;
    }
  }

  private sentence(s: string, signal: AbortSignal, progress: (n: number) => void) {
    return new Promise<void>(resolve => {
      const synth = window.speechSynthesis;
      const voice = synth && synth.getVoices().filter(v => /^en/i.test(v.lang))
        .sort((a, b) => (Number(b.lang === 'en-US') - Number(a.lang === 'en-US')) || (Number(b.localService) - Number(a.localService)))[0];
      let clock: ReturnType<typeof setInterval> | undefined, guard: ReturnType<typeof setTimeout> | undefined;
      let over = false, exact = false, started = false, u: SpeechSynthesisUtterance | null = null;
      const finish = () => {
        if (over) return;
        over = true; clearInterval(clock); clearTimeout(guard); signal.removeEventListener('abort', cut);
        if (!signal.aborted) progress(s.length);
        resolve();
      };
      const cut = () => { if (u) synth.cancel(); finish(); };
      const estimate = (end: boolean) => {
        const t0 = now(); clearInterval(clock);
        clock = setInterval(() => {
          const n = Math.floor((now() - t0) / 68);
          if (!exact) progress(Math.min(n, s.length));
          if (end && n >= s.length) finish();
        }, 60);
      };
      const silent = () => {
        if (over) return;
        if (u) { u.onend = u.onerror = u.onstart = null; synth.cancel(); u = null; }
        this.onMuted(); estimate(true);
      };
      signal.addEventListener('abort', cut);
      if (!synth) return silent();
      u = this.keep = new SpeechSynthesisUtterance(s.trim());
      if (voice) u.voice = voice; // 음성 목록이 늦게 뜨는 브라우저는 언어만 알려 줘도 읽는다
      u.lang = voice?.lang ?? 'en-US'; u.rate = 0.95;
      u.onstart = () => { started = true; clearTimeout(guard); guard = setTimeout(cut, s.length * 200 + 5000); estimate(false); };
      u.onboundary = e => { exact = true; if (!over) progress(e.charIndex + (e.charLength || 0)); };
      u.onend = () => started ? finish() : silent(); // 소리 없이 바로 끝났다고 알리는 환경이 있다
      u.onerror = () => { if (!signal.aborted) silent(); };
      guard = setTimeout(silent, 2500);
      synth.speak(u);
    });
  }
}

/* ---------- 엔진: 누구 차례인지 판단한다 ------------------------------
   listening 듣는 중 → user 말하는 중 ⇄ holding 침묵을 기다림
   → thinking 답을 만드는 중 → speaking AI가 말하는 중 → listening
   speaking이나 thinking 중에 목소리가 들리면 즉시 멈추고 user로 간다.   */
const UNFINISHED = /\b(and|but|or|so|because|if|when|that|which|to|a|an|the|my|your|in|on|at|of|for|with|from|than|is|are|was|um|uh|er|like|I|we|they|he|she)[,\s]*$/i;

export class Engine {
  state: State = 'idle';
  input: SpeechInput | null = null;
  run = 0;
  private since = 0;
  private prefix = '';
  private draft = '';
  private history: Turn[] = [];
  private aiTurns = 0;
  private aiLine = '';
  private spoken = 0;
  private barged = false;
  private everHeard = false; // 이번 대화에서 목소리를 한 번이라도 들었나
  private nextHint = 0;
  private level = 0;
  private lastText = 0;
  private lastVoice = 0;
  private job?: AbortController;
  private clock?: ReturnType<typeof setInterval>;
  private tutor = new ClaudeTutor();

  constructor(private ui: EngineUI, private voice: BrowserVoice, private waitMs: () => number) {}

  text() { return (this.prefix + ' ' + this.draft).trim(); }
  private need() { return this.waitMs() * (UNFINISHED.test(this.text()) ? 2 : 1); } // 말이 덜 끝난 듯하면 두 배 기다린다
  private set(s: State) {
    if (s === this.state) return;
    const was = this.state;
    this.state = s; this.since = now(); this.ui.state(s);
    if (s === 'speaking') this.input?.aiSpeaking?.(true);
    else if (was === 'speaking') this.input?.aiSpeaking?.(false);
  }

  private events(): InputEvents {
    const id = this.run;
    const live = <A extends unknown[]>(f: (...a: A) => void) => (...a: A) => { if (this.run === id && this.state !== 'idle') f(...a); };
    return {
      voice: live((l: number) => this.onVoice(l)), partial: live((t: string) => this.onPartial(t)),
      fail: live((m: string) => this.ui.fail(m)), note: live((m: string) => this.ui.event(m)), done: live(() => this.ui.scriptDone()),
      state: () => this.state, waitMs: () => this.waitMs(), aiTurns: () => this.aiTurns,
      speakingFor: () => now() - this.since,
      aiText: () => this.state === 'speaking' ? this.aiLine : '',
      interruptedText: () => this.barged ? this.aiLine : '',
    };
  }

  async start(input: SpeechInput) {
    const id = ++this.run;
    Object.assign(this, { prefix: '', draft: '', history: [], aiTurns: 0, aiLine: '', barged: false, everHeard: false, nextHint: 0, level: 0, input });
    this.set('opening');
    await input.start(this.events());
    if (this.run !== id) return;
    this.clock = setInterval(() => this.tick(), 50);
    this.say(this.tutor.greeting());
  }

  stop() {
    this.run++; clearInterval(this.clock);
    this.job?.abort();
    this.input?.stop();
    this.set('idle');
  }

  takeTurn() { // 학습자가 차례를 가져온다
    if (!this.everHeard) { this.everHeard = true; if (this.nextHint) this.ui.hearing(); }
    if (this.state === 'speaking') {
      const t = now(); this.job!.abort(); this.barged = true;
      const h = this.history[this.history.length - 1]; h.heard = h.text.slice(0, this.spoken);
      this.ui.interrupted(this.spoken); this.ui.event('끼어들기 감지, AI 음성 중단 명령까지 ' + (now() - t).toFixed(1) + 'ms');
    } else if (this.state === 'thinking') { // 답하기 전에 말을 이으면 같은 문장으로 합친다
      this.job!.abort(); this.prefix = this.history.pop()!.text; this.ui.reopen(); this.ui.event('말이 이어져 같은 문장으로 합침');
    }
    if (this.state !== 'user') { if (this.state !== 'holding') this.lastText = now(); this.set('user'); }
    this.lastVoice = now();
  }

  onVoice(level: number) { if (this.state === 'opening') return; this.level = level; this.takeTurn(); }
  onPartial(text: string) {
    if (this.state === 'opening' || text === this.draft) return;
    this.takeTurn(); this.draft = text; this.lastText = now(); this.ui.draft(this.text());
  }

  private tick() {
    const t = now(), quiet = t - this.lastVoice;
    if (this.state === 'user' && quiet > 350) this.set('holding');
    if (this.state === 'user' || this.state === 'holding') {
      const text = this.text();
      // 두 번째 조건: 주변 소음이 계속 커도 새 단어가 없으면 넘어간다.
      if (text && (quiet >= this.need() || t - this.lastText >= this.need() + 3500)) this.commit();
      else if (!text && (quiet >= this.waitMs() + 1500 || t - this.lastText >= 8000)) { this.ui.unheard(); this.barged = false; this.set('listening'); }
    }
    if (!this.everHeard && this.state === 'listening' && t - this.since > 7000 && t > this.nextHint) {
      this.nextHint = t + 2000; this.ui.notHearing(this.input?.diagnosis?.() ?? '');
    }
    this.ui.frame({ me: this.level, ai: this.state === 'speaking', hold: this.state === 'holding' ? quiet : 0, need: this.need() });
    this.level *= 0.55;
  }

  async commit() {
    const text = this.text(), id = this.run; this.prefix = this.draft = ''; this.barged = false;
    this.ui.event('침묵 ' + ((now() - this.lastVoice) / 1000).toFixed(1) + '초, 문장 종료로 판단');
    this.history.push({ role: 'user', text }); this.ui.commit(text); this.input!.reset(); this.set('thinking');
    const job = this.job = new AbortController(), asked = now();
    try {
      const r = await this.tutor.reply(this.history, job.signal);
      if (job.signal.aborted || this.run !== id) return;
      this.ui.event('답변 도착까지 ' + ((now() - asked) / 1000).toFixed(1) + '초');
      this.ui.corrections(r.corrections); this.say(r.reply);
    } catch (e) {
      if (job.signal.aborted || this.run !== id) return;
      console.error(e); this.ui.replyFailed(); this.set('listening');
    }
  }

  private async say(text: string) {
    const job = this.job = new AbortController(), id = this.run;
    this.aiLine = text; this.spoken = 0; this.aiTurns++; this.history.push({ role: 'ai', text, heard: text });
    this.ui.ai(text); this.set('speaking');
    await this.voice.speak(text, { signal: job.signal, onProgress: n => { this.spoken = n; } });
    if (!job.signal.aborted && this.run === id) this.set('listening');
  }
}
