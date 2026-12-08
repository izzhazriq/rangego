import { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { TipCard } from '@/components/TipCard';
import { Chip, Screen, SectionHeader, Title, styles } from '@/components/ui';
import { Space } from '@/constants/Colors';
import { TIPS, type Tip } from '@/data/tips';

const CATEGORIES: ('All' | Tip['category'])[] = ['All', 'Fundamentals', 'Ball striking', 'Practice', 'Range know-how'];

export default function Tips() {
  const [cat, setCat] = useState<(typeof CATEGORIES)[number]>('All');
  const list = useMemo(() => (cat === 'All' ? TIPS : TIPS.filter((t) => t.category === cat)), [cat]);
  const beginner = TIPS.filter((t) => t.level === 'Beginner');

  return (
    <Screen>
      <Title eyebrow="Learn" subtitle="Short lessons, drills and videos for your next session">Tips & Tricks</Title>

      {cat === 'All' ? (
        <>
          <SectionHeader title="Start here" />
          <Text style={[styles.muted, { marginTop: -6, marginBottom: Space.md }]}>New to golf? Work through these in order.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={272} decelerationRate="fast" style={{ marginHorizontal: -Space.lg }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
            {beginner.map((t) => <TipCard key={t.id} tip={t} width={260} />)}
          </ScrollView>
        </>
      ) : null}

      <SectionHeader title="Browse" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -Space.lg, marginBottom: Space.sm }} contentContainerStyle={{ paddingHorizontal: Space.lg }}>
        {CATEGORIES.map((c) => <Chip key={c} label={c} selected={c === cat} onPress={() => setCat(c)} />)}
      </ScrollView>
      <View>
        {list.map((t) => <TipCard key={t.id} tip={t} />)}
      </View>
    </Screen>
  );
}
