import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';

const likertOptions = [
  { label: 'Nunca', color: brandColors.catGeneral },
  { label: 'Algunos días', color: '#FFF2C4' },
  { label: 'Más de la mitad de los días', color: '#FFE2CB' },
  { label: 'Casi todos los días', color: '#FFDAD8' },
];

export default function DetectionScreen() {
  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <View style={styles.headerBar}>
        <View style={styles.circleButton}>
          <ThemedText type="sectionTitle" style={styles.headerIcon}>
            ‹
          </ThemedText>
        </View>
        <ThemedText type="sectionTitle" style={styles.headerTitle}>
          Cuestionario de bienestar
        </ThemedText>
        <View style={styles.circleButton}>
          <ThemedText type="smallBold" style={styles.headerIconSmall}>
            ♧
          </ThemedText>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressHeader}>
          <ThemedText type="smallBold">Pregunta 3 de 9</ThemedText>
          <View style={styles.percentPill}>
            <ThemedText type="smallBold" style={styles.percentText}>
              33%
            </ThemedText>
          </View>
        </View>
        <View style={styles.progressTrack}>
          <View style={styles.progressFill} />
        </View>
      </View>

      <Card variant="soft" style={styles.infoCard}>
        <View style={styles.infoIcon}>
          <ThemedText type="subtitle" style={styles.infoIconText}>
            ♡
          </ThemedText>
        </View>
        <View style={styles.infoTextWrapper}>
          <ThemedText type="smallBold">Tu bienestar importa</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Este cuestionario es confidencial y nos ayuda a conocerte mejor para brindarte apoyo.
          </ThemedText>
        </View>
      </Card>

      <Card style={styles.questionCard}>
        <View style={styles.questionHeader}>
          <View style={styles.questionNumber}>
            <ThemedText type="smallBold" style={styles.questionNumberText}>
              3
            </ThemedText>
          </View>
          <ThemedText type="sectionTitle" style={styles.questionText}>
            Durante las últimas 2 semanas, ¿con qué frecuencia te has sentido nervioso, ansioso o
            al límite?
          </ThemedText>
        </View>

        <View style={styles.optionsList}>
          {likertOptions.map((option) => (
            <View key={option.label} style={styles.optionRow}>
              <View style={[styles.optionIcon, { backgroundColor: option.color }]}> 
                <ThemedText type="smallBold" style={styles.optionIconText}>
                  □
                </ThemedText>
              </View>
              <ThemedText type="smallBold" style={styles.optionLabel}>
                {option.label}
              </ThemedText>
              <View style={styles.radioOuter} />
            </View>
          ))}
        </View>

        <View style={styles.warningBox}>
          <View style={styles.warningIcon}>
            <ThemedText type="smallBold" style={styles.warningIconText}>
              !
            </ThemedText>
          </View>
          <View style={styles.warningTextWrapper}>
            <ThemedText type="caption" style={styles.warningTitle}>
              Selecciona una opción para continuar
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              No puedes avanzar sin responder esta pregunta.
            </ThemedText>
          </View>
        </View>
      </Card>

      <View style={styles.navigationRow}>
        <Button label="← Anterior" variant="secondary" style={styles.navButton} />
        <Button label="Siguiente →" style={styles.navButton} />
      </View>

      <View style={styles.privacyPill}>
        <ThemedText type="caption" themeColor="textSecondary">
          🔒 Tu información está protegida y es 100% confidencial.
        </ThemedText>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    gap: Spacing.four,
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  circleButton: {
    width: 42,
    height: 42,
    borderRadius: Radius.pill,
    backgroundColor: '#EAF4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerIcon: {
    color: brandColors.primary,
    fontSize: 28,
  },
  headerIconSmall: {
    color: brandColors.primary,
  },
  headerTitle: {
    textAlign: 'center',
    flex: 1,
  },
  progressSection: {
    gap: Spacing.two,
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  percentPill: {
    backgroundColor: '#EAF4F6',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  percentText: {
    color: brandColors.primary,
  },
  progressTrack: {
    height: 8,
    borderRadius: Radius.pill,
    backgroundColor: '#E8EEF0',
    overflow: 'hidden',
  },
  progressFill: {
    width: '33%',
    height: '100%',
    backgroundColor: brandColors.primary,
    borderRadius: Radius.pill,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  infoIcon: {
    width: 62,
    height: 62,
    borderRadius: Radius.pill,
    backgroundColor: '#DDF6F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoIconText: {
    color: brandColors.primary,
  },
  infoTextWrapper: {
    flex: 1,
    gap: Spacing.one,
  },
  questionCard: {
    gap: Spacing.four,
  },
  questionHeader: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  questionNumber: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  questionNumberText: {
    color: '#FFFFFF',
  },
  questionText: {
    flex: 1,
  },
  optionsList: {
    gap: Spacing.two,
  },
  optionRow: {
    minHeight: 62,
    borderWidth: 1,
    borderColor: '#E7EEF0',
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three,
    gap: Spacing.three,
    backgroundColor: '#FFFFFF',
  },
  optionIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionIconText: {
    color: brandColors.primary,
  },
  optionLabel: {
    flex: 1,
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: 2,
    borderColor: brandColors.primary,
  },
  warningBox: {
    minHeight: 58,
    borderRadius: Radius.md,
    backgroundColor: '#FFF0F0',
    borderWidth: 1,
    borderColor: '#F3C4C1',
    padding: Spacing.three,
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
  },
  warningIcon: {
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    borderWidth: 1,
    borderColor: brandColors.error,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warningIconText: {
    color: brandColors.error,
  },
  warningTextWrapper: {
    flex: 1,
  },
  warningTitle: {
    color: brandColors.error,
    fontWeight: '700',
  },
  navigationRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  navButton: {
    flex: 1,
  },
  privacyPill: {
    alignItems: 'center',
    backgroundColor: '#EAF4F6',
    borderRadius: Radius.pill,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
});
