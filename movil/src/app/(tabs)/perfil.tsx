import { StyleSheet, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { StatusChip } from '@/components/ui/status-chip';
import { TextFieldPreview } from '@/components/ui/text-field-preview';
import { brandColors, Radius, Spacing } from '@/constants/theme';

export default function ProfileScreen() {
  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <View style={styles.darkHeader}>
        <MindCareLogo light tagline />
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Mi perfil
        </ThemedText>
        <ThemedText type="small" style={styles.headerSubtitle}>
          Tus datos ayudan a personalizar la experiencia de bienestar.
        </ThemedText>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <ThemedText type="subtitle" style={styles.avatarText}>
              EM
            </ThemedText>
          </View>
          <View style={styles.profileTextWrapper}>
            <ThemedText type="sectionTitle">Edwin Méndez</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Estudiante universitario
            </ThemedText>
            <StatusChip label="Perfil protegido" tone="primary" />
          </View>
        </View>

        <View style={styles.fieldsWrapper}>
          <TextFieldPreview label="Nombre completo" value="Edwin Wilson Méndez" icon="👤" />
          <TextFieldPreview label="Correo electrónico" value="edwin@correo.com" icon="✉" />
          <TextFieldPreview label="Objetivo de bienestar" value="Reducir estrés académico" icon="♡" />
        </View>
      </Card>

      <Card variant="soft">
        <ThemedText type="sectionTitle">Privacidad y seguridad</ThemedText>
        <View style={styles.securityList}>
          <ThemedText type="small" themeColor="textSecondary">
            ✓ Tus datos se consultan solo bajo sesión autenticada.
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            ✓ Las políticas RLS evitarán acceso cruzado entre usuarios.
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            ✓ MindCare no reemplaza atención profesional.
          </ThemedText>
        </View>
        <Button label="Editar perfil" disabled />
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    gap: Spacing.four,
  },
  darkHeader: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerTitle: {
    color: '#FFFFFF',
    marginTop: Spacing.two,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.74)',
    textAlign: 'center',
  },
  profileCard: {
    gap: Spacing.four,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: Radius.pill,
    backgroundColor: '#DDF6F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: brandColors.primary,
  },
  profileTextWrapper: {
    flex: 1,
    gap: Spacing.one,
  },
  fieldsWrapper: {
    gap: Spacing.three,
  },
  securityList: {
    gap: Spacing.two,
  },
});
