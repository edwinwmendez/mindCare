import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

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

const COLOR_NIVEL: Record<Evaluacion['nivel_riesgo'], string> = {
  Mínimo: brandColors.riskMinimo,
  Leve: brandColors.riskLeve,
  Moderado: brandColors.riskModerado,
  Alto: brandColors.riskSevero,
  Severo: brandColors.riskSevero,
};

function normalizarParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

function descripcionTipo(tipo: Evaluacion['tipo']): string {
  return tipo === 'PHQ-9'
    ? 'Evaluación de depresión · últimas 2 semanas'
    : 'Evaluación de ansiedad · últimas 2 semanas';
}

function maximoPuntaje(tipo: Evaluacion['tipo']): number {
  return tipo === 'PHQ-9' ? 27 : 21;
}

function mensajeNivel(nivel: Evaluacion['nivel_riesgo']): string {
  switch (nivel) {
    case 'Mínimo':
      return 'Tus respuestas muestran un malestar mínimo. Mantener tus hábitos de cuidado puede ayudarte a sostener ese bienestar.';
    case 'Leve':
      return 'Hay señales leves de malestar. Es buen momento para cuidar sueño, respiración, actividad física y apoyo social.';
    case 'Moderado':
      return 'El malestar aparece con más fuerza. Conviene observar patrones, apoyarte en alguien de confianza y considerar orientación profesional si se mantiene.';
    case 'Alto':
      return 'El resultado sugiere malestar alto. Sería recomendable buscar apoyo profesional para recibir acompañamiento adecuado.';
    case 'Severo':
      return 'El resultado sugiere malestar severo. Es importante buscar apoyo profesional pronto y no manejar esto a solas.';
  }
}

function recomendaciones(nivel: Evaluacion['nivel_riesgo']): string[] {
  if (nivel === 'Alto' || nivel === 'Severo') {
    return [
      'Habla hoy con una persona de confianza.',
      'Busca orientación profesional o un servicio de salud cercano.',
      'Si sientes peligro inmediato, llama a emergencias o a Línea 113 Salud, opción 5.',
    ];
  }

  if (nivel === 'Moderado') {
    return [
      'Registra cómo te sientes durante los próximos días.',
      'Realiza un ejercicio breve de respiración o grounding.',
      'Considera pedir apoyo si el malestar continúa o afecta tu rutina.',
    ];
  }

  return [
    'Mantén rutinas de sueño, alimentación y movimiento.',
    'Usa MindCare para registrar cambios importantes.',
    'Repite la evaluación más adelante si notas que el malestar aumenta.',
  ];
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
      // Todos los setState van dentro del IIFE async (no síncronos en el effect).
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
  const colorNivel = evaluacion ? COLOR_NIVEL[evaluacion.nivel_riesgo] : theme.primary;
  const porcentaje = useMemo(() => {
    if (!evaluacion) return 0;
    return Math.min(100, Math.round((evaluacion.puntuacion / maximoPuntaje(evaluacion.tipo)) * 100));
  }, [evaluacion]);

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
          <Card style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <View style={[styles.scoreCircle, { borderColor: colorNivel }]}>
                <ThemedText type="title" style={{ color: colorNivel }}>
                  {evaluacion.puntuacion}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  de {maximoPuntaje(evaluacion.tipo)}
                </ThemedText>
              </View>
              <View style={styles.resultMeta}>
                <ThemedText type="sectionTitle">{evaluacion.tipo}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {descripcionTipo(evaluacion.tipo)}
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
              </View>
            </View>

            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${porcentaje}%`, backgroundColor: colorNivel }]} />
            </View>

            <View style={[styles.nivelPill, { backgroundColor: `${colorNivel}22` }]}>
              <ThemedText type="smallBold" style={{ color: colorNivel }}>
                Nivel: {evaluacion.nivel_riesgo}
              </ThemedText>
            </View>

            <ThemedText type="small" themeColor="textSecondary">
              {mensajeNivel(evaluacion.nivel_riesgo)}
            </ThemedText>
          </Card>

          <Card variant="soft" style={styles.sectionCard}>
            <ThemedText type="sectionTitle">Recomendaciones</ThemedText>
            {recomendaciones(evaluacion.nivel_riesgo).map((item) => (
              <View key={item} style={styles.recommendationRow}>
                <View style={[styles.dot, { backgroundColor: theme.primary }]} />
                <ThemedText type="small" themeColor="textSecondary" style={styles.recommendationText}>
                  {item}
                </ThemedText>
              </View>
            ))}
          </Card>

          {evaluacion.requiere_derivacion ? (
            <Card style={styles.sectionCard}>
              <ThemedText type="sectionTitle" style={{ color: theme.error }}>
                Apoyo profesional recomendado
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Esta evaluación activó una recomendación de derivación.
              </ThemedText>
              <ThemedText type="smallBold">
                {detalle?.derivacion?.recurso ?? 'Línea 113 Salud (opción 5) · 24/7 · Perú'}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Si estás en peligro inmediato, llama a emergencias.
              </ThemedText>
            </Card>
          ) : null}

          <Aviso tone="info">
            El historial guarda el puntaje y nivel de riesgo. Las respuestas individuales no se guardan en esta versión.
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
  resultCard: {
    gap: Spacing.four,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.four,
  },
  scoreCircle: {
    width: 92,
    height: 92,
    borderRadius: Radius.pill,
    borderWidth: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultMeta: {
    flex: 1,
    gap: Spacing.one,
  },
  progressTrack: {
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(91,113,120,0.18)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  nivelPill: {
    alignSelf: 'flex-start',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  sectionCard: {
    gap: Spacing.three,
  },
  recommendationRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: Radius.pill,
    marginTop: Spacing.two,
  },
  recommendationText: {
    flex: 1,
  },
});
