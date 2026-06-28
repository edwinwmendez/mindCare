import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { Categoria, CATEGORIAS } from '@/services/llm';
import { supabase } from '@/services/supabase';

type ItemCategoria = {
  key: Categoria;
  descripcion: string;
  icono: string;
};

const CATEGORIA_ITEMS: ItemCategoria[] = [
  { key: 'estres', descripcion: 'Cuando la presión del día a día te sobrepasa.', icono: '🧠' },
  { key: 'ansiedad', descripcion: 'Preocupaciones constantes, miedo o inquietud.', icono: '☁' },
  { key: 'tristeza', descripcion: 'Sensación de vacío, desánimo o falta de motivación.', icono: '🌧' },
  { key: 'relaciones', descripcion: 'Dificultades en tus vínculos o problemas de comunicación.', icono: '👥' },
  { key: 'autoestima', descripcion: 'Cuidar tu amor propio y confianza personal.', icono: '♡' },
  { key: 'general', descripcion: 'No estoy seguro/a. Empezaré con un tema general.', icono: '💬' },
];

export default function ChatCategoriaScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [seleccion, setSeleccion] = useState<Categoria>('general');
  const [iniciando, setIniciando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const iniciar = async () => {
    if (!user) return;
    setError(null);
    setIniciando(true);
    const { data, error: dbError } = await supabase
      .from('sesiones')
      .insert({ id_usuario: user.id, categoria: seleccion })
      .select('id_sesion')
      .single();
    setIniciando(false);
    if (dbError || !data) {
      setError('No pudimos iniciar la sesión de chat. Intenta de nuevo en un momento.');
      return;
    }
    router.push({
      pathname: '/conversacion',
      params: { sesion: data.id_sesion, categoria: seleccion },
    } as unknown as Href);
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.header}>
        <MindCareLogo light tagline />
      </View>

      <View style={styles.intro}>
        <ThemedText type="title" style={styles.title}>
          ¿Sobre qué quieres hablar?
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Elige el tema que mejor describe lo que necesitas hoy.
        </ThemedText>
      </View>

      <View style={styles.lista}>
        {CATEGORIA_ITEMS.map((item) => {
          const activo = seleccion === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setSeleccion(item.key)}
              accessibilityRole="radio"
              accessibilityState={{ selected: activo }}
              accessibilityLabel={CATEGORIAS[item.key].label}
              style={[
                styles.card,
                { borderColor: activo ? theme.primary : theme.border, backgroundColor: theme.card },
              ]}>
              <View style={[styles.icono, { backgroundColor: CATEGORIAS[item.key].color }]}>
                <ThemedText type="sectionTitle" style={styles.iconoText}>
                  {item.icono}
                </ThemedText>
              </View>
              <View style={styles.cardTexto}>
                <ThemedText type="smallBold">
                  {CATEGORIAS[item.key].label}
                  {item.key === 'general' ? ' (por defecto)' : ''}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {item.descripcion}
                </ThemedText>
              </View>
              <View style={[styles.radio, { borderColor: activo ? theme.primary : theme.border }]}>
                {activo ? <View style={[styles.radioDot, { backgroundColor: theme.primary }]} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      <Aviso tone="info">
        Si no eliges una categoría, continuaremos con la opción General por defecto.
      </Aviso>

      {error ? <Aviso tone="error">{error}</Aviso> : null}

      <Button label="Iniciar sesión de chat" loading={iniciando} onPress={iniciar} />

      <Pressable onPress={() => router.push('/chat-prueba')} accessibilityRole="link" style={styles.testLink}>
        <ThemedText type="caption" themeColor="textSecondary">
          Probar el motor de IA (dev)
        </ThemedText>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  header: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingVertical: Spacing.six,
    alignItems: 'center',
  },
  intro: {
    gap: Spacing.one,
  },
  title: {
    color: brandColors.textPrimary,
  },
  lista: {
    gap: Spacing.three,
  },
  card: {
    minHeight: 76,
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  icono: {
    width: 48,
    height: 48,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoText: {
    color: brandColors.primary,
  },
  cardTexto: {
    flex: 1,
    gap: Spacing.half,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
  },
  testLink: {
    alignSelf: 'center',
  },
});
