"use client";

import type { ThoughtAnalysis } from "@/lib/types";
import { DEFAULT_MOOD_STYLE, MOOD_STYLES } from "@/lib/moodThemes";

interface VisualRendererProps {
  analysis: ThoughtAnalysis | null;
  isThinking: boolean;
}

export default function VisualRenderer({
  analysis,
  isThinking,
}: VisualRendererProps) {
  const isCrisis = analysis?.riskLevel === "alto";
  const style = analysis ? MOOD_STYLES[analysis.moodTheme] : DEFAULT_MOOD_STYLE;

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div
        key={analysis ? style.label : "default"}
        className={`absolute inset-0 bg-gradient-to-br ${style.gradient} transition-opacity duration-1000 animate-[fadeIn_1s_ease-in-out]`}
      />

      <div
        className={`absolute h-72 w-72 rounded-full ${style.glow} blur-3xl animate-pulse`}
        style={{ animationDuration: "6s" }}
      />

      <div
        className="pointer-events-none absolute h-40 w-40 rounded-full border border-white/40"
        style={{
          animation: "breathe 8s ease-in-out infinite",
        }}
      />

      <div className="relative z-10 flex max-w-md flex-col items-center gap-6 px-10 text-center">
        <span className="text-6xl drop-shadow-sm">{style.emoji}</span>

        {!analysis && !isThinking && (
          <>
            <h1 className="text-2xl font-semibold text-slate-800">
              Un espacio para respirar
            </h1>
            <p className="text-base leading-relaxed text-slate-700/90">
              Escríbeme o mándame un mensaje de voz contándome qué tienes en
              mente. Vamos a mirarlo juntos, con calma.
            </p>
          </>
        )}

        {isThinking && !analysis && (
          <p className="text-base font-medium text-slate-700/90">
            Estoy leyendo con atención lo que me compartes…
          </p>
        )}

        {analysis && (
          <>
            {isCrisis ? (
              <div className="flex flex-col gap-3 rounded-2xl bg-white/70 p-5 shadow-lg backdrop-blur-sm">
                <p className="text-sm font-semibold uppercase tracking-wide text-rose-700">
                  Tu seguridad es lo primero
                </p>
                <p className="text-lg font-medium leading-relaxed text-slate-800">
                  No estás solo/a. Por favor, contacta ahora mismo a una línea
                  de ayuda o a alguien de confianza.
                </p>
                <p className="text-sm text-slate-600">
                  988 (EE. UU./Canadá) · 024 (España) · 911/112 (emergencias)
                </p>
              </div>
            ) : (
              <>
                <p className="text-xs font-semibold uppercase tracking-widest text-slate-600">
                  {style.label} · {analysis.detectedTheme}
                </p>
                <h1 className="text-2xl font-semibold leading-snug text-slate-800">
                  “{analysis.affirmation}”
                </h1>
                <p className="text-base leading-relaxed text-slate-700/90">
                  {analysis.reframedThought}
                </p>
                <div className="mt-2 rounded-full bg-white/60 px-4 py-2 text-sm font-medium text-slate-700 backdrop-blur-sm">
                  💡 {analysis.groundingTip}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
