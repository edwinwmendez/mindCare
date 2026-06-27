import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type TextFieldPreviewProps = {
  label: string;
  value: string;
  icon: string;
  valid?: boolean;
  secure?: boolean;
};

export function TextFieldPreview({ label, value, icon, valid = true, secure = false }: TextFieldPreviewProps) {
  const theme = useTheme();

  return (
    <View style={styles.wrapper}>
      <ThemedText type="caption">{label}</ThemedText>
      <View style={[styles.field, { borderColor: valid ? theme.accent : theme.error }]}> 
        <ThemedText type="small" themeColor="textSecondary" style={styles.icon}>
          {icon}
        </ThemedText>
        <ThemedText type="small" style={styles.value} numberOfLines={1}>
          {secure ? '••••••••' : value}
        </ThemedText>
        <ThemedText type="smallBold" style={{ color: valid ? theme.success : theme.error }}>
          {valid ? '✓' : '!'}
        </ThemedText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.one,
  },
  field: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    backgroundColor: '#FFFFFF',
  },
  icon: {
    width: 20,
    textAlign: 'center',
  },
  value: {
    flex: 1,
  },
});
