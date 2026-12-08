import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import { Platform, StyleSheet, View, type ColorValue } from 'react-native';
import { Colors } from '@/constants/Colors';
import type { IconName } from '@/components/ui';

const icon = (name: IconName) =>
  function TabIcon({ color, size }: { color: ColorValue; size: number }) {
    return <Ionicons name={name} color={color as string} size={size} />;
  };

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: Colors.accent,
        tabBarInactiveTintColor: Colors.textSecondary,
        tabBarStyle: {
          position: 'absolute',
          borderTopColor: Colors.border,
          backgroundColor: Platform.OS === 'android' ? Colors.glass : 'transparent',
        },
        tabBarBackground: () =>
          Platform.OS === 'android' ? (
            <View style={[StyleSheet.absoluteFill, { backgroundColor: Colors.glass }]} />
          ) : (
            <BlurView tint="dark" intensity={60} style={StyleSheet.absoluteFill} />
          ),
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Explore', tabBarIcon: icon('compass') }} />
      <Tabs.Screen name="bays" options={{ title: 'Book', tabBarIcon: icon('golf') }} />
      <Tabs.Screen name="bookings" options={{ title: 'My Bookings', tabBarIcon: icon('ticket') }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: icon('person-circle') }} />
    </Tabs>
  );
}
