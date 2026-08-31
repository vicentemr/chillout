# Calma

Aplicación web con IA que ayuda a personas con pensamientos negativos (o síntomas de
depresión) a transformar esos pensamientos en una perspectiva más positiva y calmarse.

La pantalla se divide en dos paneles:

- **Izquierda**: un renderizador visual que muestra, de forma calmante y animada, la
  reformulación positiva del pensamiento (afirmación, tema emocional y una sugerencia
  para relajarse). Por ahora es texto/gráficos generados en el cliente; está preparado
  para conectar más adelante un proveedor de generación de imágenes.
- **Derecha**: un chat donde el usuario puede escribir o enviar mensajes de voz
  (transcritos en el navegador). El agente interpreta el mensaje, detecta si es un
  pensamiento negativo y responde validando el sentimiento y ofreciendo una
  reformulación positiva.

El análisis de cada mensaje (detección de pensamiento negativo, nivel de riesgo,
reformulación, afirmación y tema visual) lo genera [Claude](https://www.anthropic.com/claude)
a través de la API de Anthropic, devolviendo una salida estructurada (tool use).

> ⚠️ Esta app **no sustituye ayuda profesional**. Si detecta señales de riesgo alto
> (ideación suicida o autolesión), prioriza mostrar recursos de ayuda inmediata.

## Configuración

1. Instala las dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` a `.env.local` y añade tu API key de Anthropic:

   ```bash
   cp .env.example .env.local
   ```

   ```
   ANTHROPIC_API_KEY=sk-ant-...
   ```

3. Arranca el servidor de desarrollo:

   ```bash
   npm run dev
   ```

   Abre [http://localhost:3000](http://localhost:3000).

## Notas técnicas

- Next.js (App Router) + TypeScript + Tailwind CSS.
- `src/lib/anthropic.ts`: llamada a Claude con un `tool` forzado que devuelve un
  análisis estructurado (`ThoughtAnalysis`) del mensaje del usuario.
- `src/app/api/chat/route.ts`: endpoint que recibe el mensaje + historial y devuelve
  el análisis.
- `src/lib/useSpeechRecognition.ts`: hook que usa la Web Speech API del navegador
  (mejor soporte en Chrome/Edge) para transcribir mensajes de voz a texto.
- `src/components/VisualRenderer.tsx` y `src/components/ChatPanel.tsx`: los dos
  paneles de la interfaz.

## Próximos pasos sugeridos

- Conectar un proveedor de generación de imágenes (OpenAI Images, Stability AI, etc.)
  para que el panel izquierdo muestre una imagen generada en vez de solo texto/gradientes.
- Transcripción de voz en servidor (Whisper) para navegadores sin soporte de Web Speech API.
- Persistencia de la conversación (localStorage o base de datos).
