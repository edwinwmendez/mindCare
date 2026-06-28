import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/services/supabase';

type Evaluacion = { tipo: string; puntuacion: number; nivel_riesgo: string; fecha: string };

const MAX_TIPO: Record<string, number> = { 'PHQ-9': 27, 'GAD-7': 21 };
const COLOR_NIVEL: Record<string, string> = {
  Mínimo: brandColors.riskMinimo,
  Leve: brandColors.riskLeve,
  Moderado: brandColors.riskModerado,
  Alto: brandColors.riskSevero,
  Severo: brandColors.riskSevero,
};

export default function ProgresoScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [evals, setEvals] = useState<Evaluacion[]>([]);
  const [actividades, setActividades] = useState(0);
  const [estadoHoy, setEstadoHoy] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!user) return;
    let activo = true;
    (async () => {
      const [ev, act, perf] = await Promise.all([
        supabase
          .from('evaluaciones')
          .select('tipo, puntuacion, nivel_riesgo, fecha')
          .eq('id_usuario', user.id)
          .order('fecha', { ascending: false })
          .limit(8),
        supabase
          .from('actividades')
          .select('id_actividad', { count: 'exact', head: true })
          .eq('id_usuario', user.id)
          .eq('completada', true),
        supabase.from('perfiles').select('estado_hoy').eq('id', user.id).single(),
      ]);
      if (!activo) return;
      setEvals(((ev.data ?? []) as Evaluacion[]).slice().reverse());
      setActividades(act.count ?? 0);
      setEstadoHoy(perf.data?.estado_hoy ?? null);
      setCargando(false);
    })();
    return () => {
      activo = false;
    };
  }, [user]);

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
          <ThemedText type="subtitle" style={styles.white}>
            ‹
          </ThemedText>
        </Pressable>
        <View style={styles.headerText}>
          <ThemedText type="title" style={styles.white}>
            Mi progreso
          </ThemedText>
          <ThemedText type="small" style={styles.whiteSub}>
            Tu evolución en MindCare.
          </ThemedText>
        </View>
      </View>

      {cargando ? (
        <ActivityIndicator color={theme.primary} style={styles.loader} />
      ) : (
        <>
          <View style={styles.statsRow}>
            <Card style={styles.statCard}>
              <ThemedText type="title" style={{ color: theme.primary }}>
                {evals.length}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Evaluaciones
              </ThemedText>
            </Card>
            <Card style={styles.statCard}>
              <ThemedText type="title" style={{ color: theme.primary }}>
                {actividades}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Ejercicios
              </ThemedText>
            </Card>
            <Card style={styles.statCard}>
              <ThemedText type="sectionTitle" style={{ color: theme.primary }} numberOfLines={1}>
                {estadoHoy ?? '—'}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Ánimo hoy
              </ThemedText>
            </Card>
          </View>

          <Card style={styles.chartCard}>
            <ThemedText type="sectionTitle">Tus evaluaciones</ThemedText>
            {evals.length === 0 ? (
              <ThemedText type="small" themeColor="textSecondary">
                Aún no tienes evaluaciones. Haz una en Detección para ver tu evolución.
              </ThemedText>
            ) : (
              <View style={styles.chart}>
                {evals.map((e, idx) => {
                  const max = MAX_TIPO[e.tipo] ?? 27;
                  const altura = Math.max(8, Math.round((e.puntuacion / max) * 120));
                  return (
                    <View key={idx} style={styles.barCol}>
                      <ThemedText type="caption" themeColor="textSecondary">
                        {e.puntuacion}
                      </ThemedText>
                      <View
                        style={[
                          styles.bar,
                          { height: altura, backgroundColor: COLOR_NIVEL[e.nivel_riesgo] ?? theme.primary },
                        ]}
                      />
                      <ThemedText type="caption" themeColor="textSecondary">
                        {e.tipo === 'PHQ-9' ? 'D' : 'A'}
                      </ThemedText>
                    </View>
                  );
                })}
              </View>
            )}
            <ThemedText type="caption" themeColor="textSecondary">
              D = depresión (PHQ-9) · A = ansiedad (GAD-7). Un puntaje más bajo es mejor.
            </ThemedText>
          </Card>
        </>
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  darkHeader: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.six,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  white: {
    color: '#FFFFFF',
  },
  whiteSub: {
    color: 'rgba(255,255,255,0.74)',
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
  },
  loader: {
    marginTop: Spacing.six,
  },
  statsRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    gap: Spacing.one,
  },
  chartCard: {
    gap: Spacing.three,
  },
  chart: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    minHeight: 170,
    gap: Spacing.two,
  },
  barCol: {
    alignItems: 'center',
    gap: Spacing.half,
  },
  bar: {
    width: 18,
    borderRadius: Radius.sm,
  },
});
