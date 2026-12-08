import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Space } from '@/constants/Colors';
import { isDemoMode } from '@/lib/supabase';

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={s.wrap}>
      <View style={s.logo}>
        <Ionicons name="golf" size={36} color={Colors.accentText} />
      </View>
      <Text style={s.brand}>RangeGo</Text>
      <Text style={s.title}>{title}</Text>
      <Text style={s.subtitle}>{subtitle}</Text>
      {isDemoMode ? (
        <View style={s.demo}>
          <Ionicons name="flask-outline" size={14} color={Colors.warning} />
          <Text style={s.demoText}>Demo mode: any email and a 6+ character password works.</Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: Space.xxl, marginBottom: Space.xl },
  logo: {
    width: 72, height: 72, borderRadius: 22, backgroundColor: Colors.accent,
    alignItems: 'center', justifyContent: 'center',
  },
  brand: { color: Colors.accent, fontSize: 15, fontWeight: '700', marginTop: Space.md, letterSpacing: 1 },
  title: { color: Colors.text, fontSize: 30, fontWeight: '700', marginTop: Space.sm },
  subtitle: { color: Colors.textSecondary, fontSize: 15, marginTop: 6, textAlign: 'center' },
  demo: {
    flexDirection: 'row', alignItems: 'center', marginTop: Space.lg, backgroundColor: 'rgba(255,176,32,0.12)',
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.md,
  },
  demoText: { color: Colors.warning, fontSize: 13, marginLeft: 6, flexShrink: 1 },
});
