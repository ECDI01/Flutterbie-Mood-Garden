import { Tabs } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AddSheet } from '../../components/AddSheet';
import { LowMoodSheet } from '../../components/LowMoodSheet';
import { PatternSheet } from '../../components/PatternSheet';
import { Celebration } from '../../components/Celebration';
import { SvgXml } from 'react-native-svg';
import { ICONS } from '../../components/icons';
import { useStore } from '../../lib/store';
import { onLongAway } from '../../lib/resume';
import { C, F } from '../../lib/theme';

const label = (n: string) => ({ color }: { color: unknown }) => (
  <Text numberOfLines={1} maxFontSizeMultiplier={1.25} adjustsFontSizeToFit minimumFontScale={0.8} style={{ fontFamily: F.semibold, fontSize: 11, color: String(color ?? C.soft) }}>
    {n}
  </Text>
);
const icon = (k: string) => ({ color }: { color: unknown }) => <SvgXml xml={ICONS[k](String(color ?? C.soft))} width={24} height={24} />;

const BAR = 60; // tab bar height above the phone's own navigation area

export default function TabsLayout() {
  const { accent } = useStore();
  const [add, setAdd] = useState(false);
  useEffect(() => onLongAway(() => setAdd(true)), []);
  const insets = useSafeAreaInsets();
  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent.acc,
        tabBarInactiveTintColor: C.soft,
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 11 },
        // Big phone text is capped a little here so every tab name fits on one line.
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.border, height: BAR + insets.bottom, paddingBottom: insets.bottom + 4, paddingTop: 4 },
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen name="garden" options={{ title: 'Garden', tabBarLabel: label('Garden'), tabBarIcon: icon('garden') }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal', tabBarLabel: label('Journal'), tabBarIcon: icon('journal') }} />
      {/* The + button floats above the bar, centred on the screen (Casey, 23 Dec), so this route has no tab. */}
      <Tabs.Screen name="add" options={{ href: null }} />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarLabel: label('Insights'), tabBarIcon: icon('insights') }} />
      <Tabs.Screen name="flutterbie" options={{ title: 'Flutterbie', tabBarLabel: label('Flutterbie'), tabBarIcon: icon('flutterbie') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarLabel: label('Settings'), tabBarIcon: icon('settings') }} />
    </Tabs>
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: BAR + insets.bottom + 10, alignItems: 'center' }}>
      <Pressable
        onPress={() => setAdd(true)}
        accessibilityRole="button"
        accessibilityLabel="Add an entry"
        hitSlop={8}
        style={({ pressed }) => ({ width: 56, height: 56, borderRadius: 28, backgroundColor: accent.acc, alignItems: 'center', justifyContent: 'center', elevation: 4, borderWidth: 4, borderColor: C.card, transform: [{ scale: pressed ? 0.95 : 1 }] })}>
        <SvgXml xml={'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>'} width={26} height={26} />
      </Pressable>
    </View>
    <AddSheet open={add} onClose={() => setAdd(false)} />
    <LowMoodSheet />
    <PatternSheet />
    <Celebration />
    </>
  );
}
