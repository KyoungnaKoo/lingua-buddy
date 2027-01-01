'use client';

import { useEffect, useRef } from 'react';
import { BrowserVoice, Engine, isPhone, MicInput, ScriptInput, type EngineUI, type State } from './engine';
import styles from './free-talking.module.css';

type Mode = 'mic' | 'script';

const LABEL: Record<Exclude<State, 'idle'>, string> = {
  opening: '마이크 허용을 기다리는 중',
  listening: '듣고 있습니다. 편하게 말하세요',
  user: '말씀을 듣는 중',
  holding: '생각할 시간을 기다리는 중',
  thinking: '답을 준비하는 중',
  speaking: 'AI가 말하는 중',
};
const SAMPLES = 180;

const el = (tag: string, cls = '', text?: string) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

/* 목소리 흐름은 50ms마다 바뀌므로 화면은 React 상태 대신 DOM에 직접 그린다.
   아래 JSX는 뼈대만 그리고 다시 렌더링되지 않는다. */
function mount(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>('#' + id)!;
  const typed = $<HTMLInputElement>('typed'), wait = $<HTMLInputElement>('wait'), tape = $<HTMLCanvasElement>('tape');
  const cut = $<HTMLButtonElement>('cut'), start = $<HTMLButtonElement>('start'), again = $<HTMLButtonElement>('again');
  let samples: { me: number; ai: number; hold: boolean }[] = [];
  let t0 = 0, muteTold = false;
  let meRow: HTMLElement | null = null, aiRow: HTMLElement | null = null;

  const notice = (m = '') => { $('notice').textContent = m; };
  const bottom = () => { const m = root.querySelector('main')!; m.scrollTop = m.scrollHeight; };
  const said = (row: HTMLElement) => row.querySelector<HTMLElement>('.said')!;
  const row = (cls: string, who: string, text: string) => {
    const li = el('li', cls), p = el('p', 'said', text);
    p.lang = 'en'; li.append(el('div', 'who', who), p);
    $('log').append(li); bottom(); return li;
  };

  const ui: EngineUI = {
    state(s) {
      if (s === 'idle') return;
      $('state').textContent = s === 'speaking' && isPhone() ? 'AI가 말하는 중. 끼어들려면 버튼을 누르세요' : LABEL[s]; cut.disabled = s !== 'speaking'; again.disabled = s === 'speaking' || s === 'thinking';
      if (s !== 'holding') $('timer').textContent = '';
      ui.event(LABEL[s]);
    },
    event(m) {
      const list = $('events');
      list.append(el('li', '', ((performance.now() - t0) / 1000).toFixed(2) + '초  ' + m)); list.scrollTop = 1e6;
    },
    draft(t) { meRow ??= row('me draft', '나', ''); said(meRow).textContent = t; bottom(); },
    commit(t) { ui.draft(t); meRow!.classList.remove('draft'); typed.value = ''; },
    reopen() { meRow?.classList.add('draft'); },
    corrections(list) {
      if (!list.length) meRow?.append(el('p', 'nofix', '고칠 표현이 없습니다.'));
      else {
        const dl = el('dl', 'fix');
        for (const c of list) {
          const dt = el('dt'); dt.lang = 'en'; dt.append(el('del', '', c.from), el('ins', '', c.to));
          dl.append(dt, el('dd', '', c.why));
        }
        meRow?.append(dl);
      }
      meRow = null; bottom();
    },
    ai(t) { aiRow = row('ai', 'AI', t); },
    interrupted(n) {
      if (!aiRow) return;
      const p = said(aiRow), t = p.textContent ?? '';
      p.textContent = t.slice(0, n); p.append(el('span', 'unheard', t.slice(n)));
      aiRow.append(el('p', 'cut', '여기서 끼어들어 멈췄습니다')); bottom();
    },
    unheard() { notice('소리는 들렸지만 단어를 알아듣지 못했습니다. 다시 말해 주세요.'); },
    notHearing(d) { notice('아직 목소리가 글자로 들어오지 않습니다. "다시 듣기"를 누르고 말해 보세요. 계속 안 되면 입력 칸을 누르고 키보드의 마이크로 말해도 됩니다. [' + d + ']'); },
    hearing() { notice(); },
    replyFailed() { meRow = null; notice('답을 받지 못했습니다. 다시 말해 주세요.'); },
    fail(m) { finish(m); },
    scriptDone() { notice('대본이 끝났습니다. 아래 칸에 영어로 치면 이어집니다. 치는 동안은 말하는 것으로, 손을 멈추면 침묵으로 봅니다.'); },
    frame(f) {
      if (f.hold) $('timer').textContent = (f.hold / 1000).toFixed(1) + ' / ' + (f.need / 1000).toFixed(1) + '초';
      samples.push({ me: f.me > 0.06 ? f.me : 0, ai: f.ai ? 0.3 + Math.random() * 0.6 : 0, hold: !!f.hold }); // AI 막대 높이는 모양일 뿐 실제 음량이 아니다
      if (samples.length > SAMPLES) samples.shift();
      const d = devicePixelRatio || 1, w = tape.clientWidth, h = tape.clientHeight;
      if (tape.width !== Math.round(w * d)) { tape.width = Math.round(w * d); tape.height = Math.round(h * d); }
      const g = tape.getContext('2d')!; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      const mid = h / 2, step = w / SAMPLES, off = SAMPLES - samples.length;
      g.fillStyle = '#C3D0DF'; g.fillRect(0, mid - 0.5, w, 1);
      samples.forEach((s, i) => {
        const x = (i + off) * step, b = Math.max(1.5, step * 0.62);
        if (s.me) { g.fillStyle = '#A22C74'; g.fillRect(x, mid - 2 - s.me * (mid - 4), b, s.me * (mid - 4)); }
        if (s.ai) { g.fillStyle = '#1C67AB'; g.fillRect(x, mid + 2, b, s.ai * (mid - 4)); }
        if (s.hold && i % 3 === 0) { g.fillStyle = '#17263C'; g.fillRect(x, mid - 8, 3, 3); }
      });
    },
  };

  const voice = new BrowserVoice(() => {
    if (muteTold) return;
    muteTold = true; notice($('notice').textContent + ' 이 기기에서 영어 음성을 재생하지 못해 글자로만 진행합니다.');
  });
  const engine = new Engine(ui, voice, () => +wait.value * 1000);

  async function begin(mode: Mode, why = '') {
    engine.stop(); voice.unlock(); muteTold = false;
    $('log').replaceChildren(); $('events').replaceChildren(); meRow = aiRow = null; samples = []; t0 = performance.now();
    typed.value = ''; $('intro').hidden = true; start.hidden = true; $('live').hidden = false; notice(why);
    const run = engine.run + 1;
    try { await engine.start(mode === 'mic' ? new MicInput() : new ScriptInput()); }
    catch (e) {
      if (engine.run !== run) return;
      console.error(e);
      // PC의 getUserMedia 오류는 영어라 우리말 안내로 바꾼다.
      finish(e instanceof DOMException ? `마이크를 쓸 수 없습니다. 브라우저의 마이크 권한을 확인해 주세요. (${e.name})` : (e as Error).message);
    }
  }
  function finish(why = '') {
    engine.stop(); $('live').hidden = true; start.hidden = false;
    $('intro').hidden = $('log').children.length > 0; start.textContent = '새 대화 시작'; notice(why);
  }

  start.onclick = () => begin(root.querySelector<HTMLInputElement>('[name=mode]:checked')!.value as Mode);
  $('end').onclick = () => finish();
  cut.onclick = () => { if (engine.state !== 'speaking') return; engine.takeTurn(); engine.input?.interrupt?.(); };
  again.hidden = !isPhone();
  again.onclick = () => engine.input?.retry?.();
  // 키보드도 목소리와 같은 길로 들어간다: 치는 중 = 말하는 중, 멈춤 = 침묵
  typed.oninput = () => {
    if (engine.input instanceof ScriptInput) engine.input.stop();
    engine.onVoice(0.6); engine.onPartial(typed.value.trim()); notice();
  };
  typed.onkeydown = e => { if (e.key === 'Enter' && !e.isComposing && engine.text() && /user|holding/.test(engine.state)) engine.commit(); };
  wait.oninput = () => { $('waitOut').textContent = (+wait.value).toFixed(1) + '초'; };

  const mic = root.querySelector<HTMLInputElement>('[value=mic]')!;
  if (MicInput.supported()) mic.checked = true;
  else {
    root.querySelector<HTMLInputElement>('[value=script]')!.checked = true; mic.disabled = true;
    $('micHint').textContent = '이 브라우저는 음성 인식을 지원하지 않습니다. PC는 Chrome이나 Edge, 아이폰은 Safari에서 열어 주세요.';
  }
  start.disabled = false;

  return () => engine.stop();
}

export default function FreeTalking({ fonts }: { fonts: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => mount(root.current!), []);

  return (
    <div ref={root} lang="ko" className={`${fonts} ${styles.root}`}>
      <main>
        <div className="wrap">
          <section id="intro">
            <h1>멈춰도 기다리고,<br />끼어들면 멈춥니다</h1>
            <p>시작을 누른 뒤에는 손을 떼고 영어로 말하면 됩니다. 문장이 끝나면 고칠 표현을 최대 두 개까지 보여 줍니다.</p>
            <fieldset>
              <legend>입력 방법</legend>
              <label>
                <input type="radio" name="mode" value="mic" />
                <span>마이크로 직접 말하기<small id="micHint">PC는 Chrome이나 Edge, 아이폰은 Safari에서 여세요. 이어폰을 끼면 더 정확합니다.</small></span>
              </label>
              <label>
                <input type="radio" name="mode" value="script" />
                <span>마이크 없이 대본 데모 보기<small>가상의 학습자가 말하고, 쉬고, 끼어드는 과정을 자동으로 보여 줍니다. AI의 답과 교정은 실제로 만들어집니다.</small></span>
              </label>
            </fieldset>
          </section>
          <ol id="log" aria-label="대화" />
        </div>
      </main>
      <footer>
        <div className="wrap">
          <p id="notice" role="status" />
          <button id="start" disabled>대화 시작</button>
          <div id="live" hidden>
            <div id="status"><span id="state" /><span id="timer" /></div>
            <canvas id="tape" role="img" aria-label="최근 9초의 목소리 흐름" />
            <div className="key"><span><b className="m">위</b> 나</span><span><b className="a">아래</b> AI</span><span><b>점선</b> 기다린 침묵</span></div>
            <div className="row">
              <input type="text" id="typed" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label="말 대신 영어로 입력" placeholder="말 대신 영어로 치기" />
              <button id="again" hidden disabled>다시 듣기</button>
              <button id="cut" disabled>끼어들기</button>
              <button id="end">끝내기</button>
            </div>
          </div>
          <details>
            <summary>기다리는 시간과 동작 기록</summary>
            <label>침묵을 기다리는 시간 <input type="range" id="wait" min="1" max="4" step="0.2" defaultValue="1.8" /><output id="waitOut">1.8초</output></label>
            <ul id="events" />
          </details>
        </div>
      </footer>
    </div>
  );
}
