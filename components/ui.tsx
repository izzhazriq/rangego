import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Space } from '@/constants/Colors';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children, scroll = true, padded = true, edges = ['top'],
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: ('top' | 'bottom')[];
}) {
  const inner = padded ? styles.padded : undefined;
  return (
    <SafeAreaView style={styles.screen} edges={edges}>
      {scroll ? (
        <ScrollView contentContainerStyle={[inner, styles.scrollBottom]} keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner]}>{children}</View>
      )}
    </SafeAreaView>
  );
}

export function Title({ children, subtitle }: { children: ReactNode; subtitle?: string }) {
  return (
    <View style={{ marginBottom: Space.lg }}>
      <Text style={styles.title}>{children}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function SectionLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Button({
  title, onPress, variant = 'primary', loading, disabled, icon,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
}) {
  const v = buttonVariants[variant];
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={off}
      style={({ pressed }) => [styles.button, v.box, off && { opacity: 0.45 }, pressed && { opacity: 0.8 }]}
    >
      {loading ? (
        <ActivityIndicator color={v.text} />
      ) : (
        <View style={styles.row}>
          {icon ? <Ionicons name={icon} size={18} color={v.text} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.buttonText, { color: v.text }]}>{title}</Text>
        </View>
      )}
    </Pressable>
  );
}

const buttonVariants = {
  primary: { box: { backgroundColor: Colors.accent }, text: Colors.accentText },
  secondary: { box: { backgroundColor: Colors.surfaceRaised, borderWidth: 1, borderColor: Colors.border }, text: Colors.text },
  danger: { box: { backgroundColor: Colors.dangerDim }, text: Colors.danger },
};

export function Chip({
  label, selected, onPress, disabled, sublabel,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  sublabel?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      onPress={onPress}
      disabled={disabled}
      style={[styles.chip, selected && styles.chipOn, disabled && styles.chipOff]}
    >
      <Text style={[styles.chipText, selected && { color: Colors.accentText }, disabled && styles.strike]}>{label}</Text>
      {sublabel ? (
        <Text style={[styles.chipSub, selected && { color: Colors.accentText }]}>{sublabel}</Text>
      ) : null}
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ marginBottom: Space.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={Colors.textTertiary} style={styles.input} {...props} />
    </View>
  );
}

export function Badge({ label, tone = 'accent' }: { label: string; tone?: 'accent' | 'muted' | 'danger' | 'warning' }) {
  const t = {
    accent: [Colors.accentDim, Colors.accent],
    muted: [Colors.surfaceRaised, Colors.textSecondary],
    danger: [Colors.dangerDim, Colors.danger],
    warning: ['rgba(255,176,32,0.15)', Colors.warning],
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: t[0] }]}>
      <Text style={[styles.badgeText, { color: t[1] }]}>{label}</Text>
    </View>
  );
}

export function Empty({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Ionicons name={icon} size={40} color={Colors.textTertiary} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {body ? <Text style={styles.emptyBody}>{body}</Text> : null}
      {action ? <View style={{ marginTop: Space.lg, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}

export function Loading() {
  return (
    <View style={[styles.screen, { justifyContent: 'center', alignItems: 'center' }]}>
      <ActivityIndicator color={Colors.accent} size="large" />
    </View>
  );
}

export function ErrorText({ children }: { children: ReactNode }) {
  if (!children) return null;
  return <Text style={styles.error}>{children}</Text>;
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  padded: { paddingHorizontal: Space.lg, paddingTop: Space.md },
  scrollBottom: { paddingBottom: 120 },
  title: { color: Colors.text, fontSize: 34, fontWeight: '700', letterSpacing: 0.3 },
  subtitle: { color: Colors.textSecondary, fontSize: 15, marginTop: 4 },
  section: {
    color: Colors.textSecondary, fontSize: 13, fontWeight: '600', textTransform: 'uppercase',
    letterSpacing: 0.6, marginTop: Space.xl, marginBottom: Space.sm,
  },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1,
    borderColor: Colors.border, padding: Space.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  button: { height: 52, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Space.lg },
  buttonText: { fontSize: 17, fontWeight: '600' },
  chip: {
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: Radius.md, backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border, marginRight: Space.sm, marginBottom: Space.sm, alignItems: 'center',
  },
  chipOn: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipOff: { opacity: 0.35 },
  chipText: { color: Colors.text, fontSize: 14, fontWeight: '600' },
  chipSub: { color: Colors.textSecondary, fontSize: 11, marginTop: 2 },
  strike: { textDecorationLine: 'line-through' },
  fieldLabel: { color: Colors.textSecondary, fontSize: 13, marginBottom: 6, fontWeight: '500' },
  input: {
    backgroundColor: Colors.surface, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    color: Colors.text, fontSize: 16, paddingHorizontal: 14, height: 50,
  },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: Radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: Space.xl },
  emptyTitle: { color: Colors.text, fontSize: 18, fontWeight: '600', marginTop: Space.md, textAlign: 'center' },
  emptyBody: { color: Colors.textSecondary, fontSize: 15, marginTop: 6, textAlign: 'center' },
  error: { color: Colors.danger, fontSize: 14, marginVertical: Space.sm },
  muted: { color: Colors.textSecondary, fontSize: 14 },
  body: { color: Colors.text, fontSize: 16 },
  h2: { color: Colors.text, fontSize: 20, fontWeight: '700' },
  h3: { color: Colors.text, fontSize: 17, fontWeight: '600' },
});
