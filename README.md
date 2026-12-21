# Flutterbie: Mood Garden

A gentle mood journal and gratitude garden, looked after by Flutterbie.
Private by design: no accounts, no servers, no ads, no tracking. Everything stays on the phone.

## Get the Android tester app

Every time new work is saved here, GitHub builds a fresh tester app automatically.
On your Android phone, open this link to download the newest one:

https://github.com/ECDI01/Flutterbie-Mood-Garden/releases/latest/download/Flutterbie-tester.apk

## For developers

- React Native with Expo (TypeScript), Expo Router. No Expo account or EAS.
- The Android app is built by GitHub Actions: `.github/workflows/android-tester.yml`.
- The approved clickable preview is the design reference for every screen.
- `android/` and `ios/` are generated (`npx expo prebuild`), never edited by hand.
- System auto-backup is switched off (`android.allowBackup: false`); backups are a Pro feature the app provides itself.
- Pro is a tester switch in Settings for now. Real purchases (RevenueCat) come before launch.

Checks: `npx tsc --noEmit`
