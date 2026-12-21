import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Chip } from '../components/Chip';
import { MoodIcon } from '../components/MoodIcon';
import { Button, T } from '../components/ui';
import { MOODS, PROMPTS } from '../lib/data';
import { success, toast } from '../lib/feedback';
import { slotNow, useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { KeyboardScroll } from '../components/KeyboardScroll';

export default function JournalWrite() {
  const { s, accent, saveJournal } = useStore();
  const [mood, setMood] = useState<number | null>(null);
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [pi, setPi] = useState(() => Math.floor(Math.random() * PROMPTS.length));
  const input = { backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink } as const;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }}>
      <KeyboardScroll contentContainerStyle={{ padding: 20, gap: 14, paddingBottom: 40 }}>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Cancel" onPress={() => router.back()} />
        </View>
        <T weight="heavy" style={{ fontSize: 28 }}>
          Journal entry
        </T>
        <T weight="bold" style={{ color: C.soft, fontSize: 14 }}>
          How are you feeling? (optional)
        </T>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {MOODS.map((m, l) => (
            <Pressable
              key={m.n}
              accessibilityLabel={m.n}
              accessibilityState={{ selected: mood === l + 1 }}
              onPress={() => setMood(mood === l + 1 ? null : l + 1)}
              style={{ padding: 4, borderRadius: R.button, borderWidth: 2, borderColor: mood === l + 1 ? accent.acc : 'transparent' }}>
              <MoodIcon level={l} size={40} scale={s.scale} />
            </Pressable>
          ))}
        </View>
        <TextInput value={title} onChangeText={setTitle} placeholder="Title (optional)" placeholderTextColor={C.soft} style={input} />
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <T style={{ color: C.soft, fontSize: 14, flexShrink: 1 }}>{PROMPTS[pi % PROMPTS.length]}</T>
          <Pressable onPress={() => setPi((x) => x + 1)} style={{ backgroundColor: C.chip, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
            <T weight="semibold" style={{ fontSize: 12 }}>
              Another idea
            </T>
          </Pressable>
        </View>
        <TextInput
          value={text}
          onChangeText={setText}
          multiline
          placeholder="Write whatever's on your mind…"
          placeholderTextColor={C.soft}
          style={[input, { minHeight: 220, textAlignVertical: 'top' }]}
        />
        <Button
          label="Save"
          onPress={() => {
            if (!text.trim()) {
              toast('Write a few words first');
              return;
            }
            saveJournal({ when: slotNow(), mood, title: title.trim(), text: text.trim() });
            success();
            toast('Saved to your journal');
            router.back();
          }}
        />
      </KeyboardScroll>
    </SafeAreaView>
  );
}
