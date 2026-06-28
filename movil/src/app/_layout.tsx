import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar as NativeStatusBar, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { brandColors } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

function RootNavigator() {
  const { session, loading } = useAuth();
  const theme = useTheme();

  // Mientras se resuelve la sesión mostramos un lienzo del color del tema
  // para evitar parpadeos de contenido incorrecto antes de decidir la ruta.
  if (loading) {
    return <View style={{ flex: 1, backgroundColor: theme.background }} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!!session}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="conversacion" />
        <Stack.Screen name="ejercicios" />
        <Stack.Screen name="ejercicio" />
        <Stack.Screen name="evaluacion" />
        <Stack.Screen name="historial" />
        <Stack.Screen name="progreso" />
        <Stack.Screen name="chat-prueba" />
      </Stack.Protected>
      <Stack.Protected guard={!session}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      {/* Accesible en cualquier estado: se abre desde el enlace de recuperación. */}
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <NativeStatusBar
        animated
        backgroundColor={brandColors.surface}
        barStyle="dark-content"
        translucent={false}
      />
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <RootNavigator />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
