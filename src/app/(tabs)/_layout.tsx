import { Tabs } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { AddSheet } from '../../components/AddSheet';
import { LowMoodSheet } from '../../components/LowMoodSheet';
import { PatternSheet } from '../../components/PatternSheet';
import { Celebration } from '../../components/Celebration';
import { SvgXml } from 'react-native-svg';
import { ICONS } from '../../components/icons';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

const icon = (k: string) => ({ color }: { color: unknown }) => <SvgXml xml={ICONS[k](String(color ?? C.soft))} width={24} height={24} />;

export default function TabsLayout() {
  const { accent } = useStore();
  const [add, setAdd] = useState(false);
  return (
    <>
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: accent.acc,
        tabBarInactiveTintColor: C.soft,
        tabBarLabelStyle: { fontFamily: F.semibold, fontSize: 11 },
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.border },
        sceneStyle: { backgroundColor: C.bg },
      }}>
      <Tabs.Screen name="garden" options={{ title: 'Garden', tabBarIcon: icon('garden') }} />
      <Tabs.Screen name="journal" options={{ title: 'Journal', tabBarIcon: icon('journal') }} />
      <Tabs.Screen
        name="add"
        options={{
          title: 'Add',
          tabBarButton: () => (
            <Pressable
              onPress={() => setAdd(true)}
              accessibilityRole="button"
              accessibilityLabel="Add an entry"
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ width: 50, height: 50, borderRadius: 25, backgroundColor: accent.acc, alignItems: 'center', justifyContent: 'center', marginTop: -14, elevation: 3 }}>
                <SvgXml xml={'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>'} width={26} height={26} />
              </View>
            </Pressable>
          ),
        }}
      />
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: icon('insights') }} />
      <Tabs.Screen name="flutterbie" options={{ title: 'Flutterbie', tabBarIcon: icon('flutterbie') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('settings') }} />
    </Tabs>
    <AddSheet open={add} onClose={() => setAdd(false)} />
    <LowMoodSheet />
    <PatternSheet />
    <Celebration />
    </>
  );
}
