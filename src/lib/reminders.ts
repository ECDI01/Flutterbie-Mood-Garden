// The gentle daily reminder: a local notification, set on the phone. Nothing is sent anywhere.
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const NUDGES = [
  'How are you, right now? Your garden would love to hear.',
  'A quiet moment for you. How was today?',
  'Flutterbie is wondering how your day went.',
  "What's one small good thing from today?",
];

export const timeLabel = (hm: string) => {
  const [h, m] = hm.split(':').map(Number);
  const d = new Date(2026, 0, 1, h, m);
  return d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }).replace(' ', ' ').toLowerCase();
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

// Turns the reminder on at the chosen time (or off). Returns false if the phone said no to notifications.
export async function applyReminder(on: boolean, hm: string): Promise<boolean> {
  if (Platform.OS === 'web') return true;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on) return true;
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted && perm.canAskAgain) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return false;
    if (Platform.OS === 'android')
      await Notifications.setNotificationChannelAsync('reminder', { name: 'Gentle reminder', importance: Notifications.AndroidImportance.DEFAULT });
    const [hour, minute] = hm.split(':').map(Number);
    await Notifications.scheduleNotificationAsync({
      content: { title: 'Flutterbie', body: NUDGES[new Date().getDate() % NUDGES.length] },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: 'reminder' },
    });
    return true;
  } catch {
    return false;
  }
}
