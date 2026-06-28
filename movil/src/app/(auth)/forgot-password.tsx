import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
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

const forgotSchema = z.object({
  correo: z.email({ error: 'Ingresa un correo electrónico válido.' }),
});

type ForgotForm = z.infer<typeof forgotSchema>;

export default function ForgotPasswordScreen() {
  const { resetPassword } = useAuth();
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotForm>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { correo: '' },
  });

  const onSubmit = async (data: ForgotForm) => {
    setErrorGeneral(null);
    const { error } = await resetPassword(data.correo.trim());
    if (error) {
      setErrorGeneral(error);
      return;
    }
    setEnviado(true);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScreenContainer contentStyle={styles.content}>
        <AuthHeader
          titulo="Recuperar contraseña"
          subtitulo="Ingresa el correo de tu cuenta y te enviaremos un enlace para crear una nueva contraseña."
        />

        <View style={styles.form}>
          {enviado ? (
            <Aviso tone="success">
              Te enviamos un enlace válido por 24 horas. Revisa tu bandeja de entrada y spam.
            </Aviso>
          ) : null}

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

          {errorGeneral ? <Aviso tone="error">{errorGeneral}</Aviso> : null}

          <Button label="Enviar enlace" loading={isSubmitting} onPress={handleSubmit(onSubmit)} />

          <Pressable onPress={() => router.back()} accessibilityRole="link" style={styles.backLink}>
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
