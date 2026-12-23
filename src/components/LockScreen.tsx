import { useEffect, useRef, useState } from 'react';
import RA, { useAnimatedStyle } from 'react-native-reanimated';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import { Animated, AppState, Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SupportList } from './SupportList';
import { setLockShowing } from '../lib/resume';
import { checkLock } from '../lib/lock';
import { focus, mascotSvg, stageOf } from '../lib/lifecycle';
import { success } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { PinDots, PinPad } from './PinPad';
import { Art, Button, T } from './ui';

const GRACE = 60_000; // popping out to the camera or share sheet for under a minute doesn't re-lock

// Covers the app until the PIN or password is typed. Shows on open, and after being away for a minute.
export function LockScreen() {
  const { s, days } = useStore();
  const [locked, setLocked] = useState(!!s.lockType);
  const [pin, setPin] = useState('');
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState('');
  const [help, setHelp] = useState(false);
  const insets = useSafeAreaInsets();
  const left = useRef(0);
  const shake = useRef(new Animated.Value(0)).current;
  const { height: kbH } = useReanimatedKeyboardAnimation(); // keep the password box above the keyboard
  const kbPad = useAnimatedStyle(() => ({ paddingBottom: 24 + Math.max(0, -kbH.value) }));

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'background') left.current = Date.now();
      if (st === 'active' && s.lockType && left.current && Date.now() - left.current > GRACE) setLocked(true);
    });
    return () => sub.remove();
  }, [s.lockType]);
  useEffect(() => {
    setLockShowing(locked && !!s.lockType);
  }, [locked, s.lockType]);
  useEffect(() => {
    if (!s.lockType) setLocked(false);
  }, [s.lockType]);

  if (!locked || !s.lockType) return null;
  const m = focus(s.fam);

  const tryCode = async (code: string) => {
    if (await checkLock(code)) {
      success();
      setLocked(false);
      setPin('');
      setPw('');
      setMsg('');
      return;
    }
    setPin('');
    setMsg(s.lockType === 'pin' ? "That PIN didn't match. Try again." : "That password didn't match. Try again.");
    Animated.sequence([10, -10, 8, -8, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 50, useNativeDriver: true }))).start();
  };

  if (help)
    return (
      <Modal visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => setHelp(false)}>
        <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 16, paddingBottom: insets.bottom + 40, gap: 14 }}>
          <Pressable onPress={() => setHelp(false)} accessibilityRole="button" style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
            <T weight="semibold" style={{ color: C.soft }}>
              ‹ Back
            </T>
          </Pressable>
          <T weight="heavy" style={{ fontSize: 28 }}>
            Need support?
          </T>
          <SupportList />
        </ScrollView>
      </Modal>
    );

  return (
    <Modal visible animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={() => {}}>
      <RA.View style={[{ flex: 1, backgroundColor: C.bg }, kbPad]}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, paddingTop: insets.top + 24 }} keyboardShouldPersistTaps="handled">
        <Art xml={mascotSvg(stageOf(m, days), m)} width={110} height={100} />
        <T weight="heavy" style={{ fontSize: 24, marginTop: 6 }}>
          Welcome back
        </T>
        <T style={{ color: C.soft, textAlign: 'center' }}>{msg || (s.lockType === 'pin' ? 'Type your PIN to open your garden' : 'Type your password to open your garden')}</T>
        <Animated.View style={{ transform: [{ translateX: shake }], alignSelf: 'stretch', alignItems: 'center' }}>
          {s.lockType === 'pin' ? (
            <>
              <PinDots n={pin.length} />
              <PinPad value={pin} onChange={setPin} onDone={tryCode} onSupport={() => setHelp(true)} />
            </>
          ) : (
            <View style={{ width: '100%', maxWidth: 300, gap: 12, marginTop: 18 }}>
              <TextInput
                value={pw}
                onChangeText={setPw}
                secureTextEntry
                autoFocus
                placeholder="Password"
                placeholderTextColor={C.soft}
                onSubmitEditing={() => tryCode(pw)}
                style={{ backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink }}
              />
              <Button label="Unlock" onPress={() => tryCode(pw)} />
              <Button kind="soft" label="Need support?" onPress={() => setHelp(true)} />
            </View>
          )}
        </Animated.View>
      </ScrollView>
      </RA.View>
    </Modal>
  );
}
