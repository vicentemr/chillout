import type { MoodTheme } from "./types";

export interface MoodStyle {
  label: string;
  emoji: string;
  gradient: string;
  glow: string;
}

export const MOOD_STYLES: Record<MoodTheme, MoodStyle> = {
  calma: {
    label: "Calma",
    emoji: "🌊",
    gradient: "from-sky-300 via-cyan-200 to-blue-300",
    glow: "bg-sky-200/60",
  },
  esperanza: {
    label: "Esperanza",
    emoji: "🌅",
    gradient: "from-amber-200 via-orange-200 to-rose-200",
    glow: "bg-amber-200/60",
  },
  gratitud: {
    label: "Gratitud",
    emoji: "🌸",
    gradient: "from-pink-200 via-fuchsia-100 to-purple-200",
    glow: "bg-pink-200/60",
  },
  fortaleza: {
    label: "Fortaleza",
    emoji: "🌳",
    gradient: "from-emerald-300 via-green-200 to-teal-200",
    glow: "bg-emerald-200/60",
  },
  alegria: {
    label: "Alegría",
    emoji: "☀️",
    gradient: "from-yellow-200 via-amber-100 to-orange-200",
    glow: "bg-yellow-200/60",
  },
  serenidad: {
    label: "Serenidad",
    emoji: "🪷",
    gradient: "from-violet-200 via-indigo-100 to-sky-200",
    glow: "bg-violet-200/60",
  },
};

export const DEFAULT_MOOD_STYLE: MoodStyle = {
  label: "Bienvenida",
  emoji: "🕊️",
  gradient: "from-slate-200 via-blue-100 to-indigo-200",
  glow: "bg-blue-100/60",
};
