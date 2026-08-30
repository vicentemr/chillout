export type MoodTheme =
  | "calma"
  | "esperanza"
  | "gratitud"
  | "fortaleza"
  | "alegria"
  | "serenidad";

export type RiskLevel = "ninguno" | "moderado" | "alto";

export interface ThoughtAnalysis {
  riskLevel: RiskLevel;
  isNegativeThought: boolean;
  detectedTheme: string;
  mirroredThought: string;
  reframedThought: string;
  affirmation: string;
  groundingTip: string;
  moodTheme: MoodTheme;
  replyMessage: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  analysis?: ThoughtAnalysis;
}

export interface ChatApiRequest {
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
}

export interface ChatApiResponse {
  analysis: ThoughtAnalysis;
}
