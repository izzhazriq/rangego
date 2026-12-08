import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';
import { Colors, Gradients, Radius, Space, Type } from '@/constants/Colors';
import { isDemoMode } from '@/lib/supabase';

export function AuthHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={s.wrap}>
      <LinearGradient colors={Gradients.accent} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.logo}>
        <Ionicons name="golf" size={40} color={Colors.accentText} />
      </LinearGradient>
      <Text style={s.brand}>RANGEGO</Text>
      <Text style={s.title}>{title}</Text>
      <Text style={s.subtitle}>{subtitle}</Text>
      {isDemoMode ? (
        <View style={s.demo}>
          <Ionicons name="sparkles" size={14} color={Colors.gold} />
          <Text style={s.demoText}>Demo mode: any email and a 6+ character password works.</Text>
        </View>
      ) : null}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { alignItems: 'center', marginTop: Space.xxl, marginBottom: Space.xl },
  logo: {
    width: 84, height: 84, borderRadius: 26, alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.accent, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 8 },
  },
  brand: { color: Colors.gold, fontSize: 13, fontWeight: '800', marginTop: Space.lg, letterSpacing: 3 },
  title: { color: Colors.text, ...Type.largeTitle, marginTop: Space.sm },
  subtitle: { color: Colors.textSecondary, fontSize: 16, marginTop: 6, textAlign: 'center' },
  demo: {
    flexDirection: 'row', alignItems: 'center', marginTop: Space.lg, backgroundColor: Colors.goldDim,
    paddingHorizontal: 12, paddingVertical: 8, borderRadius: Radius.pill,
  },
  demoText: { color: Colors.gold, fontSize: 13, marginLeft: 6, flexShrink: 1, fontWeight: '500' },
});
