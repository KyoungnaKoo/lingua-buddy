export async function POST(req: Request) {
  const { messages } = await req.json();

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-opus-4-5',
      max_tokens: 1024,
      system: `You are a friendly and encouraging language tutor.
When the user speaks or writes, you:
1. Respond naturally to keep the conversation flowing
2. At the end of your response, add a "Better expression:" section suggesting a more natural way to say what they said
3. Keep corrections gentle and encouraging
4. Respond in English for conversation practice`,
      messages: messages.map((m: any) => ({
        role: m.role,
        content: m.content,
      })),
    }),
  });

  const data = await response.json();
  const text = data.content?.[0]?.text ?? 'Sorry, something went wrong.';

  return new Response(JSON.stringify({ content: text }), {
    headers: { 'Content-Type': 'application/json' },
  });
}