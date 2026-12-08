import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Colors } from '@/constants/Colors';
import type { IllustrationKind } from '@/data/tips';

// Original diagrams drawn for RangeGo. viewBox is 320 x 180.
const A = Colors.accent;
const G_ = Colors.gold;
const W = 'rgba(255,255,255,0.85)';
const M = 'rgba(255,255,255,0.35)';

function Label({ x, y, children, color = M, anchor = 'middle', size = 10 }: { x: number; y: number; children: string; color?: string; anchor?: 'start' | 'middle' | 'end'; size?: number }) {
  return <SvgText x={x} y={y} fill={color} fontSize={size} fontWeight="600" textAnchor={anchor}>{children}</SvgText>;
}

function Grip() {
  return (
    <G>
      <Rect x={150} y={10} width={20} height={165} rx={8} fill="#2A2A2F" stroke={M} />
      <Path d="M118 60 q32 -14 66 0 q8 18 0 36 q-34 12 -66 0 q-8 -18 0 -36z" fill="rgba(31,229,143,0.18)" stroke={A} strokeWidth={2} />
      <Path d="M118 104 q32 -14 66 0 q8 18 0 36 q-34 12 -66 0 q-8 -18 0 -36z" fill="rgba(233,196,106,0.16)" stroke={G_} strokeWidth={2} />
      <Path d="M150 66 L176 48" stroke={A} strokeWidth={3} strokeLinecap="round" />
      <Path d="M150 110 L176 92" stroke={G_} strokeWidth={3} strokeLinecap="round" />
      <Path d="M176 48 L250 16" stroke={A} strokeWidth={1.5} strokeDasharray="4 4" />
      <Path d="M176 92 L250 16" stroke={G_} strokeWidth={1.5} strokeDasharray="4 4" />
      <Circle cx={256} cy={13} r={7} fill={W} />
      <Label x={256} y={34} color={W}>trail shoulder</Label>
      <Label x={70} y={82} color={A} anchor="middle">lead hand</Label>
      <Label x={70} y={126} color={G_} anchor="middle">trail hand</Label>
      <Label x={250} y={150} color={M}>Vs point the same way</Label>
    </G>
  );
}

function BallPosition() {
  const xs = [110, 160, 200];
  return (
    <G>
      <Line x1={20} y1={150} x2={300} y2={150} stroke={M} strokeDasharray="5 5" />
      <Label x={290} y={165} anchor="end">target line →</Label>
      <Rect x={84} y={40} width={34} height={70} rx={16} fill="#2A2A2F" stroke={W} />
      <Rect x={204} y={40} width={34} height={70} rx={16} fill="#2A2A2F" stroke={W} />
      <Label x={101} y={32}>trail foot</Label>
      <Label x={221} y={32}>lead foot</Label>
      {xs.map((x, i) => (
        <G key={x}>
          <Line x1={x + 0} y1={118} x2={x} y2={140} stroke={[M, A, G_][i]} strokeDasharray="3 3" />
          <Circle cx={x} cy={128} r={7} fill={[W, A, G_][i]} />
        </G>
      ))}
      <Label x={110} y={176} color={W}>wedge</Label>
      <Label x={160} y={176} color={A}>7-iron</Label>
      <Label x={206} y={176} color={G_}>driver</Label>
    </G>
  );
}

function SwingArc() {
  return (
    <G>
      <Path d="M60 150 A100 100 0 1 1 260 150" fill="none" stroke={M} strokeWidth={2} strokeDasharray="6 6" />
      <Path d="M160 150 A100 100 0 0 1 64 118" fill="none" stroke={G_} strokeWidth={4} strokeLinecap="round" />
      <Path d="M160 150 A100 100 0 0 0 256 118" fill="none" stroke={A} strokeWidth={4} strokeLinecap="round" />
      <Circle cx={160} cy={150} r={8} fill={W} />
      {[[64, 118, 'backswing'], [160, 50, 'top'], [256, 118, 'finish']].map(([x, y, t]) => (
        <G key={t as string}>
          <Circle cx={x as number} cy={y as number} r={6} fill={t === 'finish' ? A : t === 'top' ? W : G_} />
          <Label x={x as number} y={(y as number) - 12} color={W}>{t as string}</Label>
        </G>
      ))}
      <Label x={160} y={172} color={A}>impact</Label>
    </G>
  );
}

function LowPoint() {
  return (
    <G>
      <Rect x={0} y={120} width={320} height={60} fill="rgba(31,229,143,0.10)" />
      <Line x1={0} y1={120} x2={320} y2={120} stroke={A} strokeWidth={2} />
      <Circle cx={130} cy={110} r={10} fill={W} />
      <Path d="M30 60 Q130 150 250 60" fill="none" stroke={G_} strokeWidth={3} strokeDasharray="6 5" />
      <Path d="M140 121 Q170 134 205 121" fill="rgba(233,196,106,0.35)" stroke={G_} strokeWidth={1.5} />
      <Circle cx={168} cy={129} r={4} fill={G_} />
      <Label x={130} y={92} color={W}>ball</Label>
      <Label x={172} y={154} color={G_}>low point & divot here</Label>
      <Label x={60} y={40} color={M}>club path</Label>
    </G>
  );
}

function TeeHeight() {
  return (
    <G>
      <Line x1={20} y1={150} x2={300} y2={150} stroke={A} strokeWidth={2} />
      <Rect x={186} y={112} width={6} height={38} fill={W} />
      <Circle cx={189} cy={98} r={16} fill={W} />
      <Path d="M100 92 h68 a8 8 0 0 1 8 8 v36 a8 8 0 0 1 -8 8 h-68 a12 12 0 0 1 -12 -12 v-28 a12 12 0 0 1 12 -12z" fill="#2A2A2F" stroke={M} />
      <Line x1={84} y1={92} x2={230} y2={92} stroke={G_} strokeDasharray="4 4" />
      <Label x={236} y={88} color={G_} anchor="start">half the ball</Label>
      <Label x={236} y={101} color={G_} anchor="start">above the crown</Label>
      <Label x={132} y={172} color={M}>driver</Label>
    </G>
  );
}

function SessionPlan() {
  // Donut: 10 / 20 / 15 / 15 minutes.
  const parts = [
    { m: 10, c: W, t: 'Warm up' },
    { m: 20, c: A, t: 'Technique' },
    { m: 15, c: G_, t: 'Targets' },
    { m: 15, c: '#62B6FF', t: 'Play a round' },
  ];
  const r = 56; const cx = 90; const cy = 90; const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <G>
      {parts.map((p) => {
        const len = (p.m / 60) * C;
        const el = (
          <Circle key={p.t} cx={cx} cy={cy} r={r} fill="none" stroke={p.c} strokeWidth={20}
            strokeDasharray={`${len - 3} ${C - len + 3}`} strokeDashoffset={-offset} rotation={-90} origin={`${cx}, ${cy}`} />
        );
        offset += len;
        return el;
      })}
      <Label x={cx} y={cy - 2} color={W} size={22}>60</Label>
      <Label x={cx} y={cy + 14} color={M}>minutes</Label>
      {parts.map((p, i) => (
        <G key={p.t}>
          <Rect x={180} y={44 + i * 26} width={12} height={12} rx={3} fill={p.c} />
          <Label x={200} y={54 + i * 26} color={W} anchor="start" size={12}>{`${p.m}m  ${p.t}`}</Label>
        </G>
      ))}
    </G>
  );
}

function Safety() {
  return (
    <G>
      {[0, 1, 2, 3].map((i) => (
        <G key={i}>
          <Rect x={30 + i * 70} y={110} width={56} height={44} rx={8} fill={i === 1 ? 'rgba(31,229,143,0.18)' : '#2A2A2F'} stroke={i === 1 ? A : M} />
          <Label x={58 + i * 70} y={170} color={i === 1 ? A : M}>{`bay ${i + 1}`}</Label>
        </G>
      ))}
      <Line x1={10} y1={100} x2={310} y2={100} stroke={G_} strokeWidth={2} strokeDasharray="8 6" />
      <Label x={160} y={92} color={G_}>stay behind the line · never walk onto the range</Label>
      <Path d="M58 40 l14 24 h-28z" fill="none" stroke={G_} strokeWidth={2} />
      <Label x={58} y={60} color={G_} size={12}>!</Label>
      <Circle cx={128} cy={52} r={10} fill={W} />
      <Circle cx={200} cy={40} r={6} fill={W} />
      <Circle cx={258} cy={58} r={6} fill={W} />
    </G>
  );
}

function DataTiles() {
  const tiles = [
    ['CARRY', '152', 'm'], ['BALL SPEED', '58.4', 'm/s'], ['SMASH', '1.38', ''],
    ['LAUNCH', '17.2', '°'], ['SPIN', '6240', 'rpm'], ['FACE TO PATH', '-1.8', '°'],
  ];
  return (
    <G>
      {tiles.map(([t, v, u], i) => {
        const x = 14 + (i % 3) * 100; const y = 16 + Math.floor(i / 3) * 80;
        const hl = i === 0 || i === 2;
        return (
          <G key={t}>
            <Rect x={x} y={y} width={92} height={70} rx={12} fill="#1E1E22" stroke={hl ? A : M} />
            <Label x={x + 46} y={y + 20} color={M} size={9}>{t}</Label>
            <Label x={x + 46} y={y + 48} color={hl ? A : W} size={20}>{v}</Label>
            <Label x={x + 46} y={y + 62} color={M} size={9}>{u}</Label>
          </G>
        );
      })}
    </G>
  );
}

const MAP: Record<IllustrationKind, () => React.JSX.Element> = {
  grip: Grip, ballPosition: BallPosition, swingArc: SwingArc, lowPoint: LowPoint,
  teeHeight: TeeHeight, sessionPlan: SessionPlan, safety: Safety, dataTiles: DataTiles,
};

export function TipIllustration({ kind, style }: { kind: IllustrationKind; style?: StyleProp<ViewStyle> }) {
  const Art = MAP[kind];
  return (
    <View style={[{ aspectRatio: 16 / 9, borderRadius: 20, overflow: 'hidden' }, style]} accessibilityRole="image" accessibilityLabel={`Illustration: ${kind}`}>
      <LinearGradient colors={['#15241D', '#0B0B0D']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Svg viewBox="0 0 320 180" width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Art />
      </Svg>
    </View>
  );
}
