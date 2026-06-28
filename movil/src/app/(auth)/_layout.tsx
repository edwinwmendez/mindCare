import { Stack } from 'expo-router';

// La pantalla de inicio del grupo de auth es el login.
export const unstable_settings = {
  initialRouteName: 'login',
};

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
