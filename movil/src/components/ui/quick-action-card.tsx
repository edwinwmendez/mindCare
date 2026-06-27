import { Link, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type QuickActionCardProps = {
  icon: string;
  title: string;
  subtitle: string;
  href: Href;
  accentColor: string;
};

export function QuickActionCard({ icon, title, subtitle, href, accentColor }: QuickActionCardProps) {
  const theme = useTheme();

  return (
    <Link href={href} asChild>
      <Pressable accessibilityRole="button" style={({ pressed }) => [pressed && styles.pressed]}>
        <ThemedView type="card" style={[styles.card, { borderColor: theme.border }]}>
          <View style={[styles.iconCircle, { backgroundColor: accentColor }]}>
            <ThemedText type="subtitle" selectable={false}>
              {icon}
            </ThemedText>
          </View>
          <View style={styles.textWrapper}>
            <ThemedText type="sectionTitle">{title}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {subtitle}
            </ThemedText>
          </View>
        </ThemedView>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 116,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrapper: {
    flex: 1,
    gap: Spacing.one,
  },
  pressed: {
    opacity: 0.78,
  },
});
