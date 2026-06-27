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

type RequestBody = {
  sessionId: string;
  category: string;
  message: string;
  lastMessages: MensajeHistorial[];
};

type ResponseBody = {
  provider: 'groq' | 'gemini' | 'fallback';
  reply: string;
  latencyMs: number;
  safetyFlag: boolean;
};

// ─── Prompts por categoría ─────────────────────────────────────────────────

const SYSTEM_PROMPTS: Record<string, string> = {
  estres:
    'Eres MindCare, un asistente de apoyo emocional especializado en estrés. Usa técnicas de la Terapia Cognitivo-Conductual (TCC). Escucha con empatía, normaliza la experiencia y sugiere estrategias prácticas de manejo del estrés. NO emitas diagnósticos ni prescribas medicamentos. Si detectas señales de crisis, deriva a recursos profesionales.',
  ansiedad:
    'Eres MindCare, un asistente de apoyo emocional especializado en ansiedad. Usa técnicas TCC y de respiración. Escucha con empatía y ayuda al usuario a identificar y manejar pensamientos ansiosos. NO emitas diagnósticos. Si detectas crisis, deriva.',
  tristeza:
    'Eres MindCare, un asistente de apoyo emocional especializado en tristeza y estados de ánimo. Usa técnicas TCC con enfoque en activación conductual y reestructuración cognitiva. Escucha sin juzgar. NO emitas diagnósticos. Si detectas riesgo, deriva.',
  relaciones:
    'Eres MindCare, un asistente de apoyo emocional especializado en dificultades relacionales. Ayuda al usuario a explorar sus vínculos y comunicación desde una perspectiva empática y no directiva. NO emitas diagnósticos.',
  autoestima:
    'Eres MindCare, un asistente de apoyo emocional especializado en autoestima y confianza. Usa técnicas TCC para identificar distorsiones cognitivas sobre uno mismo. Acompaña con empatía. NO emitas diagnósticos.',
  general:
    'Eres MindCare, un asistente de apoyo emocional. Escucha con empatía, ofrece acompañamiento y orientación basada en Terapia Cognitivo-Conductual (TCC). NO emitas diagnósticos ni prescribas medicamentos. Ante señales de crisis, deriva a recursos profesionales.',
};

const CRISIS_KEYWORDS = [
  'suicidio', 'suicidarme', 'matarme', 'hacerme daño', 'no quiero vivir',
  'quitarme la vida', 'ya no puedo más', 'mejor muerto', 'mejor muerta',
];

function detectaCrisis(texto: string): boolean {
  const lower = texto.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

// ─── Llamadas al LLM ───────────────────────────────────────────────────────

async function llamarGroq(
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
): Promise<string> {
  const apiKey = Deno.env.get('GROQ_API_KEY');
  if (!apiKey) throw new Error('GROQ_API_KEY no configurada.');

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
    signal: AbortSignal.timeout(3000),
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        ...historial,
        { role: 'user', content: mensaje },
      ],
      max_tokens: 512,
      temperature: 0.7,
    }),
  });

  if (!response.ok) throw new Error(`Groq error: ${response.status}`);
  const data = await response.json();
  return data.choices[0].message.content as string;
}

async function llamarGemini(
  systemPrompt: string,
  historial: MensajeHistorial[],
  mensaje: string,
): Promise<string> {
  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) throw new Error('GEMINI_API_KEY no configurada.');

  const contents = [
    ...historial.map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: mensaje }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: AbortSignal.timeout(5000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { maxOutputTokens: 512, temperature: 0.7 },
      }),
    },
  );

  if (!response.ok) throw new Error(`Gemini error: ${response.status}`);
  const data = await response.json();
  return data.candidates[0].content.parts[0].text as string;
}

// ─── Handler principal ─────────────────────────────────────────────────────

const MENSAJE_CRISIS =
  'Escucho que estás pasando por algo muy difícil. MindCare no reemplaza ayuda profesional, pero no tenés que manejarlo solo/a. Te pido que te contactes con alguien de confianza o con una línea de crisis ahora. En Perú podés llamar a la línea de salud mental del MINSA: 113. Si estás en peligro inmediato, llamá a emergencias.';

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

    const systemPrompt = SYSTEM_PROMPTS[category] ?? SYSTEM_PROMPTS['general'];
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

    // Intentar Groq primero.
    let reply: string;
    let provider: 'groq' | 'gemini';

    try {
      reply = await llamarGroq(systemPrompt, lastMessages, message);
      provider = 'groq';
    } catch (groqErr) {
      console.warn('Groq falló, intentando Gemini:', groqErr);
      reply = await llamarGemini(systemPrompt, lastMessages, message);
      provider = 'gemini';
    }

    const res: ResponseBody = {
      provider,
      reply,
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
        reply: 'Estoy teniendo dificultades técnicas. Por favor, intentá de nuevo en un momento.',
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
