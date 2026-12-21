import { Tabs } from 'expo-router';
import { SvgXml } from 'react-native-svg';
import { ICONS } from '../../components/icons';
import { useStore } from '../../lib/store';
import { C, F } from '../../lib/theme';

const icon = (k: string) => ({ color }: { color: unknown }) => <SvgXml xml={ICONS[k](String(color ?? C.soft))} width={24} height={24} />;

export default function TabsLayout() {
  const { accent } = useStore();
  return (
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
      <Tabs.Screen name="insights" options={{ title: 'Insights', tabBarIcon: icon('insights') }} />
      <Tabs.Screen name="flutterbie" options={{ title: 'Flutterbie', tabBarIcon: icon('flutterbie') }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings', tabBarIcon: icon('settings') }} />
    </Tabs>
  );
}
