import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RangePhoto } from '@/components/RangePhoto';
import { Badge, Button, Empty, ErrorText, Loading, Segmented, Title, styles } from '@/components/ui';
import { Colors, Radius, Space } from '@/constants/Colors';
import { tap } from '@/lib/haptics';
import { listMyBookings } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { bookingState } from '@/lib/bookings';
import { formatDate } from '@/lib/dates';
import { BAY_LABEL, formatMYR, formatSlot } from '@/lib/pricing';
import { useFocusData } from '@/lib/useAsync';
import type { BookingWithDetails } from '@/types';

export default function MyBookings() {
  const { user } = useAuth();
  const { data, error, loading, reload } = useFocusData(() => listMyBookings(user!.id), [user?.id]);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');

  const list = useMemo(() => {
    const all = data ?? [];
    if (tab === 'upcoming') return all.filter((b) => bookingState(b) === 'upcoming');
    return all.filter((b) => bookingState(b) !== 'upcoming').reverse();
  }, [data, tab]);

  if (loading && !data) return <Loading />;

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScrollView
        contentContainerStyle={[styles.padded, styles.scrollBottom]}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={Colors.accent} />}
      >
        <Title eyebrow="Your tee times" subtitle="Tap a booking to show its QR code">My Bookings</Title>
        <Segmented
          value={tab}
          onChange={setTab}
          options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past & cancelled' }]}
        />
        <ErrorText>{error}</ErrorText>
        {list.length === 0 ? (
          <Empty
            icon="ticket-outline"
            title={tab === 'upcoming' ? 'No upcoming bookings' : 'Nothing here yet'}
            body={tab === 'upcoming' ? 'Book a bay and it will show up here.' : undefined}
            action={tab === 'upcoming' ? <Button title="Book a Bay" icon="golf" onPress={() => router.push('/bays')} /> : undefined}
          />
        ) : (
          list.map((b) => <BookingRow key={b.id} booking={b} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function BookingRow({ booking: b }: { booking: BookingWithDetails }) {
  const state = bookingState(b);
  const live = state === 'upcoming';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => { tap(); router.push(`/booking/${b.id}`); }}
      style={({ pressed }) => [
        { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, marginTop: Space.md, overflow: 'hidden' },
        pressed && { transform: [{ scale: 0.99 }] },
        !live && { opacity: 0.7 },
      ]}
    >
      <View style={{ flexDirection: 'row' }}>
        <RangePhoto range={b.range} fade={false} style={{ width: 92 }} />
        <View style={{ flex: 1, padding: Space.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <Text style={[styles.h3, { flex: 1, paddingRight: Space.sm }]} numberOfLines={1}>{b.range.short_name}</Text>
            <Badge
              label={live ? 'Confirmed' : state === 'cancelled' ? 'Cancelled' : 'Completed'}
              tone={live ? 'accent' : state === 'cancelled' ? 'danger' : 'muted'}
            />
          </View>
          <Text style={[styles.muted, { marginTop: 2 }]}>Bay {b.bay.bay_number} · {BAY_LABEL[b.bay.bay_type]}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Space.sm }}>
            <Ionicons name="calendar-outline" size={14} color={Colors.gold} />
            <Text style={[styles.body, { marginLeft: 6, fontSize: 14 }]}>{formatDate(b.booking_date)}</Text>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
            <Ionicons name="time-outline" size={14} color={Colors.gold} />
            <Text style={[styles.body, { marginLeft: 6, fontSize: 14 }]}>{formatSlot(b.start_hour, b.duration_hours)}</Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Space.sm }}>
            <Text style={[styles.muted, { letterSpacing: 1, fontSize: 12 }]}>{b.qr_code}</Text>
            <Text style={{ color: live ? Colors.accent : Colors.textSecondary, fontWeight: '700' }}>{formatMYR(b.total_price)}</Text>
          </View>
        </View>
      </View>
    </Pressable>
  );
}
