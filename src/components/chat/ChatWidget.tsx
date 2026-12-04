import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bot, Send, X } from 'lucide-react';
import { useSiteData } from '@/context/SiteContext';
import { sendChatMessage, type ChatMessage } from '@/lib/apiClient';

const SUGGESTIONS = [
  'Which UPSC courses do you offer?',
  'When do the next TNPSC batches start?',
  'Do you have classes for working professionals?',
];

const PAGE_PATH =
  /(\/(?:courses|test-series|upcoming-batches|current-affairs|study-materials|previous-year-papers|free-resources|admissions|contact|faq|blog|about)(?:\/[a-z0-9-]+)*)/g;

/** Renders replies as text (never HTML) and turns site paths into router links. */
function renderReply(text: string, onNavigate: () => void) {
  return text
    .replace(/\*\*/g, '')
    .split(PAGE_PATH)
    .map((part, i) =>
      i % 2 === 1 ? (
        <Link key={i} to={part} onClick={onNavigate} className="font-semibold underline break-all">
          {part}
        </Link>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
}

export function ChatWidget() {
  const { pathname } = useLocation();
  const { data } = useSiteData();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, sending, error, open]);

  if (pathname.startsWith('/admin')) return null;

  // Sit above the WhatsApp button when that one is showing
  const hasWhatsApp = (data?.settings?.whatsappNumber?.replace(/\D/g, '').length ?? 0) >= 10;
  const launcherPosition = hasWhatsApp ? 'bottom-36 lg:bottom-22' : 'bottom-20 lg:bottom-6';

  // On small screens a link would otherwise open behind the panel
  const closeOnSmallScreens = () => {
    if (window.matchMedia('(max-width: 639px)').matches) setOpen(false);
  };

  async function send(question: string) {
    const content = question.trim();
    if (!content || sending) return;

    const history: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages(history);
    setInput('');
    setError(null);
    setSending(true);
    try {
      const reply = await sendChatMessage(
        history.slice(-9).map((m) => ({ ...m, content: m.content.slice(0, 4000) }))
      );
      setMessages([...history, { role: 'assistant', content: reply }]);
    } catch (err) {
      // Drop the unanswered question and put it back in the box for retry
      setMessages(messages);
      setInput(content);
      setError(
        err instanceof Error && !(err instanceof TypeError)
          ? err.message
          : 'Unable to reach the assistant. Please check your connection.'
      );
    } finally {
      setSending(false);
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open the academy chat assistant"
        className={`fixed ${launcherPosition} right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#0B1930] px-4 py-3 text-sm font-semibold text-white shadow-lg hover:bg-[#142C4C] transition-transform hover:scale-[1.03] cursor-pointer no-print`}
      >
        <Bot className="h-5 w-5" aria-hidden="true" />
        <span className="hidden sm:inline">Ask Us</span>
      </button>
    );
  }

  return (
    <div
      role="dialog"
      aria-label="Academy chat assistant"
      onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
      className="fixed inset-x-3 bottom-3 sm:left-auto sm:right-5 sm:bottom-5 sm:w-[380px] z-40 flex h-[min(560px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[#E2E8F0] bg-white shadow-2xl no-print"
    >
      <div className="flex items-center justify-between gap-3 bg-[#0B1930] px-4 py-3 text-white">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-[#C6A15B]" aria-hidden="true" />
          <div>
            <div className="text-sm font-semibold">Academy Assistant</div>
            <div className="text-[11px] text-white/70">AI answers about courses and preparation</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Close chat"
          className="rounded-md p-1.5 hover:bg-white/10 cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div ref={listRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto bg-[#F8FAFC] p-4 text-sm">
        <div className="max-w-[85%] rounded-xl border border-[#E2E8F0] bg-white px-3 py-2">
          Hello! Ask me about our UPSC and TNPSC programmes, batches or admissions.
        </div>

        {messages.length === 0 &&
          SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void send(s)}
              className="block rounded-full border border-[#C6A15B] bg-white px-3 py-1.5 text-left text-xs font-medium text-[#0B1930] hover:bg-[#F7F5EF] cursor-pointer"
            >
              {s}
            </button>
          ))}

        {messages.map((m, i) => (
          <div
            key={i}
            className={`w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-xl px-3 py-2 ${
              m.role === 'user'
                ? 'ml-auto bg-[#0B1930] text-white'
                : 'border border-[#E2E8F0] bg-white text-[#0F172A]'
            }`}
          >
            {m.role === 'user' ? m.content : renderReply(m.content, closeOnSmallScreens)}
          </div>
        ))}

        {sending && <div className="text-xs text-[#475569]">Assistant is typing…</div>}
        {error && (
          <div role="alert" className="text-xs text-[#DC2626]">
            {error}
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void send(input);
        }}
        className="border-t border-[#E2E8F0] bg-white p-3"
      >
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1000}
            aria-label="Your question"
            placeholder="Type your question…"
            className="min-w-0 flex-1 rounded-lg border border-[#E2E8F0] px-3 py-2 text-base sm:text-sm"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            aria-label="Send message"
            className="rounded-lg bg-[#0B1930] px-3 text-white disabled:opacity-40 cursor-pointer disabled:cursor-default"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mt-2 text-[11px] text-[#475569]">
          AI can make mistakes. Messages are processed by a third-party AI service, so please don’t share personal details.
        </p>
      </form>
    </div>
  );
}
