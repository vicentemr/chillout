import { NextResponse } from "next/server";
import { analyzeThought } from "@/lib/anthropic";
import type { ChatApiRequest } from "@/lib/types";

export async function POST(request: Request) {
  let body: ChatApiRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Cuerpo de solicitud inválido." },
      { status: 400 }
    );
  }

  if (!body?.message || typeof body.message !== "string") {
    return NextResponse.json(
      { error: "Falta el mensaje del usuario." },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyzeThought({
      message: body.message,
      history: Array.isArray(body.history) ? body.history : [],
    });
    return NextResponse.json({ analysis });
  } catch (error) {
    console.error("Error al analizar el pensamiento:", error);
    const message =
      error instanceof Error ? error.message : "Error inesperado del servidor.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
