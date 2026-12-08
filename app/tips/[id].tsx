import { Ionicons } from '@expo/vector-icons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { TipIllustration } from '@/components/TipIllustration';
import { Badge, Button, Card, Empty, Row, Screen, SectionHeader, styles } from '@/components/ui';
import { VideoCard } from '@/components/VideoCard';
import { Colors, Gradients, Space } from '@/constants/Colors';
import { TIPS } from '@/data/tips';
import { LinearGradient } from 'expo-linear-gradient';

export default function TipDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tip = TIPS.find((t) => t.id === id);
  if (!tip) return <Screen edges={[]}><Empty icon="book-outline" title="Tip not found" /></Screen>;
  const next = TIPS[(TIPS.indexOf(tip) + 1) % TIPS.length];

  return (
    <Screen edges={[]} aurora={false}>
      <Stack.Screen options={{ title: tip.category }} />
      <TipIllustration kind={tip.illustration} />
      <Row style={{ gap: 6, marginTop: Space.lg }}>
        <Badge label={tip.level} tone={tip.level === 'Beginner' ? 'accent' : tip.level === 'Improver' ? 'gold' : 'muted'} />
        <Badge label={`${tip.minutes} min`} tone="muted" icon="time-outline" />
      </Row>
      <Text style={[styles.title, { fontSize: 30, marginTop: Space.sm }]}>{tip.title}</Text>
      <Text style={[styles.subtitle, { fontSize: 17 }]}>{tip.summary}</Text>

      <SectionHeader title="How to do it" />
      <Card style={{ paddingVertical: Space.sm }}>
        {tip.steps.map((s, i) => (
          <View key={s.title} style={{ flexDirection: 'row', paddingVertical: Space.md }}>
            <LinearGradient colors={Gradients.accent} style={{ width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: Colors.accentText, fontWeight: '800' }}>{i + 1}</Text>
            </LinearGradient>
            <View style={{ flex: 1, marginLeft: Space.md }}>
              <Text style={styles.h3}>{s.title}</Text>
              <Text style={[styles.muted, { fontSize: 15, lineHeight: 21, marginTop: 3 }]}>{s.body}</Text>
            </View>
          </View>
        ))}
      </Card>

      {tip.drill ? (
        <>
          <SectionHeader title="Try this drill" />
          <View style={{ backgroundColor: Colors.goldDim, borderRadius: 22, padding: Space.lg, borderWidth: 1, borderColor: 'rgba(233,196,106,0.3)' }}>
            <Row>
              <Ionicons name="flag" size={18} color={Colors.gold} />
              <Text style={{ color: Colors.gold, fontWeight: '700', marginLeft: 8 }}>At the range</Text>
            </Row>
            <Text style={[styles.body, { marginTop: 8, lineHeight: 22 }]}>{tip.drill}</Text>
          </View>
        </>
      ) : null}

      {tip.videos.length ? (
        <>
          <SectionHeader title="Watch" />
          {tip.videos.map((v) => <VideoCard key={v.id} video={v} />)}
          <Text style={[styles.muted, { fontSize: 12, marginTop: 4 }]}>Videos open on YouTube and belong to their creators.</Text>
        </>
      ) : null}

      <View style={{ marginTop: Space.xl, gap: Space.sm }}>
        <Button title="Book a bay to practise" icon="golf" onPress={() => router.push('/bays')} />
        <Button title={`Next: ${next.title}`} variant="secondary" icon="arrow-forward" onPress={() => router.replace(`/tips/${next.id}`)} />
      </View>
    </Screen>
  );
}
