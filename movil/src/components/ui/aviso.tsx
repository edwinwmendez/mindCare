import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type AvisoProps = {
  tone: 'error' | 'success' | 'info';
  children: string;
};

/**
 * Mensaje inline para formularios (error, éxito o info). Reemplaza el uso de
 * Alert.alert para mantener todo el feedback dentro de la pantalla.
 */
export function Aviso({ tone, children }: AvisoProps) {
  const theme = useTheme();
  const color = tone === 'error' ? theme.error : tone === 'info' ? theme.primary : theme.success;

  return (
    <View style={[styles.box, { backgroundColor: `${color}14`, borderColor: color }]}>
      <ThemedText type="small" style={{ color }}>
        {children}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
  },
});
