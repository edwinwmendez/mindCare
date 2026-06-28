// src/services/llm.ts
// Capa de abstracción LLM para MindCare.
// Proveedor primario: Groq. Respaldo: Gemini.
// Las llamadas al LLM NO se hacen desde el cliente — van a través de la
// Supabase Edge Function "chat" para no exponer la API key en la app.

import { FunctionsFetchError, FunctionsHttpError, FunctionsRelayError } from '@supabase/supabase-js';

import { supabase } from './supabase';

// ─── Tipos ─────────────────────────────────────────────────────────────────

export type Categoria =
  | 'estres'
  | 'ansiedad'
  | 'tristeza'
  | 'relaciones'
  | 'autoestima'
  | 'general';

export type MensajeHistorial = {
  role: 'user' | 'assistant';
  content: string;
};

export type RespuestaLLM = {
  provider: 'groq' | 'gemini' | 'fallback';
  model?: string;
  reply: string;
  latencyMs: number;
  safetyFlag: boolean;
  error?: string;
};

function esResponse(value: unknown): value is Response {
  return (
    typeof value === 'object' &&
    value !== null &&
    'status' in value &&
    'statusText' in value &&
    'text' in value
  );
}

async function leerRespuestaError(response: Response): Promise<string> {
  try {
    const body = await response.clone().text();
    return body.trim();
  } catch {
    return '';
  }
}

async function describirErrorFuncion(error: unknown): Promise<string> {
  if (error instanceof FunctionsHttpError) {
    const response = error.context;

    if (esResponse(response)) {
      const body = await leerRespuestaError(response);
      const detalle = body ? ` — ${body}` : '';
      return `Edge Function HTTP ${response.status} ${response.statusText}${detalle}`;
    }

    return `Edge Function HTTP error: ${error.message}`;
  }

  if (error instanceof FunctionsRelayError) {
    return `Supabase Relay no pudo procesar la función: ${error.message}`;
  }

  if (error instanceof FunctionsFetchError) {
    return `No se pudo conectar con la Edge Function: ${error.message}`;
  }

  if (error instanceof Error) {
    return `${error.name}: ${error.message}`;
  }

  return String(error);
}

// ─── Función principal ─────────────────────────────────────────────────────

/**
 * Envía un mensaje al chatbot terapéutico de MindCare.
 * Llama a la Edge Function "chat" que maneja el LLM server-side.
 *
 * @param sessionId   UUID de la sesión activa.
 * @param category    Categoría de apoyo seleccionada por el usuario.
 * @param message     Mensaje del usuario.
 * @param lastMessages Historial reciente (últimos 10 mensajes).
 */
export async function enviarMensaje(
  sessionId: string,
  category: Categoria,
  message: string,
  lastMessages: MensajeHistorial[] = [],
): Promise<RespuestaLLM> {
  const start = Date.now();

  try {
    const { data, error } = await supabase.functions.invoke<RespuestaLLM>('chat', {
      body: { sessionId, category, message, lastMessages },
    });

    if (error) throw new Error(await describirErrorFuncion(error));
    if (!data) throw new Error('Respuesta vacía de la Edge Function.');

    return {
      ...data,
      latencyMs: Date.now() - start,
    };
  } catch (err) {
    const detalle = await describirErrorFuncion(err);

    console.error('[LLM] Error al invocar la Edge Function:', detalle, err);

    // Respuesta de fallback UX — no pierde el historial, muestra aviso amable.
    return {
      provider: 'fallback',
      reply:
        'En este momento estoy teniendo dificultades para responder. Por favor, intenta de nuevo en un momento. Estoy aquí para ayudarte.',
      latencyMs: Date.now() - start,
      safetyFlag: false,
      error: detalle,
    };
  }
}

// ─── Constantes de categorías ───────────────────────────────────────────────

export const CATEGORIAS: Record<Categoria, { label: string; color: string }> = {
  estres: { label: 'Estrés', color: '#9FE0CF' },
  ansiedad: { label: 'Ansiedad', color: '#C9B8F0' },
  tristeza: { label: 'Tristeza', color: '#A9C8F0' },
  relaciones: { label: 'Relaciones', color: '#F6C9A0' },
  autoestima: { label: 'Autoestima', color: '#F4B8C4' },
  general: { label: 'General', color: '#BBE3E0' },
};
