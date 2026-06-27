import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type StatusChipProps = {
  label: string;
  tone?: 'success' | 'primary' | 'neutral' | 'warning' | 'error';
};

export function StatusChip({ label, tone = 'neutral' }: StatusChipProps) {
  const theme = useTheme();
  const colorByTone = {
    success: theme.success,
    primary: theme.primary,
    neutral: theme.textSecondary,
    warning: theme.warning,
    error: theme.error,
  } as const;
  const color = colorByTone[tone];

  return (
    <View style={[styles.chip, { backgroundColor: `${color}20` }]}>
      <View style={[styles.dot, { backgroundColor: color }]} />
      <ThemedText type="caption" style={{ color }}>
        {label}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: Radius.pill,
  },
});
