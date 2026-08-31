"use client";

import { useEffect, useRef, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { useSpeechRecognition } from "@/lib/useSpeechRecognition";

interface ChatPanelProps {
  messages: ChatMessage[];
  isThinking: boolean;
  errorMessage: string | null;
  onSend: (text: string) => void;
}

export default function ChatPanel({
  messages,
  isThinking,
  errorMessage,
  onSend,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const {
    isSupported: isVoiceSupported,
    isListening,
    interimTranscript,
    error: voiceError,
    start: startListening,
    stop: stopListening,
  } = useSpeechRecognition({
    lang: "es-ES",
    onFinalResult: (text) => {
      setDraft((prev) => (prev ? `${prev} ${text}` : text));
    },
  });

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isThinking]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isThinking) return;
    onSend(text);
    setDraft("");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-white">
      <header className="border-b border-slate-100 px-6 py-4">
        <h2 className="text-sm font-semibold text-slate-800">
          Chat con Calma
        </h2>
        <p className="text-xs text-slate-500">
          Cuéntame qué piensas — por texto o por voz.
        </p>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-6 py-4">
        {messages.length === 0 && (
          <p className="mt-8 text-center text-sm text-slate-400">
            No hay mensajes todavía. Este es un espacio seguro para
            compartir lo que sientes.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${
              message.role === "user" ? "justify-end" : "justify-start"
            }`}
          >
            <div
              className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                message.role === "user"
                  ? "bg-slate-800 text-white"
                  : "bg-slate-100 text-slate-800"
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isThinking && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1 rounded-2xl bg-slate-100 px-4 py-3">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400" />
            </div>
          </div>
        )}

        {errorMessage && (
          <p className="rounded-xl bg-rose-50 px-4 py-2 text-xs text-rose-600">
            {errorMessage}
          </p>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-100 px-4 py-3"
      >
        {isListening && (
          <p className="mb-2 px-2 text-xs text-emerald-600">
            🎙️ Escuchando… {interimTranscript}
          </p>
        )}
        {voiceError && (
          <p className="mb-2 px-2 text-xs text-rose-500">
            No pude captar el audio ({voiceError}). Intenta de nuevo.
          </p>
        )}
        <div className="flex items-end gap-2">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Escribe lo que estás pensando…"
            rows={1}
            className="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-slate-400"
          />

          {isVoiceSupported && (
            <button
              type="button"
              onClick={isListening ? stopListening : startListening}
              aria-pressed={isListening}
              aria-label={
                isListening ? "Detener grabación de voz" : "Grabar mensaje de voz"
              }
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-lg transition-colors ${
                isListening
                  ? "bg-rose-500 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {isListening ? "■" : "🎤"}
            </button>
          )}

          <button
            type="submit"
            disabled={!draft.trim() || isThinking}
            className="flex h-11 shrink-0 items-center justify-center rounded-full bg-slate-800 px-5 text-sm font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-40"
          >
            Enviar
          </button>
        </div>
      </form>
    </div>
  );
}
