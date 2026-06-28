import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AuthHeader } from '@/components/auth-header';
import { GoogleLogo } from '@/components/google-logo';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

const loginSchema = z.object({
  correo: z.email({ error: 'Ingresa un correo electrónico válido.' }),
  password: z.string().min(1, { error: 'Ingresa tu contraseña.' }),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn, signInWithGoogle } = useAuth();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { correo: '', password: '' },
  });

  const onSubmit = async (data: LoginForm) => {
    setErrorGeneral(null);
    const { error } = await signIn(data.correo.trim(), data.password);
    // En caso de éxito, el guard de _layout redirige solo a las tabs.
    if (error) setErrorGeneral(error);
  };

  const onGoogle = async () => {
    setErrorGeneral(null);
    setGoogleLoading(true);
    const { error } = await signInWithGoogle();
    setGoogleLoading(false);
    if (error) setErrorGeneral(error);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenContainer contentStyle={styles.content}>
        <AuthHeader
          titulo="Iniciar sesión"
          subtitulo="Nos alegra verte de nuevo."
          tagline
        />

        <View style={styles.form}>
          {errorGeneral ? <Aviso tone="error">{errorGeneral}</Aviso> : null}

          <Controller
            control={control}
            name="correo"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Correo electrónico"
                icon="mail-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.correo?.message}
                inputProps={{
                  keyboardType: 'email-address',
                  autoCapitalize: 'none',
                  autoComplete: 'email',
                  textContentType: 'emailAddress',
                  placeholder: 'tucorreo@ejemplo.com',
                }}
              />
            )}
          />

          <Controller
            control={control}
            name="password"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Contraseña"
                icon="lock-closed-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.password?.message}
                secureTextEntry
                inputProps={{
                  autoCapitalize: 'none',
                  autoComplete: 'password',
                  textContentType: 'password',
                  placeholder: 'Tu contraseña',
                }}
              />
            )}
          />

          <Pressable
            onPress={() => router.push('/forgot-password')}
            accessibilityRole="link"
            style={styles.forgotLink}>
            <ThemedText type="linkPrimary">¿Olvidaste tu contraseña?</ThemedText>
          </Pressable>

          <Button label="Ingresar" loading={isSubmitting} onPress={handleSubmit(onSubmit)} />

          <View style={styles.separator}>
            <View style={[styles.line, { backgroundColor: theme.border }]} />
            <ThemedText type="caption" themeColor="textSecondary">
              o continúa con
            </ThemedText>
            <View style={[styles.line, { backgroundColor: theme.border }]} />
          </View>

          <Button
            variant="secondary"
            label="Continuar con Google"
            loading={googleLoading}
            onPress={onGoogle}
            icon={<GoogleLogo size={18} />}
          />

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary">
              ¿No tienes cuenta?{' '}
            </ThemedText>
            <Pressable onPress={() => router.push('/register')} accessibilityRole="link">
              <ThemedText type="linkPrimary">Crear cuenta</ThemedText>
            </Pressable>
          </View>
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
  forgotLink: {
    alignSelf: 'flex-end',
  },
  separator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  line: {
    flex: 1,
    height: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});
