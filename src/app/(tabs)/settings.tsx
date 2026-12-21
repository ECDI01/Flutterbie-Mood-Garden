import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, Switch, View } from 'react-native';
import { Screen } from '../../components/Screen';
import { Button, Card, T } from '../../components/ui';
import { useStore } from '../../lib/store';
import { C, THEMES } from '../../lib/theme';

export default function Settings() {
  const { s, pro, accent, update, startFresh } = useStore();
  return (
    <Screen title="Settings">
      <Card style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flex: 1, paddingRight: 12 }}>
            <T weight="bold">Pro (tester switch)</T>
            <T style={{ color: C.soft, fontSize: 14, lineHeight: 20 }}>
              Only in the tester app, so you can try Pro features. Real purchases come before launch.
            </T>
          </View>
          <Switch
            value={s.proTest}
            onValueChange={(v) => update({ proTest: v })}
            trackColor={{ true: accent.acc, false: '#d5ddd7' }}
            thumbColor="#fff"
          />
        </View>
      </Card>

      <Card style={{ gap: 12 }}>
        <T weight="bold">Colour themes</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {THEMES.map((t) => {
            const locked = t.pro && !pro;
            const on = accent.k === t.k;
            return (
              <Pressable
                key={t.k}
                accessibilityLabel={`${t.n}${locked ? ', Pro' : ''}`}
                onPress={() => !locked && update({ theme: t.k })}
                style={{ alignItems: 'center', gap: 4 }}>
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: t.acc,
                    borderWidth: on ? 3 : 0,
                    borderColor: C.ink,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  {locked && (
                    <View style={{ backgroundColor: 'rgba(255,255,255,.85)', borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 }}>
                      <T weight="bold" style={{ fontSize: 10 }}>
                        Pro
                      </T>
                    </View>
                  )}
                </View>
                <T style={{ fontSize: 12, color: C.soft }}>{t.n}</T>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 6 }}>
        <T weight="bold">Your privacy</T>
        <T style={{ color: C.soft, lineHeight: 22 }}>
          Everything stays on this phone. There are no accounts, servers, ads or tracking.
        </T>
      </Card>

      <Button
        kind="soft"
        label="Start fresh (clears everything)"
        onPress={async () => {
          await startFresh();
          router.replace('/welcome');
        }}
      />
      <T style={{ textAlign: 'center', color: C.soft, fontSize: 13 }}>
        Flutterbie tester version {Constants.expoConfig?.version}
      </T>
    </Screen>
  );
}
