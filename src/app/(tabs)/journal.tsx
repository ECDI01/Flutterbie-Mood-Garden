import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { Image } from 'expo-image';
import { Chip } from '../../components/Chip';
import { MoodIcon } from '../../components/MoodIcon';
import { Screen } from '../../components/Screen';
import { Sheet } from '../../components/Sheet';
import { Button, Card, T } from '../../components/ui';
import { TAGS, WHEEL } from '../../lib/data';
import { dayKey, useStore } from '../../lib/store';
import { C, F, R } from '../../lib/theme';
import { goPro } from '../../lib/goPro';

type Item = { kind: 'j' | 'c'; id: string; date: string; at: string; mood: number | null; title: string; text: string; tags: string[]; feeling: string; photo: string | null };

function dayLabel(date: string) {
  const t = new Date();
  const y = new Date();
  y.setDate(t.getDate() - 1);
  if (date === dayKey(t)) return 'Today';
  if (date === dayKey(y)) return 'Yesterday';
  const [Y, M, D] = date.split('-').map(Number);
  return new Date(Y, M - 1, D).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' });
}

export default function Journal() {
  const { s, pro, deleteJournal, deleteCheckIn } = useStore();
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Item | null>(null);
  const [confirm, setConfirm] = useState(false);

  const tagName = (k: string) => (TAGS.find((t) => t.k === k) || s.customTags.find((t) => t.k === k))?.n || k;

  const items = useMemo(() => {
    const all: Item[] = [
      ...s.journal.map((j) => ({ kind: 'j' as const, id: j.id, date: j.date, at: j.at, mood: j.mood, title: j.title, text: j.text, tags: [], feeling: '', photo: null })),
      ...s.checkIns.map((c) => ({
        kind: 'c' as const,
        id: c.id,
        date: c.date,
        at: c.at,
        mood: c.mood,
        title: '',
        text: c.note,
        tags: c.tags,
        feeling: [c.core != null ? WHEEL[c.core].n : '', ...c.subs].filter(Boolean).join(', '),
        photo: c.photo,
      })),
    ];
    const qq = q.trim().toLowerCase();
    return all
      .filter((x) => !qq || `${x.title} ${x.text}`.toLowerCase().includes(qq))
      .sort((a, b) => (a.at < b.at ? 1 : -1));
  }, [s.journal, s.checkIns, q]);

  let last = '';
  return (
    <Screen title="Journal">
      <Button label="Write in your journal" onPress={() => router.push('/jwrite')} />
      {pro ? (
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search your journal"
          placeholderTextColor={C.soft}
          style={{ backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 12, fontFamily: F.regular, fontSize: 16, color: C.ink }}
        />
      ) : (
        <T style={{ color: C.soft, fontSize: 13, textDecorationLine: 'underline' }} onPress={goPro}>
          Search and "On this day" come with Pro.
        </T>
      )}
      {items.length === 0 && (
        <Card style={{ gap: 6 }}>
          <T weight="bold">Your journal is waiting</T>
          <T style={{ color: C.soft, lineHeight: 22 }}>Check-ins, notes and journal entries will gather here, day by day. Tap + to begin.</T>
        </Card>
      )}
      {items.map((it) => {
        const head = it.date !== last ? dayLabel(it.date) : null;
        last = it.date;
        return (
          <View key={it.kind + it.id} style={{ gap: 8 }}>
            {head && (
              <T weight="heavy" style={{ fontSize: 16, color: C.soft, marginTop: 6 }}>
                {head}
              </T>
            )}
            <Pressable onPress={() => { setConfirm(false); setOpen(it); }} accessibilityRole="button">
              <Card style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
                {it.mood ? <MoodIcon level={it.mood - 1} size={34} scale={s.scale} /> : <View style={{ width: 34 }} />}
                <View style={{ flex: 1, gap: 3 }}>
                  <T weight="bold">{it.title || (it.kind === 'c' ? 'Check-in' : 'Journal entry')}</T>
                  {it.feeling ? <T style={{ color: C.soft, fontSize: 14 }}>Felt {it.feeling.toLowerCase()}</T> : null}
                  {it.text ? (
                    <T numberOfLines={3} style={{ color: C.ink, fontSize: 15, lineHeight: 21 }}>
                      {it.text}
                    </T>
                  ) : null}
                  {it.tags.length > 0 && <T style={{ color: C.soft, fontSize: 13 }}>{it.tags.map(tagName).join(' · ')}</T>}
                </View>
                {it.photo && <Image source={{ uri: it.photo }} style={{ width: 48, height: 48, borderRadius: 8 }} />}
              </Card>
            </Pressable>
          </View>
        );
      })}

      <Sheet open={!!open} onClose={() => setOpen(null)} title={open?.title || (open?.kind === 'c' ? 'Check-in' : 'Journal entry')}>
        {open && (
          <>
            <T style={{ color: C.soft }}>{dayLabel(open.date)}</T>
            {open.photo && <Image source={{ uri: open.photo }} style={{ width: '100%', height: 220, borderRadius: 12 }} contentFit="cover" />}
            {open.feeling ? <T style={{ color: C.soft }}>Felt {open.feeling.toLowerCase()}</T> : null}
            {open.text ? <T style={{ lineHeight: 24 }}>{open.text}</T> : null}
            {(open.kind === 'j' || open.text) && (
              <Chip
                label={confirm ? 'Tap again to delete' : open.kind === 'j' ? 'Delete entry' : 'Delete note'}
                on={confirm}
                onPress={() => {
                  if (!confirm) return setConfirm(true);
                  if (open.kind === 'j') deleteJournal(open.id);
                  else deleteCheckIn(open.id);
                  setOpen(null);
                }}
              />
            )}
          </>
        )}
      </Sheet>
    </Screen>
  );
}
