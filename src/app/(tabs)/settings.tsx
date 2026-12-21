import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Switch, View } from 'react-native';
import { List, ListRow } from '../../components/ListRow';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { countryOf } from '../../lib/support';
import { toast } from '../../lib/feedback';
import { butterflyOpenSvg } from '../../lib/art';
import { ICON_CHOICES, setAppIcon } from '../../lib/appIcon';
import { SvgXml } from 'react-native-svg';
import { CountryList, ScalePicker } from '../../components/Pickers';
import { Button, Card, T } from '../../components/ui';
import { Chip } from '../../components/Chip';
import { LockSheet } from '../../components/LockSheet';
import { BackupSheet } from '../../components/BackupSheet';
import { exportData } from '../../lib/backup';
import { clearLock } from '../../lib/lock';
import { timeLabel } from '../../lib/reminders';
import { useStore } from '../../lib/store';
import { C, THEMES } from '../../lib/theme';
import { goPro } from '../../lib/goPro';

export default function Settings() {
  const { s, pro, days, accent, update, startFresh, testQuietDay, addTestDays } = useStore();
  const [sheet, setSheet] = useState<'' | 'country' | 'scale' | 'time' | 'lock' | 'backup'>('');
  const c = countryOf(s.country);
  return (
    <Screen title="Settings">
      <List>
        <ListRow title="Need support?" sub={`Services for ${c.name}`} onPress={() => router.push('/support')} />
        <ListRow
          title="Country & seasons"
          sub={`${c.name} · ${c.hemisphere === 'south' ? 'Southern' : 'Northern'} Hemisphere`}
          onPress={() => setSheet('country')}
          last
        />
      </List>
      <List>
        <ListRow title="Mood scale" sub={s.scale[0].toUpperCase() + s.scale.slice(1)} onPress={() => setSheet('scale')} />
        <ListRow
          title="Appearance"
          sub={s.dark ? 'Dark' : 'Light'}
          right={<Switch value={s.dark} onValueChange={(v) => update({ dark: v })} trackColor={{ true: accent.acc, false: '#d5ddd7' }} thumbColor="#fff" />}
        />
        <ListRow
          title="Reminders"
          sub={s.reminder ? `${timeLabel(s.reminderTime)} · tap to change the time` : 'Off'}
          onPress={() => setSheet('time')}
          right={<Switch value={s.reminder} onValueChange={(v) => update({ reminder: v })} trackColor={{ true: accent.acc, false: '#d5ddd7' }} thumbColor="#fff" />}
        />
        <ListRow title="App lock" sub={s.lockType ? `On · ${s.lockType === 'pin' ? '4-digit PIN' : 'Password'}` : 'Off'} onPress={() => setSheet('lock')} last />
      </List>
      <LockSheet open={sheet === 'lock'} onClose={() => setSheet('')} />
      <Sheet open={sheet === 'time'} onClose={() => setSheet('')} title="Reminder time">
        <T style={{ color: C.soft }}>One gentle nudge a day. Pick whatever suits you.</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {['07:00', '08:00', '09:00', '12:30', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map((hm) => (
            <Chip
              key={hm}
              label={timeLabel(hm)}
              on={s.reminderTime === hm}
              onPress={() => {
                update({ reminderTime: hm, reminder: true });
                setSheet('');
                toast(`Reminder set for ${timeLabel(hm)}`);
              }}
            />
          ))}
        </View>
      </Sheet>
      <Sheet open={sheet === 'country'} onClose={() => setSheet('')} title="Where do you live?">
        <CountryList value={s.country} onPick={(code) => { update({ country: code }); setSheet(''); }} />
      </Sheet>
      <Sheet open={sheet === 'scale'} onClose={() => setSheet('')} title="Mood scale">
        <ScalePicker value={s.scale} onPick={(k) => { update({ scale: k }); setSheet(''); }} />
      </Sheet>
      <List>
        <ListRow title={pro ? 'Flutterbie Pro is on' : 'Flutterbie Pro'} sub={pro ? 'Thank you for growing with us' : 'See what lifts you, and more magic for your garden'} onPress={() => router.push('/paywall')} last />
      </List>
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
                onPress={() => (locked ? goPro() : update({ theme: t.k }))}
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

      <Card style={{ gap: 12 }}>
        <T weight="bold">App icon</T>
        <T style={{ color: C.soft, fontSize: 14 }}>Choose which Flutterbie sits on your home screen.</T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {ICON_CHOICES.map((ic, i) => {
            const on = s.appIcon === ic.k;
            return (
              <Pressable
                key={ic.k}
                accessibilityRole="radio"
                accessibilityLabel={`${ic.n} butterfly icon`}
                accessibilityState={{ selected: on }}
                onPress={async () => {
                  if (on) return;
                  const ok = await setAppIcon(ic.k);
                  update({ appIcon: ic.k });
                  toast(ok ? 'Your app icon will change in a moment' : 'Icon saved');
                }}
                style={{ alignItems: 'center', gap: 4 }}>
                <View style={{ width: 52, height: 52, borderRadius: 14, borderWidth: on ? 3 : 1, borderColor: on ? accent.acc : C.border, alignItems: 'center', justifyContent: 'center' }}>
                  <SvgXml xml={butterflyOpenSvg([0, 1, 2, 3, 4][i])} width={42} height={42} />
                </View>
                <T style={{ fontSize: 12, color: C.soft }}>{ic.n}</T>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <List>
        <ListRow
          title="Backup & restore"
          sub={pro ? (s.bkLast ? `Last backup ${new Date(s.bkLast).toLocaleDateString('en-AU', { day: 'numeric', month: 'short' })}` : 'No backup yet') : 'Keep your garden safe if you change phones'}
          onPress={() => (pro ? setSheet('backup') : goPro())}
          right={
            pro ? undefined : (
              <T weight="bold" style={{ color: accent.acc2, fontSize: 13 }}>
                🔒 Pro
              </T>
            )
          }
        />
        <ListRow title="Export my data" sub="A readable copy of everything you've written" onPress={() => exportData(s).catch(() => toast("Sorry, that didn't work just now"))} last />
      </List>
      <BackupSheet open={sheet === 'backup'} onClose={() => setSheet('')} />

      <Card style={{ gap: 6 }}>
        <T weight="bold">Your privacy</T>
        <T style={{ color: C.soft, lineHeight: 22 }}>
          Everything stays on this phone. There are no accounts, servers, ads or tracking.
        </T>
      </Card>

      <List>
        <ListRow
          title="Tester: a quiet day passes"
          sub="Flowers shrink a little, as if a day went by with no gratitude. Plant one to see them bounce back."
          onPress={() => {
            testQuietDay();
            toast('A quiet day has passed');
          }}
        />
        <ListRow
          title="Tester: add a check-in day"
          sub={`Moves Flutterbie's life cycle on by one day (now ${days}). Chrysalis at 10, butterfly at 20, flight at 30.`}
          onPress={() => addTestDays(1)}
        />
        <ListRow title="Tester: add 5 check-in days" onPress={() => addTestDays(5)} last />
      </List>
      <List>
        <ListRow title="Restart onboarding" onPress={() => router.push('/welcome')} last />
      </List>
      <Button
        kind="soft"
        label="Start fresh (clears everything)"
        onPress={async () => {
          await clearLock();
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
