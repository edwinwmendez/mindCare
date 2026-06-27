import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { brandColors, Radius, Spacing } from '@/constants/theme';

type MindCareLogoProps = {
  compact?: boolean;
  light?: boolean;
  tagline?: boolean;
  markOnly?: boolean;
};

export function MindCareLogo({
  compact = false,
  light = false,
  tagline = false,
  markOnly = false,
}: MindCareLogoProps) {
  return (
    <View style={[styles.wrapper, compact && styles.compactWrapper]}>
      <View style={[styles.mark, compact && styles.compactMark]}>
        <View style={styles.leafLeft} />
        <View style={styles.leafRight} />
        <View style={styles.heartDot} />
      </View>
      {!markOnly && (
        <View style={styles.textWrapper}>
          <ThemedText
            type={compact ? 'sectionTitle' : 'title'}
            style={[styles.logoText, light && styles.lightText]}>
            MindCare
          </ThemedText>
          {tagline && (
            <ThemedText type="caption" style={[styles.tagline, light && styles.lightTagline]}>
              Tu bienestar, nuestra prioridad
            </ThemedText>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  compactWrapper: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  mark: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(47, 182, 168, 0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  compactMark: {
    width: 40,
    height: 40,
  },
  leafLeft: {
    position: 'absolute',
    width: 15,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.accent,
    transform: [{ rotate: '-35deg' }, { translateX: -4 }],
  },
  leafRight: {
    position: 'absolute',
    width: 15,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.primary,
    transform: [{ rotate: '35deg' }, { translateX: 4 }],
  },
  heartDot: {
    position: 'absolute',
    bottom: 8,
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: '#FFFFFF',
  },
  textWrapper: {
    alignItems: 'center',
  },
  logoText: {
    color: brandColors.accent,
  },
  lightText: {
    color: '#FFFFFF',
  },
  tagline: {
    color: 'rgba(255,255,255,0.72)',
  },
  lightTagline: {
    color: 'rgba(255,255,255,0.72)',
  },
});
