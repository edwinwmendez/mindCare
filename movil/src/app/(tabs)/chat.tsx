import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { StatusChip } from '@/components/ui/status-chip';
import { brandColors, Radius, Spacing } from '@/constants/theme';

type Message = {
  id: string;
  text: string;
  time: string;
  sender: 'user' | 'bot';
};

const messages: Message[] = [
  {
    id: '1',
    sender: 'user',
    text: 'Hola, me siento muy ansioso desde hace varios días.',
    time: '10:30',
  },
  {
    id: '2',
    sender: 'bot',
    text: 'Hola, gracias por confiar en mí. Lamento que te sientas así. Estoy aquí para escucharte y acompañarte.',
    time: '10:31',
  },
  {
    id: '3',
    sender: 'user',
    text: 'He tenido muchos pensamientos negativos y me cuesta dormir.',
    time: '10:32',
  },
  {
    id: '4',
    sender: 'bot',
    text: 'Entiendo, puede ser muy agotador. ¿Desde cuándo has estado sintiendo esto?',
    time: '10:32',
  },
];

export default function ChatScreen() {
  return (
    <ScreenContainer contentStyle={styles.screenContent}>
      <Card variant="soft" style={styles.testCard}>
        <View style={styles.testCardText}>
          <ThemedText type="sectionTitle">Laboratorio de IA</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Prueba el proxy real de MindCare con Groq/Gemini antes de integrarlo al flujo final.
          </ThemedText>
        </View>
        <Button
          label="Abrir chat de prueba"
          accessibilityLabel="Abrir pantalla de prueba del chat con IA"
          onPress={() => router.push('/chat-prueba')}
        />
      </Card>

      <Card style={styles.chatPanel}>
        <View style={styles.chatHeader}>
          <View style={styles.backCircle}>
            <ThemedText type="sectionTitle" style={styles.backText}>
              ‹
            </ThemedText>
          </View>
          <MindCareLogo compact markOnly />
          <View style={styles.headerMeta}>
            <ThemedText type="smallBold">MindCare Asistente</ThemedText>
            <StatusChip label="En línea" tone="success" />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Abrir chat de prueba con IA"
            onPress={() => router.push('/chat-prueba')}
            style={({ pressed }) => [styles.headerTestButton, pressed && styles.pressed]}>
            <ThemedText type="caption" style={styles.headerTestButtonText}>
              Probar IA
            </ThemedText>
          </Pressable>
        </View>

        <View style={styles.todayPill}>
          <ThemedText type="caption" themeColor="textSecondary">
            Hoy
          </ThemedText>
        </View>

        <View style={styles.messagesWrapper}>
          {messages.map((message) => (
            <View
              key={message.id}
              style={[styles.messageRow, message.sender === 'user' && styles.userMessageRow]}>
              {message.sender === 'bot' && <MindCareLogo compact markOnly />}
              <View style={[styles.bubble, message.sender === 'user' ? styles.userBubble : styles.botBubble]}>
                <ThemedText
                  type="small"
                  style={message.sender === 'user' ? styles.userBubbleText : styles.botBubbleText}>
                  {message.text}
                </ThemedText>
                <ThemedText
                  type="caption"
                  style={message.sender === 'user' ? styles.userTimeText : styles.botTimeText}>
                  {message.time}
                </ThemedText>
              </View>
            </View>
          ))}

          <View style={styles.messageRow}>
            <MindCareLogo compact markOnly />
            <View style={styles.typingBubble}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                •••
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Escribiendo...
              </ThemedText>
            </View>
          </View>
        </View>

        <View style={styles.inputBar}>
          <View style={styles.smileButton}>
            <ThemedText type="smallBold" themeColor="textSecondary">
              ☺
            </ThemedText>
          </View>
          <ThemedText type="small" themeColor="textSecondary" style={styles.inputPlaceholder}>
            Escribe tu mensaje...
          </ThemedText>
          <View style={styles.sendButton}>
            <ThemedText type="sectionTitle" style={styles.sendIcon}>
              ↗
            </ThemedText>
          </View>
        </View>

        <ThemedText type="caption" themeColor="textSecondary" style={styles.disclaimer}>
          ♧ MindCare no reemplaza atención profesional.
        </ThemedText>
      </Card>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    paddingTop: Spacing.two,
  },
  testCard: {
    gap: Spacing.four,
  },
  testCardText: {
    gap: Spacing.one,
  },
  chatPanel: {
    padding: 0,
    overflow: 'hidden',
    minHeight: 680,
  },
  chatHeader: {
    minHeight: 74,
    borderBottomWidth: 1,
    borderBottomColor: '#EDF2F4',
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  backCircle: {
    width: 34,
    height: 34,
    borderRadius: Radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backText: {
    color: brandColors.brandDark,
    fontSize: 28,
  },
  headerMeta: {
    flex: 1,
    gap: Spacing.one,
  },
  headerTestButton: {
    minHeight: 36,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.catGeneral,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.three,
  },
  headerTestButtonText: {
    color: brandColors.primary,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
  todayPill: {
    alignSelf: 'center',
    marginTop: Spacing.three,
    backgroundColor: '#EEF3F5',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.one,
    borderRadius: Radius.pill,
  },
  messagesWrapper: {
    padding: Spacing.three,
    gap: Spacing.three,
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
    maxWidth: '78%',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.one,
  },
  userBubble: {
    backgroundColor: brandColors.primary,
    borderBottomRightRadius: Radius.sm,
  },
  botBubble: {
    backgroundColor: '#F0F4F5',
    borderBottomLeftRadius: Radius.sm,
  },
  userBubbleText: {
    color: '#FFFFFF',
  },
  botBubbleText: {
    color: brandColors.textPrimary,
  },
  userTimeText: {
    color: 'rgba(255,255,255,0.78)',
    textAlign: 'right',
  },
  botTimeText: {
    color: brandColors.textSecondary,
    textAlign: 'right',
  },
  typingBubble: {
    flexDirection: 'row',
    gap: Spacing.two,
    alignItems: 'center',
    backgroundColor: '#F0F4F5',
    borderRadius: Radius.lg,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  inputBar: {
    marginHorizontal: Spacing.three,
    marginTop: 'auto',
    minHeight: 54,
    borderWidth: 1,
    borderColor: '#E0E8EB',
    borderRadius: Radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.three,
    paddingRight: Spacing.one,
    gap: Spacing.two,
  },
  smileButton: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputPlaceholder: {
    flex: 1,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: brandColors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendIcon: {
    color: '#FFFFFF',
  },
  disclaimer: {
    textAlign: 'center',
    paddingTop: Spacing.three,
    paddingBottom: Spacing.four,
  },
});
