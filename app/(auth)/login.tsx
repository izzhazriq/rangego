import { Link } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { AuthHeader } from '@/components/AuthHeader';
import { Button, ErrorText, Field, Screen, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
import { useAuth } from '@/lib/AuthContext';

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      await signIn(email, password);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign in failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <AuthHeader title="Welcome back" subtitle="Sign in to book your next bay." />
        <Field label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="At least 6 characters" onSubmitEditing={submit} />
        <ErrorText>{error}</ErrorText>
        <View style={{ marginTop: Space.sm }}>
          <Button title="Sign In" onPress={submit} loading={busy} />
        </View>
        <Text style={[styles.muted, { textAlign: 'center', marginTop: Space.xl }]}>
          New to RangeGo?{' '}
          <Link href="/signup" style={{ color: Colors.accent, fontWeight: '600' }}>
            Create an account
          </Link>
        </Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}
