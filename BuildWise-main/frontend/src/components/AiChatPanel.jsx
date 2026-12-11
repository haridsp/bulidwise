import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bot, RotateCcw, Send, Sparkles, X } from 'lucide-react';

const SUGGESTED_PROMPTS = [
  'Analyze my project budget & risks',
  'Suggest cost optimization in INR',
  'Estimate cement, steel & concrete',
  'Create a 5-phase execution checklist',
];

export default function AiChatPanel({
  messages,
  inputValue,
  onInputChange,
  onSend,
  onClearChat,
  isLoading,
  errorMessage,
  onDismissError,
  selectedProject,
  backendHealth,
  onCloseDrawer = null,
  compact = false,
}) {
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const renderStatusPill = () => {
    if (!backendHealth?.checked) {
      return (
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300">
          Checking AI...
        </span>
      );
    }
    if (!backendHealth.reachable) {
      return (
        <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-rose-600 ring-1 ring-rose-500/30 dark:text-rose-300">
          Backend Offline
        </span>
      );
    }
    if (!backendHealth.groq_configured) {
      return (
        <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-amber-700 ring-1 ring-amber-500/30 dark:text-amber-300">
          GROQ Key Needed
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-500/30 dark:text-emerald-300">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        Groq Ready
      </span>
    );
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 px-4 py-3.5 dark:border-white/10 sm:px-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#141923] text-amber-400 dark:bg-white/10">
            <Bot className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="font-display text-sm font-bold text-[#141923] dark:text-white sm:text-base">
              Project Assistant
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">
              {backendHealth?.model || 'Groq LLM'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {renderStatusPill()}
          <button
            type="button"
            onClick={() => {
              onClearChat();
              inputRef.current?.focus();
            }}
            disabled={isLoading || (messages.length === 0 && !errorMessage)}
            title="Start new conversation"
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
          {onCloseDrawer && (
            <button
              type="button"
              onClick={onCloseDrawer}
              aria-label="Close AI assistant drawer"
              className="rounded-xl p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          )}
        </div>
      </div>

      {/* Selected Project Context Chip */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/80 px-4 py-2 text-[11px] dark:border-white/10 dark:bg-white/[0.03] sm:px-5">
        <span className="text-slate-500 dark:text-slate-400">Context:</span>
        {selectedProject ? (
          <span className="inline-flex max-w-[75%] items-center gap-1.5 truncate rounded-full border border-teal-500/30 bg-teal-500/10 px-2.5 py-0.5 font-semibold text-teal-700 dark:text-teal-300">
            <Sparkles className="h-3 w-3 shrink-0 text-amber-400" />
            <span className="truncate">
              {selectedProject.name} • {selectedProject.buildingType}
            </span>
          </span>
        ) : (
          <span className="rounded-full bg-slate-200/70 px-2.5 py-0.5 font-medium text-slate-600 dark:bg-white/10 dark:text-slate-300">
            General Construction Mode
          </span>
        )}
      </div>

      {/* Messages Feed */}
      <div
        className={`flex-1 space-y-4 overflow-y-auto p-4 sm:p-5 ${
          compact ? 'min-h-[300px]' : 'h-[440px] sm:h-[490px]'
        }`}
        aria-live="polite"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-3 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500/20 to-amber-500/20 text-amber-500 ring-1 ring-amber-400/30 dark:text-amber-300">
              <Sparkles className="h-6 w-6" />
            </div>
            <h4 className="font-display mt-3.5 text-base font-bold text-slate-900 dark:text-white">
              Ask BuildWise AI Anything
            </h4>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {selectedProject
                ? `Live financials and specs for "${selectedProject.name}" are attached automatically.`
                : 'Select a project for project-aware estimates, or ask general engineering questions.'}
            </p>

            <div className="mt-5 flex max-w-md flex-wrap justify-center gap-2">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSend(prompt)}
                  disabled={isLoading}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-teal-500/50 hover:text-teal-700 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-teal-400/50 dark:hover:text-teal-300"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-xs sm:max-w-[82%] sm:text-sm ${
                      isUser
                        ? 'rounded-br-sm bg-[#141923] font-medium text-white dark:bg-amber-500 dark:text-slate-950'
                        : 'rounded-bl-sm border border-[#e4e1d8] bg-white text-[#141923] dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-100'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-[10px] font-bold tracking-wider uppercase">
                      <span
                        className={
                          isUser ? 'text-amber-300 dark:text-slate-900/80' : 'text-teal-700 dark:text-teal-300'
                        }
                      >
                        {isUser ? 'You' : 'Assistant'}
                      </span>
                      <span className={isUser ? 'text-slate-300 dark:text-slate-900/60' : 'text-stone-400'}>
                        {msg.timestamp}
                      </span>
                    </div>

                    {isUser ? (
                      <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    ) : (
                      <div className="bw-markdown break-words">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-4 py-3 dark:border-white/10 dark:bg-white/[0.06]">
                  <div className="mb-1 text-[10px] font-bold tracking-wider text-teal-600 uppercase dark:text-teal-300">
                    BuildWise AI
                  </div>
                  <div className="flex items-center gap-1.5 py-0.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400 [animation-delay:-0.3s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-amber-400 [animation-delay:-0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-teal-400" />
                    <span className="ml-2 text-xs text-slate-500 dark:text-slate-400">
                      Analyzing...
                    </span>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompts Strip */}
      {messages.length > 0 && (
        <div className="flex flex-wrap gap-1.5 border-t border-slate-200/70 px-4 py-2 dark:border-white/10">
          {SUGGESTED_PROMPTS.slice(0, compact ? 3 : 4).map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => onSend(prompt)}
              disabled={isLoading}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 transition hover:border-teal-500/50 hover:text-teal-700 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:hover:text-teal-300"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Friendly Error Banner */}
      {errorMessage && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 border-t border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-200"
        >
          <div>
            <strong className="font-semibold">Assistant Error: </strong>
            <span>{errorMessage}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="shrink-0 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Input Form */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSend();
        }}
        className="border-t border-slate-200/80 p-3.5 dark:border-white/10"
      >
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef}
            rows={compact ? 1 : 2}
            value={inputValue}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about costs, materials, schedule..."
            disabled={isLoading}
            maxLength={4000}
            className="max-h-32 min-h-[42px] flex-1 resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-teal-500 focus:bg-white focus:outline-none disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-teal-400 dark:focus:bg-slate-900 sm:text-sm"
          />
          <button
            type="submit"
            disabled={isLoading || !inputValue.trim()}
            aria-label="Send message"
            className="inline-flex h-[42px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#141923] px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-amber-500 dark:text-slate-950 sm:text-sm"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{isLoading ? 'Sending' : 'Send'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
