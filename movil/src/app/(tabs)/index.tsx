import AsyncStorage from '@react-native-async-storage/async-storage';
import { router, useFocusEffect, type Href } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { obtenerActividad, type ItemActividad } from '@/services/actividad';
import { supabase } from '@/services/supabase';

const CLAVE_HISTORIAL_VISTO = 'historial_visto_en';

const MOODS = [
  { valor: 'Muy mal', emoji: '😣', color: brandColors.riskSevero },
  { valor: 'Mal', emoji: '😟', color: brandColors.riskModerado },
  { valor: 'Neutral', emoji: '😐', color: brandColors.riskLeve },
  { valor: 'Bien', emoji: '🙂', color: brandColors.riskMinimo },
  { valor: 'Excelente', emoji: '😄', color: brandColors.accent },
] as const;

const ACCESOS = [
  { icono: '💬', titulo: 'Chatear', sub: 'Habla con tu asistente', href: '/chat', color: brandColors.catGeneral },
  { icono: '📋', titulo: 'Evaluarme', sub: 'Cuestionario PHQ-9 / GAD-7', href: '/deteccion', color: brandColors.catAnsiedad },
  { icono: '🫁', titulo: 'Ejercicios', sub: 'Respiración y mindfulness', href: '/ejercicios', color: brandColors.catEstres },
  { icono: '📈', titulo: 'Mi progreso', sub: 'Gráficas de evolución', href: '/progreso', color: brandColors.catAutoestima },
] as const;

const CONSEJOS = [
  'Tomarte un momento para respirar es un acto de autocuidado.',
  'Hablar de lo que sientes no te hace débil, te hace humano.',
  'Un pequeño paso hoy vale más que uno perfecto mañana.',
  'Descansar también es cuidarte. Tu mente lo necesita.',
];

export default function HomeScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [nombre, setNombre] = useState('');
  const [mood, setMood] = useState<string | null>(null);
  const [registrado, setRegistrado] = useState(false);
  const [recientes, setRecientes] = useState<ItemActividad[]>([]);
  const [noVistas, setNoVistas] = useState(0);

  useEffect(() => {
    if (!user) return;
    let activo = true;
    supabase
      .from('perfiles')
      .select('nombre, estado_hoy')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        if (!activo || !data) return;
        setNombre(data.nombre ?? '');
        setMood(data.estado_hoy ?? null);
      });
    return () => {
      activo = false;
    };
  }, [user]);

  // Recarga actividad + badge cada vez que Inicio recibe foco (p. ej. al volver del
  // historial), para que el badge refleje lo no visto y se limpie tras abrirlo.
  useFocusEffect(
    useCallback(() => {
      if (!user) return;
      let activo = true;
      (async () => {
        const [actividad, vistoRaw] = await Promise.all([
          obtenerActividad(user.id, 20),
          AsyncStorage.getItem(CLAVE_HISTORIAL_VISTO),
        ]);
        if (!activo) return;
        const visto = vistoRaw ? Number(vistoRaw) : 0;
        setRecientes(actividad.slice(0, 3));
        setNoVistas(actividad.filter((i) => i.fecha > visto).length);
      })();
      return () => {
        activo = false;
      };
    }, [user]),
  );

  const abrirHistorial = async () => {
    await AsyncStorage.setItem(CLAVE_HISTORIAL_VISTO, String(Date.now()));
    setNoVistas(0);
    router.push('/historial' as unknown as Href);
  };

  const registrarEstado = async () => {
    if (!user || !mood) return;
    setRegistrado(false);
    const { error } = await supabase
      .from('perfiles')
      .update({ estado_hoy: mood, actualizado_en: new Date().toISOString() })
      .eq('id', user.id);
    if (!error) setRegistrado(true);
  };

  const primerNombre = nombre.trim().split(/\s+/)[0] ?? '';
  const consejo = CONSEJOS[new Date().getDate() % CONSEJOS.length];

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.header}>
        <View>
          <ThemedText type="small" style={styles.hola}>
            Hola,
          </ThemedText>
          <ThemedText type="title" style={styles.nombre}>
            {primerNombre ? `${primerNombre} 👋` : '¡Bienvenido! 👋'}
          </ThemedText>
        </View>
        <Pressable
          onPress={abrirHistorial}
          accessibilityRole="button"
          accessibilityLabel="Ver tu actividad reciente"
          style={styles.bell}>
          <ThemedText type="subtitle">🔔</ThemedText>
          {noVistas > 0 ? (
            <View style={[styles.badge, { backgroundColor: theme.error }]}>
              <ThemedText type="caption" style={styles.badgeText}>
                {noVistas > 9 ? '9+' : noVistas}
              </ThemedText>
            </View>
          ) : null}
        </Pressable>
      </View>

      <Card style={styles.moodCard}>
        <View style={styles.moodHeader}>
          <View style={styles.moodIcon}>
            <ThemedText type="sectionTitle" style={styles.moodIconText}>
              ♡
            </ThemedText>
          </View>
          <View style={styles.moodHeaderText}>
            <ThemedText type="sectionTitle">¿Cómo te sientes hoy?</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              Tu estado de ánimo nos ayuda a acompañarte mejor.
            </ThemedText>
          </View>
        </View>

        <View style={styles.moodRow}>
          {MOODS.map((m) => {
            const activo = mood === m.valor;
            return (
              <Pressable
                key={m.valor}
                onPress={() => {
                  setMood(m.valor);
                  setRegistrado(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: activo }}
                accessibilityLabel={m.valor}
                style={styles.moodItem}>
                <View
                  style={[
                    styles.moodFace,
                    { backgroundColor: `${m.color}22`, borderColor: 'transparent' },
                    activo && { backgroundColor: m.color, borderColor: m.color },
                  ]}>
                  <ThemedText type="subtitle">{m.emoji}</ThemedText>
                </View>
                <ThemedText
                  type="caption"
                  themeColor={activo ? 'primary' : 'textSecondary'}
                  style={styles.moodLabel}>
                  {m.valor}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.moodFooter}>
          <ThemedText type="caption" themeColor="textSecondary" style={styles.moodPrivacy}>
            🔒 Este registro es privado y solo tú puedes verlo.
          </ThemedText>
          <Button
            label={registrado ? 'Registrado ✓' : 'Registrar estado'}
            disabled={!mood}
            onPress={registrarEstado}
          />
        </View>
      </Card>

      <ThemedText type="sectionTitle">Acceso rápido</ThemedText>
      <View style={styles.grid}>
        {ACCESOS.map((a) => (
          <Pressable
            key={a.titulo}
            onPress={() => router.push(a.href as unknown as Href)}
            accessibilityRole="button"
            accessibilityLabel={a.titulo}
            style={({ pressed }) => [
              styles.gridCard,
              { borderColor: theme.border, backgroundColor: theme.card },
              pressed && styles.pressed,
            ]}>
            <View style={[styles.gridIcon, { backgroundColor: a.color }]}>
              <ThemedText type="sectionTitle">{a.icono}</ThemedText>
            </View>
            <ThemedText type="smallBold">{a.titulo}</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {a.sub}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionRow}>
        <ThemedText type="sectionTitle">Actividad reciente</ThemedText>
        <Pressable onPress={abrirHistorial} accessibilityRole="link">
          <ThemedText type="linkPrimary">Ver todo →</ThemedText>
        </Pressable>
      </View>

      {recientes.length === 0 ? (
        <Card variant="soft">
          <ThemedText type="small" themeColor="textSecondary">
            Aún no tienes actividad. Empieza una conversación o realiza una evaluación.
          </ThemedText>
        </Card>
      ) : (
        recientes.map((i) => (
          <Pressable
            key={i.id}
            accessibilityRole="button"
            accessibilityLabel={i.titulo}
            onPress={() =>
              i.sesionId
                ? router.push({
                    pathname: '/conversacion',
                    params: { sesion: i.sesionId, categoria: i.categoria ?? 'general' },
                  } as unknown as Href)
                : router.push('/historial' as unknown as Href)
            }>
            <Card style={styles.actividadItem}>
              <View style={[styles.actividadIcon, { backgroundColor: i.color }]}>
                <ThemedText type="smallBold">{i.icono}</ThemedText>
              </View>
              <View style={styles.actividadText}>
                <ThemedText type="smallBold">{i.titulo}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                  {i.subtitulo}
                </ThemedText>
              </View>
              <ThemedText type="caption" themeColor="textSecondary">
                {new Date(i.fecha).toLocaleDateString('es-PE')}
              </ThemedText>
            </Card>
          </Pressable>
        ))
      )}

      <View style={styles.consejo}>
        <View style={styles.consejoIcon}>
          <ThemedText type="sectionTitle">💡</ThemedText>
        </View>
        <View style={styles.consejoText}>
          <ThemedText type="caption" style={styles.consejoLabel}>
            Consejo del día
          </ThemedText>
          <ThemedText type="small" style={styles.consejoBody}>
            {consejo}
          </ThemedText>
        </View>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.four,
  },
  header: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.xl,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.five,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  hola: {
    color: 'rgba(255,255,255,0.8)',
  },
  nombre: {
    color: '#FFFFFF',
  },
  bell: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 4,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: Radius.pill,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  moodCard: {
    gap: Spacing.four,
  },
  moodHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  moodIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: '#DDF6F1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodIconText: {
    color: brandColors.primary,
  },
  moodHeaderText: {
    flex: 1,
    gap: Spacing.half,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  moodItem: {
    alignItems: 'center',
    gap: Spacing.one,
    flex: 1,
  },
  moodFace: {
    width: 52,
    height: 52,
    borderRadius: Radius.pill,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodLabel: {
    textAlign: 'center',
  },
  moodFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.three,
  },
  moodPrivacy: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: Spacing.three,
  },
  gridCard: {
    width: '48%',
    minHeight: 124,
    borderWidth: 1,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  gridIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.8,
  },
  sectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actividadItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  actividadIcon: {
    width: 40,
    height: 40,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actividadText: {
    flex: 1,
    gap: Spacing.half,
  },
  consejo: {
    backgroundColor: brandColors.brandDark,
    borderRadius: Radius.lg,
    padding: Spacing.four,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  consejoIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  consejoText: {
    flex: 1,
    gap: Spacing.half,
  },
  consejoLabel: {
    color: brandColors.accent,
    fontWeight: '700',
  },
  consejoBody: {
    color: '#FFFFFF',
  },
});
