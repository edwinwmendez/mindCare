// src/services/supabase.ts
// Cliente Supabase para MindCare — única instancia en toda la app.
// Las claves se cargan desde variables de entorno (EXPO_PUBLIC_*).

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '';

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '[MindCare] Supabase no configurado. Crea .env.local con EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    // Persiste la sesión en el dispositivo con AsyncStorage.
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// ─── Tipos del modelo de datos (8 entidades del PA3) ───────────────────────

// NOTA: estos tipos reflejan el esquema REAL de la BD (verificado en Supabase).
// `usuarios.id` y `perfiles.id` son el mismo UUID que `auth.users.id` (auth.uid()).
export type Usuario = {
  id: string;
  correo: string;
  fecha_registro: string;
};

export type Perfil = {
  id: string;
  nombre: string | null;
  edad: number | null;
  objetivos: string | null;
  url_avatar: string | null;
  preferencias: Record<string, unknown> | null;
  estado_hoy: string | null;
  actualizado_en: string | null;
};

export type Sesion = {
  id_sesion: string;
  id_usuario: string;
  categoria: string;
  fecha_inicio: string;
  duracion: number | null;
  calificacion: number | null;
  comentario: string | null;
};

export type Mensaje = {
  id_mensaje: string;
  id_sesion: string;
  emisor: 'usuario' | 'bot';
  contenido: string;
  fecha: string;
  safety_flag: boolean;
};

export type Evaluacion = {
  id_evaluacion: string;
  id_usuario: string;
  tipo: 'PHQ-9' | 'GAD-7';
  puntuacion: number;
  nivel_riesgo: 'Mínimo' | 'Leve' | 'Moderado' | 'Alto' | 'Severo';
  requiere_derivacion: boolean;
  fecha: string;
};

export type Actividad = {
  id_actividad: string;
  id_usuario: string;
  tipo: string;
  completada: boolean;
  fecha: string;
};

export type Derivacion = {
  id_derivacion: string;
  id_usuario: string;
  id_evaluacion: string;
  recurso: string;
  motivo: string;
  estado: string;
  fecha: string;
};

export type Notificacion = {
  id_notificacion: string;
  id_usuario: string;
  mensaje: string;
  hora_programada: string;
  frecuencia: string;
  activa: boolean;
};
