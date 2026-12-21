import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { success, tap, toast } from '../lib/feedback';
import { FREE_RITS, potSvg, RIT_LIB, RIT_LV, ritCount, ritLevel } from '../lib/rituals';
import { dayKey, newId, useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { Chip } from './Chip';
import { Sheet } from './Sheet';
import { Art, Button, Card, T } from './ui';
import { ProTag } from './ProTag';

// Garden card: tap a ritual when it's done and the garden sparkles with dew.
export function RitualsCard() {
  const { s, accent, tickRitual } = useStore();
  const [edit, setEdit] = useState(false);
  const d = dayKey();
  return (
    <Card style={{ gap: 2 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <T weight="bold">Little rituals</T>
        <Pressable onPress={() => setEdit(true)} accessibilityRole="button" style={{ backgroundColor: C.chip, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
          <T weight="bold" style={{ fontSize: 13 }}>
            Edit
          </T>
        </Pressable>
      </View>
      <T style={{ color: C.soft, fontSize: 13, marginBottom: 6 }}>Tap one when it's done and the garden sparkles with dew. Skipped days never wilt anything.</T>
      {s.rits.length ? (
        s.rits.map((r, i) => {
          const on = r.log.includes(d);
          const lv = ritLevel(r);
          return (
            <Pressable
              key={r.id}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: on }}
              onPress={() => {
                const done = !on;
                tickRitual(r.id);
                if (done) {
                  success();
                  const all = s.rits.every((x) => x.id === r.id || x.log.includes(d));
                  toast(all && s.rits.length > 1 ? 'Every ritual done today. Your garden is sparkling ✨' : 'Lovely. A little dew for your garden ✨');
                } else tap();
              }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 7, borderBottomWidth: i < s.rits.length - 1 ? 1 : 0, borderColor: C.border }}
            >
              <Art xml={potSvg(lv, accent.acc)} width={34} height={34} />
              <View style={{ flex: 1 }}>
                <T weight="bold" style={{ fontSize: 15 }}>
                  {r.name}
                </T>
                <T style={{ fontSize: 12, color: C.soft }}>
                  {ritCount(r)} of the last 14 days · {RIT_LV[lv].toLowerCase()}
                </T>
              </View>
              <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: on ? accent.acc : C.border, backgroundColor: on ? accent.acc : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {on && (
                  <T weight="heavy" style={{ color: '#fff', fontSize: 15 }}>
                    ✓
                  </T>
                )}
              </View>
            </Pressable>
          );
        })
      ) : (
        <View style={{ alignItems: 'flex-start' }}>
          <Chip label="+ Add a little ritual" onPress={() => setEdit(true)} />
        </View>
      )}
      <RitualsSheet open={edit} onClose={() => setEdit(false)} />
    </Card>
  );
}

export function RitualsSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, pro, update, accent } = useStore();
  const [custom, setCustom] = useState('');
  const full = !pro && s.rits.length >= FREE_RITS;
  const add = (name: string, k?: string) => {
    if (full) {
      onClose();
      router.push('/paywall');
      return;
    }
    update({ rits: [...s.rits, { id: newId(), k, name, log: [] }] });
    toast('A new seedling is planted 🌱');
  };
  return (
    <Sheet open={open} onClose={onClose} title="Little rituals">
      <T style={{ color: C.soft, lineHeight: 21 }}>
        Small, kind things you'd like to do for yourself. Each one grows its own little plant: the more often you do it, the more it blooms. Skip a few days and it simply waits for you. Nothing ever wilts.
      </T>
      {s.rits.length ? (
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {s.rits.map((r, i) => (
            <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: i < s.rits.length - 1 ? 1 : 0, borderColor: C.border }}>
              <Art xml={potSvg(ritLevel(r), accent.acc)} width={34} height={34} />
              <View style={{ flex: 1 }}>
                <T weight="bold">{r.name}</T>
                <T style={{ fontSize: 12, color: C.soft }}>
                  {RIT_LV[ritLevel(r)]} · {r.log.length} {r.log.length === 1 ? 'time' : 'times'} so far
                </T>
              </View>
              <Chip label="Remove" onPress={() => update({ rits: s.rits.filter((x) => x.id !== r.id) })} />
            </View>
          ))}
        </Card>
      ) : (
        <T style={{ color: C.soft }}>No rituals yet. Pick one below.</T>
      )}
      <T weight="heavy" style={{ fontSize: 17, marginTop: 4 }}>
        Ideas to try
      </T>
      {full && <ProTag onBeforeOpen={onClose} />}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {RIT_LIB.filter((l) => !s.rits.some((r) => r.k === l.k)).map((l) => (
          <Chip key={l.k} label={`+ ${l.n}`} onPress={() => add(l.n, l.k)} />
        ))}
      </View>
      {pro ? (
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <TextInput
            value={custom}
            onChangeText={setCustom}
            maxLength={28}
            placeholder="Your own, like Water the plants"
            placeholderTextColor={C.soft}
            style={{ flex: 1, backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 12, fontFamily: F.regular, fontSize: 15, color: C.ink }}
          />
          <Button
            label="Add"
            onPress={() => {
              const v = custom.trim();
              if (!v) return;
              add(v);
              setCustom('');
            }}
          />
        </View>
      ) : (
        <T
          style={{ color: C.soft, fontSize: 14, lineHeight: 20, textDecorationLine: 'underline' }}
          onPress={() => {
            onClose();
            router.push('/paywall');
          }}
        >
          Free includes up to 3 rituals. Pro lets you add as many as you like, write your own, and see how each one relates to your mood.</T>
      )}
    </Sheet>
  );
}
