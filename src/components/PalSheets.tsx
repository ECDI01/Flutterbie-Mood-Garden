import { router } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { BEE_T, beeLevel, beeSvg, byCount, LADY_SVG, LADY_T, ladyLevel, lastText, Pal, recent } from '../lib/critters';
import { dayKey, newId, useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { Chip } from './Chip';
import { Sheet } from './Sheet';
import { Button, T } from './ui';

type Kind = 'friends' | 'acts';
const isGrey = (lv: string) => lv === 'grey' || lv === 'away';

// Critters may soften when it's been a while (Casey's rule for bees and ladybirds only;
// butterflies are never greyed).
export function CritterIcon({ kind, f, night, size = 34 }: { kind: Kind; f: Pal; night: boolean; size?: number }) {
  const lv = kind === 'friends' ? beeLevel(f, night) : ladyLevel(f, night);
  const xml = kind === 'friends' ? beeSvg(lv !== 'busy' && lv !== 'potter') : LADY_SVG;
  const grey = isGrey(lv);
  return (
    <View style={{ width: size, height: size, opacity: grey ? 0.55 : 1 }}>
      <SvgXml xml={grey ? xml.replace(/#ffcf3f|#e8483f/g, '#c9c9c9').replace(/#5a4630|#2f2a3a/g, '#8a8a8a') : xml} width={size} height={size} />
    </View>
  );
}

export function PalManager({ kind, open, onClose, night }: { kind: Kind; open: boolean; onClose: () => void; night: boolean }) {
  const { s, update } = useStore();
  const [name, setName] = useState('');
  const list = byCount(s[kind]);
  const add = () => {
    const n = name.trim();
    if (!n) return;
    update({ [kind]: [...s[kind], { id: newId(), name: n, added: dayKey(), log: [] }] } as never);
    setName('');
  };
  return (
    <Sheet open={open} onClose={onClose} title={kind === 'friends' ? "Friends' bees" : 'Exercise ladybirds'}>
      <T style={{ color: C.soft, lineHeight: 21 }}>
        {kind === 'friends'
          ? 'Each friend gets their own bee. Bees buzz busier the more time you spend together. When it has been a while, a bee rests lower on its stem. After 3 months it goes soft and grey, and after 6 months it rests away from the garden, but your friend stays in this list.'
          : "Each kind of exercise gets its own ladybird. The more often you do it, the busier it flies. When it's been a while, it rests on the ground. After 3 weeks it goes soft and grey, and after 6 weeks it rests away from the garden until you next log it."}
      </T>
      {list.map((f) => {
        const lv = kind === 'friends' ? BEE_T[beeLevel(f, night)] : LADY_T[ladyLevel(f, night)];
        return (
          <View key={f.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <CritterIcon kind={kind} f={f} night={night} />
            <View style={{ flex: 1 }}>
              <T weight="semibold">{f.name}</T>
              <T style={{ color: C.soft, fontSize: 13 }}>
                {lv} · {f.log.length} {kind === 'friends' ? (f.log.length === 1 ? 'catch-up' : 'catch-ups') : f.log.length === 1 ? 'time' : 'times'}
              </T>
            </View>
            <Chip label="Remove" onPress={() => update({ [kind]: s[kind].filter((x) => x.id !== f.id) } as never)} />
          </View>
        );
      })}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextInput
          value={name}
          onChangeText={setName}
          maxLength={20}
          onSubmitEditing={add}
          placeholder={kind === 'friends' ? "Add a friend's name" : 'Add an activity, like Pilates'}
          placeholderTextColor={C.soft}
          style={{ flex: 1, backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 12, fontFamily: F.regular, fontSize: 16, color: C.ink }}
        />
        <Chip label="Add" on onPress={add} />
      </View>
    </Sheet>
  );
}

export function PalDetail({ kind, id, onClose, night }: { kind: Kind; id: string | null; onClose: () => void; night: boolean }) {
  const { s, accent } = useStore();
  const f = id ? s[kind].find((x) => x.id === id) : undefined;
  if (!f) return null;
  const N = f.name;
  const r = recent(f);
  const last = lastText(f);
  let title: string, badge: string, txt: string;
  if (kind === 'friends') {
    const lv = beeLevel(f, night);
    title = `${N}'s bee`;
    badge = BEE_T[lv];
    txt = {
      busy: `${N}'s bee is buzzing all over the garden. You've had lots of time together lately.`,
      potter: `${N}'s bee is pottering happily between the flowers.`,
      doze: night ? `${N}'s bee is tucked up for the night, like all the bees.` : `${N}'s bee is having a cosy doze, resting a little lower on its stem. It'll perk up next time you catch up.`,
      grey: `It's been a little while, so ${N}'s bee is resting low and quiet, and its colours have softened. A catch-up will bring them right back.`,
      away: `${N}'s bee has drifted off to rest beyond the garden for now. Their profile is safe here, and the bee will fly back as soon as you spend time together.`,
    }[lv];
  } else {
    const lv = ladyLevel(f, night);
    title = N;
    badge = LADY_T[lv];
    txt = {
      busy: `Your ${N} ladybird is zooming all over the garden. ${N} has been a regular part of your days lately.`,
      potter: `Your ${N} ladybird is wandering gently around the garden.`,
      rest: night ? `Your ${N} ladybird is tucked up on the ground for the night.` : `Your ${N} ladybird is resting on the ground, soaking up the warmth. It'll take off again whenever ${N} next fits into your day.`,
      grey: `Your ${N} ladybird is having a long, quiet rest, and its colours have softened. No rush. It'll brighten up whenever you're ready.`,
      away: `Your ${N} ladybird has wandered off to rest beyond the garden. It's safe in your list and will come back next time you log ${N}.`,
    }[lv];
  }
  return (
    <Sheet open onClose={onClose} title="">
      <View style={{ alignItems: 'center', gap: 6 }}>
        <CritterIcon kind={kind} f={f} night={night} size={80} />
        <T weight="heavy" style={{ fontSize: 22 }}>
          {title}
        </T>
        <View style={{ backgroundColor: accent.acc, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 4 }}>
          <T weight="bold" style={{ color: '#fff', fontSize: 13 }}>
            {badge}
          </T>
        </View>
        <T style={{ textAlign: 'center', lineHeight: 22 }}>{txt}</T>
        <T style={{ color: C.soft, fontSize: 14, textAlign: 'center' }}>
          {kind === 'friends' ? 'Together' : ''} {r} {r === 1 ? 'time' : 'times'} in the last two weeks{last ? ` · last time ${last}` : ''}
        </T>
      </View>
      {kind === 'friends' && (
        <Button
          label={`Send ${f.name} a thank-you seed`}
          onPress={() => {
            onClose();
            router.push({ pathname: '/seed', params: { to: f.name, cat: 'people' } });
          }}
        />
      )}
      <Button kind="soft" label="Close" onPress={onClose} />
    </Sheet>
  );
}
