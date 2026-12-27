'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const recognitionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const transcriptRef = useRef('');
  const messagesRef = useRef<Message[]>([]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const speak = (text: string) => {
    window.speechSynthesis.cancel();
    const cleaned = text
      .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
      .replace(/[\u{2600}-\u{27FF}]/gu, '')
      .replace(/💡/gu, '')
      .replace(/\*/g, '')
      .replace(/--/g, '')
      .trim();
    const utterance = new SpeechSynthesisUtterance(cleaned);
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
    };

    const currentMessages = messagesRef.current;
    setMessages((prev) => {
      const updated = [...prev, userMessage];
      messagesRef.current = updated;
      return updated;
    });
    setTranscript('');
    transcriptRef.current = '';
    setIsLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...currentMessages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
        }),
      });

      const data = await res.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.content,
      };

      setMessages((prev) => {
        const updated = [...prev, assistantMessage];
        messagesRef.current = updated;
        return updated;
      });
      speak(data.content);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setTimeout(() => {
        const text = transcriptRef.current;
        if (text.trim()) sendMessage(text);
      }, 300);
      return;
    }

    const SpeechRecognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      alert('Chrome 브라우저를 사용해주세요.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let finalText = '';
      let interimText = '';

      for (let i = 0; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          finalText += event.results[i][0].transcript;
        } else {
          interimText += event.results[i][0].transcript;
        }
      }

      const combined = finalText + interimText;
      setTranscript(combined);
      transcriptRef.current = combined;
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsListening(true);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-4">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-2">
          🌍 Lingua Buddy
        </h1>
        <p className="text-center text-gray-500 mb-3">
          Your friendly language tutor
        </p>
        <div className="flex flex-wrap justify-center gap-2 mb-6">
          <Link
            href="/riddle"
            className="inline-flex items-center gap-2 rounded-full bg-[#f3e6d4] text-[#8a6b4f] px-4 py-1.5 text-sm font-bold shadow hover:bg-[#ecdcc5]"
          >
            🔍 Mystery Riddles — picture puzzle game
          </Link>
          <Link
            href="/escape"
            className="inline-flex items-center gap-2 rounded-full bg-[#1c1b19] text-[#f6efe4] px-4 py-1.5 text-sm font-bold shadow hover:bg-[#333]"
          >
            🗝️ Gap Letters &amp; Words — fit the shapes, read the gap
          </Link>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-4 mb-4 h-[60vh] overflow-y-auto">
          {messages.length === 0 && (
            <div className="text-center text-gray-400 mt-20">
              <p className="text-4xl mb-4">👋</p>
              <p>Press the mic and start talking!</p>
              <p className="text-sm mt-2">I'll help you speak more naturally.</p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={`mb-4 flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`rounded-2xl px-4 py-2 max-w-[80%] text-sm whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {m.content}
                {m.role === 'assistant' && (
 		 <button
    		onClick={(e) => { e.stopPropagation(); speak(m.content); }}
 	   className="block mt-2 text-gray-400 hover:text-blue-500 text-sm cursor-pointer"
		  >
 	   🔊 듣기
 	 </button>
		)}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="flex justify-start mb-4">
              <div className="bg-gray-100 rounded-2xl px-4 py-2 text-gray-500 text-sm">
                Thinking...
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {transcript && (
          <div className="bg-blue-50 rounded-xl px-4 py-2 mb-3 text-blue-700 text-sm flex justify-between items-center">
            <span>{transcript}</span>
            <button
              onClick={() => sendMessage(transcript)}
              className="ml-3 bg-blue-500 text-white px-3 py-1 rounded-full text-xs hover:bg-blue-600"
            >
              전송 ↑
            </button>
          </div>
        )}

        <div className="flex justify-center">
          <button
            onClick={toggleListening}
            className={`w-20 h-20 rounded-full text-3xl shadow-lg transition-all ${
              isListening
                ? 'bg-red-500 scale-110 text-white animate-pulse'
                : 'bg-blue-500 hover:bg-blue-600 text-white'
            }`}
          >
            {isListening ? '🔴' : '🎤'}
          </button>
        </div>
        <p className="text-center text-gray-400 text-xs mt-3">
          {isListening ? 'Listening... press 🔴 to send' : 'Press 🎤 to speak'}
        </p>
      </div>
    </main>
  );
}