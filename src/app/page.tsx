"use client";

import { useState } from "react";
import ChatPanel from "@/components/ChatPanel";
import VisualRenderer from "@/components/VisualRenderer";
import type { ChatApiResponse, ChatMessage, ThoughtAnalysis } from "@/lib/types";

export default function Home() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [analysis, setAnalysis] = useState<ThoughtAnalysis | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSend = async (text: string) => {
    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };

    const history = messages.map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMessage]);
    setErrorMessage(null);
    setIsThinking(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text, history }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || "No se pudo procesar el mensaje.");
      }

      const { analysis: newAnalysis } = data as ChatApiResponse;

      setAnalysis(newAnalysis);
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: newAnalysis.replyMessage,
          analysis: newAnalysis,
        },
      ]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Ocurrió un error inesperado. Intenta de nuevo."
      );
    } finally {
      setIsThinking(false);
    }
  };

  return (
    <div className="flex h-screen w-full flex-col md:flex-row">
      <div className="h-[40vh] w-full md:h-full md:w-1/2">
        <VisualRenderer analysis={analysis} isThinking={isThinking} />
      </div>
      <div className="h-[60vh] w-full border-t border-slate-100 md:h-full md:w-1/2 md:border-l md:border-t-0">
        <ChatPanel
          messages={messages}
          isThinking={isThinking}
          errorMessage={errorMessage}
          onSend={handleSend}
        />
      </div>
    </div>
  );
}
