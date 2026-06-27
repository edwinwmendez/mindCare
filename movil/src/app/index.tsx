import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { QuickActionCard } from '@/components/ui/quick-action-card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { StatusChip } from '@/components/ui/status-chip';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { supabase } from '@/services/supabase';

const quickActions = [
  {
    icon: '☁',
    title: 'Chat de apoyo',
    subtitle: 'Conversá con MindCare Asistente.',
    href: '/chat' as const,
    accentColor: brandColors.catGeneral,
  },
  {
    icon: '✓',
    title: 'Detección',
    subtitle: 'Cuestionarios PHQ-9 y GAD-7.',
    href: '/deteccion' as const,
    accentColor: brandColors.catAnsiedad,
  },
  {
    icon: '◌',
    title: 'Mi perfil',
    subtitle: 'Datos, privacidad y preferencias.',
    href: '/perfil' as const,
    accentColor: brandColors.catEstres,
  },
];

export default function HomeScreen() {
  const [dbStatus, setDbStatus] = useState<'verificando' | 'conectado' | 'error'>('verificando');

  // TEST TEMPORAL — borrar cuando auth esté implementado (Sprint 1)
  useEffect(() => {
    supabase
      .from('usuarios')
      .select('count', { count: 'exact', head: true })
      .then(({ error }) => {
        if (error) {
          console.error('[MindCare] Supabase ERROR:', error.message);
          setDbStatus('error');
        } else {
          console.log('[MindCare] Supabase OK — conexión verificada');
          setDbStatus('conectado');
        }
      });
  }, []);

  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <View style={styles.heroShell}>
        <View style={styles.heroHeader}>
          <MindCareLogo compact light />
          <StatusChip
            label={dbStatus === 'conectado' ? 'BD conectada' : dbStatus === 'error' ? 'BD error' : 'Verificando…'}
            tone={dbStatus === 'conectado' ? 'success' : dbStatus === 'error' ? 'error' : 'neutral'}
          />
        </View>
        <View style={styles.heroContent}>
          <ThemedText type="title" style={styles.heroTitle}>
            Hola, Edwin
          </ThemedText>
          <ThemedText style={styles.heroSubtitle}>
            ¿Cómo te sentís hoy? Tu bienestar importa y podés empezar por un paso pequeño.
          </ThemedText>
          <View style={styles.moodRow}>
            {['Muy bajo', 'Bajo', 'Normal', 'Bien', 'Excelente'].map((mood, index) => (
              <View key={mood} style={[styles.moodPill, index === 2 && styles.moodPillActive]}>
                <ThemedText
                  type="caption"
                  style={index === 2 ? styles.moodTextActive : styles.moodText}>
                  {mood}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      </View>

      <Card style={styles.recommendationCard}>
        <View style={styles.cardRowHeader}>
          <View style={styles.softIcon}>
            <ThemedText type="sectionTitle" style={styles.softIconText}>
              ♡
            </ThemedText>
          </View>
          <View style={styles.cardHeaderText}>
            <ThemedText type="sectionTitle">Recomendación de hoy</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Tomate 3 minutos para registrar cómo estás antes de continuar.
            </ThemedText>
          </View>
        </View>
        <Button label="Iniciar detección" onPress={() => router.push('/deteccion')} />
      </Card>

      <View style={styles.sectionHeader}>
        <ThemedText type="sectionTitle">Accesos rápidos</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          Flujo visual alineado a los mockups del PA3
        </ThemedText>
      </View>

      <View style={styles.actionGrid}>
        {quickActions.map((action) => (
          <QuickActionCard key={action.title} {...action} />
        ))}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    gap: Spacing.four,
  },
  heroShell: {
    borderRadius: Radius.xl,
    overflow: 'hidden',
    backgroundColor: brandColors.brandDark,
  },
  heroHeader: {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroContent: {
    padding: Spacing.four,
    gap: Spacing.three,
  },
  heroTitle: {
    color: '#FFFFFF',
  },
  heroSubtitle: {
    color: 'rgba(255,255,255,0.78)',
  },
  moodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  moodPill: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  moodPillActive: {
    backgroundColor: brandColors.accent,
    borderColor: brandColors.accent,
  },
  moodText: {
    color: 'rgba(255,255,255,0.78)',
  },
  moodTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  recommendationCard: {
    gap: Spacing.four,
  },
  cardRowHeader: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'center',
  },
  cardHeaderText: {
    flex: 1,
    gap: Spacing.one,
  },
  softIcon: {
    width: 54,
    height: 54,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.catGeneral,
    alignItems: 'center',
    justifyContent: 'center',
  },
  softIconText: {
    color: brandColors.primary,
  },
  sectionHeader: {
    gap: Spacing.one,
  },
  actionGrid: {
    gap: Spacing.three,
  },
});
