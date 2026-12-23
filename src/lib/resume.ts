import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';

// Coming back after more than an hour away: once the app is unlocked (or straight away if there's
// no lock), open "What would you like to add?" (Casey, 23 Dec).
const KEY = 'flutterbie.lastActive';
const AWAY = 60 * 60 * 1000;

let pending = false;
let locked = false;
const subs = new Set<() => void>();

function fire() {
  if (pending && !locked) {
    pending = false;
    subs.forEach((f) => f());
  }
}

function check(last: number | null) {
  if (last && Date.now() - last > AWAY) pending = true;
  fire();
}

AsyncStorage.getItem(KEY)
  .then((v) => check(v ? Number(v) : null))
  .catch(() => {});
AppState.addEventListener('change', (st) => {
  if (st === 'active') {
    AsyncStorage.getItem(KEY)
      .then((v) => check(v ? Number(v) : null))
      .catch(() => {});
  } else AsyncStorage.setItem(KEY, String(Date.now())).catch(() => {});
});

/** The lock screen tells us when it's showing, so the Add screen waits until after unlocking. */
export function setLockShowing(v: boolean) {
  locked = v;
  fire();
}

/** Call fn when the app comes back after an hour away (and is unlocked). */
export function onLongAway(fn: () => void) {
  subs.add(fn);
  fire();
  return () => {
    subs.delete(fn);
  };
}
