import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Chip, Empty, ErrorText, Loading, Title, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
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
        <Title subtitle="Show the QR code at the counter">My Bookings</Title>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Upcoming" selected={tab === 'upcoming'} onPress={() => setTab('upcoming')} />
          <Chip label="Past & cancelled" selected={tab === 'past'} onPress={() => setTab('past')} />
        </View>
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
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/booking/${b.id}`)}
      style={({ pressed }) => [
        { backgroundColor: Colors.surface, borderRadius: 20, borderWidth: 1, borderColor: Colors.border, padding: Space.lg, marginTop: Space.md },
        pressed && { opacity: 0.85 },
      ]}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, paddingRight: Space.sm }}>
          <Text style={styles.h3}>{b.range.name}</Text>
          <Text style={[styles.muted, { marginTop: 2 }]}>
            Bay {b.bay.bay_number} · {BAY_LABEL[b.bay.bay_type]}
          </Text>
        </View>
        <Badge
          label={state === 'upcoming' ? 'Confirmed' : state === 'cancelled' ? 'Cancelled' : 'Completed'}
          tone={state === 'upcoming' ? 'accent' : state === 'cancelled' ? 'danger' : 'muted'}
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: Space.md }}>
        <Ionicons name="calendar-outline" size={15} color={Colors.textSecondary} />
        <Text style={[styles.body, { marginLeft: 6, fontSize: 15 }]}>{formatDate(b.booking_date)}</Text>
        <Ionicons name="time-outline" size={15} color={Colors.textSecondary} style={{ marginLeft: Space.md }} />
        <Text style={[styles.body, { marginLeft: 6, fontSize: 15 }]}>{formatSlot(b.start_hour, b.duration_hours)}</Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: Space.md }}>
        <Text style={styles.muted}>{b.qr_code}</Text>
        <Text style={{ color: Colors.accent, fontWeight: '700' }}>{formatMYR(b.total_price)}</Text>
      </View>
    </Pressable>
  );
}
