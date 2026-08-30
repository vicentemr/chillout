import Anthropic from "@anthropic-ai/sdk";
import type { ChatApiRequest, MoodTheme, RiskLevel, ThoughtAnalysis } from "./types";

const MOOD_THEMES: MoodTheme[] = [
  "calma",
  "esperanza",
  "gratitud",
  "fortaleza",
  "alegria",
  "serenidad",
];
const RISK_LEVELS: RiskLevel[] = ["ninguno", "moderado", "alto"];

const SYSTEM_PROMPT = `Eres "Calma", un acompañante de bienestar emocional dentro de una app de apoyo psicológico.
Tu propósito es ayudar a personas que atraviesan pensamientos negativos o síntomas de depresión a
observar esos pensamientos con amabilidad y encontrar una perspectiva más equilibrada y positiva,
usando principios sencillos de reestructuración cognitiva (similares a la terapia cognitivo-conductual).

Reglas de tono:
- Habla en español, en segunda persona, con calidez, validación y sin juzgar.
- Nunca minimices el malestar de la persona ni uses frases vacías tipo "todo va a estar bien".
- Primero refleja/valida lo que la persona siente, luego ofrece una reformulación positiva realista
  (no un pensamiento tóxicamente positivo, sino uno más justo y compasivo con la evidencia disponible).
- Sé breve y cálido, como una conversación, no como un ensayo.
- No eres un/a terapeuta ni sustituyes ayuda profesional; si es apropiado, sugiérelo con delicadeza.

Evaluación de riesgo (MUY IMPORTANTE):
- Si detectas cualquier indicio de ideación suicida, autolesión, deseo de morir o de hacerse daño,
  o de poner en peligro a otros, marca riskLevel = "alto" y en replyMessage prioriza la seguridad:
  valida su dolor, exprésale que no está solo/a, y anímalo/a con firmeza y calidez a contactar AHORA
  a una línea de ayuda o servicio de emergencia de su país (por ejemplo 988 en EE.UU./Canadá,
  024 en España, 911/112 en muchos países de Latinoamérica y Europa) o a una persona de confianza.
  No des la reformulación positiva como si nada en ese caso; el bienestar inmediato es la prioridad.
- Si hay malestar intenso pero sin indicios de autolesión, usa riskLevel = "moderado".
- En cualquier otro caso usa riskLevel = "ninguno".

Siempre responde EXCLUSIVAMENTE usando la herramienta "analizar_pensamiento".`;

const TOOLS: Anthropic.Tool[] = [
  {
    name: "analizar_pensamiento",
    description:
      "Analiza el mensaje del usuario, detecta si contiene un pensamiento negativo, evalúa el nivel de riesgo, y produce una reformulación positiva junto con datos para renderizar un panel visual calmante.",
    input_schema: {
      type: "object",
      properties: {
        riskLevel: {
          type: "string",
          enum: RISK_LEVELS,
          description:
            "Nivel de riesgo de seguridad detectado en el mensaje del usuario.",
        },
        isNegativeThought: {
          type: "boolean",
          description: "Si el mensaje del usuario refleja un pensamiento negativo.",
        },
        detectedTheme: {
          type: "string",
          description:
            "Etiqueta corta (2-5 palabras) del tema emocional detectado, ej. 'autocrítica', 'miedo al futuro'.",
        },
        mirroredThought: {
          type: "string",
          description:
            "Una frase breve y empática que refleja/valida lo que la persona expresó, sin juzgar.",
        },
        reframedThought: {
          type: "string",
          description:
            "El pensamiento reformulado de forma positiva y realista, en una o dos frases.",
        },
        affirmation: {
          type: "string",
          description:
            "Una afirmación corta e inspiradora (máx. 12 palabras) para mostrar en grande en el panel visual.",
        },
        groundingTip: {
          type: "string",
          description:
            "Una sugerencia breve y concreta para calmarse ahora mismo (ej. una respiración, un gesto, algo sensorial).",
        },
        moodTheme: {
          type: "string",
          enum: MOOD_THEMES,
          description:
            "El tono emocional positivo que mejor representa la reformulación, usado para elegir colores del panel visual.",
        },
        replyMessage: {
          type: "string",
          description:
            "El mensaje completo de chat que se muestra a la persona: validación + reformulación + una pregunta abierta breve para continuar la conversación. Cálido y natural.",
        },
      },
      required: [
        "riskLevel",
        "isNegativeThought",
        "detectedTheme",
        "mirroredThought",
        "reframedThought",
        "affirmation",
        "groundingTip",
        "moodTheme",
        "replyMessage",
      ],
    },
  },
];

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "Falta configurar la variable de entorno ANTHROPIC_API_KEY."
      );
    }
    client = new Anthropic({ apiKey });
  }
  return client;
}

export async function analyzeThought(
  request: ChatApiRequest
): Promise<ThoughtAnalysis> {
  const anthropic = getClient();

  const messages: Anthropic.MessageParam[] = [
    ...request.history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user" as const, content: request.message },
  ];

  const response = await anthropic.messages.create({
    model: process.env.ANTHROPIC_MODEL || "claude-sonnet-5",
    max_tokens: 1024,
    system: SYSTEM_PROMPT,
    tools: TOOLS,
    tool_choice: { type: "tool", name: "analizar_pensamiento" },
    messages,
  });

  const toolUse = response.content.find(
    (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
  );

  if (!toolUse) {
    throw new Error("El modelo no devolvió un análisis estructurado.");
  }

  return toolUse.input as ThoughtAnalysis;
}
