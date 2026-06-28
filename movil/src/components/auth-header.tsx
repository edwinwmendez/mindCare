import { StyleSheet, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { brandColors, Radius, Spacing } from '@/constants/theme';

type AuthHeaderProps = {
  titulo: string;
  subtitulo: string;
  tagline?: boolean;
};

/**
 * Header oscuro compartido por las pantallas de auth. Sigue el mismo patrón
 * visual (brandDark + logo) que el resto de la app (ver perfil/inicio).
 */
export function AuthHeader({ titulo, subtitulo, tagline = false }: AuthHeaderProps) {
  return (
    <View style={styles.header}>
      <MindCareLogo light tagline={tagline} />
      <ThemedText type="subtitle" style={styles.title}>
        {titulo}
      </ThemedText>
      <ThemedText type="small" style={styles.subtitle}>
        {subtitulo}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  // Texto sobre fondo oscuro: blanco fijo, igual que inicio/perfil.
  title: {
    color: '#FFFFFF',
    marginTop: Spacing.two,
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.74)',
    textAlign: 'center',
  },
});
