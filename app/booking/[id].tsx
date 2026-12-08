import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Badge, Button, Card, Empty, ErrorText, Loading, Row, Screen, SectionLabel, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
import { SAMPLE_ADD_ONS } from '@/data/sample';
import { cancelBooking, getBooking, listAddOns } from '@/lib/api';
import { bookingState } from '@/lib/bookings';
import { formatDate } from '@/lib/dates';
import { BAY_LABEL, formatMYR, formatSlot } from '@/lib/pricing';
import { isDemoMode } from '@/lib/supabase';
import { useFocusData } from '@/lib/useAsync';

export default function BookingDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading, reload } = useFocusData(async () => {
    const [booking, addOns] = await Promise.all([getBooking(id), isDemoMode ? SAMPLE_ADD_ONS : listAddOns()]);
    return { booking, addOns };
  }, [id]);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  if (loading && !data) return <Loading />;
  const b = data?.booking;
  if (!b) {
    return (
      <Screen edges={[]}>
        <ErrorText>{error}</ErrorText>
        <Empty icon="ticket-outline" title="Booking not found" />
      </Screen>
    );
  }

  const state = bookingState(b);
  const addOns = data!.addOns.filter((a) => b.add_on_ids.includes(a.id));

  async function doCancel() {
    setCancelling(true);
    setCancelError('');
    try {
      await cancelBooking(b!.id);
      await reload();
    } catch (e) {
      setCancelError(e instanceof Error ? e.message : 'Could not cancel.');
    } finally {
      setCancelling(false);
    }
  }

  function confirmCancel() {
    const msg = `Cancel ${b!.qr_code} on ${formatDate(b!.booking_date)}?`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm?.(msg)) doCancel();
      return;
    }
    Alert.alert('Cancel booking?', msg, [
      { text: 'Keep Booking', style: 'cancel' },
      { text: 'Cancel Booking', style: 'destructive', onPress: doCancel },
    ]);
  }

  return (
    <Screen edges={[]}>
      <Card style={{ alignItems: 'center', paddingVertical: Space.xl }}>
        <Badge
          label={state === 'upcoming' ? 'Confirmed' : state === 'cancelled' ? 'Cancelled' : 'Completed'}
          tone={state === 'upcoming' ? 'accent' : state === 'cancelled' ? 'danger' : 'muted'}
        />
        <View style={{ backgroundColor: '#fff', padding: 14, borderRadius: 16, marginTop: Space.lg, opacity: state === 'upcoming' ? 1 : 0.3 }}>
          <QRCode value={`RANGEGO:${b.qr_code}`} size={180} />
        </View>
        <Text style={[styles.h2, { marginTop: Space.lg, letterSpacing: 2 }]}>{b.qr_code}</Text>
        <Text style={[styles.muted, { marginTop: 4 }]}>Show this code at the counter</Text>
      </Card>

      <SectionLabel>Details</SectionLabel>
      <Card>
        <Text style={styles.h3}>{b.range.name}</Text>
        <Text style={[styles.muted, { marginTop: 2 }]}>{b.range.location}</Text>
        <Detail icon="golf-outline" text={`Bay ${b.bay.bay_number} · ${BAY_LABEL[b.bay.bay_type]}`} />
        <Detail icon="calendar-outline" text={formatDate(b.booking_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
        <Detail icon="time-outline" text={`${formatSlot(b.start_hour, b.duration_hours)} (${b.duration_hours} hr)`} />
        <Detail icon="people-outline" text={`${b.player_count} ${b.player_count === 1 ? 'player' : 'players'}`} />
        {addOns.map((a) => <Detail key={a.id} icon="add-circle-outline" text={`${a.name} (+${formatMYR(a.price)})`} />)}
        <View style={{ height: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={styles.h3}>Total paid at counter</Text>
          <Text style={{ color: Colors.accent, fontSize: 20, fontWeight: '700' }}>{formatMYR(b.total_price)}</Text>
        </Row>
      </Card>

      <ErrorText>{cancelError}</ErrorText>
      {state === 'upcoming' ? (
        <View style={{ marginTop: Space.lg, gap: Space.sm }}>
          <Button
            title="Reschedule or Modify"
            icon="create-outline"
            variant="secondary"
            onPress={() => router.push({ pathname: '/bays', params: { rescheduleId: b.id } })}
          />
          <Button title="Cancel Booking" icon="close-circle-outline" variant="danger" onPress={confirmCancel} loading={cancelling} />
        </View>
      ) : null}
    </Screen>
  );
}

function Detail({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }) {
  return (
    <Row style={{ marginTop: Space.md }}>
      <Ionicons name={icon} size={18} color={Colors.textSecondary} />
      <Text style={[styles.body, { marginLeft: Space.sm, flex: 1 }]}>{text}</Text>
    </Row>
  );
}
