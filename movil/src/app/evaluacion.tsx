import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ResultadoEvaluacion } from '@/components/resultado-evaluacion';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { type Derivacion, type Evaluacion, supabase } from '@/services/supabase';

type DetalleEvaluacion = {
  evaluacion: Evaluacion;
  derivacion: Derivacion | null;
};

function normalizarParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default function EvaluacionScreen() {
  const theme = useTheme();
  const { user, loading: authLoading } = useAuth();
  const params = useLocalSearchParams<{ evaluacionId?: string | string[] }>();
  const evaluacionId = normalizarParam(params.evaluacionId);
  const [detalle, setDetalle] = useState<DetalleEvaluacion | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;
    let activo = true;

    (async () => {
      if (!user || !evaluacionId) {
        if (activo) {
          setError('No encontramos la evaluación solicitada.');
          setCargando(false);
        }
        return;
      }

      setCargando(true);
      setError(null);
      setDetalle(null);

      const { data, error: errorEvaluacion } = await supabase
        .from('evaluaciones')
        .select('id_evaluacion, id_usuario, tipo, puntuacion, nivel_riesgo, requiere_derivacion, fecha')
        .eq('id_evaluacion', evaluacionId)
        .eq('id_usuario', user.id)
        .single();

      if (!activo) return;

      if (errorEvaluacion || !data) {
        setDetalle(null);
        setError('No pudimos cargar el resultado de esta evaluación.');
        setCargando(false);
        return;
      }

      const { data: derivacion } = await supabase
        .from('derivaciones')
        .select('id_derivacion, id_usuario, id_evaluacion, recurso, motivo, estado, fecha')
        .eq('id_evaluacion', evaluacionId)
        .eq('id_usuario', user.id)
        .order('fecha', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!activo) return;
      setDetalle({ evaluacion: data as Evaluacion, derivacion: (derivacion as Derivacion | null) ?? null });
      setCargando(false);
    })();

    return () => {
      activo = false;
    };
  }, [authLoading, evaluacionId, user]);

  const evaluacion = detalle?.evaluacion ?? null;

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
          <ThemedText type="subtitle" style={styles.headerWhite}>
            ‹
          </ThemedText>
        </Pressable>
        <View style={styles.headerText}>
          <ThemedText type="title" style={styles.headerWhite}>
            Resultado de evaluación
          </ThemedText>
          <ThemedText type="small" style={styles.headerSub}>
            Revisa el puntaje guardado y las recomendaciones.
          </ThemedText>
        </View>
      </View>

      {cargando ? <ActivityIndicator color={theme.primary} style={styles.loader} /> : null}
      {error ? <Aviso tone="error">{error}</Aviso> : null}

      {evaluacion ? (
        <>
          <Card variant="soft" style={styles.metaCard}>
            <ThemedText type="smallBold">
              {evaluacion.tipo} · {evaluacion.tipo === 'PHQ-9' ? 'Depresión' : 'Ansiedad'}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {new Date(evaluacion.fecha).toLocaleString('es-PE', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })}
            </ThemedText>
          </Card>

          <ResultadoEvaluacion
            tipo={evaluacion.tipo}
            puntuacion={evaluacion.puntuacion}
            nivel={evaluacion.nivel_riesgo}
            requiereDerivar={evaluacion.requiere_derivacion}
            recurso={detalle?.derivacion?.recurso ?? null}
          />

          <Aviso tone="info">
            El historial guarda el puntaje y el nivel de riesgo. Las respuestas individuales no se guardan en
            esta versión.
          </Aviso>

          <Button label="Hacer nueva evaluación" onPress={() => router.push('/deteccion')} />
          <Button variant="secondary" label="Volver al historial" onPress={() => router.back()} />
        </>
      ) : null}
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
  headerWhite: {
    color: '#FFFFFF',
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
  },
  headerSub: {
    color: 'rgba(255,255,255,0.74)',
  },
  loader: {
    marginTop: Spacing.six,
  },
  metaCard: {
    gap: Spacing.half,
  },
});
