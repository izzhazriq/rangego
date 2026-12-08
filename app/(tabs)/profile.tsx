import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Platform, Text, View } from 'react-native';
import { Badge, Button, Card, Chip, ErrorText, Field, InfoRow, Loading, Screen, SectionHeader, Title, styles } from '@/components/ui';
import { Colors, Gradients, Space } from '@/constants/Colors';
import { getProfile, updateProfile } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { isDemoMode } from '@/lib/supabase';
import type { Profile } from '@/types';

const HANDICAPS = ['Beginner', '28+', '19–27', '10–18', '0–9', 'Scratch'];

export default function ProfileScreen() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProfile(user.id, user.email).then(setProfile).catch((e) => setError(String(e.message ?? e)));
  }, [user]);

  if (!profile) return <Loading />;
  const set = (patch: Partial<Profile>) => {
    setProfile({ ...profile, ...patch });
    setSaved(false);
  };

  async function save() {
    setSaving(true);
    setError('');
    try {
      setProfile(await updateProfile(profile!));
      setSaved(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save.');
    } finally {
      setSaving(false);
    }
  }

  function confirmSignOut() {
    if (Platform.OS === 'web') {
      signOut();
      return;
    }
    Alert.alert('Sign out?', undefined, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
    ]);
  }

  const initials = (profile.full_name || profile.email).split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <Screen>
      <Title eyebrow="Account">Profile</Title>
      <Card glow style={{ flexDirection: 'row', alignItems: 'center' }}>
        <LinearGradient colors={Gradients.gold} style={{ width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#1E1504', fontSize: 22, fontWeight: '800' }}>{initials}</Text>
        </LinearGradient>
        <View style={{ marginLeft: Space.md, flex: 1 }}>
          <Text style={styles.h3}>{profile.full_name || 'Golfer'}</Text>
          <Text style={styles.muted}>{profile.email}</Text>
          {isDemoMode ? <View style={{ marginTop: 6 }}><Badge label="Demo mode" tone="gold" icon="flask-outline" /></View> : null}
        </View>
      </Card>

      <SectionHeader title="Your details" />
      <Field label="Full name" icon="person-outline" value={profile.full_name} onChangeText={(full_name) => set({ full_name })} placeholder="Your name" />
      <Field label="Phone number" icon="call-outline" value={profile.phone} onChangeText={(phone) => set({ phone })} keyboardType="phone-pad" placeholder="+60 12-345 6789" />
      <Text style={[styles.muted, { marginBottom: 6, fontSize: 13 }]}>Handicap level</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {HANDICAPS.map((h) => (
          <Chip key={h} label={h} selected={profile.handicap_level === h} onPress={() => set({ handicap_level: h })} />
        ))}
      </View>
      <ErrorText>{error}</ErrorText>
      <View style={{ marginTop: Space.md }}>
        <Button title={saved ? 'Saved' : 'Save Changes'} icon={saved ? 'checkmark' : undefined} onPress={save} loading={saving} />
      </View>

      <SectionHeader title="More" />
      <Card style={{ padding: 0 }}>
        <InfoRow icon="ticket-outline" label="My bookings" onPress={() => router.push('/bookings')} />
        <InfoRow icon="bulb-outline" label="Tips & tricks" onPress={() => router.push('/tips')} />
        <InfoRow
          icon={isDemoMode ? 'flask-outline' : 'cloud-done-outline'}
          label={isDemoMode ? 'Sample data on this device' : 'Connected to Supabase'}
          last
        />
      </Card>
      <View style={{ marginTop: Space.lg }}>
        <Button title="Sign Out" variant="danger" icon="log-out-outline" onPress={confirmSignOut} />
      </View>
    </Screen>
  );
}
