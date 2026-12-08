import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Space, Type } from '@/constants/Colors';
import { tap } from '@/lib/haptics';
import { formatMYR } from '@/lib/pricing';
import type { DrivingRange } from '@/types';
import { RangePhoto } from './RangePhoto';
import { Badge } from './ui';

const open = (r: DrivingRange) => {
  tap();
  router.push(`/range/${r.id}`);
};

/** Large photo card for the featured carousel. */
export function FeaturedRangeCard({ range, width }: { range: DrivingRange; width: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${range.name}, ${range.location}, from ${formatMYR(range.non_peak_price)} an hour`}
      onPress={() => open(range)}
      style={({ pressed }) => [{ width, marginRight: Space.md, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <RangePhoto range={range} style={s.featured}>
        <View style={s.topRow}>
          <View style={s.glassPill}>
            <Ionicons name="star" size={12} color={Colors.gold} />
            <Text style={s.pillText}>{range.rating.toFixed(1)}</Text>
          </View>
          {range.image_is_illustrative ? <View style={s.glassPill}><Text style={s.pillMuted}>Illustrative</Text></View> : null}
        </View>
        <View style={s.featuredBody}>
          <Text style={s.featuredState}>{range.state.toUpperCase()}</Text>
          <Text style={s.featuredName} numberOfLines={2}>{range.name}</Text>
          <View style={[s.row, { marginTop: 8 }]}>
            <Text style={s.from}>from </Text>
            <Text style={s.price}>{formatMYR(range.non_peak_price)}</Text>
            <Text style={s.from}>/hr</Text>
            <View style={{ flex: 1 }} />
            <View style={s.cta}>
              <Text style={s.ctaText}>View</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.accentText} />
            </View>
          </View>
        </View>
      </RangePhoto>
    </Pressable>
  );
}

/** Compact list row with a photo thumbnail. */
export function RangeCard({ range }: { range: DrivingRange }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${range.name}, ${range.location}`}
      onPress={() => open(range)}
      style={({ pressed }) => [s.card, pressed && { backgroundColor: Colors.surfaceRaised }]}
    >
      <RangePhoto range={range} style={s.thumb} fade={false} />
      <View style={{ flex: 1, marginLeft: Space.md }}>
        <Text style={s.name} numberOfLines={1}>{range.name}</Text>
        <View style={[s.row, { marginTop: 3 }]}>
          <Ionicons name="location" size={12} color={Colors.textSecondary} />
          <Text style={s.loc} numberOfLines={1}>{range.location}</Text>
        </View>
        <View style={[s.row, { marginTop: 8, gap: 6 }]}>
          <Text style={s.priceSmall}>{formatMYR(range.non_peak_price)}<Text style={s.from}>/hr</Text></Text>
          <Badge label={`★ ${range.rating.toFixed(1)}`} tone="gold" />
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  featured: { height: 300, borderRadius: Radius.xl, borderWidth: 1, borderColor: Colors.border },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', padding: Space.md },
  glassPill: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: Radius.pill,
    paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)',
  },
  pillText: { color: Colors.text, fontSize: 12, fontWeight: '700', marginLeft: 4 },
  pillMuted: { color: Colors.textSecondary, fontSize: 11, fontWeight: '600' },
  featuredBody: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: Space.lg },
  featuredState: { color: Colors.gold, ...Type.caption, letterSpacing: 1.2 },
  featuredName: { color: '#fff', fontSize: 24, fontWeight: '800', letterSpacing: -0.4, marginTop: 4 },
  from: { color: Colors.textSecondary, fontSize: 13 },
  price: { color: Colors.accent, fontSize: 17, fontWeight: '800' },
  cta: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.accent, borderRadius: Radius.pill, paddingLeft: 12, paddingRight: 8, paddingVertical: 6 },
  ctaText: { color: Colors.accentText, fontWeight: '700', fontSize: 13, marginRight: 2 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Space.md, marginBottom: Space.md,
  },
  thumb: { width: 76, height: 76, borderRadius: 16 },
  name: { color: Colors.text, ...Type.headline },
  loc: { color: Colors.textSecondary, fontSize: 13, marginLeft: 4, flexShrink: 1 },
  priceSmall: { color: Colors.accent, fontSize: 15, fontWeight: '800' },
});
