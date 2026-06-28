import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import {
  CATEGORIAS,
  Categoria,
  enviarMensaje,
  MensajeHistorial,
  RespuestaLLM,
} from '@/services/llm';

type MensajePrueba = {
  id: string;
  role: MensajeHistorial['role'];
  content: string;
  time: string;
  provider?: RespuestaLLM['provider'];
  model?: string;
  safetyFlag?: boolean;
};

const mensajeInicial: MensajePrueba = {
  id: 'inicio',
  role: 'assistant',
  content:
    'Hola, soy el chat de prueba de MindCare. Elige una categoría y escribe un mensaje para probar la Edge Function real.',
  time: obtenerHora(),
};

function obtenerHora() {
  return new Date().toLocaleTimeString('es-PE', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function crearId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function ChatPruebaScreen() {
  const theme = useTheme();
  const listRef = useRef<FlatList<MensajePrueba>>(null);
  const [sessionId] = useState(() => `prueba-${Date.now()}`);
  const [categoria, setCategoria] = useState<Categoria>('ansiedad');
  const [mensaje, setMensaje] = useState('');
  const [mensajes, setMensajes] = useState<MensajePrueba[]>([mensajeInicial]);
  const [enviando, setEnviando] = useState(false);
  const [ultimoError, setUltimoError] = useState<string | null>(null);

  const categorias = useMemo(
    () => Object.entries(CATEGORIAS) as [Categoria, (typeof CATEGORIAS)[Categoria]][],
    [],
  );

  useEffect(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, [mensajes.length, enviando]);

  const enviar = useCallback(async () => {
    const texto = mensaje.trim();
    if (!texto || enviando) return;

    const historial = mensajes
      .filter((item) => item.id !== 'inicio')
      .slice(-10)
      .map<MensajeHistorial>((item) => ({
        role: item.role,
        content: item.content,
      }));

    const mensajeUsuario: MensajePrueba = {
      id: crearId('usuario'),
      role: 'user',
      content: texto,
      time: obtenerHora(),
    };

    setMensajes((actuales) => [...actuales, mensajeUsuario]);
    setMensaje('');
    setUltimoError(null);
    setEnviando(true);

    try {
      const respuesta = await enviarMensaje(sessionId, categoria, texto, historial);
      const mensajeAsistente: MensajePrueba = {
        id: crearId('asistente'),
        role: 'assistant',
        content: respuesta.reply,
        time: obtenerHora(),
        provider: respuesta.provider,
        model: respuesta.model,
        safetyFlag: respuesta.safetyFlag,
      };

      setMensajes((actuales) => [...actuales, mensajeAsistente]);

      if (respuesta.error) {
        setUltimoError(respuesta.error);
      }
    } catch (err) {
      setUltimoError(String(err));
    } finally {
      setEnviando(false);
    }
  }, [categoria, enviando, mensaje, mensajes, sessionId]);

  const renderMensaje = useCallback(
    ({ item }: { item: MensajePrueba }) => {
      const esUsuario = item.role === 'user';

      return (
        <View style={[styles.messageRow, esUsuario && styles.userMessageRow]}>
          {!esUsuario && <MindCareLogo compact markOnly />}
          <View
            style={[
              styles.bubble,
              esUsuario ? styles.userBubble : styles.assistantBubble,
              { borderColor: theme.border },
            ]}>
            <ThemedText type="small" style={esUsuario ? styles.userBubbleText : undefined}>
              {item.content}
            </ThemedText>
            <View style={styles.messageMeta}>
              <ThemedText
                type="caption"
                style={esUsuario ? styles.userMetaText : styles.assistantMetaText}>
                {item.time}
              </ThemedText>
              {!esUsuario && item.provider ? (
                <ThemedText type="caption" themeColor="textSecondary">
                  {item.provider}
                  {item.model ? ` · ${item.model}` : ''}
                  {item.safetyFlag ? ' · safety' : ''}
                </ThemedText>
              ) : null}
            </View>
          </View>
        </View>
      );
    },
    [theme.border],
  );

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardAvoidingView}>
        <View style={styles.container}>
          <Card style={styles.headerCard}>
            <View style={styles.headerRow}>
              <MindCareLogo compact />
              <View style={styles.headerText}>
                <ThemedText type="sectionTitle">Chat de prueba IA</ThemedText>
                <ThemedText type="small" themeColor="textSecondary">
                  Edge Function real · Groq primero · Gemini como respaldo
                </ThemedText>
              </View>
            </View>

            <View style={styles.categoryList}>
              {categorias.map(([key, value]) => {
                const activo = categoria === key;

                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Usar categoría ${value.label}`}
                    key={key}
                    onPress={() => setCategoria(key)}
                    style={[
                      styles.categoryChip,
                      { borderColor: activo ? value.color : theme.border },
                      activo && { backgroundColor: value.color },
                    ]}>
                    <ThemedText
                      type="caption"
                      style={activo ? styles.categoryChipActiveText : undefined}>
                      {value.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          </Card>

          <FlatList
            ref={listRef}
            data={mensajes}
            keyExtractor={(item) => item.id}
            renderItem={renderMensaje}
            contentContainerStyle={styles.messagesContent}
            style={styles.messagesList}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={
              enviando ? (
                <View style={styles.loadingRow}>
                  <MindCareLogo compact markOnly />
                  <View style={[styles.loadingBubble, { borderColor: theme.border }]}>
                    <ThemedText type="smallBold" themeColor="textSecondary">
                      MindCare está respondiendo...
                    </ThemedText>
                  </View>
                </View>
              ) : null
            }
          />

          {ultimoError ? (
            <Card variant="soft" style={styles.errorCard}>
              <ThemedText type="smallBold" themeColor="error">
                Aviso técnico
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                {ultimoError}
              </ThemedText>
            </Card>
          ) : null}

          <View style={[styles.inputPanel, { backgroundColor: theme.card, borderColor: theme.border }]}>
            <TextInput
              multiline
              accessibilityLabel="Mensaje para probar el chat de MindCare"
              editable={!enviando}
              placeholder="Escribe un mensaje para probar Groq/Gemini..."
              placeholderTextColor={brandColors.textSecondary}
              value={mensaje}
              onChangeText={setMensaje}
              style={[styles.input, { color: theme.textPrimary }]}
            />
            <Button
              label="Enviar"
              loading={enviando}
              disabled={!mensaje.trim()}
              onPress={enviar}
              accessibilityLabel="Enviar mensaje al chat de prueba"
              style={styles.sendButton}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  headerCard: {
    gap: Spacing.three,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  headerText: {
    flex: 1,
    gap: Spacing.one,
  },
  categoryList: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  categoryChip: {
    minHeight: 36,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.three,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryChipActiveText: {
    color: brandColors.brandDark,
    fontWeight: '700',
  },
  messagesList: {
    flex: 1,
  },
  messagesContent: {
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  messageRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: Spacing.two,
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  bubble: {
    maxWidth: '82%',
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.two,
  },
  userBubble: {
    backgroundColor: brandColors.primary,
    borderColor: brandColors.primary,
    borderBottomRightRadius: Radius.sm,
  },
  assistantBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: Radius.sm,
  },
  userBubbleText: {
    color: '#FFFFFF',
  },
  messageMeta: {
    gap: Spacing.half,
  },
  userMetaText: {
    color: 'rgba(255,255,255,0.76)',
    textAlign: 'right',
  },
  assistantMetaText: {
    color: brandColors.textSecondary,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  loadingBubble: {
    borderWidth: 1,
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    backgroundColor: '#FFFFFF',
  },
  errorCard: {
    gap: Spacing.one,
  },
  inputPanel: {
    borderWidth: 1,
    borderRadius: Radius.xl,
    padding: Spacing.two,
    gap: Spacing.two,
  },
  input: {
    minHeight: 76,
    maxHeight: 140,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
    fontSize: 15,
    lineHeight: 22,
  },
  sendButton: {
    borderRadius: Radius.lg,
  },
});
