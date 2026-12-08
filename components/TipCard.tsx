import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Space, Type } from '@/constants/Colors';
import type { Tip } from '@/data/tips';
import { tap } from '@/lib/haptics';
import { TipIllustration } from './TipIllustration';
import { Badge } from './ui';

export function TipCard({ tip, width }: { tip: Tip; width?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${tip.title}. ${tip.summary}`}
      onPress={() => {
        tap();
        router.push(`/tips/${tip.id}`);
      }}
      style={({ pressed }) => [s.card, width ? { width, marginRight: Space.md } : null, { transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      <TipIllustration kind={tip.illustration} style={{ borderRadius: 16 }} />
      <View style={{ padding: Space.md }}>
        <View style={[s.row, { gap: 6 }]}>
          <Badge label={tip.level} tone={tip.level === 'Beginner' ? 'accent' : tip.level === 'Improver' ? 'gold' : 'muted'} />
          {tip.videos.length ? <Badge label={`${tip.videos.length} video${tip.videos.length > 1 ? 's' : ''}`} tone="muted" icon="play" /> : null}
        </View>
        <Text style={s.title}>{tip.title}</Text>
        <Text style={s.summary} numberOfLines={2}>{tip.summary}</Text>
        <View style={[s.row, { marginTop: 8 }]}>
          <Ionicons name="time-outline" size={13} color={Colors.textTertiary} />
          <Text style={s.meta}>{tip.minutes} min read</Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  card: { backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1, borderColor: Colors.border, padding: 6, marginBottom: Space.md },
  title: { color: Colors.text, ...Type.headline, fontSize: 18, marginTop: 10 },
  summary: { color: Colors.textSecondary, fontSize: 14, marginTop: 4, lineHeight: 19 },
  meta: { color: Colors.textTertiary, fontSize: 12, marginLeft: 4 },
});
