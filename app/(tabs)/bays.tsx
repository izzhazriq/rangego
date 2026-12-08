import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, Card, Chip, ErrorText, Loading, Row, Screen, SectionLabel, Title, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
import { createBooking, getBooking, getTakenSlots, listAddOns, listBays, listRanges, updateBooking } from '@/lib/api';
import { useAuth } from '@/lib/AuthContext';
import { formatDate, isPast, nextDays, toISODate } from '@/lib/dates';
import {
  BAY_LABEL, BAY_MULTIPLIER, CLOSE_HOUR, MAX_DURATION, MAX_PLAYERS, OPEN_HOUR,
  calculatePrice, formatHour, formatMYR, formatSlot, hourlyRate, isPeakHour, overlaps,
} from '@/lib/pricing';
import type { AddOn, Bay, BayType, BookingWithDetails, DrivingRange, Slot } from '@/types';

const BAY_TYPES: BayType[] = ['standard', 'trackman', 'premium'];
const DAYS = 14;

export default function Book() {
  const params = useLocalSearchParams<{ rangeId?: string; rescheduleId?: string }>();
  const { user } = useAuth();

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

  const range = ranges.find((r) => r.id === rangeId);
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

  const hours = useMemo(() => {
    const out: { hour: number; disabled: boolean }[] = [];
    for (let h = OPEN_HOUR; h + duration <= CLOSE_HOUR; h++) {
      out.push({ hour: h, disabled: isPast(date, h) || overlaps(h, duration, taken) });
    }
    return out;
  }, [date, duration, taken]);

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
    <Screen>
      <Title subtitle={editing ? `Changing ${editing.qr_code}` : 'Pick a range, bay and time'}>
        {editing ? 'Reschedule' : 'Book a Bay'}
      </Title>

      <SectionLabel>Driving range</SectionLabel>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {ranges.map((r) => (
          <Chip key={r.id} label={r.name.replace(' Golf Range', '')} sublabel={r.state} selected={r.id === rangeId} onPress={() => setRangeId(r.id)} />
        ))}
      </ScrollView>

      <SectionLabel>Date</SectionLabel>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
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

      <Row style={{ marginTop: Space.lg, alignItems: 'flex-start' }}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.muted, { marginBottom: Space.sm }]}>Duration</Text>
          <Stepper label="duration" value={duration} min={1} max={MAX_DURATION} suffix={duration === 1 ? 'hour' : 'hours'} onChange={setDuration} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.muted, { marginBottom: Space.sm }]}>Players</Text>
          <Stepper label="players" value={players} min={1} max={MAX_PLAYERS} suffix={players === 1 ? 'player' : 'players'} onChange={setPlayers} />
        </View>
      </Row>

      <SectionLabel>Bay type</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {BAY_TYPES.map((t) => (
          <Chip
            key={t}
            label={BAY_LABEL[t]}
            sublabel={range ? `from ${formatMYR(range.non_peak_price * BAY_MULTIPLIER[t])}/hr` : undefined}
            selected={t === bayType}
            onPress={() => setBayType(t)}
          />
        ))}
      </View>

      <SectionLabel>Bay</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {baysOfType.map((b) => (
          <Chip key={b.id} label={`Bay ${b.bay_number}`} selected={b.id === bayId} onPress={() => setBayId(b.id)} />
        ))}
      </View>

      <SectionLabel>{slotsLoading ? 'Time · checking availability…' : 'Time'}</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {hours.map(({ hour, disabled }) => (
          <Chip
            key={hour}
            label={formatHour(hour)}
            sublabel={range ? `${isPeakHour(hour) ? 'Peak · ' : ''}${formatMYR(hourlyRate(range, bayType, hour))}` : undefined}
            selected={hour === startHour}
            disabled={disabled || slotsLoading}
            onPress={() => setStartHour(hour)}
          />
        ))}
      </View>
      <Text style={[styles.muted, { fontSize: 12 }]}>Peak hours are 5 PM – 10 PM. Crossed-out times are taken.</Text>

      <SectionLabel>Add-ons</SectionLabel>
      <Card style={{ padding: 0 }}>
        {addOns.map((a, i) => {
          const on = addOnIds.includes(a.id);
          return (
            <Pressable
              key={a.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => setAddOnIds(on ? addOnIds.filter((x) => x !== a.id) : [...addOnIds, a.id])}
              style={{
                flexDirection: 'row', alignItems: 'center', padding: Space.lg,
                borderTopWidth: i ? 1 : 0, borderTopColor: Colors.border,
              }}
            >
              <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={on ? Colors.accent : Colors.textTertiary} />
              <Text style={[styles.body, { flex: 1, marginLeft: Space.md }]}>{a.name}</Text>
              <Text style={styles.muted}>+{formatMYR(a.price)}</Text>
            </Pressable>
          );
        })}
      </Card>

      <SectionLabel>Summary</SectionLabel>
      <Card>
        {range && bay && startHour !== undefined && price ? (
          <>
            <Text style={styles.h3}>{range.name}</Text>
            <Text style={[styles.muted, { marginTop: 4 }]}>
              Bay {bay.bay_number} · {BAY_LABEL[bay.bay_type]} · {players} {players === 1 ? 'player' : 'players'}
            </Text>
            <Text style={[styles.muted, { marginTop: 2 }]}>
              {formatDate(date)} · {formatSlot(startHour, duration)}
            </Text>
            <Line label={`Bay (${price.nonPeakHours} non-peak, ${price.peakHours} peak hr)`} value={formatMYR(price.bayTotal)} />
            {chosenAddOns.map((a) => <Line key={a.id} label={a.name} value={formatMYR(a.price)} />)}
            <View style={{ height: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
            <Row style={{ justifyContent: 'space-between' }}>
              <Text style={styles.h3}>Total</Text>
              <Text style={{ color: Colors.accent, fontSize: 22, fontWeight: '700' }}>{formatMYR(price.total)}</Text>
            </Row>
          </>
        ) : (
          <Text style={styles.muted}>Choose a time to see the price.</Text>
        )}
      </Card>

      <ErrorText>{error}</ErrorText>
      <View style={{ marginTop: Space.lg }}>
        <Button
          title={editing ? 'Save Changes' : price ? `Confirm Booking · ${formatMYR(price.total)}` : 'Confirm Booking'}
          icon="checkmark-circle"
          onPress={submit}
          loading={submitting}
          disabled={!price}
        />
      </View>
      {editing ? (
        <View style={{ marginTop: Space.sm }}>
          <Button title="Discard Changes" variant="secondary" onPress={() => { resetForm(); router.back(); }} />
        </View>
      ) : null}
    </Screen>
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
      onPress={() => onChange(next)}
      style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.surfaceRaised, alignItems: 'center', justifyContent: 'center', opacity: off ? 0.35 : 1 }}
    >
      <Ionicons name={icon} size={18} color={Colors.text} />
    </Pressable>
  );
  return (
    <Row>
      {btn('remove', value - 1, value <= min)}
      <Text style={[styles.body, { marginHorizontal: Space.md, minWidth: 64, textAlign: 'center' }]}>
        {value} {suffix}
      </Text>
      {btn('add', value + 1, value >= max)}
    </Row>
  );
}
