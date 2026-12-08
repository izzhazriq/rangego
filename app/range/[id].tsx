import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RangePhoto } from '@/components/RangePhoto';
import { Badge, Button, Card, Empty, ErrorText, InfoRow, Loading, Row, SectionHeader, styles } from '@/components/ui';
import { Colors, Radius, Space } from '@/constants/Colors';
import { getRange, listBays } from '@/lib/api';
import { toISODate } from '@/lib/dates';
import { BAY_LABEL, BAY_MULTIPLIER, formatHour, formatMYR, hoursFor } from '@/lib/pricing';
import { useFocusData } from '@/lib/useAsync';
import type { BayType } from '@/types';

const TYPES: BayType[] = ['standard', 'trackman', 'premium'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function openMaps(query: string) {
  const q = encodeURIComponent(query);
  const url = Platform.OS === 'ios' ? `http://maps.apple.com/?q=${q}` : `https://www.google.com/maps/search/?api=1&query=${q}`;
  Linking.openURL(url).catch(() => undefined);
}

function Stat({ icon, value, label, gold }: { icon: keyof typeof Ionicons.glyphMap; value: string; label: string; gold?: boolean }) {
  return (
    <View style={{ flex: 1, alignItems: 'center', paddingVertical: Space.md }}>
      <Ionicons name={icon} size={18} color={gold ? Colors.gold : Colors.accent} />
      <Text style={[styles.h3, { marginTop: 6 }]} numberOfLines={1}>{value}</Text>
      <Text style={[styles.muted, { fontSize: 12, marginTop: 2 }]}>{label}</Text>
    </View>
  );
}

export default function RangeDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, error, loading } = useFocusData(async () => {
    const [range, bays] = await Promise.all([getRange(id), listBays(id)]);
    return { range, bays };
  }, [id]);

  if (loading && !data) return <Loading />;
  const range = data?.range;
  if (!range) {
    return (
      <SafeAreaView style={styles.screen}>
        <ErrorText>{error}</ErrorText>
        <Empty icon="golf-outline" title="Range not found" />
      </SafeAreaView>
    );
  }
  const count = (t: BayType) => data!.bays.filter((b) => b.bay_type === t).length;
  const [open, close] = hoursFor(range, toISODate(new Date()));
  const today = new Date().getDay();
  const bucket = range.bucket_price != null
    ? `${formatMYR(range.bucket_price)}${range.bucket_balls ? ` / ${range.bucket_balls}` : ''}`
    : '—';

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 150 }} showsVerticalScrollIndicator={false}>
        <RangePhoto range={range} style={{ height: 340 }}>
          <View style={{ position: 'absolute', left: Space.lg, right: Space.lg, bottom: Space.lg }}>
            <Row style={{ gap: 6, marginBottom: Space.sm }}>
              <Badge label={range.state} tone="gold" icon="location" />
              {range.image_is_illustrative ? <Badge label="Illustrative photo" tone="muted" icon="image-outline" /> : null}
            </Row>
            <Text style={[styles.title, { color: '#fff' }]} accessibilityRole="header">{range.name}</Text>
            <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 15, marginTop: 4 }}>{range.location}</Text>
          </View>
        </RangePhoto>

        <View style={styles.padded}>
          <Card style={{ flexDirection: 'row', padding: 0, marginTop: Space.sm }}>
            <Stat icon="star" value={range.rating.toFixed(1)} label="Rating" gold />
            <View style={{ width: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
            <Stat icon="time-outline" value={`${formatHour(open)}–${formatHour(close)}`} label="Open today" />
            <View style={{ width: 1, backgroundColor: Colors.border, marginVertical: Space.md }} />
            <Stat icon="basket-outline" value={bucket} label="Walk-in bucket" />
          </Card>

          <Text style={[styles.body, { marginTop: Space.lg, lineHeight: 23, color: Colors.textSecondary }]}>{range.description}</Text>

          <SectionHeader title="Bay rates" />
          <Card style={{ padding: 0 }}>
            <Row style={{ paddingHorizontal: Space.lg, paddingVertical: Space.md, borderBottomWidth: 1, borderBottomColor: Colors.border }}>
              <Text style={[styles.muted, { flex: 1.4, fontSize: 12 }]}>PER HOUR</Text>
              <Text style={[styles.muted, { flex: 1, textAlign: 'right', fontSize: 12 }]}>BEFORE 5 PM</Text>
              <Text style={[styles.muted, { flex: 1, textAlign: 'right', fontSize: 12, color: Colors.gold }]}>FROM 5 PM</Text>
            </Row>
            {TYPES.map((t, i) => (
              <Row key={t} style={{ padding: Space.lg, borderBottomWidth: i < TYPES.length - 1 ? 1 : 0, borderBottomColor: Colors.border }}>
                <View style={{ flex: 1.4 }}>
                  <Text style={styles.h3}>{BAY_LABEL[t]}</Text>
                  <Text style={[styles.muted, { fontSize: 12 }]}>{count(t)} bays</Text>
                </View>
                <Text style={[styles.body, { flex: 1, textAlign: 'right' }]}>{formatMYR(range.non_peak_price * BAY_MULTIPLIER[t])}</Text>
                <Text style={[styles.body, { flex: 1, textAlign: 'right', color: Colors.gold, fontWeight: '600' }]}>{formatMYR(range.peak_price * BAY_MULTIPLIER[t])}</Text>
              </Row>
            ))}
          </Card>
          <View style={{ backgroundColor: range.price_source === 'published' ? Colors.accentDim : Colors.goldDim, borderRadius: Radius.md, padding: Space.md, marginTop: Space.md }}>
            <Row>
              <Ionicons
                name={range.price_source === 'published' ? 'checkmark-circle' : 'information-circle'}
                size={16}
                color={range.price_source === 'published' ? Colors.accent : Colors.gold}
              />
              <Text style={{ color: Colors.text, fontWeight: '700', marginLeft: 6, fontSize: 13 }}>
                {range.price_source === 'published' ? 'Based on published price' : 'Estimated price'}
              </Text>
            </Row>
            <Text style={[styles.muted, { marginTop: 4, fontSize: 13, lineHeight: 18 }]}>{range.price_note}</Text>
            {range.source_url ? (
              <Pressable accessibilityRole="link" onPress={() => WebBrowser.openBrowserAsync(range.source_url!)} hitSlop={8}>
                <Text style={{ color: Colors.accent, fontSize: 13, marginTop: 6, fontWeight: '600' }}>View source</Text>
              </Pressable>
            ) : null}
          </View>

          <SectionHeader title="Opening hours" />
          <Card style={{ paddingVertical: Space.sm }}>
            {DAYS.map((d, i) => {
              const [o, c] = range.opening_hours[i] ?? [open, close];
              const isToday = i === today;
              return (
                <Row key={d} style={{ paddingVertical: 7 }}>
                  <Text style={[styles.body, { flex: 1, fontWeight: isToday ? '700' : '400', color: isToday ? Colors.accent : Colors.text }]}>
                    {d}{isToday ? ' · Today' : ''}
                  </Text>
                  <Text style={[styles.body, { color: isToday ? Colors.accent : Colors.textSecondary }]}>{formatHour(o)} – {formatHour(c)}</Text>
                </Row>
              );
            })}
            <Text style={[styles.muted, { fontSize: 12, marginTop: 6 }]}>{range.hours_note}. Hours can change on public holidays.</Text>
          </Card>

          <SectionHeader title="Amenities" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
            {range.amenities.map((a) => <Badge key={a} label={a} tone="muted" icon="checkmark" />)}
          </View>

          <SectionHeader title="Getting there" />
          <Card style={{ padding: 0 }}>
            <InfoRow icon="map-outline" label="Open in Maps" value={range.location} onPress={() => openMaps(range.maps_query)} />
            <InfoRow icon="bulb-outline" label="First time? Read range tips" onPress={() => router.push('/tips/etiquette')} last={!range.image_page} />
            {range.image_page ? (
              <InfoRow icon="camera-outline" label="Photo credit" value={range.image_credit} onPress={() => WebBrowser.openBrowserAsync(range.image_page!)} last />
            ) : null}
          </Card>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: Space.lg, paddingTop: Space.md, paddingBottom: Space.md, backgroundColor: Colors.glass, borderTopWidth: 1, borderTopColor: Colors.border }}>
        <Row>
          <View style={{ marginRight: Space.lg }}>
            <Text style={[styles.muted, { fontSize: 12 }]}>From</Text>
            <Text style={[styles.h2, { fontSize: 20 }]}>{formatMYR(range.non_peak_price)}<Text style={[styles.muted, { fontSize: 13 }]}> /hr</Text></Text>
          </View>
          <View style={{ flex: 1 }}>
            <Button title="Book a Bay Here" icon="golf" onPress={() => router.push({ pathname: '/bays', params: { rangeId: range.id } })} />
          </View>
        </Row>
      </SafeAreaView>
    </View>
  );
}
