import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Platform, Share, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { RangePhoto } from '@/components/RangePhoto';
import { Badge, Button, Card, Empty, ErrorText, Loading, Row, Screen, SectionHeader, styles } from '@/components/ui';
import { Colors, Radius, Space } from '@/constants/Colors';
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

  const directions = () => {
    const q = encodeURIComponent(b.range.maps_query);
    Linking.openURL(Platform.OS === 'ios' ? `http://maps.apple.com/?daddr=${q}` : `https://www.google.com/maps/dir/?api=1&destination=${q}`).catch(() => undefined);
  };
  const share = () => {
    const text = `RangeGo booking ${b.qr_code}: ${b.range.name}, Bay ${b.bay.bay_number}, ${formatDate(b.booking_date)} ${formatSlot(b.start_hour, b.duration_hours)}.`;
    if (Platform.OS === 'web') {
      navigator.clipboard?.writeText(text).catch(() => undefined);
      return;
    }
    Share.share({ message: text }).catch(() => undefined);
  };

  return (
    <Screen edges={[]}>
      <View style={{ borderRadius: Radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface }}>
        <RangePhoto range={b.range} style={{ height: 120 }}>
          <View style={{ position: 'absolute', left: Space.lg, right: Space.lg, bottom: Space.md, flexDirection: 'row', alignItems: 'flex-end' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ color: Colors.gold, fontSize: 11, fontWeight: '800', letterSpacing: 1 }}>RANGEGO PASS</Text>
              <Text style={[styles.h3, { color: '#fff' }]} numberOfLines={1}>{b.range.name}</Text>
            </View>
            <Badge
              label={state === 'upcoming' ? 'Confirmed' : state === 'cancelled' ? 'Cancelled' : 'Completed'}
              tone={state === 'upcoming' ? 'accent' : state === 'cancelled' ? 'danger' : 'muted'}
            />
          </View>
        </RangePhoto>
        <View style={{ alignItems: 'center', paddingVertical: Space.xl }}>
          <View style={{ backgroundColor: '#fff', padding: 14, borderRadius: 18, opacity: state === 'upcoming' ? 1 : 0.3 }}>
            <QRCode value={`RANGEGO:${b.qr_code}`} size={180} />
          </View>
          <Text style={[styles.h2, { marginTop: Space.lg, letterSpacing: 3 }]}>{b.qr_code}</Text>
          <Text style={[styles.muted, { marginTop: 4 }]}>Show this code at the counter</Text>
        </View>
        {/* Ticket perforation */}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.background, marginLeft: -10 }} />
          <View style={{ flex: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: Colors.borderStrong }} />
          <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: Colors.background, marginRight: -10 }} />
        </View>
        <Row style={{ padding: Space.lg }}>
          <Stub label="DATE" value={formatDate(b.booking_date, { day: 'numeric', month: 'short' })} />
          <Stub label="TIME" value={formatSlot(b.start_hour, b.duration_hours).split('–')[0].trim()} />
          <Stub label="BAY" value={String(b.bay.bay_number)} />
          <Stub label="PLAYERS" value={String(b.player_count)} />
        </Row>
      </View>

      {state === 'upcoming' ? (
        <Row style={{ gap: Space.sm, marginTop: Space.lg }}>
          <View style={{ flex: 1 }}><Button title="Directions" icon="navigate" variant="ghost" compact onPress={directions} /></View>
          <View style={{ flex: 1 }}><Button title="Share" icon="share-outline" variant="secondary" compact onPress={share} /></View>
        </Row>
      ) : null}

      <SectionHeader title="Details" />
      <Card>
        <Text style={[styles.muted]}>{b.range.location}</Text>
        <Detail icon="golf-outline" text={`Bay ${b.bay.bay_number} · ${BAY_LABEL[b.bay.bay_type]}`} />
        <Detail icon="calendar-outline" text={formatDate(b.booking_date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })} />
        <Detail icon="time-outline" text={`${formatSlot(b.start_hour, b.duration_hours)} (${b.duration_hours} hr)`} />
        <Detail icon="people-outline" text={`${b.player_count} ${b.player_count === 1 ? 'player' : 'players'}`} />
        {addOns.map((a) => <Detail key={a.id} icon="add-circle-outline" text={`${a.name} (+${formatMYR(a.price)})`} />)}
        <View style={{ height: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={styles.h3}>Pay at counter</Text>
          <Text style={{ color: Colors.accent, fontSize: 22, fontWeight: '800' }}>{formatMYR(b.total_price)}</Text>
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

function Stub({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={{ color: Colors.textTertiary, fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>{label}</Text>
      <Text style={[styles.h3, { marginTop: 2 }]} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function Detail({ icon, text }: { icon: React.ComponentProps<typeof Ionicons>['name']; text: string }) {
  return (
    <Row style={{ marginTop: Space.md }}>
      <Ionicons name={icon} size={18} color={Colors.gold} />
      <Text style={[styles.body, { marginLeft: Space.sm, flex: 1 }]}>{text}</Text>
    </Row>
  );
}
