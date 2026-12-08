import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Text, View } from 'react-native';
import { AuthHeader } from '@/components/AuthHeader';
import { Button, ErrorText, Field, Screen, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
import { useAuth } from '@/lib/AuthContext';

export default function SignUp() {
  const { signUp } = useAuth();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const { needsConfirmation } = await signUp(email, password, name, phone);
      if (needsConfirmation) setNotice('Check your email to confirm your account, then sign in.');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Sign up failed.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen edges={['top', 'bottom']}>
        <AuthHeader title="Create account" subtitle="Book driving range bays across Malaysia." />
        <Field label="Full name" icon="person-outline" value={name} onChangeText={setName} autoComplete="name" placeholder="Your name" />
        <Field label="Phone number" icon="call-outline" value={phone} onChangeText={setPhone} keyboardType="phone-pad" autoComplete="tel" placeholder="+60 12-345 6789" />
        <Field label="Email" icon="mail-outline" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="you@example.com" />
        <Field label="Password" icon="lock-closed-outline" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" placeholder="At least 6 characters" />
        <ErrorText>{error}</ErrorText>
        {notice ? <Text style={{ color: Colors.accent, marginVertical: Space.sm }}>{notice}</Text> : null}
        <View style={{ marginTop: Space.sm }}>
          {notice ? (
            <Button title="Go to Sign In" onPress={() => router.replace('/login')} />
          ) : (
            <Button title="Create Account" onPress={submit} loading={busy} />
          )}
        </View>
        <Text style={[styles.muted, { textAlign: 'center', marginTop: Space.xl }]}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: Colors.accent, fontWeight: '600' }}>
            Sign in
          </Link>
        </Text>
      </Screen>
    </KeyboardAvoidingView>
  );
}
