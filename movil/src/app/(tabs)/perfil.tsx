import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Switch, View } from 'react-native';

import { MindCareLogo } from '@/components/mindcare-logo';
import { ThemedText } from '@/components/themed-text';
import { Aviso } from '@/components/ui/aviso';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScreenContainer } from '@/components/ui/screen-container';
import { TextField } from '@/components/ui/text-field';
import { brandColors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { sincronizarRecordatorios } from '@/services/notificaciones';
import { supabase } from '@/services/supabase';

function calcularIniciales(nombre: string): string {
  const limpio = nombre.trim();
  if (!limpio) return '🙂';
  return limpio
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('');
}

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState<{ tone: 'success' | 'error'; texto: string } | null>(null);

  const [nombre, setNombre] = useState('');
  const [edad, setEdad] = useState('');
  const [objetivos, setObjetivos] = useState('');
  const [recordatorios, setRecordatorios] = useState(false);
  const [resumen, setResumen] = useState(false);

  useEffect(() => {
    if (!user) return;
    let activo = true;
    (async () => {
      const { data } = await supabase.from('perfiles').select('*').eq('id', user.id).single();
      if (!activo) return;
      if (data) {
        setNombre(data.nombre ?? '');
        setEdad(data.edad ? String(data.edad) : '');
        setObjetivos(data.objetivos ?? '');
        const prefs = (data.preferencias ?? {}) as Record<string, unknown>;
        setRecordatorios(Boolean(prefs.recordatorios_diarios));
        setResumen(Boolean(prefs.resumen_semanal));
      }
      setCargando(false);
    })();
    return () => {
      activo = false;
    };
  }, [user]);

  const guardar = async () => {
    if (!user) return;
    setAviso(null);

    const edadNum = edad.trim() ? Number(edad) : null;
    if (edadNum !== null && (!Number.isInteger(edadNum) || edadNum <= 0 || edadNum >= 120)) {
      setAviso({ tone: 'error', texto: 'Ingresa una edad válida (entre 1 y 119).' });
      return;
    }

    setGuardando(true);
    const { error } = await supabase
      .from('perfiles')
      .update({
        nombre: nombre.trim() || null,
        edad: edadNum,
        objetivos: objetivos.trim() || null,
        preferencias: { recordatorios_diarios: recordatorios, resumen_semanal: resumen },
        actualizado_en: new Date().toISOString(),
      })
      .eq('id', user.id);

    if (!error) {
      try {
        await sincronizarRecordatorios({ recordatoriosDiarios: recordatorios, resumenSemanal: resumen });
      } catch {
        // Las notificaciones no son críticas para guardar el perfil.
      }
    }

    setGuardando(false);
    setAviso(
      error
        ? { tone: 'error', texto: 'No pudimos guardar los cambios. Intenta de nuevo.' }
        : { tone: 'success', texto: 'Perfil actualizado.' },
    );
  };

  return (
    <ScreenContainer contentStyle={styles.content}>
      <View style={styles.darkHeader}>
        <MindCareLogo light />
        <ThemedText type="subtitle" style={styles.headerTitle}>
          Mi perfil
        </ThemedText>
        <View style={styles.avatar}>
          <ThemedText type="title" style={styles.avatarText}>
            {calcularIniciales(nombre)}
          </ThemedText>
        </View>
        <ThemedText type="small" style={styles.headerSubtitle}>
          {user?.email ?? ''}
        </ThemedText>
      </View>

      {cargando ? (
        <ActivityIndicator color={theme.primary} style={styles.loader} />
      ) : (
        <>
          {aviso ? <Aviso tone={aviso.tone}>{aviso.texto}</Aviso> : null}

          <Card style={styles.formCard}>
            <TextField
              label="Nombre completo"
              icon="person-outline"
              value={nombre}
              onChangeText={setNombre}
              inputProps={{ autoCapitalize: 'words', placeholder: 'Tu nombre y apellido' }}
            />
            <TextField
              label="Edad"
              icon="calendar-outline"
              value={edad}
              onChangeText={setEdad}
              inputProps={{ keyboardType: 'number-pad', placeholder: 'Tu edad', maxLength: 3 }}
            />
            <TextField
              label="Objetivos de bienestar"
              icon="heart-outline"
              value={objetivos}
              onChangeText={setObjetivos}
              inputProps={{
                placeholder: 'Cuéntanos qué te motiva y qué te gustaría lograr.',
                multiline: true,
              }}
            />
          </Card>

          <Card style={styles.formCard}>
            <ThemedText type="sectionTitle">Preferencias de notificación</ThemedText>
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <ThemedText type="smallBold">Recordatorios diarios</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  Recibe recordatorios para tus ejercicios y hábitos.
                </ThemedText>
              </View>
              <Switch
                value={recordatorios}
                onValueChange={setRecordatorios}
                trackColor={{ true: theme.primary, false: theme.border }}
                accessibilityLabel="Activar recordatorios diarios"
              />
            </View>
            <View style={styles.switchRow}>
              <View style={styles.switchText}>
                <ThemedText type="smallBold">Resumen semanal</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  Recibe un resumen de tu progreso cada semana.
                </ThemedText>
              </View>
              <Switch
                value={resumen}
                onValueChange={setResumen}
                trackColor={{ true: theme.primary, false: theme.border }}
                accessibilityLabel="Activar resumen semanal"
              />
            </View>
          </Card>

          <Button label="Guardar cambios" loading={guardando} onPress={guardar} />

          <ThemedText type="caption" themeColor="textSecondary" style={styles.privacidad}>
            🔒 Tu información está segura y nunca será compartida sin tu consentimiento.
          </ThemedText>

          <Button variant="secondary" label="Cerrar sesión" onPress={() => signOut()} />
        </>
      )}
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
    paddingVertical: Spacing.six,
    alignItems: 'center',
    gap: Spacing.two,
  },
  headerTitle: {
    color: '#FFFFFF',
  },
  avatar: {
    width: 84,
    height: 84,
    borderRadius: Radius.pill,
    backgroundColor: '#DDF6F1',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.two,
  },
  avatarText: {
    color: brandColors.primary,
  },
  headerSubtitle: {
    color: 'rgba(255,255,255,0.74)',
  },
  loader: {
    marginTop: Spacing.six,
  },
  formCard: {
    gap: Spacing.four,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  switchText: {
    flex: 1,
    gap: Spacing.half,
  },
  privacidad: {
    textAlign: 'center',
  },
});
