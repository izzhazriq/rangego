import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { FeaturedRangeCard, RangeCard } from '@/components/RangeCard';
import { RangePhoto } from '@/components/RangePhoto';
import { TipCard } from '@/components/TipCard';
import { Chip, Empty, ErrorText, Loading, Screen, SectionHeader, styles } from '@/components/ui';
import { Colors, Gradients, Radius, Space } from '@/constants/Colors';
import { PROMOTIONS } from '@/data/sample';
import { TIPS } from '@/data/tips';
import { getProfile, listMyBookings, listRanges } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { bookingState } from '@/lib/bookings';
import { formatDate } from '@/lib/dates';
import { tap } from '@/lib/haptics';
import { formatSlot } from '@/lib/pricing';
import { useFocusData } from '@/lib/useAsync';

const ALL = 'All';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Explore() {
  const { user } = useAuth();
  const { width } = useWindowDimensions();
  const { data, error, loading } = useFocusData(async () => {
    const [ranges, bookings, profile] = await Promise.all([
      listRanges(),
      user ? listMyBookings(user.id) : Promise.resolve([]),
      user ? getProfile(user.id, user.email) : Promise.resolve(null),
    ]);
    return { ranges, next: bookings.find((b) => bookingState(b) === 'upcoming') ?? null, name: profile?.full_name ?? '' };
  }, [user?.id]);
  const [query, setQuery] = useState('');
  const [state, setState] = useState(ALL);

  const ranges = data?.ranges ?? [];
  const states = useMemo(() => [ALL, ...new Set(ranges.map((r) => r.state))], [ranges]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ranges.filter(
      (r) => (state === ALL || r.state === state) && (!q || `${r.name} ${r.location} ${r.state}`.toLowerCase().includes(q)),
    );
  }, [ranges, query, state]);

  if (loading && !data) return <Loading />;
  const browsing = query.trim() !== '' || state !== ALL;
  const cardW = Math.min(width - Space.lg * 2 - 24, 360);
  const first = data?.name.split(' ')[0];

  return (
    <Screen>
      <View style={[styles.row, { marginBottom: Space.lg }]}>
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>{greeting()}{first ? `, ${first}` : ''}</Text>
          <Text style={styles.title}>Find your bay</Text>
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Profile" onPress={() => router.push('/profile')}>
          <LinearGradient colors={Gradients.gold} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#1E1504', fontWeight: '800', fontSize: 16 }}>{(first?.[0] ?? user?.email[0] ?? 'G').toUpperCase()}</Text>
          </LinearGradient>
        </Pressable>
      </View>

      <View style={[styles.input, styles.row, { borderRadius: 14 }]}>
        <Ionicons name="search" size={18} color={Colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search ranges, areas or states"
          placeholderTextColor={Colors.textTertiary}
          style={{ flex: 1, color: Colors.text, fontSize: 16, marginLeft: 8, height: '100%' }}
          accessibilityLabel="Search ranges"
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Space.md, marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
        {states.map((s) => <Chip key={s} label={s} selected={s === state} onPress={() => setState(s)} />)}
      </ScrollView>

      <ErrorText>{error}</ErrorText>

      {browsing ? (
        <>
          <SectionHeader title={`${filtered.length} ${filtered.length === 1 ? 'range' : 'ranges'}`} action="Clear" onAction={() => { setQuery(''); setState(ALL); }} />
          {filtered.length === 0 ? (
            <Empty icon="search" title="No ranges found" body="Try another name, area or state." />
          ) : (
            filtered.map((r) => <RangeCard key={r.id} range={r} />)
          )}
        </>
      ) : (
        <>
          {data?.next ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Your next booking"
              onPress={() => { tap(); router.push(`/booking/${data.next!.id}`); }}
              style={{ marginTop: Space.lg }}
            >
              <RangePhoto range={data.next.range} style={{ height: 120, borderRadius: Radius.lg }}>
                <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: Space.lg, flexDirection: 'row', alignItems: 'flex-end' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: Colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>NEXT SESSION</Text>
                    <Text style={[styles.h3, { color: '#fff', marginTop: 2 }]} numberOfLines={1}>{data.next.range.short_name} · Bay {data.next.bay.bay_number}</Text>
                    <Text style={{ color: 'rgba(255,255,255,0.8)', marginTop: 2 }}>
                      {formatDate(data.next.booking_date)} · {formatSlot(data.next.start_hour, data.next.duration_hours)}
                    </Text>
                  </View>
                  <View style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 999, padding: 8 }}>
                    <Ionicons name="qr-code" size={20} color="#fff" />
                  </View>
                </View>
              </RangePhoto>
            </Pressable>
          ) : null}

          <SectionHeader title="Featured" action="Book now" onAction={() => router.push('/bays')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={cardW + Space.md} decelerationRate="fast" style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
            {ranges.filter((r) => r.is_featured).map((r) => <FeaturedRangeCard key={r.id} range={r} width={cardW} />)}
          </ScrollView>

          <SectionHeader title="Offers" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
            {PROMOTIONS.map((p, i) => (
              <LinearGradient
                key={p.id}
                colors={i % 2 ? ['rgba(233,196,106,0.25)', 'rgba(17,17,19,1)'] : ['rgba(31,229,143,0.25)', 'rgba(17,17,19,1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: 240, borderRadius: Radius.lg, padding: Space.lg, marginRight: Space.md, borderWidth: 1, borderColor: Colors.border }}
              >
                <Ionicons name={p.icon} size={22} color={i % 2 ? Colors.gold : Colors.accent} />
                <Text style={[styles.h3, { marginTop: Space.sm }]}>{p.title}</Text>
                <Text style={[styles.muted, { marginTop: 4, lineHeight: 19 }]}>{p.body}</Text>
              </LinearGradient>
            ))}
          </ScrollView>

          <SectionHeader title="All ranges" />
          {ranges.map((r) => <RangeCard key={r.id} range={r} />)}

          <SectionHeader title="Tips for your session" action="See all" onAction={() => router.push('/tips')} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
            {TIPS.slice(0, 4).map((t) => <TipCard key={t.id} tip={t} width={240} />)}
          </ScrollView>
        </>
      )}
    </Screen>
  );
}
