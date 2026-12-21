import { router } from 'expo-router';
import { List, ListRow } from './ListRow';
import { Sheet } from './Sheet';
import { toast } from '../lib/feedback';

export function AddSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const go = (p: '/checkin' | '/jwrite') => {
    onClose();
    router.push(p);
  };
  return (
    <Sheet open={open} onClose={onClose} title="What would you like to add?">
      <List>
        <ListRow title="Mood check-in" sub="How are you, right now?" onPress={() => go('/checkin')} />
        <ListRow title="Plant a gratitude" sub="Grows a new flower (coming in stage 4)" onPress={() => toast('Gratitude flowers arrive in the next stage')} />
        <ListRow title="Journal entry" sub="Write freely, no rules" onPress={() => go('/jwrite')} last />
      </List>
    </Sheet>
  );
}
