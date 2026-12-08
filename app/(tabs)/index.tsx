import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { RangeCard } from '@/components/RangeCard';
import { Chip, Empty, ErrorText, Loading, Screen, SectionLabel, Title, styles } from '@/components/ui';
import { Colors, Radius, Space } from '@/constants/Colors';
import { PROMOTIONS } from '@/data/sample';
import { listRanges } from '@/lib/api';
import { useFocusData } from '@/lib/useAsync';

const ALL = 'All';

export default function Explore() {
  const { data: ranges, error, loading } = useFocusData(listRanges);
  const [query, setQuery] = useState('');
  const [state, setState] = useState(ALL);

  const states = useMemo(() => [ALL, ...new Set((ranges ?? []).map((r) => r.state))], [ranges]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (ranges ?? []).filter(
      (r) =>
        (state === ALL || r.state === state) &&
        (!q || `${r.name} ${r.location} ${r.state}`.toLowerCase().includes(q)),
    );
  }, [ranges, query, state]);

  if (loading && !ranges) return <Loading />;
  const browsing = query.trim() !== '' || state !== ALL;

  return (
    <Screen>
      <Title subtitle="Find a bay at Malaysia's best driving ranges">Explore</Title>

      <View style={[styles.input, { flexDirection: 'row', alignItems: 'center' }]}>
        <Ionicons name="search" size={18} color={Colors.textSecondary} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search ranges or areas"
          placeholderTextColor={Colors.textTertiary}
          style={{ flex: 1, color: Colors.text, fontSize: 16, marginLeft: 8 }}
          accessibilityLabel="Search ranges"
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: Space.md }}>
        {states.map((s) => (
          <Chip key={s} label={s} selected={s === state} onPress={() => setState(s)} />
        ))}
      </ScrollView>

      <ErrorText>{error}</ErrorText>

      {!browsing ? (
        <>
          <SectionLabel>Promotions</SectionLabel>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {PROMOTIONS.map((p) => (
              <LinearGradient
                key={p.id}
                colors={['rgba(0,230,118,0.28)', Colors.surface]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{ width: 260, borderRadius: Radius.lg, padding: Space.lg, marginRight: Space.md, borderWidth: 1, borderColor: Colors.border }}
              >
                <Ionicons name="pricetag" size={18} color={Colors.accent} />
                <Text style={[styles.h3, { marginTop: Space.sm }]}>{p.title}</Text>
                <Text style={[styles.muted, { marginTop: 4 }]}>{p.body}</Text>
              </LinearGradient>
            ))}
          </ScrollView>
          <SectionLabel>Featured ranges</SectionLabel>
          {filtered.filter((r) => r.is_featured).map((r) => <RangeCard key={r.id} range={r} />)}
          <SectionLabel>More ranges</SectionLabel>
          {filtered.filter((r) => !r.is_featured).map((r) => <RangeCard key={r.id} range={r} />)}
        </>
      ) : (
        <>
          <SectionLabel>{`${filtered.length} ${filtered.length === 1 ? 'range' : 'ranges'}`}</SectionLabel>
          {filtered.length === 0 ? (
            <Empty icon="search" title="No ranges found" body="Try another name or state." />
          ) : (
            filtered.map((r) => <RangeCard key={r.id} range={r} />)
          )}
        </>
      )}
    </Screen>
  );
}
