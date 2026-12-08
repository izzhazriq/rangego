import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Space } from '@/constants/Colors';
import { formatMYR } from '@/lib/pricing';
import type { DrivingRange } from '@/types';

export function RangeCard({ range }: { range: DrivingRange }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${range.name}, ${range.location}`}
      onPress={() => router.push(`/range/${range.id}`)}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}
    >
      <LinearGradient colors={[range.image_color, Colors.surface]} style={s.hero}>
        <Ionicons name="golf" size={34} color="rgba(255,255,255,0.85)" />
        <View style={s.rating}>
          <Ionicons name="star" size={12} color={Colors.warning} />
          <Text style={s.ratingText}>{range.rating.toFixed(1)}</Text>
        </View>
      </LinearGradient>
      <View style={s.body}>
        <Text style={s.name}>{range.name}</Text>
        <View style={s.row}>
          <Ionicons name="location-outline" size={14} color={Colors.textSecondary} />
          <Text style={s.loc}>{range.location}</Text>
        </View>
        <Text style={s.price}>
          from <Text style={s.priceStrong}>{formatMYR(range.non_peak_price)}</Text>/hr
        </Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border,
    overflow: 'hidden', marginBottom: Space.md,
  },
  hero: { height: 110, alignItems: 'center', justifyContent: 'center' },
  rating: {
    position: 'absolute', top: 10, right: 10, flexDirection: 'row', alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: Radius.pill, paddingHorizontal: 8, paddingVertical: 3,
  },
  ratingText: { color: Colors.text, fontSize: 12, fontWeight: '600', marginLeft: 3 },
  body: { padding: Space.lg },
  name: { color: Colors.text, fontSize: 18, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  loc: { color: Colors.textSecondary, fontSize: 14, marginLeft: 4 },
  price: { color: Colors.textSecondary, fontSize: 14, marginTop: Space.sm },
  priceStrong: { color: Colors.accent, fontWeight: '700' },
});
