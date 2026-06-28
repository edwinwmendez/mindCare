import type { Session, User } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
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
  if (normalizado.includes('different from the old')) {
    return 'La nueva contraseña debe ser distinta a la anterior.';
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
 * Extrae la sesión del enlace de retorno del navegador (OAuth). Soporta tanto
 * el flujo PKCE (?code=...) como el implícito (#access_token=...).
 */
async function establecerSesionDesdeUrl(returnedUrl: string): Promise<AuthResult> {
  const code = new URL(returnedUrl).searchParams.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return { error: error ? traducirErrorAuth(error.message) : null };
  }

  const fragmento = returnedUrl.includes('#') ? returnedUrl.split('#')[1] : '';
  const params = new URLSearchParams(fragmento);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token') ?? '';

  if (accessToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    return { error: error ? traducirErrorAuth(error.message) : null };
  }

  return { error: 'No se pudo completar el acceso con Google.' };
}

/**
 * Hook de autenticación de MindCare. Centraliza la sesión de Supabase Auth
 * y expone las acciones de auth. Reacciona a cambios de sesión vía
 * onAuthStateChange para mantener `session` siempre actualizada.
 */
export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  // `recovery` es true mientras el usuario llega por el enlace de recuperación
  // de contraseña (evento PASSWORD_RECOVERY) y aún no fijó la nueva.
  const [recovery, setRecovery] = useState(false);

  useEffect(() => {
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return;
      setSession(data.session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento, nuevaSesion) => {
      setSession(nuevaSesion);
      setLoading(false);
      if (evento === 'PASSWORD_RECOVERY') setRecovery(true);
      if (evento === 'SIGNED_OUT') setRecovery(false);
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
      // El nombre viaja como metadata para que el trigger handle_new_perfil
      // lo use al crear la fila en PERFILES (raw_user_meta_data->>'nombre').
      options: { data: { nombre } },
    });
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<AuthResult> => {
    try {
      const redirectTo = Linking.createURL('/');
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo, skipBrowserRedirect: true },
      });
      if (error) return { error: traducirErrorAuth(error.message) };
      if (!data?.url) return { error: 'No se pudo iniciar el acceso con Google.' };

      const resultado = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
      // El usuario cerró el navegador sin completar: no es un error que mostrar.
      if (resultado.type !== 'success' || !resultado.url) return { error: null };

      return establecerSesionDesdeUrl(resultado.url);
    } catch (err) {
      return { error: traducirErrorAuth(String(err)) };
    }
  }, []);

  const resetPassword = useCallback(async (email: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: Linking.createURL('/reset-password'),
    });
    return { error: error ? traducirErrorAuth(error.message) : null };
  }, []);

  const updatePassword = useCallback(async (password: string): Promise<AuthResult> => {
    const { error } = await supabase.auth.updateUser({ password });
    if (!error) setRecovery(false);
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
    recovery,
    signIn,
    signUp,
    signInWithGoogle,
    signOut,
    resetPassword,
    updatePassword,
  };
}
