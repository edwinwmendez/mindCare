import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ResultadoEvaluacion } from '@/components/resultado-evaluacion';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { supabase } from '@/services/supabase';
import { calcularGAD7, PREGUNTAS_GAD7 } from '@/utils/gad7';
import { calcularPHQ9, NivelRiesgo, OPCIONES_LIKERT, PREGUNTAS_PHQ9 } from '@/utils/phq9';

type Tipo = 'PHQ-9' | 'GAD-7';
type Fase = 'seleccion' | 'cuestionario' | 'resultado';
type Resultado = { puntuacion: number; nivel: NivelRiesgo; requiereDerivar: boolean };

const TESTS: Record<
  Tipo,
  { titulo: string; descripcion: string; preguntas: readonly string[]; calcular: (r: number[]) => Resultado }
> = {
  'PHQ-9': {
    titulo: 'Evaluación de depresión',
    descripcion: 'PHQ-9 · 9 preguntas sobre tu ánimo en las últimas 2 semanas.',
    preguntas: PREGUNTAS_PHQ9,
    calcular: (r) => {
      const res = calcularPHQ9(r);
      return { puntuacion: res.puntuacion, nivel: res.nivel, requiereDerivar: res.requiereDerivar };
    },
  },
  'GAD-7': {
    titulo: 'Evaluación de ansiedad',
    descripcion: 'GAD-7 · 7 preguntas sobre tu ansiedad en las últimas 2 semanas.',
    preguntas: PREGUNTAS_GAD7,
    calcular: calcularGAD7,
  },
};

export default function DetectionScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [fase, setFase] = useState<Fase>('seleccion');
  const [tipo, setTipo] = useState<Tipo>('PHQ-9');
  const [respuestas, setRespuestas] = useState<number[]>([]);
  const [indice, setIndice] = useState(0);
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  const test = TESTS[tipo];

  const iniciar = (t: Tipo) => {
    setTipo(t);
    setRespuestas(new Array(TESTS[t].preguntas.length).fill(-1));
    setIndice(0);
    setResultado(null);
    setErrorGuardar(null);
    setFase('cuestionario');
  };

  const responder = (valor: number) => {
    setRespuestas((prev) => prev.map((v, i) => (i === indice ? valor : v)));
  };

  const guardarEvaluacion = async (res: Resultado) => {
    if (!user) return;
    setGuardando(true);
    setErrorGuardar(null);
    const { data, error } = await supabase
      .from('evaluaciones')
      .insert({
        id_usuario: user.id,
        tipo,
        puntuacion: res.puntuacion,
        nivel_riesgo: res.nivel,
        requiere_derivacion: res.requiereDerivar,
      })
      .select('id_evaluacion')
      .single();

    if (error || !data) {
      setErrorGuardar('No pudimos guardar tu evaluación, pero aquí está tu resultado.');
    } else if (res.requiereDerivar) {
      await supabase.from('derivaciones').insert({
        id_usuario: user.id,
        id_evaluacion: data.id_evaluacion,
        recurso: 'Línea 113 Salud (opción 5) · 24/7 · Perú',
        motivo: `Resultado ${tipo}: ${res.nivel} (${res.puntuacion} pts)`,
        estado: 'pendiente',
      });
    }
    setGuardando(false);
  };

  const avanzar = () => {
    if (indice < test.preguntas.length - 1) {
      setIndice(indice + 1);
      return;
    }
    const res = test.calcular(respuestas);
    setResultado(res);
    setFase('resultado');
    void guardarEvaluacion(res);
  };

  if (fase === 'seleccion') {
    return (
      <ScreenContainer contentStyle={styles.content}>
        <View style={styles.darkHeader}>
          <ThemedText type="subtitle" style={styles.headerTitle}>
            Detección
          </ThemedText>
          <ThemedText type="small" style={styles.headerSubtitle}>
            Cuestionarios breves y confidenciales para conocer cómo estás.
          </ThemedText>
        </View>

        <ThemedText type="sectionTitle">Elige una evaluación</ThemedText>
        {(Object.keys(TESTS) as Tipo[]).map((t) => (
          <Pressable
            key={t}
            onPress={() => iniciar(t)}
            accessibilityRole="button"
            accessibilityLabel={TESTS[t].titulo}
            style={[styles.testCard, { borderColor: theme.border, backgroundColor: theme.card }]}>
            <ThemedText type="smallBold">{TESTS[t].titulo}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {TESTS[t].descripcion}
            </ThemedText>
          </Pressable>
        ))}

        <Aviso tone="info">
          Esto no es un diagnóstico. Es una herramienta de orientación; si necesitas ayuda urgente,
          contacta a un profesional.
        </Aviso>
      </ScreenContainer>
    );
  }

  if (fase === 'cuestionario') {
    const total = test.preguntas.length;
    const actual = respuestas[indice];
    const respondida = actual >= 0;
    const porcentaje = Math.round(((indice + 1) / total) * 100);

    return (
      <ScreenContainer contentStyle={styles.content}>
        <Pressable
          onPress={() => setFase('seleccion')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Cancelar evaluación"
          style={styles.cancelar}>
          <ThemedText type="linkPrimary">✕ Cancelar evaluación</ThemedText>
        </Pressable>

        <View style={styles.progressHeader}>
          <ThemedText type="smallBold">
            Pregunta {indice + 1} de {total}
          </ThemedText>
          <View style={styles.percentPill}>
            <ThemedText type="smallBold" style={{ color: theme.primary }}>
              {porcentaje}%
            </ThemedText>
          </View>
        </View>
        <View style={[styles.progressTrack, { backgroundColor: theme.backgroundElement }]}>
          <View style={[styles.progressFill, { width: `${porcentaje}%`, backgroundColor: theme.primary }]} />
        </View>

        <Card style={styles.questionCard}>
          <ThemedText type="sectionTitle">{test.preguntas[indice]}</ThemedText>
          <View style={styles.optionsList}>
            {OPCIONES_LIKERT.map((op) => {
              const sel = actual === op.valor;
              return (
                <Pressable
                  key={op.valor}
                  onPress={() => responder(op.valor)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: sel }}
                  style={[styles.optionRow, { borderColor: sel ? theme.primary : theme.border }]}>
                  <ThemedText type="smallBold" style={styles.optionLabel}>
                    {op.etiqueta}
                  </ThemedText>
                  <View style={[styles.radio, { borderColor: sel ? theme.primary : theme.border }]}>
                    {sel ? <View style={[styles.radioDot, { backgroundColor: theme.primary }]} /> : null}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        <View style={styles.navRow}>
          <Button
            variant="secondary"
            label="← Anterior"
            style={styles.navBtn}
            disabled={indice === 0}
            onPress={() => setIndice(indice - 1)}
          />
          <Button
            label={indice === total - 1 ? 'Ver resultado' : 'Siguiente →'}
            style={styles.navBtn}
            disabled={!respondida}
            onPress={avanzar}
          />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Tu resultado
        </ThemedText>
        <ThemedText type="small" style={styles.headerSubtitle}>
          {tipo === 'PHQ-9' ? 'Evaluación de depresión' : 'Evaluación de ansiedad'}
        </ThemedText>
      </View>

      {guardando ? <ActivityIndicator color={theme.primary} /> : null}
      {errorGuardar ? <Aviso tone="error">{errorGuardar}</Aviso> : null}

      {resultado ? (
        <ResultadoEvaluacion
          tipo={tipo}
          puntuacion={resultado.puntuacion}
          nivel={resultado.nivel}
          requiereDerivar={resultado.requiereDerivar}
        />
      ) : null}

      <Button variant="secondary" label="Hacer otra evaluación" onPress={() => setFase('seleccion')} />
      <Button label="Volver al inicio" onPress={() => router.push('/')} />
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
    gap: Spacing.two,
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.74)',
  },
  testCard: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.one,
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
  progressTrack: {
    height: 8,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: Radius.pill,
  },
  questionCard: {
    gap: Spacing.four,
  },
  optionsList: {
    gap: Spacing.two,
  },
  optionRow: {
    minHeight: 58,
    borderWidth: 1,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
  },
  optionLabel: {
    flex: 1,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
  },
  navRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  navBtn: {
    flex: 1,
  },
  cancelar: {
    alignSelf: 'flex-start',
  },
});
