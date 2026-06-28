import { Ionicons } from '@expo/vector-icons';
import { useState, type ComponentProps } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type NombreIcono = ComponentProps<typeof Ionicons>['name'];

type TextFieldProps = {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  icon?: NombreIcono;
  error?: string;
  secureTextEntry?: boolean;
  onBlur?: () => void;
  inputProps?: Omit<
    TextInputProps,
    'value' | 'onChangeText' | 'onBlur' | 'secureTextEntry' | 'style' | 'placeholderTextColor'
  >;
};

export function TextField({
  label,
  value,
  onChangeText,
  icon,
  error,
  secureTextEntry = false,
  onBlur,
  inputProps,
}: TextFieldProps) {
  const theme = useTheme();
  const [enfocado, setEnfocado] = useState(false);
  const [oculto, setOculto] = useState(secureTextEntry);

  const colorBorde = error ? theme.error : enfocado ? theme.accent : theme.border;

  return (
    <View style={styles.wrapper}>
      <ThemedText type="caption">{label}</ThemedText>
      <View style={[styles.field, { borderColor: colorBorde, backgroundColor: theme.card }]}>
        {icon ? <Ionicons name={icon} size={20} color={theme.textSecondary} /> : null}
        <TextInput
          style={[styles.input, { color: theme.text }]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setEnfocado(true)}
          onBlur={() => {
            setEnfocado(false);
            onBlur?.();
          }}
          secureTextEntry={secureTextEntry && oculto}
          placeholderTextColor={theme.textSecondary}
          accessibilityLabel={label}
          {...inputProps}
        />
        {secureTextEntry ? (
          <Pressable
            onPress={() => setOculto((prev) => !prev)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={oculto ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            style={styles.toggle}>
            <Ionicons
              name={oculto ? 'eye-outline' : 'eye-off-outline'}
              size={22}
              color={theme.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <ThemedText type="caption" style={{ color: theme.error }}>
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: Spacing.one,
  },
  field: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: Spacing.two,
  },
  toggle: {
    paddingLeft: Spacing.one,
  },
});
