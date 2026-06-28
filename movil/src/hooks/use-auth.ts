import type { Session, User } from '@supabase/supabase-js';
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/services/supabase';

export type AuthResult = { error: string | null };

type SignUpParams = {
  nombre: string;
  email: string;
  password: string;
};

/**
 * Traduce los mensajes de error de Supabase Auth (en inglés) a textos
 * en español neutro, con un tono claro y legible para el usuario.
 */
function traducirErrorAuth(mensaje: string): string {
  const normalizado = mensaje.toLowerCase();

  if (normalizado.includes('invalid login credentials')) {
    return 'El correo o la contraseña son incorrectos.';
  }
  if (normalizado.includes('email not confirmed')) {
    return 'Todavía no confirmaste tu correo. Revisa tu bandeja de entrada y el spam.';
  }
  if (normalizado.includes('user already registered') || normalizado.includes('already been registered')) {
    return 'Este correo ya está registrado. Intenta iniciar sesión.';
  }
  if (normalizado.includes('password should be at least')) {
    return 'La contraseña es demasiado corta.';
  }
  if (normalizado.includes('unable to validate email address') || normalizado.includes('invalid email')) {
    return 'El correo no tiene un formato válido.';
  }
  if (normalizado.includes('rate limit') || normalizado.includes('for security purposes')) {
    return 'Hiciste demasiados intentos. Espera unos minutos e intenta de nuevo.';
  }
  if (normalizado.includes('network') || normalizado.includes('failed to fetch')) {
    return 'No pudimos conectar. Revisa tu conexión a internet e intenta de nuevo.';
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo en unos momentos.';
}

/**
 * Hook de autenticación de MindCare. Centraliza la sesión de Supabase Auth
 * y expone las acciones de auth. Reacciona a cambios de sesión vía
 * onAuthStateChange para mantener `session` siempre actualizada.
 */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return;
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_evento, nuevaSesion) => {
      setSession(nuevaSesion);
      setLoading(false);
    });

    return () => {
      activo = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  const signUp = useCallback(async ({ nombre, email, password }: SignUpParams): Promise<AuthResult> => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      // El nombre viaja como metadata para que el trigger de la BD lo use al
      // crear la fila en PERFILES. Si el trigger no lo lee, queda disponible
      // en raw_user_meta_data para vincularlo luego.
      options: { data: { nombre } },
    });
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  const signOut = useCallback(async (): Promise<AuthResult> => {
    const { error } = await supabase.auth.signOut();
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  return {
    session,
    user: (session?.user ?? null) as User | null,
    loading,
    signIn,
    signUp,
    signOut,
    resetPassword,
  };
}
