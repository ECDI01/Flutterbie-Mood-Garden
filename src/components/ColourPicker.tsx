import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ensureGen, GENS, SETN } from '../lib/data';
import { toast } from '../lib/feedback';
import { mascotSvg, Member, nameOf, nextNew, stageOf } from '../lib/lifecycle';
import { useStore } from '../lib/store';
import { C } from '../lib/theme';
import { T } from './ui';
import { goPro } from '../lib/goPro';

// Pro: choose a butterfly's colours. Sets another butterfly wears are labelled with its name.
// Butterflies are never shown greyed or faded.
export function ColourPicker({ i, onPro }: { i: number; onPro?: () => void }) {
  const { s, pro, days, accent, update } = useStore();
  const m = s.fam[i];
  if (!m) return null;
  const st = stageOf(m, days);
  const set = (g: number) => {
    if (!pro) {
      onPro?.();
      goPro();
      return;
    }
    ensureGen(g);
    const fam = s.fam.map((x, k) => (k === i ? { ...x, g, wing: GENS[g].w } : x));
    update({ fam });
  };
  const card = (key: string, art: React.ReactNode, label: string, on: boolean, onPress: () => void, soft?: boolean, lock?: boolean) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: on }}
      style={{ width: '23%', alignItems: 'center', paddingVertical: 6, borderRadius: 12, borderWidth: 2, borderColor: on ? accent.acc : C.border, backgroundColor: C.card }}>
      <View style={{ width: 48, height: 40, alignItems: 'center', justifyContent: 'center' }}>{art}</View>
      <T weight="heavy" style={{ fontSize: 11, color: soft ? C.soft : C.ink, textAlign: 'center' }} numberOfLines={1}>
        {lock ? `🔒 ${label}` : label}
      </T>
    </Pressable>
  );
  const mini = (mm: Member) => <SvgXml xml={mascotSvg(st, mm)} width={48} height={40} />;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-start' }}>
        {SETN.map((n, k) => {
          const taken = pro ? s.fam.find((o, oi) => oi !== i && o.g === k) : undefined;
          return card(
            n,
            mini({ ...m, g: k, wing: GENS[k].w }),
            taken ? `${nameOf(taken)}'s` : n,
            m.g === k,
            () => (taken ? toast(`${nameOf(taken)} already wears those colours. Every butterfly gets their own.`) : set(k)),
            !!taken,
            !pro && k > 0,
          );
        })}
        {m.g >= 5 && card('own', mini(m), 'One of a kind', true, () => {})}
        {card('new', <T style={{ fontSize: 24 }}>✨</T>, 'Brand new', false, () => { set(nextNew(s.fam)); if (pro) toast('A brand-new colour combination ✨'); }, false, !pro)}
      </View>
      <T
        style={{ color: C.soft, fontSize: 13, textDecorationLine: pro ? 'none' : 'underline' }}
        onPress={
          pro
            ? undefined
            : () => {
                onPro?.();
                goPro();
              }
        }
      >
        {pro
          ? 'Pick a colour set, or tap Brand new for a combination no other butterfly has had.'
          : 'Free butterflies wear Buttercup. Pro lets you choose colours, or get a brand-new combination for each new caterpillar.'}
      </T>
    </View>
  );
}
