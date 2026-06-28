import { router, type Href } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { obtenerActividad, type ItemActividad } from '@/services/actividad';

const RANGOS = [
  { key: 'todo', label: 'Todo' },
  { key: 'hoy', label: 'Hoy' },
  { key: '7d', label: '7 días' },
  { key: '30d', label: '30 días' },
] as const;

type Rango = (typeof RANGOS)[number]['key'];

function inicioRango(rango: Rango): number {
  const ahora = Date.now();
  if (rango === 'hoy') {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }
  if (rango === '7d') return ahora - 7 * 24 * 60 * 60 * 1000;
  if (rango === '30d') return ahora - 30 * 24 * 60 * 60 * 1000;
  return 0;
}

export default function HistorialScreen() {
  const theme = useTheme();
  const { user } = useAuth();
  const [items, setItems] = useState<ItemActividad[]>([]);
  const [cargando, setCargando] = useState(true);
  const [busqueda, setBusqueda] = useState('');
  const [rango, setRango] = useState<Rango>('todo');

  useEffect(() => {
    if (!user) return;
    let activo = true;
    (async () => {
      const lista = await obtenerActividad(user.id, 20);
      if (!activo) return;
      setItems(lista);
      setCargando(false);
    })();
    return () => {
      activo = false;
    };
  }, [user]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const desde = inicioRango(rango);
    return items.filter((i) => {
      if (i.fecha < desde) return false;
      if (!q) return true;
      return i.titulo.toLowerCase().includes(q) || i.subtitulo.toLowerCase().includes(q);
    });
  }, [items, busqueda, rango]);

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
            Historial
          </ThemedText>
          <ThemedText type="small" style={styles.headerSub}>
            Revisa tus sesiones y tu progreso.
          </ThemedText>
        </View>
      </View>

      <View style={[styles.search, { backgroundColor: theme.card, borderColor: theme.border }]}>
        <ThemedText type="small" themeColor="textSecondary">
          🔍
        </ThemedText>
        <TextInput
          style={[styles.searchInput, { color: theme.text }]}
          placeholder="Buscar por palabra clave..."
          placeholderTextColor={theme.textSecondary}
          value={busqueda}
          onChangeText={setBusqueda}
          accessibilityLabel="Buscar en el historial"
        />
      </View>

      <View style={styles.chips}>
        {RANGOS.map((r) => {
          const activo = rango === r.key;
          return (
            <Pressable
              key={r.key}
              onPress={() => setRango(r.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: activo }}
              style={[
                styles.chip,
                {
                  borderColor: activo ? theme.primary : theme.border,
                  backgroundColor: activo ? theme.backgroundSelected : theme.card,
                },
              ]}>
              <ThemedText type="caption" themeColor={activo ? 'primary' : 'textSecondary'}>
                {r.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {cargando ? (
        <ActivityIndicator color={theme.primary} style={styles.loader} />
      ) : filtrados.length === 0 ? (
        <Card variant="soft" style={styles.vacio}>
          <ThemedText type="sectionTitle">Aún no tienes actividad</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Comienza una conversación o realiza una evaluación para ver tu historial aquí.
          </ThemedText>
          <Button label="Ir al chat" onPress={() => router.push('/chat')} />
        </Card>
      ) : (
        filtrados.map((i) => {
          const esAbrible = Boolean(i.sesionId || i.evaluacionId);
          const tarjeta = (
            <Card style={styles.item}>
              <View style={[styles.itemIcon, { backgroundColor: i.color }]}>
                <ThemedText type="smallBold">{i.icono}</ThemedText>
              </View>
              <View style={styles.itemText}>
                <ThemedText type="smallBold">{i.titulo}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {i.subtitulo}
                </ThemedText>
              </View>
              <ThemedText type="caption" themeColor="textSecondary">
                {new Date(i.fecha).toLocaleDateString('es-PE')}
              </ThemedText>
              {esAbrible ? (
                <ThemedText type="smallBold" themeColor="primary">
                  ›
                </ThemedText>
              ) : null}
            </Card>
          );

          if (esAbrible) {
            return (
              <Pressable
                key={i.id}
                accessibilityRole="button"
                accessibilityLabel={`Abrir ${i.titulo}`}
                onPress={() =>
                  router.push(
                    i.sesionId
                      ? ({
                          pathname: '/conversacion',
                          params: { sesion: i.sesionId, categoria: i.categoria ?? 'general' },
                        } as unknown as Href)
                      : ({
                          pathname: '/evaluacion',
                          params: { evaluacionId: i.evaluacionId },
                        } as unknown as Href),
                  )
                }>
                {tarjeta}
              </Pressable>
            );
          }
          return <View key={i.id}>{tarjeta}</View>;
        })
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: Spacing.three,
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
  search: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: Radius.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.two,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  chip: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  loader: {
    marginTop: Spacing.six,
  },
  vacio: {
    gap: Spacing.three,
    alignItems: 'flex-start',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemText: {
    flex: 1,
    gap: Spacing.half,
  },
});
