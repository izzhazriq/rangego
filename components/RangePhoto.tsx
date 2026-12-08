import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Gradients } from '@/constants/Colors';
import { RANGE_PHOTOS } from '@/data/rangePhotos';
import type { DrivingRange } from '@/types';

/**
 * Range photo with a tinted gradient underneath. If the photo cannot load
 * (offline, or the file moved), the gradient and a golf icon still show.
 */
export function RangePhoto({ range, style, fade = true, children }: {
  range: DrivingRange;
  style?: StyleProp<ViewStyle>;
  fade?: boolean;
  children?: React.ReactNode;
}) {
  const local = RANGE_PHOTOS[range.short_name];
  const source = local ?? (range.image_url ? { uri: range.image_url } : null);
  const [failed, setFailed] = useState(!source);
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <LinearGradient colors={[range.image_color, '#050505']} style={StyleSheet.absoluteFill}>
        <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
          <Ionicons name="golf" size={44} color="rgba(255,255,255,0.35)" />
        </View>
      </LinearGradient>
      {!failed && source ? (
        <Image
          source={source}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={300}
          cachePolicy="memory-disk"
          onError={() => setFailed(true)}
          accessibilityLabel={`${range.image_is_illustrative ? 'Illustrative photo of a driving range' : `Photo of ${range.short_name}`}`}
        />
      ) : null}
      {fade ? <LinearGradient colors={Gradients.heroFade} style={StyleSheet.absoluteFill} pointerEvents="none" /> : null}
      {children}
    </View>
  );
}
