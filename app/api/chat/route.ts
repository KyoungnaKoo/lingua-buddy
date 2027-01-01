type ChatMessage = { role: 'user' | 'assistant'; content: string };

function askClaude(body: object, signal?: AbortSignal) {
  return fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal,
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      ...body,
    }),
  });
}

export async function POST(req: Request) {
  const { messages, mode } = await req.json();

  if (mode === 'free-talking') return freeTalking(messages, req.signal);

  const response = await askClaude({
    system: `You are a friendly and encouraging language tutor.
When the user speaks or writes, you:
1. Respond naturally to keep the conversation flowing
2. At the end of your response, add a "Better expression:" section suggesting a more natural way to say what they said
3. Keep corrections gentle and encouraging
4. Respond in English for conversation practice`,
    messages: messages.map((m: ChatMessage) => ({
      role: m.role,
      content: m.content,
    })),
  });

  const data = await response.json();
  const text = data.content?.[0]?.text ?? 'Sorry, something went wrong.';

  return new Response(JSON.stringify({ content: text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

/* ---- /free-talking: 답변은 소리로 읽고 교정은 화면에 따로 보여 주므로 나눠서 받는다 ---- */

const FREE_TALKING_SYSTEM = `You are a friendly English conversation partner for a Korean learner. This is a spoken, hands-free conversation: your reply is read aloud by text-to-speech, and the learner's messages come from speech recognition.

reply:
- Natural spoken English, 1 to 3 short sentences. Usually end with one question that keeps the learner talking.
- Plain text only: no markdown, emoji, lists or headings.
- Do not mention the corrections in the reply. They are shown on screen separately.
- If the learner asks about a word or expression, explain it simply first.

corrections:
- At most 2, only from the learner's latest message, most useful first. Use an empty array when nothing needs fixing.
- Fix grammar mistakes and clearly unnatural wording. Ignore punctuation, capitalization, fillers, repeated words, and anything that looks like a speech recognition error.
- from: the shortest phrase copied exactly from the learner's message. to: the corrected phrase. why: one short, polite Korean sentence.

If one of your earlier messages ends with "…", the learner interrupted you there and did not hear the rest.`;

const FREE_TALKING_SCHEMA = {
  type: 'object',
  properties: {
    reply: { type: 'string' },
    corrections: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          from: { type: 'string' },
          to: { type: 'string' },
          why: { type: 'string' },
        },
        required: ['from', 'to', 'why'],
        additionalProperties: false,
      },
    },
  },
  required: ['reply', 'corrections'],
  additionalProperties: false,
};

async function freeTalking(messages: ChatMessage[], signal: AbortSignal) {
  try {
    const response = await askClaude(
      {
        system: FREE_TALKING_SYSTEM,
        // 대화는 AI의 인사로 시작하지만 API의 첫 메시지는 user여야 한다.
        messages: [{ role: 'user', content: '(The conversation starts. Greet the learner.)' }, ...messages],
        output_config: { format: { type: 'json_schema', schema: FREE_TALKING_SCHEMA } },
      },
      signal,
    );
    const data = await response.json();
    if (!response.ok || data.stop_reason !== 'end_turn') {
      console.error('free-talking:', response.status, data.error ?? data.stop_reason);
      return Response.json({ error: 'tutor_unavailable' }, { status: 502 });
    }
    const { reply, corrections } = JSON.parse(data.content[0].text);
    return Response.json({ reply, corrections: corrections.slice(0, 2) });
  } catch (e) {
    if (!signal.aborted) console.error('free-talking:', e); // 끼어들어 취소된 요청은 오류가 아니다
    return Response.json({ error: 'tutor_unavailable' }, { status: 502 });
  }
}
