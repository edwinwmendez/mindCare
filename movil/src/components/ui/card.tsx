import { type PropsWithChildren } from 'react';
import { StyleSheet, type ViewStyle } from 'react-native';

import { ThemedView } from '@/components/themed-view';
import { Radius, Shadows, Spacing } from '@/constants/theme';

type CardProps = PropsWithChildren<{
  variant?: 'default' | 'soft';
  style?: ViewStyle | ViewStyle[];
}>;

export function Card({ children, variant = 'default', style }: CardProps) {
  return (
    <ThemedView
      type={variant === 'soft' ? 'backgroundElement' : 'card'}
      style={[styles.card, variant === 'default' && styles.elevated, style]}>
      {children}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  elevated: {
    ...Shadows.card,
  },
});
