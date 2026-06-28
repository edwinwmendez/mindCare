import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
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

function calcularDelayEscritura(texto: string) {
  const aleatorio = Math.random() * 700;
  return Math.min(700 + Math.min(texto.length * 16, 2600) + aleatorio, 3800);
}

export default function ConversacionScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { sesion, categoria } = useLocalSearchParams<{ sesion: string; categoria: Categoria }>();
  const cat = (categoria ?? 'general') as Categoria;

  const listaRef = useRef<FlatList<Burbuja>>(null);
  const inicioRef = useRef(Date.now());
  const nudgesRef = useRef(0);
  const enviandoRef = useRef(false);
  const montadoRef = useRef(true);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [mensajes, setMensajes] = useState<Burbuja[]>([
    { id: 'bienvenida', sender: 'bot', text: BIENVENIDAS[cat], time: horaActual() },
  ]);
  const [texto, setTexto] = useState('');
  const [enviando, setEnviando] = useState(false);

  const limpiarTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  // Programa un mensaje proactivo si la persona se queda en silencio. SOLO se llama
  // en chat activo (fresco o tras enviar), nunca al solo visualizar una conversación
  // reabierta desde el historial. Los nudges son efímeros: no se persisten.
  const programarNudge = useCallback(() => {
    limpiarTimer();
    timerRef.current = setTimeout(() => {
      if (enviandoRef.current || nudgesRef.current >= NUDGES.length) return;
      const contenido = NUDGES[nudgesRef.current];
      nudgesRef.current += 1;
      setMensajes((prev) => [...prev, { id: nuevoId('n'), sender: 'bot', text: contenido, time: horaActual() }]);
      programarNudge();
    }, 26000 + Math.random() * 12000);
  }, [limpiarTimer]);

  useEffect(() => {
    montadoRef.current = true;
    return () => {
      montadoRef.current = false;
      limpiarTimer();
    };
  }, [limpiarTimer]);

  // Carga inicial: si la sesión ya tiene mensajes (reabierta desde el historial) los
  // mostramos y NO disparamos nudge (solo se está viendo). Si es un chat fresco,
  // recién ahí programamos el nudge proactivo.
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

  const terminar = useCallback(() => {
    limpiarTimer();
    if (sesion) {
      const duracion = Math.max(1, Math.round((Date.now() - inicioRef.current) / 1000));
      disparar(supabase.from('sesiones').update({ duracion }).eq('id_sesion', sesion));
    }
    router.back();
  }, [sesion, limpiarTimer]);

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
});
