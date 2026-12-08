import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useBottomTabBarHeight } from 'expo-router/tabs';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { RangePhoto } from '@/components/RangePhoto';
import { Button, Card, Chip, Empty, ErrorText, Loading, Row, Screen, SectionHeader, Title, styles } from '@/components/ui';
import { Colors, Radius, Space } from '@/constants/Colors';
import { tap } from '@/lib/haptics';
import { createBooking, getBooking, getTakenSlots, listAddOns, listBays, listRanges, updateBooking } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { formatDate, isPast, nextDays, toISODate } from '@/lib/dates';
import {
  BAY_LABEL, BAY_MULTIPLIER, MAX_DURATION, MAX_PLAYERS,
  calculatePrice, formatHour, formatMYR, formatSlot, hourlyRate, hoursFor, isPeakHour, overlaps,
} from '@/lib/pricing';
import type { AddOn, Bay, BayType, BookingWithDetails, DrivingRange, Slot } from '@/types';

const BAY_TYPES: BayType[] = ['standard', 'trackman', 'premium'];
const DAYS = 14;

export default function Book() {
  const params = useLocalSearchParams<{ rangeId?: string; rescheduleId?: string }>();
  const { user } = useAuth();
  const tabBar = useBottomTabBarHeight();

  const [ranges, setRanges] = useState<DrivingRange[]>([]);
  const [addOns, setAddOns] = useState<AddOn[]>([]);
  const [bays, setBays] = useState<Bay[]>([]);
  const [editing, setEditing] = useState<BookingWithDetails | null>(null);

  const [rangeId, setRangeId] = useState<string | undefined>(params.rangeId);
  const [date, setDate] = useState(toISODate(new Date()));
  const [duration, setDuration] = useState(1);
  const [players, setPlayers] = useState(1);
  const [bayType, setBayType] = useState<BayType>('standard');
  const [bayId, setBayId] = useState<string | undefined>();
  const [startHour, setStartHour] = useState<number | undefined>();
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [taken, setTaken] = useState<Slot[]>([]);

  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Initial data, and pre-fill when rescheduling.
  useEffect(() => {
    (async () => {
      try {
        const [r, a] = await Promise.all([listRanges(), listAddOns()]);
        setRanges(r);
        setAddOns(a);
        if (params.rescheduleId) {
          const b = await getBooking(params.rescheduleId);
          if (b) {
            setEditing(b);
            setRangeId(b.range_id);
            setDate(b.booking_date);
            setDuration(b.duration_hours);
            setPlayers(b.player_count);
            setBayType(b.bay.bay_type);
            setBayId(b.bay_id);
            setStartHour(b.start_hour);
            setAddOnIds(b.add_on_ids);
          }
        } else if (!params.rangeId && r.length) {
          setRangeId((cur) => cur ?? r[0].id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : String(e));
      } finally {
        setLoading(false);
      }
    })();
  }, [params.rescheduleId, params.rangeId]);

  useEffect(() => {
    if (params.rangeId) setRangeId(params.rangeId);
  }, [params.rangeId]);

  // Bays for the selected range.
  useEffect(() => {
    if (!rangeId) return;
    listBays(rangeId).then(setBays).catch((e) => setError(e.message));
  }, [rangeId]);

  const baysOfType = useMemo(() => bays.filter((b) => b.bay_type === bayType && b.status === 'available'), [bays, bayType]);

  // Keep the chosen bay valid for the chosen type.
  useEffect(() => {
    if (!baysOfType.length) return;
    if (!bayId || !baysOfType.some((b) => b.id === bayId)) setBayId(baysOfType[0].id);
  }, [baysOfType, bayId]);

  const loadSlots = useCallback(async () => {
    if (!bayId) return;
    setSlotsLoading(true);
    try {
      setTaken(await getTakenSlots(bayId, date, editing?.id));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setSlotsLoading(false);
    }
  }, [bayId, date, editing?.id]);

  useEffect(() => {
    loadSlots();
  }, [loadSlots]);

  const range = ranges.find((r) => r.id === rangeId);
  const [openHour, closeHour] = range ? hoursFor(range, date) : [7, 22];
  const hours = useMemo(() => {
    const out: { hour: number; disabled: boolean }[] = [];
    for (let h = openHour; h + duration <= closeHour; h++) {
      out.push({ hour: h, disabled: isPast(date, h) || overlaps(h, duration, taken) });
    }
    return out;
  }, [date, duration, taken, openHour, closeHour]);
  const freeCount = hours.filter((h) => !h.disabled).length;

  // Drop a selected time that is no longer valid.
  useEffect(() => {
    if (startHour === undefined || slotsLoading) return;
    if (!hours.some((h) => h.hour === startHour && !h.disabled)) setStartHour(undefined);
  }, [hours, startHour, slotsLoading]);

  const chosenAddOns = addOns.filter((a) => addOnIds.includes(a.id));
  const price = range && startHour !== undefined ? calculatePrice(range, bayType, startHour, duration, chosenAddOns) : null;
  const bay = bays.find((b) => b.id === bayId);

  async function submit() {
    if (!user || !rangeId || !bayId || startHour === undefined) return;
    setSubmitting(true);
    setError('');
    const input = {
      range_id: rangeId, bay_id: bayId, booking_date: date, start_hour: startHour,
      duration_hours: duration, player_count: players, add_on_ids: addOnIds,
    };
    try {
      const saved = editing ? await updateBooking(editing.id, input) : await createBooking(user.id, input);
      resetForm();
      router.push(`/booking/${saved.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Booking failed.');
      loadSlots();
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setStartHour(undefined);
    setAddOnIds([]);
    if (editing) {
      setEditing(null);
      router.setParams({ rescheduleId: undefined });
    }
  }

  if (loading) return <Loading />;

  return (
    <View style={styles.screen}>
      <Screen>
        <Title eyebrow={editing ? 'Reschedule' : 'Book'} subtitle={editing ? `Changing ${editing.qr_code}` : 'Pick a range, bay and time'}>
          {editing ? 'Change booking' : 'Book a Bay'}
        </Title>

        <SectionHeader step={1} title="Driving range" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
          {ranges.map((r) => {
            const on = r.id === rangeId;
            return (
              <Pressable
                key={r.id}
                accessibilityRole="button"
                accessibilityLabel={`${r.short_name}, ${r.state}`}
                accessibilityState={{ selected: on }}
                onPress={() => { tap(); setRangeId(r.id); }}
                style={{ marginRight: Space.md }}
              >
                <RangePhoto
                  range={r}
                  style={{ width: 150, height: 104, borderRadius: Radius.md, borderWidth: 2, borderColor: on ? Colors.accent : 'transparent' }}
                >
                  <View style={{ position: 'absolute', left: 10, right: 10, bottom: 8 }}>
                    <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }} numberOfLines={1}>{r.short_name}</Text>
                    <Text style={{ color: Colors.gold, fontSize: 11, fontWeight: '600' }}>{r.state}</Text>
                  </View>
                  {on ? (
                    <View style={{ position: 'absolute', top: 8, right: 8 }}>
                      <Ionicons name="checkmark-circle" size={22} color={Colors.accent} />
                    </View>
                  ) : null}
                </RangePhoto>
              </Pressable>
            );
          })}
        </ScrollView>
        {range ? <Text style={[styles.muted, { fontSize: 12, marginTop: Space.sm }]}>Open {range.hours_note}</Text> : null}

        <SectionHeader step={2} title="Date" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
          {nextDays(DAYS).map((d, i) => (
            <Chip
              key={d}
              label={i === 0 ? 'Today' : formatDate(d, { weekday: 'short' })}
              sublabel={formatDate(d, { day: 'numeric', month: 'short' })}
              selected={d === date}
              onPress={() => setDate(d)}
            />
          ))}
        </ScrollView>

        <SectionHeader step={3} title="Session" />
        <Card style={{ padding: 0 }}>
          <Row style={{ padding: Space.lg, borderBottomWidth: 1, borderBottomColor: Colors.border }}>
            <Text style={[styles.body, { flex: 1 }]}>Duration</Text>
            <Stepper label="duration" value={duration} min={1} max={MAX_DURATION} suffix={duration === 1 ? 'hour' : 'hours'} onChange={setDuration} />
          </Row>
          <Row style={{ padding: Space.lg }}>
            <Text style={[styles.body, { flex: 1 }]}>Players</Text>
            <Stepper label="players" value={players} min={1} max={MAX_PLAYERS} suffix={players === 1 ? 'player' : 'players'} onChange={setPlayers} />
          </Row>
        </Card>

        <SectionHeader step={4} title="Bay" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {BAY_TYPES.map((t) => (
            <Chip
              key={t}
              label={BAY_LABEL[t]}
              tone={t === 'standard' ? 'accent' : 'gold'}
              icon={t === 'standard' ? 'golf-outline' : t === 'trackman' ? 'analytics-outline' : 'diamond-outline'}
              sublabel={range ? `from ${formatMYR(range.non_peak_price * BAY_MULTIPLIER[t])}/hr` : undefined}
              selected={t === bayType}
              onPress={() => setBayType(t)}
            />
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: Space.xs }}>
          {baysOfType.map((b) => (
            <Chip key={b.id} label={`Bay ${b.bay_number}`} selected={b.id === bayId} onPress={() => setBayId(b.id)} />
          ))}
        </View>

        <SectionHeader step={5} title={slotsLoading ? 'Time · checking…' : 'Time'} />
        {!slotsLoading && freeCount === 0 ? (
          <Card>
            <Empty icon="moon-outline" title="No times left" body="This bay is full or closed for the rest of the day. Try another date or bay." />
          </Card>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {hours.map(({ hour, disabled }) => (
              <Chip
                key={hour}
                label={formatHour(hour)}
                tone={isPeakHour(hour) ? 'gold' : 'accent'}
                sublabel={range ? `${isPeakHour(hour) ? 'Peak · ' : ''}${formatMYR(hourlyRate(range, bayType, hour))}` : undefined}
                selected={hour === startHour}
                disabled={disabled || slotsLoading}
                onPress={() => setStartHour(hour)}
              />
            ))}
          </View>
        )}
        <Row style={{ marginTop: Space.xs }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.gold, marginRight: 6 }} />
          <Text style={[styles.muted, { fontSize: 12, flex: 1 }]}>Peak from 5 PM. Faded times are taken or past.</Text>
        </Row>

        <SectionHeader step={6} title="Extras" />
        <Card style={{ padding: 0 }}>
          {addOns.map((a, i) => {
            const on = addOnIds.includes(a.id);
            return (
              <Pressable
                key={a.id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                onPress={() => { tap(); setAddOnIds(on ? addOnIds.filter((x) => x !== a.id) : [...addOnIds, a.id]); }}
                style={{
                  flexDirection: 'row', alignItems: 'center', padding: Space.lg,
                  borderTopWidth: i ? 1 : 0, borderTopColor: Colors.border,
                }}
              >
                <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={on ? Colors.accent : Colors.textTertiary} />
                <Text style={[styles.body, { flex: 1, marginLeft: Space.md }]}>{a.name}</Text>
                <Text style={[styles.muted, on && { color: Colors.accent }]}>+{formatMYR(a.price)}</Text>
              </Pressable>
            );
          })}
        </Card>

        <SectionHeader title="Summary" />
        <Card glow={!!price}>
          {range && bay && startHour !== undefined && price ? (
            <>
              <Text style={styles.h3}>{range.name}</Text>
              <Text style={[styles.muted, { marginTop: 4 }]}>
                Bay {bay.bay_number} · {BAY_LABEL[bay.bay_type]} · {players} {players === 1 ? 'player' : 'players'}
              </Text>
              <Text style={[styles.muted, { marginTop: 2 }]}>
                {formatDate(date)} · {formatSlot(startHour, duration)}
              </Text>
              <Line label={`Bay (${price.nonPeakHours} off-peak, ${price.peakHours} peak hr)`} value={formatMYR(price.bayTotal)} />
              {chosenAddOns.map((a) => <Line key={a.id} label={a.name} value={formatMYR(a.price)} />)}
              <View style={{ height: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={styles.h3}>Total</Text>
                <Text style={{ color: Colors.accent, fontSize: 24, fontWeight: '800' }}>{formatMYR(price.total)}</Text>
              </Row>
              <Text style={[styles.muted, { fontSize: 12, marginTop: Space.sm }]}>Pay at the counter. Free cancellation until your start time.</Text>
            </>
          ) : (
            <Text style={styles.muted}>Choose a time to see the price.</Text>
          )}
        </Card>

        <ErrorText>{error}</ErrorText>
        {editing ? (
          <View style={{ marginTop: Space.md }}>
            <Button title="Discard Changes" variant="secondary" onPress={() => { resetForm(); router.back(); }} />
          </View>
        ) : null}
        <View style={{ height: 90 }} />
      </Screen>

      <View
        style={{
          position: 'absolute', left: 0, right: 0, bottom: tabBar,
          paddingHorizontal: Space.lg, paddingVertical: Space.md,
          backgroundColor: '#0C0C0E', borderTopWidth: 1, borderTopColor: Colors.border,
          flexDirection: 'row', alignItems: 'center',
        }}
      >
        <View style={{ marginRight: Space.md, minWidth: 74 }}>
          <Text style={[styles.muted, { fontSize: 12 }]}>{price ? formatSlot(startHour!, duration) : 'Total'}</Text>
          <Text style={[styles.h3, { fontSize: 19, color: price ? Colors.text : Colors.textTertiary }]}>{price ? formatMYR(price.total) : '—'}</Text>
        </View>
        <View style={{ flex: 1, backgroundColor: '#0C0C0E', borderRadius: Radius.md }}>
          <Button
            title={editing ? 'Save Changes' : price ? `Confirm Booking · ${formatMYR(price.total)}` : 'Pick a time'}
            onPress={submit}
            loading={submitting}
            disabled={!price}
          />
        </View>
      </View>
    </View>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <Row style={{ justifyContent: 'space-between', marginTop: Space.sm }}>
      <Text style={[styles.muted, { flex: 1, paddingRight: Space.sm }]}>{label}</Text>
      <Text style={styles.body}>{value}</Text>
    </Row>
  );
}

function Stepper({ label, value, min, max, suffix, onChange }: { label: string; value: number; min: number; max: number; suffix: string; onChange: (n: number) => void }) {
  const btn = (icon: 'remove' | 'add', next: number, off: boolean) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={icon === 'add' ? `Increase ${label}` : `Decrease ${label}`}
      disabled={off}
      onPress={() => { tap(); onChange(next); }}
      style={{ width: 34, height: 34, borderRadius: 17, backgroundColor: Colors.elevated, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : 1 }}
    >
      <Ionicons name={icon} size={18} color={Colors.text} />
    </Pressable>
  );
  return (
    <Row>
      {btn('remove', value - 1, value <= min)}
      <Text style={[styles.body, { marginHorizontal: Space.md, minWidth: 74, textAlign: 'center', fontWeight: '600' }]}>
        {value} {suffix}
      </Text>
      {btn('add', value + 1, value >= max)}
    </Row>
  );
}
