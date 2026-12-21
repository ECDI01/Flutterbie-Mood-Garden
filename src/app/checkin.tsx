import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { EmotionWheel } from '../components/EmotionWheel';
import { MoodIcon } from '../components/MoodIcon';
import { Sheet } from '../components/Sheet';
import { PalManager } from '../components/PalSheets';
import { byCount } from '../lib/critters';
import { Button, Card, T } from '../components/ui';
import { MOODS, PROMPTS, TAGS, WHEEL } from '../lib/data';
import { success, tap, toast } from '../lib/feedback';
import { pickPhoto } from '../lib/photos';
import { dayKey, newId, slotNow, useStore, When } from '../lib/store';
import { C, F, R } from '../lib/theme';

export default function CheckIn() {
  const { s, pro, accent, update, saveCheckIn } = useStore();
  const [when, setWhen] = useState<When>(slotNow());
  const [mood, setMood] = useState<number | null>(null);
  const [core, setCore] = useState<number | null>(null);
  const [subs, setSubs] = useState<string[]>([]);
  const [tags, setTags] = useState<string[]>([]);
  const [note, setNote] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [pi, setPi] = useState(() => Math.floor(Math.random() * PROMPTS.length));
  const [tagSheet, setTagSheet] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [pals, setPals] = useState<string[]>([]);
  const [acts, setActs] = useState<string[]>([]);
  const [manage, setManage] = useState<'' | 'friends' | 'acts'>('');

  const toggle = (list: string[], set: (v: string[]) => void, k: string) => {
    tap();
    set(list.includes(k) ? list.filter((x) => x !== k) : [...list, k]);
  };
  const photoToday = s.checkIns.some((c) => c.date === dayKey() && c.photo);

  const addPhoto = async () => {
    if (!pro && photoToday && !photo) {
      toast('Free includes 1 photo a day. Pro adds as many as you like.');
      return;
    }
    const p = await pickPhoto();
    if (p) setPhoto(p);
  };

  const save = () => {
    if (!mood) {
      toast('Tap a mood first');
      return;
    }
    const { low, showSupport } = saveCheckIn({ when, mood, core, subs, tags, note: note.trim(), photo, friends: pro ? pals : [], acts: pro && tags.includes('exercise') ? acts : [] });
    success();
    if (!showSupport) toast(low ? 'Saved. A little rain for the garden 💧' : 'Saved. Flutterbie is so glad you checked in');
    router.back();
  };

  const allTags = [...TAGS, ...(pro ? s.customTags : [])];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <ScrollView contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Chip label="Cancel" onPress={() => router.back()} />
          <View style={{ flexDirection: 'row', backgroundColor: C.chip, borderRadius: 12, padding: 3 }}>
            {(['morning', 'afternoon', 'evening'] as When[]).map((k) => (
              <Pressable
                key={k}
                onPress={() => setWhen(k)}
                accessibilityRole="button"
                accessibilityState={{ selected: when === k }}
                style={{ paddingVertical: 7, paddingHorizontal: 10, borderRadius: 10, backgroundColor: when === k ? C.card : 'transparent' }}>
                <T weight={when === k ? 'bold' : 'medium'} style={{ fontSize: 13, textTransform: 'capitalize' }}>
                  {k}
                </T>
              </Pressable>
            ))}
          </View>
        </View>

        <T weight="heavy" style={{ fontSize: 28 }}>
          How are you feeling?
        </T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {MOODS.map((m, l) => (
            <Pressable
              key={m.n}
              onPress={() => {
                tap();
                setMood(l + 1);
              }}
              accessibilityRole="button"
              accessibilityLabel={m.n}
              accessibilityState={{ selected: mood === l + 1 }}
              style={{
                alignItems: 'center',
                gap: 4,
                padding: 6,
                borderRadius: R.button,
                backgroundColor: mood === l + 1 ? accent.accs : 'transparent',
                borderWidth: 2,
                borderColor: mood === l + 1 ? accent.acc : 'transparent',
                transform: [{ scale: mood === l + 1 ? 1.06 : 1 }],
              }}>
              <MoodIcon level={l} size={50} scale={s.scale} />
              <T weight="semibold" style={{ fontSize: 13 }}>
                {m.n}
              </T>
            </Pressable>
          ))}
        </View>

        <H2 optional>Go a little deeper</H2>
        <View style={{ alignItems: 'center' }}>
          <EmotionWheel
            value={core}
            onPick={(i) => {
              tap();
              setCore(i);
              setSubs([]);
            }}
          />
        </View>
        {core != null && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {WHEEL[core].s.map((x) => (
              <Chip key={x} label={x} on={subs.includes(x)} onPress={() => toggle(subs, setSubs, x)} />
            ))}
          </View>
        )}

        <H2>What's been going on?</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {allTags.map((t) => (
            <Chip key={t.k} label={t.n} on={tags.includes(t.k)} onPress={() => toggle(tags, setTags, t.k)} />
          ))}
          <Chip label="+ Custom tag" lock={!pro} onPress={() => (pro ? setTagSheet(true) : toast('Custom tags come with Pro'))} />
        </View>

        {tags.includes('exercise') && (
          <>
            <H2 lock={!pro}>What did you do?</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {byCount(s.acts).map((f) => (
                <Chip key={f.id} label={f.name} on={acts.includes(f.id)} onPress={() => (pro ? toggle(acts, setActs, f.id) : toast('Exercise ladybirds come with Pro'))} />
              ))}
              <Chip label="+ Add activity" onPress={() => (pro ? setManage('acts') : toast('Exercise ladybirds come with Pro'))} />
            </View>
          </>
        )}

        <H2 lock={!pro}>Who were you with?</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {byCount(s.friends).map((f) => (
            <Chip key={f.id} label={f.name} on={pals.includes(f.id)} onPress={() => (pro ? toggle(pals, setPals, f.id) : toast("Friends' bees come with Pro"))} />
          ))}
          <Chip label="+ Add friend" onPress={() => (pro ? setManage('friends') : toast("Friends' bees come with Pro"))} />
        </View>

        <H2 optional>A few words</H2>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <T style={{ color: C.soft, fontSize: 14, flexShrink: 1 }}>{PROMPTS[pi % PROMPTS.length]}</T>
          <Pressable onPress={() => setPi((x) => x + 1)} accessibilityRole="button" style={{ backgroundColor: C.chip, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <T weight="semibold" style={{ fontSize: 12 }}>
              Another
            </T>
          </Pressable>
        </View>
        <TextInput
          value={note}
          onChangeText={setNote}
          multiline
          placeholder="Write as much or as little as you like…"
          placeholderTextColor={C.soft}
          style={{ minHeight: 110, backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink, textAlignVertical: 'top' }}
        />

        <Pressable onPress={addPhoto} accessibilityRole="button">
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            {photo ? (
              <Image source={{ uri: photo }} style={{ width: 64, height: 64, borderRadius: 10.5 }} contentFit="cover" accessibilityLabel="Photo of the day" />
            ) : (
              <View style={{ width: 64, height: 64, borderRadius: 10.5, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}>
                <T weight="bold" style={{ fontSize: 26, color: C.soft }}>
                  +
                </T>
              </View>
            )}
            <View style={{ flex: 1 }}>
              <T weight="bold">Photo of the day</T>
              <T style={{ color: C.soft, fontSize: 14 }}>{pro ? 'As many as you like' : '1 photo per day on Free'}</T>
            </View>
          </Card>
        </Pressable>

        <View style={{ opacity: mood ? 1 : 0.5 }}>
          <Button label="Save check-in" onPress={save} />
        </View>
      </ScrollView>

      <PalManager kind={manage || 'friends'} open={!!manage} onClose={() => setManage('')} night={false} />
      <Sheet open={tagSheet} onClose={() => setTagSheet(false)} title="Add your own tag">
        <TextInput
          value={newTag}
          onChangeText={setNewTag}
          placeholder="e.g. Gardening"
          placeholderTextColor={C.soft}
          maxLength={24}
          style={{ backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink }}
        />
        <Button
          label="Add tag"
          onPress={() => {
            const n = newTag.trim();
            if (!n) return;
            const k = `c_${newId()}`;
            update({ customTags: [...s.customTags, { k, n }] });
            setTags([...tags, k]);
            setNewTag('');
            setTagSheet(false);
          }}
        />
      </Sheet>
    </SafeAreaView>
  );
}

function H2({ children, optional, lock }: { children: React.ReactNode; optional?: boolean; lock?: boolean }) {
  return (
    <T weight="heavy" style={{ fontSize: 20, marginTop: 6 }}>
      {children}
      {optional ? (
        <T weight="bold" style={{ fontSize: 14, color: C.soft }}>
          {'  '}optional
        </T>
      ) : null}
      {lock ? (
        <T weight="bold" style={{ fontSize: 14, color: C.soft }}>
          {'  '}🔒 Pro
        </T>
      ) : null}
    </T>
  );
}
