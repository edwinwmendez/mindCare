import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { StatusChip } from '@/components/ui/status-chip';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { Categoria, enviarMensaje, MensajeHistorial } from '@/services/llm';
import { disparar } from '@/services/persistencia';
import { supabase } from '@/services/supabase';

type Burbuja = {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  time: string;
};

const BIENVENIDAS: Record<Categoria, string> = {
  estres: 'Hola, soy MindCare. El estrés a veces pesa de más. Estoy aquí para acompañarte, sin apuro. ¿Qué te tiene así últimamente?',
  ansiedad: 'Hola, soy MindCare. Cuando la ansiedad aprieta, ir despacio ayuda. Cuéntame, ¿qué está dando vueltas en tu mente?',
  tristeza: 'Hola, soy MindCare. Gracias por estar aquí, incluso en un día difícil. ¿Cómo te has estado sintiendo?',
  relaciones: 'Hola, soy MindCare. Los vínculos pueden ser complicados. Cuéntame, ¿qué está pasando con esa relación?',
  autoestima: 'Hola, soy MindCare. A veces cuesta tratarnos con cariño. ¿Qué te gustaría compartir hoy?',
  general: 'Hola, soy MindCare. Estoy aquí para escucharte, a tu ritmo. ¿Qué te gustaría compartir hoy?',
};

const NUDGES = [
  'Sigo por aquí, sin apuro. ¿Quieres contarme un poco más?',
  'Tómate tu tiempo. Cuando quieras seguir, aquí estoy.',
];

function horaActual() {
  return new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });
}

function nuevoId(prefijo: string) {
  return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function esperar(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

// Pausa "escribiendo" breve para no sentirse un robot, pero acotada para respetar la
// latencia objetivo (<3s): el delay artificial es como mucho ~1.2s, sumado al tiempo
// real del LLM.
function calcularDelayEscritura(texto: string) {
  const aleatorio = Math.random() * 300;
  return Math.min(400 + Math.min(texto.length * 8, 700) + aleatorio, 1200);
}

export default function ConversacionScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { sesion, categoria } = useLocalSearchParams<{ sesion: string; categoria: Categoria }>();
  const cat = (categoria ?? 'general') as Categoria;

  const listaRef = useRef<FlatList<Burbuja>>(null);
  const inicioRef = useRef(0); // se fija en el mount; evita Date.now() en el render
  const reabiertaRef = useRef(false); // true si la conversación se reabrió del historial
  const nudgesRef = useRef(0);
  const enviandoRef = useRef(false);
  const montadoRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mensajes, setMensajes] = useState<Burbuja[]>([
    { id: 'bienvenida', sender: 'bot', text: BIENVENIDAS[cat], time: horaActual() },
  ]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  // Calificación post-conversación (HU09).
  const [calificando, setCalificando] = useState(false);
  const [estrellas, setEstrellas] = useState(0);
  const [comentario, setComentario] = useState('');

  const limpiarTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  // Programa mensajes proactivos si la persona se queda en silencio. Solo en chat
  // activo (fresco o tras enviar). `agendar` se reprograma a sí misma (recursión local)
  // para no auto-referenciar el useCallback (amigable con el React Compiler).
  const programarNudge = useCallback(() => {
    limpiarTimer();
    const agendar = () => {
      timerRef.current = setTimeout(() => {
        if (enviandoRef.current || nudgesRef.current >= NUDGES.length) return;
        const contenido = NUDGES[nudgesRef.current];
        nudgesRef.current += 1;
        setMensajes((prev) => [...prev, { id: nuevoId('n'), sender: 'bot', text: contenido, time: horaActual() }]);
        agendar();
      }, 26000 + Math.random() * 12000);
    };
    agendar();
  }, [limpiarTimer]);

  useEffect(() => {
    montadoRef.current = true;
    inicioRef.current = Date.now();
    return () => {
      montadoRef.current = false;
      limpiarTimer();
    };
  }, [limpiarTimer]);

  // Carga inicial: si la sesión ya tiene mensajes (reabierta desde el historial) los
  // mostramos, marcamos reabierta y NO disparamos nudge. Si es fresca, programamos nudge.
  useEffect(() => {
    if (!sesion) return;
    let activo = true;
    (async () => {
      const { data } = await supabase
        .from('mensajes')
        .select('id_mensaje, emisor, contenido, fecha')
        .eq('id_sesion', sesion)
        .order('fecha', { ascending: true });
      if (!activo) return;
      if (data && data.length > 0) {
        reabiertaRef.current = true;
        setMensajes(
          data.map((m) => ({
            id: m.id_mensaje,
            sender: m.emisor === 'usuario' ? 'user' : 'bot',
            text: m.contenido,
            time: new Date(m.fecha).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
          })),
        );
      } else {
        programarNudge();
      }
    })();
    return () => {
      activo = false;
    };
  }, [sesion, programarNudge]);

  const enviar = useCallback(async () => {
    const contenido = texto.trim();
    if (!contenido || enviandoRef.current || !sesion) return;

    nudgesRef.current = 0;
    limpiarTimer();

    const historial = mensajes
      .filter((m) => m.id !== 'bienvenida' && !m.id.startsWith('n-'))
      .slice(-10)
      .map<MensajeHistorial>((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

    setMensajes((prev) => [...prev, { id: nuevoId('u'), sender: 'user', text: contenido, time: horaActual() }]);
    setTexto('');
    enviandoRef.current = true;
    setEnviando(true);
    disparar(supabase.from('mensajes').insert({ id_sesion: sesion, emisor: 'usuario', contenido }));

    const respuesta = await enviarMensaje(sesion, cat, contenido, historial);
    await esperar(calcularDelayEscritura(respuesta.reply));
    if (!montadoRef.current) return;

    setMensajes((prev) => [...prev, { id: nuevoId('b'), sender: 'bot', text: respuesta.reply, time: horaActual() }]);
    enviandoRef.current = false;
    setEnviando(false);
    disparar(
      supabase.from('mensajes').insert({
        id_sesion: sesion,
        emisor: 'bot',
        contenido: respuesta.reply,
        safety_flag: respuesta.safetyFlag,
      }),
    );
    programarNudge();
  }, [texto, sesion, cat, mensajes, limpiarTimer, programarNudge]);

  // Al terminar: una sesión fresca pide calificación (HU09); una reabierta solo vuelve
  // (no recalcula ni sobrescribe la duración original).
  const terminar = useCallback(() => {
    limpiarTimer();
    if (reabiertaRef.current || !sesion) {
      router.back();
      return;
    }
    setCalificando(true);
  }, [sesion, limpiarTimer]);

  const guardarCalificacion = useCallback(
    (puntos: number | null) => {
      if (sesion) {
        const duracion = inicioRef.current
          ? Math.max(1, Math.round((Date.now() - inicioRef.current) / 1000))
          : null;
        const cambios: { duracion: number | null; calificacion?: number; comentario?: string } = {
          duracion,
        };
        if (puntos) cambios.calificacion = puntos;
        const c = comentario.trim();
        if (c) cambios.comentario = c;
        disparar(supabase.from('sesiones').update(cambios).eq('id_sesion', sesion));
      }
      router.back();
    },
    [sesion, comentario],
  );

  return (
    <View style={[styles.flex, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <View style={[styles.header, { borderBottomColor: theme.border }]}>
        <Pressable onPress={terminar} hitSlop={10} accessibilityRole="button" accessibilityLabel="Volver">
          <ThemedText type="subtitle" style={{ color: theme.primary }}>
            ‹
          </ThemedText>
        </Pressable>
        <MindCareLogo compact markOnly />
        <View style={styles.headerMeta}>
          <ThemedText type="smallBold">MindCare Asistente</ThemedText>
          <StatusChip label="En línea" tone="success" />
        </View>
        <Pressable
          onPress={terminar}
          accessibilityRole="button"
          accessibilityLabel="Terminar conversación"
          style={({ pressed }) => [styles.terminarBtn, { borderColor: theme.border }, pressed && styles.pressed]}>
          <ThemedText type="caption" themeColor="primary">
            Terminar
          </ThemedText>
        </Pressable>
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top + 60}>
        <FlatList
          ref={listaRef}
          data={mensajes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.lista}
          onContentSizeChange={() => listaRef.current?.scrollToEnd({ animated: true })}
          keyboardShouldPersistTaps="handled"
          ListHeaderComponent={
            <View style={styles.hoyPill}>
              <ThemedText type="caption" themeColor="textSecondary">
                Hoy
              </ThemedText>
            </View>
          }
          renderItem={({ item }) => (
            <View style={[styles.fila, item.sender === 'user' && styles.filaUser]}>
              {item.sender === 'bot' && <MindCareLogo compact markOnly />}
              <View
                style={[
                  styles.burbuja,
                  item.sender === 'user'
                    ? { backgroundColor: theme.primary, borderBottomRightRadius: Radius.sm }
                    : { backgroundColor: theme.backgroundElement, borderBottomLeftRadius: Radius.sm },
                ]}>
                <ThemedText type="small" style={item.sender === 'user' ? styles.textoUser : undefined}>
                  {item.text}
                </ThemedText>
                <ThemedText type="caption" style={item.sender === 'user' ? styles.horaUser : styles.horaBot}>
                  {item.time}
                </ThemedText>
              </View>
            </View>
          )}
          ListFooterComponent={
            enviando ? (
              <View style={styles.fila}>
                <MindCareLogo compact markOnly />
                <View style={[styles.typing, { backgroundColor: theme.backgroundElement }]}>
                  <ThemedText type="caption" themeColor="textSecondary">
                    Escribiendo…
                  </ThemedText>
                </View>
              </View>
            ) : null
          }
        />

        <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.two }]}>
          <View style={[styles.inputBar, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TextInput
              style={[styles.input, { color: theme.text }]}
              placeholder="Escribe tu mensaje..."
              placeholderTextColor={theme.textSecondary}
              value={texto}
              onChangeText={setTexto}
              multiline
              accessibilityLabel="Mensaje para MindCare"
            />
            <Pressable
              onPress={enviar}
              disabled={!texto.trim() || enviando}
              accessibilityRole="button"
              accessibilityLabel="Enviar mensaje"
              style={[
                styles.send,
                { backgroundColor: theme.primary, opacity: !texto.trim() || enviando ? 0.5 : 1 },
              ]}>
              <ThemedText type="smallBold" style={styles.sendIcon}>
                ➤
              </ThemedText>
            </Pressable>
          </View>
          <ThemedText type="caption" themeColor="textSecondary" style={styles.disclaimer}>
            🛡 MindCare no reemplaza atención profesional.
          </ThemedText>
        </View>
      </KeyboardAvoidingView>

      <Modal
        transparent
        visible={calificando}
        animationType="fade"
        onRequestClose={() => guardarCalificacion(null)}>
        <View style={styles.overlay}>
          <View style={[styles.ratingCard, { backgroundColor: theme.card }]}>
            <ThemedText type="sectionTitle">¿Cómo te fue en esta conversación?</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              Tu opinión nos ayuda a mejorar el acompañamiento.
            </ThemedText>
            <View style={styles.estrellas}>
              {[1, 2, 3, 4, 5].map((n) => (
                <Pressable
                  key={n}
                  onPress={() => setEstrellas(n)}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel={`Calificar con ${n}`}>
                  <Ionicons
                    name={n <= estrellas ? 'star' : 'star-outline'}
                    size={34}
                    color={theme.warning}
                  />
                </Pressable>
              ))}
            </View>
            <TextInput
              style={[
                styles.comentario,
                { color: theme.text, borderColor: theme.border, backgroundColor: theme.background },
              ]}
              placeholder="Deja un comentario (opcional)"
              placeholderTextColor={theme.textSecondary}
              value={comentario}
              onChangeText={setComentario}
              multiline
            />
            <Button label="Guardar" disabled={estrellas === 0} onPress={() => guardarCalificacion(estrellas)} />
            <Pressable onPress={() => guardarCalificacion(null)} accessibilityRole="button" style={styles.omitir}>
              <ThemedText type="linkPrimary">Omitir</ThemedText>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  header: {
    minHeight: 60,
    borderBottomWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.two,
  },
  headerMeta: {
    flex: 1,
    gap: Spacing.one,
  },
  terminarBtn: {
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
  },
  pressed: {
    opacity: 0.7,
  },
  lista: {
    padding: Spacing.four,
    gap: Spacing.three,
    flexGrow: 1,
  },
  hoyPill: {
    alignSelf: 'center',
    marginBottom: Spacing.three,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  filaUser: {
    justifyContent: 'flex-end',
  },
  burbuja: {
    maxWidth: '78%',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.one,
  },
  textoUser: {
    color: '#FFFFFF',
  },
  horaUser: {
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'right',
  },
  horaBot: {
    textAlign: 'right',
  },
  typing: {
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  footer: {
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  inputBar: {
    minHeight: 54,
    borderWidth: 1,
    borderRadius: Radius.xl,
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    paddingVertical: Spacing.one,
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    fontSize: 16,
    maxHeight: 120,
    paddingVertical: Spacing.two,
  },
  send: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    color: '#FFFFFF',
    fontSize: 18,
  },
  disclaimer: {
    textAlign: 'center',
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: Spacing.four,
  },
  ratingCard: {
    borderRadius: Radius.lg,
    padding: Spacing.five,
    gap: Spacing.three,
  },
  estrellas: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  comentario: {
    minHeight: 72,
    borderWidth: 1,
    borderRadius: Radius.md,
    padding: Spacing.three,
    fontSize: 15,
    textAlignVertical: 'top',
  },
  omitir: {
    alignSelf: 'center',
  },
});
