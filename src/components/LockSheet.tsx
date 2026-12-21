import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { clearLock, setLock } from '../lib/lock';
import { success, toast } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { List, ListRow } from './ListRow';
import { PinDots, PinPad } from './PinPad';
import { Sheet } from './Sheet';
import { Button, Card, T } from './ui';

type Step = { type: 'pin' | 'pw'; first?: string } | null;

// Settings > App lock. A PIN is free; a password is Pro (Casey's rule).
export function LockSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, pro, update, accent } = useStore();
  const [step, setStep] = useState<Step>(null);
  const [pin, setPin] = useState('');
  const [pw1, setPw1] = useState('');
  const [pw2, setPw2] = useState('');
  useEffect(() => {
    if (!open) {
      setStep(null);
      setPin('');
      setPw1('');
      setPw2('');
    }
  }, [open]);

  const start = (type: 'pin' | 'pw') => {
    if (type === 'pw' && !pro) {
      toast('A password is part of Flutterbie Pro');
      return;
    }
    setStep({ type });
  };
  const save = async (type: 'pin' | 'pw', code: string) => {
    await setLock(type, code);
    update({ lockType: type });
    success();
    toast('App lock is on 🔒');
    onClose();
  };
  const pinDone = (v: string) => {
    if (!step) return;
    setPin('');
    if (!step.first) setStep({ type: 'pin', first: v });
    else if (v === step.first) save('pin', v);
    else {
      setStep({ type: 'pin' });
      toast("Those didn't match. Let's try again.");
    }
  };
  const input = { backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink } as const;

  let body: React.ReactNode;
  if (step?.type === 'pin')
    body = (
      <View style={{ alignItems: 'center' }}>
        <T weight="bold" style={{ fontSize: 18 }}>
          {step.first ? 'Type it once more' : 'Choose a 4-digit PIN'}
        </T>
        <T style={{ color: C.soft }}>{step.first ? 'Just to make sure.' : "You'll type this each time Flutterbie opens."}</T>
        <PinDots n={pin.length} />
        <PinPad value={pin} onChange={setPin} onDone={pinDone} />
      </View>
    );
  else if (step?.type === 'pw')
    body = (
      <View style={{ gap: 10 }}>
        <T style={{ color: C.soft }}>At least 4 characters. You'll type this each time Flutterbie opens.</T>
        <TextInput value={pw1} onChangeText={setPw1} secureTextEntry placeholder="Password" placeholderTextColor={C.soft} style={input} />
        <TextInput value={pw2} onChangeText={setPw2} secureTextEntry placeholder="Type it once more" placeholderTextColor={C.soft} style={input} />
        <Button
          label="Save password"
          onPress={() => {
            if (pw1.length < 4) toast('Use at least 4 characters');
            else if (pw1 !== pw2) toast("Those didn't match. Let's try again.");
            else save('pw', pw1);
          }}
        />
      </View>
    );
  else if (s.lockType)
    body = (
      <View style={{ gap: 10 }}>
        <Card>
          <T>
            <T weight="bold">On</T> · {s.lockType === 'pin' ? '4-digit PIN' : 'Password'}
          </T>
        </Card>
        <Button label={`Change ${s.lockType === 'pin' ? 'PIN' : 'password'}`} onPress={() => start(s.lockType as 'pin' | 'pw')} />
        <Button
          kind="soft"
          label={`Use a ${s.lockType === 'pin' ? 'password' : 'PIN'} instead${s.lockType === 'pin' && !pro ? ' (Pro)' : ''}`}
          onPress={() => start(s.lockType === 'pin' ? 'pw' : 'pin')}
        />
        <Button
          kind="soft"
          label="Turn off app lock"
          onPress={async () => {
            await clearLock();
            update({ lockType: '' });
            toast('App lock is off');
            onClose();
          }}
        />
      </View>
    );
  else
    body = (
      <List>
        <ListRow title="4-digit PIN" sub="Quick to type" onPress={() => start('pin')} />
        <ListRow
          title="Password"
          sub="Letters and numbers, at least 4 characters"
          onPress={() => start('pw')}
          last
          right={
            pro ? undefined : (
              <T weight="bold" style={{ color: accent.acc2, fontSize: 13 }}>
                🔒 Pro
              </T>
            )
          }
        />
      </List>
    );

  return (
    <Sheet open={open} onClose={onClose} title="App lock">
      {!step && <T style={{ color: C.soft, lineHeight: 21 }}>Ask for a PIN or password each time Flutterbie opens, so your journal stays private. It's stored only on this phone.</T>}
      {body}
      {!step && (
        <T style={{ color: C.soft, fontSize: 13, lineHeight: 19 }}>
          If you forget it, there's no account to reset it from. You'd need to delete and reinstall the app, which removes your entries unless you've made a backup.
        </T>
      )}
    </Sheet>
  );
}
