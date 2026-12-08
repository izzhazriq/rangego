import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { ComponentProps, ReactNode } from 'react';
import {
  ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
  type StyleProp, type TextInputProps, type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Gradients, Radius, Space, Type } from '@/constants/Colors';
import { impact, tap } from '@/lib/haptics';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Screen({
  children, scroll = true, padded = true, edges = ['top'], aurora = true,
}: {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  edges?: ('top' | 'bottom')[];
  aurora?: boolean;
}) {
  const inner = padded ? styles.padded : undefined;
  return (
    <View style={styles.screen}>
      {aurora ? <LinearGradient colors={Gradients.aurora} style={styles.aurora} pointerEvents="none" /> : null}
      <SafeAreaView style={{ flex: 1 }} edges={edges}>
        {scroll ? (
          <ScrollView contentContainerStyle={[inner, styles.scrollBottom]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, inner]}>{children}</View>
        )}
      </SafeAreaView>
    </View>
  );
}

export function Title({ children, subtitle, eyebrow, right }: { children: ReactNode; subtitle?: string; eyebrow?: string; right?: ReactNode }) {
  return (
    <View style={[styles.row, { marginBottom: Space.lg, alignItems: 'flex-end' }]}>
      <View style={{ flex: 1 }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={styles.title} accessibilityRole="header">{children}</Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** Apple-style section header: bold title with an optional action on the right. */
export function SectionHeader({ title, action, onAction, step }: { title: string; action?: string; onAction?: () => void; step?: number }) {
  return (
    <View style={[styles.row, { marginTop: Space.xl, marginBottom: Space.md }]}>
      {step ? (
        <LinearGradient colors={Gradients.accent} style={styles.stepDot}>
          <Text style={styles.stepText}>{step}</Text>
        </LinearGradient>
      ) : null}
      <Text style={[styles.h2, { flex: 1 }]} accessibilityRole="header">{title}</Text>
      {action ? (
        <Pressable onPress={onAction} hitSlop={10} accessibilityRole="button">
          <Text style={{ color: Colors.accent, fontSize: 15, fontWeight: '600' }}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Small uppercase label, kept for dense forms. */
export function SectionLabel({ children }: { children: ReactNode }) {
  return <Text style={styles.section}>{children}</Text>;
}

export function Card({ children, style, glow }: { children: ReactNode; style?: StyleProp<ViewStyle>; glow?: boolean }) {
  return <View style={[styles.card, glow && styles.glow, style]}>{children}</View>;
}

export function Button({
  title, onPress, variant = 'primary', loading, disabled, icon, compact,
}: {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'gold' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  icon?: IconName;
  compact?: boolean;
}) {
  const off = disabled || loading;
  const textColor = {
    primary: Colors.accentText, gold: '#1E1504', secondary: Colors.text, danger: Colors.danger, ghost: Colors.accent,
  }[variant];
  const content = loading ? (
    <ActivityIndicator color={textColor} />
  ) : (
    <View style={styles.row}>
      {icon ? <Ionicons name={icon} size={compact ? 16 : 19} color={textColor} style={{ marginRight: 8 }} /> : null}
      <Text style={[styles.buttonText, compact && { fontSize: 15 }, { color: textColor }]} numberOfLines={1}>{title}</Text>
    </View>
  );
  const height = compact ? 40 : 54;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      onPress={() => {
        impact();
        onPress();
      }}
      disabled={off}
      style={({ pressed }) => [{ opacity: off ? 0.4 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
    >
      {variant === 'primary' || variant === 'gold' ? (
        <LinearGradient
          colors={variant === 'gold' ? Gradients.gold : Gradients.accent}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.button, { height }, variant === 'primary' && !off && styles.glow]}
        >
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.button,
            { height },
            variant === 'secondary' && { backgroundColor: Colors.surfaceRaised, borderWidth: 1, borderColor: Colors.border },
            variant === 'danger' && { backgroundColor: Colors.dangerDim },
            variant === 'ghost' && { backgroundColor: Colors.accentDim },
          ]}
        >
          {content}
        </View>
      )}
    </Pressable>
  );
}

export function Chip({
  label, selected, onPress, disabled, sublabel, tone = 'accent', icon,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  disabled?: boolean;
  sublabel?: string;
  tone?: 'accent' | 'gold';
  icon?: IconName;
}) {
  const on = tone === 'gold' ? Colors.gold : Colors.accent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected, disabled: !!disabled }}
      accessibilityLabel={sublabel ? `${label}, ${sublabel}` : label}
      onPress={() => {
        tap();
        onPress?.();
      }}
      disabled={disabled}
      style={({ pressed }) => [
        styles.chip,
        selected && { backgroundColor: on, borderColor: on },
        disabled && styles.chipOff,
        pressed && !selected && { backgroundColor: Colors.elevated },
      ]}
    >
      <View style={styles.row}>
        {icon ? <Ionicons name={icon} size={14} color={selected ? Colors.accentText : Colors.textSecondary} style={{ marginRight: 5 }} /> : null}
        <Text style={[styles.chipText, selected && { color: Colors.accentText }, disabled && styles.strike]}>{label}</Text>
      </View>
      {sublabel ? (
        <Text style={[styles.chipSub, selected && { color: 'rgba(0,20,11,0.7)' }]}>{sublabel}</Text>
      ) : null}
    </Pressable>
  );
}

/** iOS-style segmented control. */
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <View style={styles.segment} accessibilityRole="tablist">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => {
              tap();
              onChange(o.value);
            }}
            style={[styles.segmentItem, on && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, on && { color: Colors.text }]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Field({ label, icon, ...props }: TextInputProps & { label: string; icon?: IconName }) {
  return (
    <View style={{ marginBottom: Space.md }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.input, styles.row]}>
        {icon ? <Ionicons name={icon} size={18} color={Colors.textTertiary} style={{ marginRight: 10 }} /> : null}
        <TextInput
          placeholderTextColor={Colors.textTertiary}
          style={{ flex: 1, color: Colors.text, fontSize: 16, height: '100%' }}
          accessibilityLabel={label}
          {...props}
        />
      </View>
    </View>
  );
}

export function Badge({ label, tone = 'accent', icon }: { label: string; tone?: 'accent' | 'muted' | 'danger' | 'warning' | 'gold'; icon?: IconName }) {
  const t = {
    accent: [Colors.accentDim, Colors.accent],
    muted: ['rgba(255,255,255,0.08)', Colors.textSecondary],
    danger: [Colors.dangerDim, Colors.danger],
    warning: ['rgba(255,181,71,0.14)', Colors.warning],
    gold: [Colors.goldDim, Colors.gold],
  }[tone];
  return (
    <View style={[styles.badge, styles.row, { backgroundColor: t[0] }]}>
      {icon ? <Ionicons name={icon} size={11} color={t[1]} style={{ marginRight: 4 }} /> : null}
      <Text style={[styles.badgeText, { color: t[1] }]}>{label}</Text>
    </View>
  );
}

/** Icon + label + value row inside a grouped list. */
export function InfoRow({ icon, label, value, onPress, last }: { icon: IconName; label: string; value?: string; onPress?: () => void; last?: boolean }) {
  const body = (
    <View style={[styles.row, { paddingVertical: 14, paddingHorizontal: Space.lg }, !last && styles.hairline]}>
      <View style={styles.iconTile}>
        <Ionicons name={icon} size={17} color={Colors.accent} />
      </View>
      <Text style={[styles.body, { flex: 1, marginLeft: Space.md }]}>{label}</Text>
      {value ? <Text style={[styles.muted, { maxWidth: '55%', textAlign: 'right' }]}>{value}</Text> : null}
      {onPress ? <Ionicons name="chevron-forward" size={18} color={Colors.textTertiary} style={{ marginLeft: 6 }} /> : null}
    </View>
  );
  return onPress ? (
    <Pressable accessibilityRole="button" onPress={() => { tap(); onPress(); }} style={({ pressed }) => pressed && { backgroundColor: Colors.elevated }}>
      {body}
    </Pressable>
  ) : body;
}

export function Empty({ icon, title, body, action }: { icon: IconName; title: string; body?: string; action?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <View style={[styles.iconTile, { width: 64, height: 64, borderRadius: 20 }]}>
        <Ionicons name={icon} size={30} color={Colors.accent} />
      </View>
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
  return (
    <View style={[styles.row, styles.errorBox]} accessibilityRole="alert">
      <Ionicons name="alert-circle" size={18} color={Colors.danger} />
      <Text style={[styles.error, { marginLeft: 8, flex: 1 }]}>{children}</Text>
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.row, style]}>{children}</View>;
}

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  aurora: { position: 'absolute', top: 0, left: 0, right: 0, height: 320 },
  padded: { paddingHorizontal: Space.lg, paddingTop: Space.md },
  scrollBottom: { paddingBottom: 130 },
  eyebrow: { color: Colors.accent, ...Type.footnote, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  title: { color: Colors.text, ...Type.largeTitle },
  subtitle: { color: Colors.textSecondary, ...Type.callout, marginTop: 4 },
  section: {
    color: Colors.textSecondary, ...Type.footnote, textTransform: 'uppercase',
    letterSpacing: 0.6, marginTop: Space.xl, marginBottom: Space.sm,
  },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, borderWidth: 1,
    borderColor: Colors.border, padding: Space.lg,
  },
  glow: { shadowColor: Colors.accent, shadowOpacity: 0.35, shadowRadius: 18, shadowOffset: { width: 0, height: 6 }, elevation: 6 },
  row: { flexDirection: 'row', alignItems: 'center' },
  hairline: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: Colors.borderStrong },
  button: { borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Space.lg },
  buttonText: { fontSize: 17, fontWeight: '700', letterSpacing: -0.2 },
  chip: {
    paddingHorizontal: 14, paddingVertical: 10, borderRadius: Radius.md, backgroundColor: Colors.surfaceRaised,
    borderWidth: 1, borderColor: Colors.border, marginRight: Space.sm, marginBottom: Space.sm, alignItems: 'center',
  },
  chipOff: { opacity: 0.3 },
  chipText: { color: Colors.text, fontSize: 15, fontWeight: '600' },
  chipSub: { color: Colors.textSecondary, fontSize: 11, marginTop: 2, fontWeight: '500' },
  strike: { textDecorationLine: 'line-through' },
  segment: { flexDirection: 'row', backgroundColor: Colors.surfaceRaised, borderRadius: 12, padding: 3 },
  segmentItem: { flex: 1, paddingVertical: 8, borderRadius: 9, alignItems: 'center' },
  segmentOn: { backgroundColor: Colors.elevated, shadowColor: '#000', shadowOpacity: 0.4, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  segmentText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  fieldLabel: { color: Colors.textSecondary, ...Type.footnote, marginBottom: 6 },
  input: {
    backgroundColor: Colors.surfaceRaised, borderRadius: Radius.md, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, height: 52,
  },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: Radius.pill, alignSelf: 'flex-start' },
  badgeText: { fontSize: 12, fontWeight: '700' },
  iconTile: { width: 32, height: 32, borderRadius: 9, backgroundColor: Colors.accentDim, alignItems: 'center', justifyContent: 'center' },
  stepDot: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  stepText: { color: Colors.accentText, fontSize: 13, fontWeight: '800' },
  empty: { alignItems: 'center', paddingVertical: 48, paddingHorizontal: Space.xl },
  emptyTitle: { color: Colors.text, ...Type.headline, fontSize: 19, marginTop: Space.lg, textAlign: 'center' },
  emptyBody: { color: Colors.textSecondary, ...Type.callout, marginTop: 6, textAlign: 'center' },
  errorBox: { backgroundColor: Colors.dangerDim, borderRadius: Radius.md, padding: Space.md, marginVertical: Space.sm },
  error: { color: Colors.danger, fontSize: 14, fontWeight: '500' },
  muted: { color: Colors.textSecondary, fontSize: 14 },
  body: { color: Colors.text, fontSize: 16 },
  h2: { color: Colors.text, ...Type.title2 },
  h3: { color: Colors.text, ...Type.headline },
});
