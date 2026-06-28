import { zodResolver } from '@hookform/resolvers/zod';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AuthHeader } from '@/components/auth-header';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { supabase } from '@/services/supabase';

const schema = z
  .object({
    password: z.string().min(8, { error: 'La contraseña debe tener al menos 8 caracteres.' }),
    confirmar: z.string().min(1, { error: 'Confirma tu contraseña.' }),
  })
  .refine((d) => d.password === d.confirmar, {
    error: 'Las contraseñas no coinciden.',
    path: ['confirmar'],
  });

type FormValues = z.infer<typeof schema>;

// Abre la sesión de recuperación a partir de los tokens del deep link.
// Soporta el flujo implícito (#access_token) y PKCE (?code).
async function abrirSesionDeRecuperacion(url: string): Promise<boolean> {
  const fragmento = url.includes('#') ? url.split('#')[1] : '';
  const params = new URLSearchParams(fragmento);
  const accessToken = params.get('access_token');

  if (accessToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: params.get('refresh_token') ?? '',
    });
    return !error;
  }

  const code = new URL(url).searchParams.get('code');
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    return !error;
  }

  return false;
}

export default function ResetPasswordScreen() {
  const url = Linking.useURL();
  // `recovery` es true solo tras el evento PASSWORD_RECOVERY (llegada por el enlace).
  // NO usamos `session` a secas: un usuario logueado normal no debe poder entrar aquí.
  const { recovery, updatePassword, signOut } = useAuth();
  const [parseOk, setParseOk] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  // El form se habilita SOLO si venimos del flujo de recuperación: por el deep link
  // (tokens de recuperación) o por el evento PASSWORD_RECOVERY. Valor DERIVADO para no
  // llamar setState dentro de un effect.
  const sesionLista = recovery || parseOk;

  useEffect(() => {
    if (!url) return;
    abrirSesionDeRecuperacion(url).then((ok) => {
      if (ok) setParseOk(true);
    });
  }, [url]);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { password: '', confirmar: '' },
  });

  const onSubmit = async (data: FormValues) => {
    setErrorGeneral(null);
    const { error } = await updatePassword(data.password);
    if (error) {
      setErrorGeneral(error);
      return;
    }
    setExito(true);
    // Cerramos la sesión de recuperación y volvemos al login.
    await signOut();
    setTimeout(() => router.replace('/login'), 1800);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenContainer contentStyle={styles.content}>
        <AuthHeader titulo="Nueva contraseña" subtitulo="Crea una contraseña nueva para tu cuenta." />

        <View style={styles.form}>
          {exito ? (
            <Aviso tone="success">Tu contraseña se actualizó. Te llevamos al inicio de sesión...</Aviso>
          ) : !sesionLista ? (
            <Aviso tone="error">
              Este enlace no es válido o ya expiró. Solicita uno nuevo desde &quot;¿Olvidaste tu contraseña?&quot;.
            </Aviso>
          ) : null}

          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Nueva contraseña"
                icon="lock-closed-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry
                inputProps={{
                  autoCapitalize: 'none',
                  autoComplete: 'new-password',
                  textContentType: 'newPassword',
                  placeholder: 'Mínimo 8 caracteres',
                }}
              />
            )}
          />

          <Controller
            control={control}
            name="confirmar"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Confirmar contraseña"
                icon="lock-closed-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmar?.message}
                secureTextEntry
                inputProps={{
                  autoCapitalize: 'none',
                  autoComplete: 'new-password',
                  textContentType: 'newPassword',
                  placeholder: 'Repite tu contraseña',
                }}
              />
            )}
          />

          {errorGeneral ? <Aviso tone="error">{errorGeneral}</Aviso> : null}

          <Button
            label="Guardar contraseña"
            loading={isSubmitting}
            disabled={!sesionLista || exito}
            onPress={handleSubmit(onSubmit)}
          />

          <Pressable onPress={() => router.replace('/login')} accessibilityRole="link" style={styles.backLink}>
            <ThemedText type="linkPrimary">Volver a iniciar sesión</ThemedText>
          </Pressable>
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    gap: Spacing.four,
  },
  form: {
    gap: Spacing.four,
  },
  backLink: {
    alignSelf: 'center',
  },
});
