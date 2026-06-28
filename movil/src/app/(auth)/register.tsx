import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import { z } from 'zod';

import { AuthHeader } from '@/components/auth-header';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

const registerSchema = z
  .object({
    nombre: z.string().trim().min(2, { error: 'El nombre debe tener al menos 2 caracteres.' }),
    correo: z.email({ error: 'Ingresa un correo electrónico válido.' }),
    password: z.string().min(8, { error: 'La contraseña debe tener al menos 8 caracteres.' }),
    confirmar: z.string().min(1, { error: 'Confirma tu contraseña.' }),
  })
  .refine((data) => data.password === data.confirmar, {
    error: 'Las contraseñas no coinciden.',
    path: ['confirmar'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

function calcularFortaleza(pw: string): { nivel: 1 | 2 | 3; etiqueta: string } {
  let puntaje = 0;
  if (pw.length >= 8) puntaje++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) puntaje++;
  if (/\d/.test(pw)) puntaje++;
  if (/[^A-Za-z0-9]/.test(pw)) puntaje++;

  if (puntaje <= 1) return { nivel: 1, etiqueta: 'Débil' };
  if (puntaje <= 3) return { nivel: 2, etiqueta: 'Media' };
  return { nivel: 3, etiqueta: 'Fuerte' };
}

function IndicadorFortaleza({ password }: { password: string }) {
  const theme = useTheme();
  if (!password) return null;

  const { nivel, etiqueta } = calcularFortaleza(password);
  const color = nivel === 1 ? theme.error : nivel === 2 ? theme.warning : theme.success;

  return (
    <View style={styles.fortaleza}>
      <View style={styles.fortalezaBarras}>
        {[1, 2, 3].map((segmento) => (
          <View
            key={segmento}
            style={[
              styles.fortalezaBarra,
              { backgroundColor: segmento <= nivel ? color : theme.border },
            ]}
          />
        ))}
      </View>
      <ThemedText type="caption" style={{ color }}>
        Fortaleza de la contraseña: {etiqueta}
      </ThemedText>
      <ThemedText
        type="caption"
        themeColor={password.length >= 8 ? 'success' : 'textSecondary'}>
        {password.length >= 8 ? '✓' : '○'} Mínimo 8 caracteres
      </ThemedText>
    </View>
  );
}

export default function RegisterScreen() {
  const { signUp } = useAuth();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { nombre: '', correo: '', password: '', confirmar: '' },
  });

  const password = useWatch({ control, name: 'password' });
  const confirmar = useWatch({ control, name: 'confirmar' });

  const onSubmit = async (data: RegisterForm) => {
    setErrorGeneral(null);
    const { error } = await signUp({
      nombre: data.nombre.trim(),
      email: data.correo.trim(),
      password: data.password,
    });
    if (error) {
      setErrorGeneral(error);
      return;
    }
    setExito(true);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenContainer contentStyle={styles.content}>
        <AuthHeader
          titulo="Crear cuenta"
          subtitulo="Únete a MindCare y da el primer paso hacia tu bienestar."
        />

        <View style={styles.form}>
          {exito ? <Aviso tone="success">Cuenta creada. Revisa tu correo para confirmar.</Aviso> : null}

          <Controller
            control={control}
            name="nombre"
            render={({ field: { value, onChange, onBlur } }) => (
              <TextField
                label="Nombre completo"
                icon="person-outline"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.nombre?.message}
                inputProps={{
                  autoCapitalize: 'words',
                  autoComplete: 'name',
                  textContentType: 'name',
                  placeholder: 'Tu nombre y apellido',
                }}
              />
            )}
          />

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
                  autoComplete: 'new-password',
                  textContentType: 'newPassword',
                  placeholder: 'Mínimo 8 caracteres',
                }}
              />
            )}
          />

          <IndicadorFortaleza password={password} />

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

          {confirmar.length > 0 && password === confirmar ? (
            <ThemedText type="caption" themeColor="success">
              ✓ Las contraseñas coinciden
            </ThemedText>
          ) : null}

          {errorGeneral ? <Aviso tone="error">{errorGeneral}</Aviso> : null}

          <Button label="Registrarme" loading={isSubmitting} onPress={handleSubmit(onSubmit)} />

          <View style={styles.footer}>
            <ThemedText type="small" themeColor="textSecondary">
              ¿Ya tienes cuenta?{' '}
            </ThemedText>
            <Pressable onPress={() => router.back()} accessibilityRole="link">
              <ThemedText type="linkPrimary">Iniciar sesión</ThemedText>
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
  fortaleza: {
    gap: Spacing.one,
  },
  fortalezaBarras: {
    flexDirection: 'row',
    gap: Spacing.one,
  },
  fortalezaBarra: {
    flex: 1,
    height: 4,
    borderRadius: Radius.pill,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
});
