import { router } from 'expo-router';

// Casey's rule: anything marked Pro opens the Pro (payment) page when tapped.
export const goPro = () => router.push('/paywall');
