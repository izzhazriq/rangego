import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Colors, Radius, Space } from '@/constants/Colors';
import { youtubeThumb, youtubeUrl, type TipVideo } from '@/data/tips';
import { tap } from '@/lib/haptics';

export function openVideo(id: string) {
  tap();
  WebBrowser.openBrowserAsync(youtubeUrl(id), {
    presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
    controlsColor: Colors.accent,
  }).catch(() => {});
}

export function VideoCard({ video }: { video: TipVideo }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Watch on YouTube: ${video.title}`}
      onPress={() => openVideo(video.id)}
      style={({ pressed }) => [s.card, pressed && { opacity: 0.85 }]}
    >
      <View style={s.thumbWrap}>
        <Image source={{ uri: youtubeThumb(video.id) }} style={StyleSheet.absoluteFill} contentFit="cover" transition={200} />
        <View style={s.play}>
          <Ionicons name="play" size={18} color="#fff" style={{ marginLeft: 2 }} />
        </View>
      </View>
      <View style={{ flex: 1, marginLeft: Space.md }}>
        <Text style={s.title} numberOfLines={2}>{video.title}</Text>
        <View style={[s.row, { marginTop: 6 }]}>
          <Ionicons name="logo-youtube" size={14} color="#FF3B30" />
          <Text style={s.meta}>Watch on YouTube</Text>
        </View>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: Radius.lg,
    borderWidth: 1, borderColor: Colors.border, padding: Space.sm, marginBottom: Space.sm,
  },
  thumbWrap: { width: 132, aspectRatio: 16 / 9, borderRadius: 12, overflow: 'hidden', backgroundColor: Colors.surfaceRaised, alignItems: 'center', justifyContent: 'center' },
  play: { width: 36, height: 36, borderRadius: 18, backgroundColor: 'rgba(0,0,0,0.6)', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' },
  title: { color: Colors.text, fontSize: 14, fontWeight: '600', lineHeight: 19 },
  meta: { color: Colors.textSecondary, fontSize: 12, marginLeft: 5 },
});
