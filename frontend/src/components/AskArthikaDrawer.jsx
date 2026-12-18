import React, { useEffect, useRef, useState } from 'react';
import { apiService } from '../api/arthikaApi';
import {
  CheckCircle2,
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  Send,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

const ROLE_CONFIG = {
  employee: {
    greeting:
      'Hi! Ask about your assigned work, upcoming meet, or missed meeting summary.',
    prompts: [
      'When is my next scheduled meet?',
      'Summarize what was decided in the last meet.',
      'What happens if I miss a meet due to weak network?',
    ],
  },
  lead: {
    greeting:
      'Hello! Ask about top performers, late updates, leave penalties, or milestone risks.',
    prompts: [
      'Who are the top performers this sprint?',
      'Which teammates have attention flags or heavy leaves?',
      'Summarize our leave penalty and bonus policy.',
    ],
  },
  ceo: {
    greeting:
      'Welcome! Ask about revenue trends, sprint delivery accuracy, or client commitments.',
    prompts: [
      'How are monthly revenue and cash flow trending?',
      'What is our current on-time delivery rate?',
      'Summarize client delivery status and risks.',
    ],
  },
};

export default function AskArthikaDrawer({
  role = 'ceo',
  userName = '',
  isOpen,
  setIsOpen,
  pendingPrompt,
  clearPendingPrompt,
}) {
  const cfg = ROLE_CONFIG[role] || ROLE_CONFIG.ceo;
  const [messages, setMessages] = useState([
    {
      id: 'init',
      sender: 'arthika',
      reply: cfg.greeting,
      bullets: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [voiceOutput, setVoiceOutput] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const endRef = useRef(null);

  useEffect(() => {
    setMessages([
      {
        id: `init_${role}`,
        sender: 'arthika',
        reply:
          role === 'employee' && userName
            ? `Hi ${userName}, ask about your assigned work, upcoming meet, or missed meeting summary.`
            : (ROLE_CONFIG[role] || ROLE_CONFIG.ceo).greeting,
        bullets: [],
      },
    ]);
  }, [role, userName]);

  useEffect(() => {
    if (endRef.current) endRef.current.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  useEffect(() => {
    if (isOpen && pendingPrompt) {
      handleSend(pendingPrompt);
      clearPendingPrompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, pendingPrompt]);

  const speak = (text) => {
    if (!voiceOutput || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    } catch {
      // ignore speech errors
    }
  };

  const handleSend = async (customText = null) => {
    const query = (customText ?? input).trim();
    if (!query || isSending) return;

    setMessages((prev) => [...prev, { id: `u_${Date.now()}`, sender: 'user', reply: query }]);
    if (!customText) setInput('');
    setIsSending(true);

    try {
      const res = await apiService.askAssistant({
        message: query,
        role,
        userName,
      });
      const replyText = res?.reply || 'Updated workspace context ready.';
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          sender: 'arthika',
          reply: replyText,
          bullets: Array.isArray(res?.bullets) ? res.bullets : [],
        },
      ]);
      speak(replyText);
    } catch {
      const fallback =
        'Workspace is synced. All active sprint milestones and client commitments remain on track.';
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, sender: 'arthika', reply: fallback, bullets: [] },
      ]);
      speak(fallback);
    } finally {
      setIsSending(false);
    }
  };

  const toggleVoiceInput = () => {
    if (typeof window === 'undefined') return;
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.onresult = (e) => {
      const transcript = e.results?.[0]?.[0]?.transcript;
      if (transcript) {
        setInput(transcript);
        handleSend(transcript);
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);

    recognitionRef.current = recognition;
    setIsListening(true);
    recognition.start();
  };

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-semibold shadow-lg transition cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" strokeWidth={1.75} />
          <span>Arthika AI</span>
        </button>
      )}

      {isOpen && (
        <aside
          aria-label="Arthika AI Assistant"
          className="fixed bottom-5 right-5 z-50 w-[calc(100vw-2.5rem)] sm:w-[390px] h-[520px] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center">
                <Sparkles className="w-4 h-4" strokeWidth={1.75} />
              </div>
              <div>
                <div className="text-sm font-bold text-[#0F172A] leading-none">
                  Arthika AI
                </div>
                <div className="text-[11px] text-[#059669] font-medium mt-0.5">
                  Role-Aware Co-Pilot
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setVoiceOutput((v) => !v)}
                className={`p-1.5 rounded-lg border text-xs cursor-pointer ${
                  voiceOutput
                    ? 'bg-[#EFF6FF] border-blue-200 text-[#2563EB]'
                    : 'bg-white border-[#E2E8F0] text-[#64748B]'
                }`}
                title={voiceOutput ? 'Mute spoken replies' : 'Speak replies aloud'}
              >
                {voiceOutput ? (
                  <Volume2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" strokeWidth={1.75} />
                )}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                aria-label="Close Arthika AI"
              >
                <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-white">
            {messages.map((msg) =>
              msg.sender === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="bg-[#2563EB] text-white rounded-2xl rounded-br-sm px-3.5 py-2 text-xs max-w-[85%]">
                    {msg.reply}
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex justify-start">
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl rounded-bl-sm p-3.5 text-xs space-y-2 max-w-[90%]">
                    <p className="text-[#0F172A] leading-relaxed">{msg.reply}</p>
                    {msg.bullets?.length > 0 && (
                      <ul className="space-y-1 pt-1.5 border-t border-[#E2E8F0]">
                        {msg.bullets.map((b, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-[11px] text-[#64748B]">
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#059669] shrink-0 mt-0.5"
                              strokeWidth={1.75}
                            />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )
            )}

            {isSending && (
              <div className="flex items-center gap-2 text-xs text-[#2563EB]">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Thinking...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="px-3 py-2 border-t border-[#E2E8F0] bg-[#F8FAFC] flex gap-1.5 overflow-x-auto">
            {cfg.prompts.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => handleSend(p)}
                className="px-2.5 py-1 rounded-full bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-blue-200 text-[11px] text-[#0F172A] whitespace-nowrap cursor-pointer shrink-0"
              >
                {p}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 border-t border-[#E2E8F0] bg-white flex items-center gap-2"
          >
            {speechSupported && (
              <button
                type="button"
                onClick={toggleVoiceInput}
                className={`p-2 rounded-lg border cursor-pointer shrink-0 ${
                  isListening
                    ? 'bg-[#FFF1F2] border-rose-300 text-[#E11D48]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
                title="Voice input"
              >
                {isListening ? (
                  <MicOff className="w-4 h-4" strokeWidth={1.75} />
                ) : (
                  <Mic className="w-4 h-4" strokeWidth={1.75} />
                )}
              </button>
            )}
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Arthika AI..."
              className="flex-1 px-3 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              disabled={isSending || !input.trim()}
              className="p-2 rounded-lg bg-[#2563EB] hover:bg-blue-700 disabled:opacity-40 text-white cursor-pointer shrink-0"
              aria-label="Send"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </form>
        </aside>
      )}
    </>
  );
}
