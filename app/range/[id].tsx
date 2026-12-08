import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Badge, Button, Card, Empty, ErrorText, Loading, Row, SectionLabel, styles } from '@/components/ui';
import { Colors, Space } from '@/constants/Colors';
import { getRange, listBays } from '@/lib/api';
import { BAY_LABEL, BAY_MULTIPLIER, formatMYR } from '@/lib/pricing';
import { useFocusData } from '@/lib/useAsync';
import type { BayType } from '@/types';

const TYPES: BayType[] = ['standard', 'trackman', 'premium'];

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

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={{ paddingBottom: 140 }}>
        <LinearGradient colors={[range.image_color, Colors.background]} style={{ height: 240, alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="golf" size={64} color="rgba(255,255,255,0.9)" />
        </LinearGradient>
        <View style={styles.padded}>
          <Text style={styles.title}>{range.name}</Text>
          <Row style={{ marginTop: 6 }}>
            <Ionicons name="location-outline" size={16} color={Colors.textSecondary} />
            <Text style={[styles.muted, { marginLeft: 4, fontSize: 15 }]}>{range.location}</Text>
            <Ionicons name="star" size={14} color={Colors.warning} style={{ marginLeft: Space.md }} />
            <Text style={[styles.body, { marginLeft: 4, fontSize: 15 }]}>{range.rating.toFixed(1)}</Text>
          </Row>
          <Text style={[styles.body, { marginTop: Space.lg, lineHeight: 22, color: Colors.textSecondary }]}>{range.description}</Text>

          <SectionLabel>Amenities</SectionLabel>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Space.sm }}>
            {range.amenities.map((a) => <Badge key={a} label={a} tone="muted" />)}
          </View>

          <SectionLabel>Hourly rates</SectionLabel>
          <Card style={{ padding: 0 }}>
            <Row style={{ padding: Space.lg, borderBottomWidth: 1, borderBottomColor: Colors.border }}>
              <Text style={[styles.muted, { flex: 1.4 }]}>Bay</Text>
              <Text style={[styles.muted, { flex: 1, textAlign: 'right' }]}>7 AM–5 PM</Text>
              <Text style={[styles.muted, { flex: 1, textAlign: 'right' }]}>5–10 PM</Text>
            </Row>
            {TYPES.map((t) => (
              <Row key={t} style={{ padding: Space.lg }}>
                <View style={{ flex: 1.4 }}>
                  <Text style={styles.body}>{BAY_LABEL[t]}</Text>
                  <Text style={[styles.muted, { fontSize: 12 }]}>{count(t)} bays</Text>
                </View>
                <Text style={[styles.body, { flex: 1, textAlign: 'right' }]}>{formatMYR(range.non_peak_price * BAY_MULTIPLIER[t])}</Text>
                <Text style={[styles.body, { flex: 1, textAlign: 'right', color: Colors.accent }]}>{formatMYR(range.peak_price * BAY_MULTIPLIER[t])}</Text>
              </Row>
            ))}
          </Card>
        </View>
      </ScrollView>
      <SafeAreaView edges={['bottom']} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, padding: Space.lg, backgroundColor: Colors.glass, borderTopWidth: 1, borderTopColor: Colors.border }}>
        <Button title="Book a Bay Here" icon="golf" onPress={() => router.push({ pathname: '/bays', params: { rangeId: range.id } })} />
      </SafeAreaView>
    </View>
  );
}
