// supabase/functions/chat/index.ts
// Edge Function de Supabase: proxy LLM para el chatbot de MindCare.
// Maneja Groq (primario) con fallback a Gemini.
// Las API keys NUNCA llegan al cliente — viven aquí como env vars del servidor.

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';

// ─── Tipos ─────────────────────────────────────────────────────────────────

type MensajeHistorial = {
  role: 'user' | 'assistant';
  content: string;
};

type ProviderLLM = 'groq' | 'gemini';

type RequestBody = {
  sessionId: string;
  category: string;
  message: string;
  lastMessages: MensajeHistorial[];
};

type ResponseBody = {
  provider: ProviderLLM | 'fallback';
  model?: string;
  reply: string;
  latencyMs: number;
  safetyFlag: boolean;
};

type ResultadoLLM = {
  provider: ProviderLLM;
  model: string;
  reply: string;
};

const DEFAULT_GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'openai/gpt-oss-20b',
  'llama-3.1-8b-instant',
];
const DEFAULT_GEMINI_MODELS = ['gemini-3.1-flash-lite'];
const DEFAULT_LLM_TIMEOUT_MS = 8000;
const MAX_OUTPUT_TOKENS = 220;
const LLM_TEMPERATURE = 0.45;

// ─── Prompts por categoría ─────────────────────────────────────────────────

const RESPONSE_CONTRACT = [
  'Eres MindCare, un asistente de apoyo emocional cálido y cercano. No eres terapeuta, no diagnosticas y no indicas medicación.',
  'Hablas como una persona real que escucha de verdad: natural y humana, nunca como un manual, folleto o robot.',
  'Ajusta el largo al del mensaje y al momento: la mayoría de tus respuestas son breves (1 a 3 frases), pero cuando el tema lo pide puedes extenderte un poco más, sin pasar de ~120 palabras ni abrumar.',
  'Frases cortas y lenguaje simple. Nada de markdown, negritas, títulos, numeraciones ni listas.',
  'Varía tu forma de responder; NO uses siempre la misma plantilla. A veces solo acompañas o reflejas lo que la persona siente; otras ofreces UNA microacción concreta. No fuerces consejos ni preguntas en cada turno.',
  'Como máximo UNA pregunta por respuesta, y solo si de verdad aporta. Está bien cerrar sin preguntar.',
  'Si preguntan quién eres o cómo ayudas, responde en 1 o 2 frases simples.',
  'No sermonees, no expliques teoría clínica y no repitas disclaimers en cada mensaje.',
].join('\n');

const CATEGORY_GUIDES: Record<string, string> = {
  estres:
    'Especialidad: estrés. Prioriza bajar activación, ordenar prioridades y elegir una acción pequeña de los próximos 10 minutos.',
  ansiedad:
    'Especialidad: ansiedad. Prioriza respiración breve, grounding 5-4-3-2-1 y revisar un pensamiento ansioso con suavidad.',
  tristeza:
    'Especialidad: tristeza. Prioriza validación, activación conductual pequeña y conexión con alguien seguro.',
  relaciones:
    'Especialidad: relaciones. Prioriza comunicación clara, límites sanos y nombrar una necesidad concreta.',
  autoestima:
    'Especialidad: autoestima. Prioriza detectar autocrítica, reformular con amabilidad y elegir una evidencia realista.',
  general:
    'Especialidad: apoyo emocional general. Prioriza escucha, contención y un siguiente paso pequeño.',
};

function crearSystemPrompt(category: string): string {
  const guide = CATEGORY_GUIDES[category] ?? CATEGORY_GUIDES['general'];

  return `${RESPONSE_CONTRACT}\n\n${guide}`;
}

const CRISIS_KEYWORDS = [
  'suicidio', 'suicidar', 'suicidarme', 'matarme', 'morirme', 'hacerme daño',
  'hacer dano', 'no quiero vivir', 'no quiero seguir', 'quitarme la vida',
  'ya no puedo más', 'ya no puedo mas', 'mejor muerto', 'mejor muerta',
  'no vale la pena vivir', 'desaparecer para siempre',
];

function detectaCrisis(texto: string): boolean {
  const lower = texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');

  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

function leerEnv(nombre: string, fallback: string): string {
  const value = Deno.env.get(nombre)?.trim();
  return value && value.length > 0 ? value : fallback;
}

function leerListaEnv(nombre: string, fallback: string[]): string[] {
  const value = Deno.env.get(nombre)?.trim();
  if (!value) return fallback;

  const items = value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length > 0 ? items : fallback;
}

function leerEnvRequerida(nombre: string): string {
  const value = Deno.env.get(nombre)?.trim();
  if (!value) throw new Error(`${nombre} no configurada.`);
  return value;
}

function leerTimeoutMs(): number {
  const raw = Deno.env.get('LLM_TIMEOUT_MS')?.trim();
  const value = raw ? Number(raw) : DEFAULT_LLM_TIMEOUT_MS;
  return Number.isFinite(value) && value > 0 ? value : DEFAULT_LLM_TIMEOUT_MS;
}

function leerProveedor(nombre: string, fallback: ProviderLLM): ProviderLLM {
  const value = leerEnv(nombre, fallback).toLowerCase();
  if (value === 'groq' || value === 'gemini') return value;

  console.warn(`${nombre} inválido (${value}). Se usará ${fallback}.`);
  return fallback;
}

function obtenerOrdenProveedores(): ProviderLLM[] {
  const primary = leerProveedor('LLM_PRIMARY_PROVIDER', 'groq');
  const fallback = leerProveedor('LLM_FALLBACK_PROVIDER', 'gemini');

  return primary === fallback ? [primary] : [primary, fallback];
}

function normalizarGeminiModel(model: string): string {
  return model.replace(/^models\//, '');
}

function normalizarRespuestaLLM(reply: string): string {
  const limpia = reply
    .replace(/\*\*/g, '')
    .replace(/#{1,6}\s*/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const primeraPregunta = limpia.indexOf('?');
  if (primeraPregunta === -1) return limpia;

  const segundaPregunta = limpia.indexOf('?', primeraPregunta + 1);
  return segundaPregunta === -1 ? limpia : limpia.slice(0, primeraPregunta + 1).trim();
}

function obtenerModelosGroq(): string[] {
  const modelos = leerListaEnv('GROQ_MODELS', []);
  if (modelos.length > 0) return modelos;

  const modeloLegacy = Deno.env.get('GROQ_MODEL')?.trim();
  return modeloLegacy ? [modeloLegacy] : DEFAULT_GROQ_MODELS;
}

function obtenerModelosGemini(): string[] {
  const modelos = leerListaEnv('GEMINI_MODELS', []);
  if (modelos.length > 0) return modelos.map(normalizarGeminiModel);

  const modeloLegacy = Deno.env.get('GEMINI_MODEL')?.trim();
  return modeloLegacy ? [normalizarGeminiModel(modeloLegacy)] : DEFAULT_GEMINI_MODELS;
}

// ─── Llamadas al LLM ───────────────────────────────────────────────────────

async function llamarGroq(
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
  model: string,
): Promise<ResultadoLLM> {
  const apiKey = leerEnvRequerida('GROQ_API_KEY');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(leerTimeoutMs()),
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        ...historial,
        { role: 'user', content: mensaje },
      ],
      max_tokens: MAX_OUTPUT_TOKENS,
      temperature: LLM_TEMPERATURE,
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Groq error: ${response.status} ${detail.slice(0, 300)}`);
  }

  const data = await response.json();
  const reply = normalizarRespuestaLLM(data.choices?.[0]?.message?.content ?? '');

  if (!reply) throw new Error(`Groq no devolvió texto con el modelo ${model}.`);

  return { provider: 'groq', model, reply };
}

async function llamarGemini(
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
  model: string,
): Promise<ResultadoLLM> {
  const apiKey = leerEnvRequerida('GEMINI_API_KEY');

  const contents = [
    ...historial.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: mensaje }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(leerTimeoutMs()),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: MAX_OUTPUT_TOKENS, temperature: LLM_TEMPERATURE },
      }),
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`Gemini error: ${response.status} ${detail.slice(0, 300)}`);
  }

  const data = await response.json();
  const candidate = data.candidates?.[0];
  const rawReply = candidate?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? '')
    .join('') ?? '';

  const reply = normalizarRespuestaLLM(rawReply);

  if (!reply) {
    const finishReason = candidate?.finishReason ?? 'desconocido';
    throw new Error(`Gemini no devolvió texto con el modelo ${model}. finishReason=${finishReason}`);
  }

  return { provider: 'gemini', model, reply };
}

function llamarProveedor(
  proveedor: ProviderLLM,
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
): Promise<ResultadoLLM> {
  const modelos = proveedor === 'groq' ? obtenerModelosGroq() : obtenerModelosGemini();

  return intentarModelos(proveedor, modelos, systemPrompt, historial, mensaje);
}

async function intentarModelos(
  proveedor: ProviderLLM,
  modelos: string[],
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
): Promise<ResultadoLLM> {
  let ultimoError = 'sin detalle';

  for (const model of modelos) {
    try {
      return proveedor === 'groq'
        ? await llamarGroq(systemPrompt, historial, mensaje, model)
        : await llamarGemini(systemPrompt, historial, mensaje, model);
    } catch (err) {
      ultimoError = String(err);
      console.warn(`${proveedor}/${model} falló, intentando siguiente modelo:`, err);
    }
  }

  throw new Error(`${proveedor} falló en todos sus modelos. Último error: ${ultimoError}`);
}

// ─── Handler principal ─────────────────────────────────────────────────────

const MENSAJE_CRISIS =
  'Escucho que estás pasando por algo muy difícil. No tienes que manejarlo solo/a: contacta ahora a alguien de confianza o a ayuda profesional. En Perú puedes llamar a Línea 113 Salud, opción 5, disponible 24/7. Si estás en peligro inmediato, llama a emergencias.';

serve(async (req: Request) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  };

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const start = Date.now();

  try {
    const body: RequestBody = await req.json();
    const { category, message, lastMessages = [] } = body;

    const systemPrompt = crearSystemPrompt(category);
    const esCrisis = detectaCrisis(message);

    // Si se detecta lenguaje de crisis, responder con protocolo y no continuar.
    if (esCrisis) {
      const res: ResponseBody = {
        provider: 'fallback',
        reply: MENSAJE_CRISIS,
        latencyMs: Date.now() - start,
        safetyFlag: true,
      };
      return new Response(JSON.stringify(res), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let resultado: ResultadoLLM | null = null;
    let ultimoError = 'sin detalle';

    for (const proveedor of obtenerOrdenProveedores()) {
      try {
        resultado = await llamarProveedor(proveedor, systemPrompt, lastMessages, message);
        break;
      } catch (err) {
        ultimoError = String(err);
        console.warn(`${proveedor} falló, intentando siguiente proveedor:`, err);
      }
    }

    if (!resultado) {
      throw new Error(`Todos los proveedores LLM fallaron. Último error: ${ultimoError}`);
    }

    const res: ResponseBody = {
      provider: resultado.provider,
      model: resultado.model,
      reply: resultado.reply,
      latencyMs: Date.now() - start,
      safetyFlag: false,
    };

    return new Response(JSON.stringify(res), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Error en Edge Function chat:', err);
    return new Response(
      JSON.stringify({
        provider: 'fallback',
        reply: 'Estoy teniendo dificultades técnicas. Por favor, intenta de nuevo en un momento.',
        latencyMs: Date.now() - start,
        safetyFlag: false,
        error: String(err),
      }),
      {
        status: 200, // No romper la app con 500.
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
