import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { EJERCICIOS } from '@/utils/ejercicios';

export default function EjerciciosScreen() {
  const theme = useTheme();

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
          <ThemedText type="subtitle" style={styles.headerBack}>
            ‹
          </ThemedText>
        </Pressable>
        <View style={styles.headerText}>
          <ThemedText type="title" style={styles.headerTitle}>
            Ejercicios guiados
          </ThemedText>
          <ThemedText type="small" style={styles.headerSubtitle}>
            Técnicas para ayudarte a relajarte y encontrar equilibrio.
          </ThemedText>
        </View>
      </View>

      <ThemedText type="sectionTitle">Elige una técnica</ThemedText>

      {EJERCICIOS.map((ej) => (
        <Pressable
          key={ej.id}
          onPress={() => router.push({ pathname: '/ejercicio', params: { id: ej.id } } as unknown as Href)}
          accessibilityRole="button"
          accessibilityLabel={ej.nombre}
          style={[styles.card, { borderColor: theme.border, backgroundColor: theme.card }]}>
          <View style={[styles.icono, { backgroundColor: ej.color }]}>
            <ThemedText type="subtitle">{ej.icono}</ThemedText>
          </View>
          <View style={styles.cardText}>
            <ThemedText type="smallBold">{ej.nombre}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {ej.descripcion}
            </ThemedText>
            <ThemedText type="caption" themeColor="primary">
              {ej.duracionMin} min · Nivel {ej.nivel}
            </ThemedText>
          </View>
          <ThemedText type="subtitle" style={{ color: theme.primary }}>
            ›
          </ThemedText>
        </Pressable>
      ))}

      <Aviso tone="info">
        Dedica unos minutos al día para cuidar tu mente y tu cuerpo. Pequeños pasos, grandes cambios.
      </Aviso>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  darkHeader: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  headerBack: {
    color: '#FFFFFF',
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.74)',
  },
  card: {
    minHeight: 92,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  icono: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardText: {
    flex: 1,
    gap: Spacing.half,
  },
});
