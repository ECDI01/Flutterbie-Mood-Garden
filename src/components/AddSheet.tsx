import { router } from 'expo-router';
import { List, ListRow } from './ListRow';
import { Sheet } from './Sheet';

export function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = (p: '/checkin' | '/jwrite' | '/gratitude' | '/seed' | '/calm') => {
    onClose();
    router.push(p);
  };
  return (
    <Sheet open={open} onClose={onClose} title="What would you like to add?">
      <List>
        <ListRow title="Mood check-in" sub="How are you, right now?" onPress={() => go('/checkin')} />
        <ListRow title="Plant a gratitude" sub="Grows a new flower" onPress={() => go('/gratitude')} />
        <ListRow title="Breathe & relax" sub="Breathing and short meditations" onPress={() => go('/calm')} />
        <ListRow title="Journal entry" sub="Write freely, no rules" onPress={() => go('/jwrite')} />
        <ListRow title="Thank-you seed" sub="A flower card for someone" onPress={() => go('/seed')} last />
      </List>
    </Sheet>
  );
}
