import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { disparar } from '@/services/persistencia';
import { supabase } from '@/services/supabase';
import { obtenerEjercicio } from '@/utils/ejercicios';

function formatoTiempo(seg: number) {
  const m = Math.floor(seg / 60);
  const s = seg % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function MiniStat({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <View style={styles.miniStat}>
      <ThemedText type="caption" themeColor="textSecondary">
        {etiqueta}
      </ThemedText>
      <ThemedText type="smallBold">{valor}</ThemedText>
    </View>
  );
}

export default function EjercicioScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const { id } = useLocalSearchParams<{ id: string }>();
  const ej = obtenerEjercicio(id);

  const [elapsed, setElapsed] = useState(0);
  const [pausado, setPausado] = useState(false);
  const [completado, setCompletado] = useState(false);
  const registradoRef = useRef(false);

  const cicloDur = useMemo(() => (ej ? ej.fases.reduce((a, f) => a + f.segundos, 0) : 0), [ej]);
  const totalDur = cicloDur * (ej?.ciclos ?? 0);

  const completar = useCallback(
    (ok: boolean) => {
      if (registradoRef.current) return;
      registradoRef.current = true;
      if (user && ej) {
        disparar(supabase.from('actividades').insert({ id_usuario: user.id, tipo: ej.nombre, completada: ok }));
      }
      setCompletado(true);
    },
    [user, ej],
  );

  useEffect(() => {
    if (!ej || completado || pausado) return;
    const t = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(t);
  }, [ej, completado, pausado]);

  useEffect(() => {
    if (ej && !completado && elapsed >= totalDur) completar(true);
  }, [elapsed, totalDur, ej, completado, completar]);

  if (!ej) {
    return (
      <ScreenContainer contentStyle={styles.content}>
        <ThemedText type="sectionTitle">Ejercicio no encontrado.</ThemedText>
        <Button label="Volver" onPress={() => router.back()} />
      </ScreenContainer>
    );
  }

  if (completado) {
    return (
      <ScreenContainer contentStyle={styles.content}>
        <View style={styles.completadoHeader}>
          <View style={[styles.checkCircle, { backgroundColor: theme.primary }]}>
            <ThemedText type="title" style={styles.checkIcon}>
              ✓
            </ThemedText>
          </View>
          <ThemedText type="title" style={styles.center}>
            ¡Ejercicio completado!
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary" style={styles.center}>
            ¡Excelente trabajo! Diste un gran paso por tu bienestar.
          </ThemedText>
        </View>

        <Card style={styles.statsCard}>
          <MiniStat etiqueta="Técnica" valor={ej.nombre} />
          <MiniStat etiqueta="Duración" valor={`${ej.duracionMin} min`} />
          <MiniStat etiqueta="Estado" valor="Registrado ✓" />
        </Card>

        <Button variant="secondary" label="Volver a ejercicios" onPress={() => router.back()} />
        <Button label="Ir al inicio" onPress={() => router.push('/')} />
      </ScreenContainer>
    );
  }

  const restanteTotal = Math.max(0, totalDur - elapsed);
  const ciclo = Math.min(ej.ciclos, Math.floor(elapsed / cicloDur) + 1);
  const posEnCiclo = elapsed % cicloDur;
  let inicioFase = 0;
  let faseIdx = 0;
  for (let i = 0; i < ej.fases.length; i++) {
    if (posEnCiclo < inicioFase + ej.fases[i].segundos) {
      faseIdx = i;
      break;
    }
    inicioFase += ej.fases[i].segundos;
  }
  const fase = ej.fases[faseIdx];
  const restanteFase = fase.segundos - (posEnCiclo - inicioFase);

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <Pressable onPress={() => router.back()} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
          <ThemedText type="subtitle" style={styles.headerWhite}>
            ‹
          </ThemedText>
        </Pressable>
        <ThemedText type="subtitle" style={styles.headerWhite}>
          {ej.nombre}
        </ThemedText>
        <View style={styles.headerSpacer} />
      </View>

      <View style={[styles.circle, { borderColor: theme.primary }]}>
        <ThemedText type="sectionTitle" style={{ color: theme.primary }}>
          {fase.etiqueta}
        </ThemedText>
        <ThemedText type="title" style={[styles.bigCount, { color: theme.primary }]}>
          {restanteFase}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          segundos
        </ThemedText>
      </View>

      <View style={styles.pasoPill}>
        <ThemedText type="caption" themeColor="textSecondary">
          Paso {faseIdx + 1} de {ej.fases.length}
        </ThemedText>
      </View>

      <Card variant="soft" style={styles.infoCard}>
        <ThemedText type="smallBold">Instrucciones</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {ej.instruccion}
        </ThemedText>
        <View style={styles.infoStats}>
          <MiniStat etiqueta="Tiempo restante" valor={formatoTiempo(restanteTotal)} />
          <MiniStat etiqueta="Ciclo" valor={`${ciclo}/${ej.ciclos}`} />
        </View>
      </Card>

      <View style={styles.botones}>
        <Button
          variant="secondary"
          label={pausado ? 'Reanudar' : 'Pausar'}
          style={styles.boton}
          onPress={() => setPausado((p) => !p)}
        />
        <Button label="Finalizar" style={styles.boton} onPress={() => completar(true)} />
      </View>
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
    paddingVertical: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerWhite: {
    color: '#FFFFFF',
  },
  headerSpacer: {
    width: 24,
  },
  circle: {
    alignSelf: 'center',
    width: 220,
    height: 220,
    borderRadius: Radius.pill,
    borderWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  bigCount: {
    fontSize: 64,
    lineHeight: 70,
  },
  pasoPill: {
    alignSelf: 'center',
    backgroundColor: '#EAF4F6',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
  },
  infoCard: {
    gap: Spacing.two,
  },
  infoStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: Spacing.two,
  },
  miniStat: {
    gap: Spacing.half,
  },
  botones: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  boton: {
    flex: 1,
  },
  completadoHeader: {
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.four,
  },
  checkCircle: {
    width: 96,
    height: 96,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkIcon: {
    color: '#FFFFFF',
  },
  center: {
    textAlign: 'center',
  },
  statsCard: {
    gap: Spacing.three,
  },
});
