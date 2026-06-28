// src/services/notificaciones.ts
// Notificaciones locales de MindCare (recordatorios).
//
// expo-notifications fue REMOVIDO de Expo Go (SDK 53+): incluso IMPORTAR el módulo
// lanza una excepción en Expo Go. Por eso aquí NO se importa de forma estática.
// Se carga con import() dinámico SOLO dentro de funciones, y SOLO después de
// confirmar que NO estamos en Expo Go. Así Metro nunca evalúa el módulo en Expo Go.
//
// En Expo Go todas las funciones son no-op: la preferencia se sigue guardando en la
// BD; el agendado real solo ocurre en un development build (o app compilada).

import Constants, { ExecutionEnvironment } from 'expo-constants';

// Solo expo-constants es seguro de importar en Expo Go.
const NOTIFICACIONES_DISPONIBLES =
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

export type PreferenciasNotif = {
  recordatoriosDiarios: boolean;
  resumenSemanal: boolean;
};

let handlerConfigurado = false;

// Carga perezosa del módulo nativo. NUNCA se invoca en Expo Go (las funciones
// públicas cortan antes con NOTIFICACIONES_DISPONIBLES), así que el import()
// dinámico no se evalúa y no se produce el crash.
async function cargarNotificaciones() {
  const Notifications = await import('expo-notifications');

  if (!handlerConfigurado) {
    handlerConfigurado = true;
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }

  return Notifications;
}

export async function asegurarPermisosNotificaciones(): Promise<boolean> {
  if (!NOTIFICACIONES_DISPONIBLES) return false;

  const Notifications = await cargarNotificaciones();
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;

  const { status: nuevo } = await Notifications.requestPermissionsAsync();
  return nuevo === 'granted';
}

/**
 * Reprograma los recordatorios locales según las preferencias del usuario.
 * En Expo Go es no-op (la preferencia ya quedó guardada en la BD).
 */
export async function sincronizarRecordatorios(prefs: PreferenciasNotif): Promise<void> {
  if (!NOTIFICACIONES_DISPONIBLES) return;

  const Notifications = await cargarNotificaciones();
  await Notifications.cancelAllScheduledNotificationsAsync();

  if (!prefs.recordatoriosDiarios && !prefs.resumenSemanal) return;

  const permiso = await asegurarPermisosNotificaciones();
  if (!permiso) return;

  if (prefs.recordatoriosDiarios) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'MindCare',
        body: 'Tómate un momento para ti hoy. ¿Cómo te sientes?',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DAILY,
        hour: 20,
        minute: 0,
      },
    });
  }

  if (prefs.resumenSemanal) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: 'Tu resumen semanal',
        body: 'Revisa cómo te fue esta semana en MindCare.',
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: 1,
        hour: 9,
        minute: 0,
      },
    });
  }
}
