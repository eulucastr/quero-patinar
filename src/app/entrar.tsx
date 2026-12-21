import Ionicons from '@react-native-vector-icons/ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/app-text';
import { Button } from '@/components/ui/button';
import { FormScreen } from '@/components/ui/form-screen';
import { TextField } from '@/components/ui/text-field';
import { signInWithGoogle } from '@/lib/google';
import { supabase } from '@/lib/supabase';
import { radius, spacing, useAppTheme } from '@/theme';

const ERRORS: Record<string, string> = {
  invalid_credentials: 'E-mail ou senha incorretos.',
  user_already_exists: 'Já existe uma conta com esse e-mail.',
  weak_password: 'Senha fraca. Use uma senha maior.',
  email_not_confirmed: 'Confirme seu e-mail antes de entrar.',
  over_request_rate_limit: 'Muitas tentativas. Espere um pouco.',
  over_email_send_rate_limit: 'Muitas tentativas. Espere um pouco.',
};

export default function EntrarScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useAppTheme();
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null);
  const [sending, setSending] = useState(false);

  async function submit() {
    if (!supabase) return;
    if (!email.includes('@')) return setMessage({ text: 'Escreva seu e-mail.', isError: true });
    if (password.length < 8) {
      return setMessage({ text: 'A senha precisa de pelo menos 8 caracteres.', isError: true });
    }

    setMessage(null);
    setSending(true);
    const credentials = { email: email.trim(), password };
    const { data, error } = creating
      ? await supabase.auth.signUp(credentials)
      : await supabase.auth.signInWithPassword(credentials);
    setSending(false);

    if (error) {
      setMessage({
        text: ERRORS[error.code ?? ''] ?? 'Não foi possível entrar. Tente de novo.',
        isError: true,
      });
    } else if (!data.session) {
      // Acontece quando a confirmação de e-mail está ligada no Supabase.
      setCreating(false);
      setMessage({ text: 'Enviamos um e-mail para confirmar sua conta.', isError: false });
    }
  }

  async function continueWithGoogle() {
    setMessage(null);
    setSending(true);
    try {
      await signInWithGoogle();
    } catch {
      setMessage({ text: 'Não foi possível entrar com o Google. Tente de novo.', isError: true });
    } finally {
      setSending(false);
    }
  }

  return (
    <FormScreen>
      <View style={[styles.header, { paddingTop: insets.top + spacing.xl }]}>
        <View style={[styles.mark, { backgroundColor: colors.primary }]}>
          <Ionicons name="location" size={36} color={colors.onPrimary} />
        </View>
        <View style={styles.dots}>
          {[colors.spot, colors.group, colors.event].map((color) => (
            <View key={color} style={[styles.dot, { backgroundColor: color }]} />
          ))}
        </View>
        <AppText variant="title">Quero Patinar</AppText>
        <AppText color="textMuted">
          {creating ? 'Crie sua conta.' : 'Entre para encontrar seu próximo rolê.'}
        </AppText>
      </View>
      <TextField
        label="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        textContentType="emailAddress"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextField
        label="Senha"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        textContentType={creating ? 'newPassword' : 'password'}
        autoComplete={creating ? 'new-password' : 'current-password'}
        autoCapitalize="none"
      />
      {message && (
        <AppText variant="label" color={message.isError ? 'danger' : 'tint'}>
          {message.text}
        </AppText>
      )}
      <Button
        label={sending ? 'Aguarde…' : creating ? 'Criar conta' : 'Entrar'}
        onPress={submit}
        disabled={sending}
      />
      <AppText variant="label" color="textMuted" style={styles.divider}>
        ou
      </AppText>
      <Pressable
        accessibilityRole="button"
        onPress={continueWithGoogle}
        disabled={sending}
        style={({ pressed }) => [
          styles.google,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed || sending ? 0.7 : 1,
          },
        ]}>
        <Ionicons name="logo-google" size={20} color={colors.text} />
        <AppText variant="label">Continuar com Google</AppText>
      </Pressable>
      <Button
        label={creating ? 'Já tenho conta' : 'Quero me cadastrar'}
        variant="accent"
        onPress={() => {
          setCreating(!creating);
          setMessage(null);
        }}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  divider: {
    textAlign: 'center',
  },
  google: {
    flexDirection: 'row',
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  header: {
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  mark: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginVertical: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radius.pill,
  },
});
