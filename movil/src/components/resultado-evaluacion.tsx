import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Card } from '@/components/ui/card';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { NivelRiesgo } from '@/utils/phq9';

type Props = {
  tipo: 'PHQ-9' | 'GAD-7';
  puntuacion: number;
  nivel: NivelRiesgo;
  requiereDerivar: boolean;
  recurso?: string | null;
};

const NIVELES: NivelRiesgo[] = ['Mínimo', 'Leve', 'Moderado', 'Alto', 'Severo'];

const COLOR_NIVEL: Record<NivelRiesgo, string> = {
  Mínimo: brandColors.riskMinimo,
  Leve: brandColors.riskLeve,
  Moderado: brandColors.riskModerado,
  Alto: '#E0453A',
  Severo: brandColors.riskSevero,
};

type Recurso = { nombre: string; detalle: string; tel: string };

const RECURSOS: Recurso[] = [
  { nombre: 'Línea 113 Salud, opción 5', detalle: 'Orientación en salud mental · 24/7 · gratis', tel: '113' },
  { nombre: 'Línea 100 (MIMP)', detalle: 'Apoyo ante violencia familiar o sexual', tel: '100' },
  { nombre: 'Emergencias SAMU', detalle: 'Atención médica de urgencia', tel: '106' },
];

function maximoPuntaje(tipo: Props['tipo']) {
  return tipo === 'PHQ-9' ? 27 : 21;
}

function mensajeNivel(nivel: NivelRiesgo): string {
  switch (nivel) {
    case 'Mínimo':
      return 'Tus respuestas muestran un malestar mínimo. Mantener tus hábitos de cuidado te ayuda a sostener ese bienestar.';
    case 'Leve':
      return 'Hay señales leves de malestar. Es buen momento para cuidar tu sueño, tu respiración y tu red de apoyo.';
    case 'Moderado':
      return 'El malestar aparece con más fuerza. Apóyate en MindCare y en personas de confianza, y considera orientación si se mantiene.';
    case 'Alto':
      return 'El resultado sugiere un malestar alto. Sería recomendable buscar acompañamiento profesional.';
    case 'Severo':
      return 'El resultado sugiere un malestar severo. Es importante buscar apoyo profesional pronto y no manejar esto a solas.';
  }
}

function recomendaciones(nivel: NivelRiesgo): string[] {
  if (nivel === 'Alto' || nivel === 'Severo') {
    return [
      'Habla hoy con una persona de confianza.',
      'Busca orientación profesional o un servicio de salud cercano.',
      'Si sientes peligro inmediato, llama a emergencias o a la Línea 113.',
    ];
  }
  if (nivel === 'Moderado') {
    return [
      'Registra cómo te sientes durante los próximos días.',
      'Prueba un ejercicio breve de respiración o grounding.',
      'Pide apoyo si el malestar continúa o afecta tu rutina.',
    ];
  }
  return [
    'Mantén rutinas de sueño, alimentación y movimiento.',
    'Usa MindCare para registrar cambios importantes.',
    'Repite la evaluación más adelante si notas que el malestar aumenta.',
  ];
}

function GaugeRing({ porcentaje, color, size = 150 }: { porcentaje: number; color: string; size?: number }) {
  const grosor = 12;
  const radio = (size - grosor) / 2;
  const circunferencia = 2 * Math.PI * radio;
  const offset = circunferencia * (1 - Math.min(100, Math.max(0, porcentaje)) / 100);
  const centro = size / 2;

  return (
    <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
      <Circle cx={centro} cy={centro} r={radio} stroke="#E5EDEF" strokeWidth={grosor} fill="none" />
      <Circle
        cx={centro}
        cy={centro}
        r={radio}
        stroke={color}
        strokeWidth={grosor}
        fill="none"
        strokeDasharray={circunferencia}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${centro} ${centro})`}
      />
    </Svg>
  );
}

export function ResultadoEvaluacion({ tipo, puntuacion, nivel, requiereDerivar, recurso }: Props) {
  const theme = useTheme();
  const color = COLOR_NIVEL[nivel];
  const max = maximoPuntaje(tipo);
  const indiceNivel = NIVELES.indexOf(nivel);

  return (
    <>
      <Card style={styles.scoreCard}>
        <View style={styles.gaugeWrapper}>
          <GaugeRing porcentaje={(puntuacion / max) * 100} color={color} />
          <ThemedText type="title" style={[styles.score, { color }]}>
            {puntuacion}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary" style={styles.scoreMax}>
            de {max}
          </ThemedText>
        </View>

        <View style={[styles.nivelPill, { backgroundColor: `${color}22` }]}>
          <ThemedText type="smallBold" style={{ color }}>
            Nivel {nivel.toLowerCase()}
          </ThemedText>
        </View>

        <View style={styles.escala}>
          {NIVELES.map((n, i) => (
            <View
              key={n}
              style={[styles.escalaSeg, { backgroundColor: COLOR_NIVEL[n], opacity: i === indiceNivel ? 1 : 0.25 }]}
            />
          ))}
        </View>
        <View style={styles.escalaLabels}>
          {NIVELES.map((n, i) => (
            <ThemedText
              key={n}
              type="caption"
              themeColor={i === indiceNivel ? 'primary' : 'textSecondary'}
              style={styles.escalaLabel}>
              {n}
            </ThemedText>
          ))}
        </View>

        <ThemedText type="small" themeColor="textSecondary" style={styles.interpretacion}>
          {mensajeNivel(nivel)}
        </ThemedText>
      </Card>

      <Card variant="soft" style={styles.card}>
        <ThemedText type="sectionTitle">Recomendaciones para ti</ThemedText>
        {recomendaciones(nivel).map((item) => (
          <View key={item} style={styles.recoRow}>
            <Ionicons name="checkmark-circle" size={18} color={theme.primary} />
            <ThemedText type="small" themeColor="textSecondary" style={styles.recoText}>
              {item}
            </ThemedText>
          </View>
        ))}
      </Card>

      {requiereDerivar ? (
        <Card style={[styles.card, { borderWidth: 1, borderColor: `${theme.error}55` }]}>
          <View style={styles.apoyoHeader}>
            <View style={[styles.apoyoIcon, { backgroundColor: `${theme.error}18` }]}>
              <Ionicons name="heart" size={22} color={theme.error} />
            </View>
            <View style={styles.apoyoText}>
              <ThemedText type="sectionTitle" style={{ color: theme.error }}>
                Te recomendamos apoyo profesional
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                No tienes que pasar por esto solo/a. Hablar con alguien ayuda.
              </ThemedText>
            </View>
          </View>

          {recurso ? (
            <ThemedText type="caption" themeColor="textSecondary">
              {recurso}
            </ThemedText>
          ) : null}

          {RECURSOS.map((r) => (
            <Pressable
              key={r.tel}
              onPress={() => Linking.openURL(`tel:${r.tel}`)}
              accessibilityRole="button"
              accessibilityLabel={`Llamar a ${r.nombre}`}
              style={[styles.recurso, { borderColor: theme.border, backgroundColor: theme.card }]}>
              <View style={[styles.recursoIcon, { backgroundColor: theme.backgroundElement }]}>
                <Ionicons name="call" size={18} color={theme.primary} />
              </View>
              <View style={styles.recursoText}>
                <ThemedText type="smallBold">{r.nombre}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {r.detalle}
                </ThemedText>
              </View>
              <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />
            </Pressable>
          ))}

          <ThemedText type="caption" themeColor="textSecondary" style={styles.apoyoNota}>
            🔒 Es confidencial. Si estás en peligro inmediato, llama a emergencias ahora.
          </ThemedText>
        </Card>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  scoreCard: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  gaugeWrapper: {
    width: 150,
    height: 150,
    alignItems: 'center',
    justifyContent: 'center',
  },
  score: {
    fontSize: 48,
    lineHeight: 52,
  },
  scoreMax: {
    marginTop: -Spacing.one,
  },
  nivelPill: {
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  escala: {
    flexDirection: 'row',
    gap: Spacing.one,
    alignSelf: 'stretch',
    marginTop: Spacing.two,
  },
  escalaSeg: {
    flex: 1,
    height: 8,
    borderRadius: Radius.pill,
  },
  escalaLabels: {
    flexDirection: 'row',
    alignSelf: 'stretch',
  },
  escalaLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 10,
  },
  interpretacion: {
    textAlign: 'center',
  },
  card: {
    gap: Spacing.three,
  },
  recoRow: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'flex-start',
  },
  recoText: {
    flex: 1,
  },
  apoyoHeader: {
    flexDirection: 'row',
    gap: Spacing.three,
    alignItems: 'center',
  },
  apoyoIcon: {
    width: 46,
    height: 46,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  apoyoText: {
    flex: 1,
    gap: Spacing.half,
  },
  recurso: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
  },
  recursoIcon: {
    width: 38,
    height: 38,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recursoText: {
    flex: 1,
    gap: Spacing.half,
  },
  apoyoNota: {
    textAlign: 'center',
  },
});
