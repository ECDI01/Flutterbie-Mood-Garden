// Pro backups: one file holding the whole garden, journal, check-ins and photos.
// With a backup password, the file is locked (AES-GCM, key from PBKDF2) so only the owner can open it.
import { gcm } from '@noble/ciphers/aes.js';
import { bytesToUtf8, utf8ToBytes } from '@noble/ciphers/utils.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';
import * as Crypto from 'expo-crypto';
import { Directory, File, Paths } from 'expo-file-system';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import { Platform, Share } from 'react-native';
import { catOf, MOODS, TAGS } from './data';
import { AppState, dayKey } from './store';

const PWK = 'flutterbie.backupPassword';
const ITER = 60_000;

export const getBackupPw = () => (Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(PWK));
export const setBackupPw = (pw: string | null) =>
  Platform.OS === 'web' ? Promise.resolve() : pw ? SecureStore.setItemAsync(PWK, pw) : SecureStore.deleteItemAsync(PWK);

function toB64(b: Uint8Array) {
  let s = '';
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
}
function fromB64(s: string) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
const keyFor = (pw: string, salt: Uint8Array) => pbkdf2(sha256, utf8ToBytes(pw), salt, { c: ITER, dkLen: 32 });

type Payload = { state: Partial<AppState>; photos: Record<string, string> };
type BackupFile = { app: 'flutterbie'; v: 1; saved: string; plain?: Payload; enc?: { salt: string; iv: string; data: string } };

// Gathers the state plus a copy of every check-in photo.
function payload(s: AppState): Payload {
  const photos: Record<string, string> = {};
  if (Platform.OS !== 'web')
    for (const c of s.checkIns)
      if (c.photo) {
        try {
          const f = new File(c.photo);
          if (f.exists) photos[f.name] = f.base64Sync();
        } catch {
          // a missing photo shouldn't stop the backup
        }
      }
  const { proTest: _p, lockType: _l, bkPw: _b, ...state } = s;
  return { state, photos };
}

export function makeBackup(s: AppState, pw: string | null): string {
  const saved = new Date().toISOString();
  const p = payload(s);
  if (!pw) return JSON.stringify({ app: 'flutterbie', v: 1, saved, plain: p } satisfies BackupFile);
  const salt = Crypto.getRandomBytes(16);
  const iv = Crypto.getRandomBytes(12);
  const data = gcm(keyFor(pw, salt), iv).encrypt(utf8ToBytes(JSON.stringify(p)));
  return JSON.stringify({ app: 'flutterbie', v: 1, saved, enc: { salt: toB64(salt), iv: toB64(iv), data: toB64(data) } } satisfies BackupFile);
}

// Saves a backup file and opens the share sheet, so it can go to Google Drive, Files, email…
export async function saveBackup(s: AppState): Promise<boolean> {
  const text = makeBackup(s, await getBackupPw());
  const name = `Flutterbie-backup-${dayKey()}.flutterbie`;
  if (Platform.OS === 'web') {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
    a.download = name;
    a.click();
    return true;
  }
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  f.create();
  f.write(text);
  await Sharing.shareAsync(f.uri, { mimeType: 'application/octet-stream', dialogTitle: 'Save your Flutterbie backup' });
  return true;
}

export type Opened = { saved: string; needsPw: boolean; raw: BackupFile };

export async function pickBackup(): Promise<Opened | null> {
  const r = await File.pickFileAsync({ mimeTypes: '*/*' });
  if (r.canceled || !r.result) return null;
  const raw = JSON.parse(await r.result.text()) as BackupFile;
  if (raw.app !== 'flutterbie') throw new Error('not a backup');
  return { saved: raw.saved, needsPw: !!raw.enc, raw };
}

// Returns the garden to restore, or null when the password is wrong.
export function openBackup(o: Opened, pw: string): Partial<AppState> | null {
  let p: Payload;
  if (o.raw.enc) {
    try {
      const e = o.raw.enc;
      p = JSON.parse(bytesToUtf8(gcm(keyFor(pw, fromB64(e.salt)), fromB64(e.iv)).decrypt(fromB64(e.data))));
    } catch {
      return null;
    }
  } else p = o.raw.plain as Payload;
  // Put photos back inside the app and point check-ins at them.
  const map: Record<string, string> = {};
  if (Platform.OS !== 'web' && Object.keys(p.photos).length) {
    const dir = new Directory(Paths.document, 'photos');
    if (!dir.exists) dir.create({ intermediates: true });
    for (const [name, b64] of Object.entries(p.photos)) {
      const f = new File(dir, name);
      if (!f.exists) {
        f.create();
        f.write(fromB64(b64));
      }
      map[name] = f.uri;
    }
  }
  const st = p.state;
  st.checkIns = (st.checkIns || []).map((c) => (c.photo ? { ...c, photo: map[c.photo.split('/').pop() || ''] ?? null } : c));
  return st;
}

// "Export my data": a plain, readable copy of everything written (free; not for restoring).
export function readableExport(s: AppState) {
  const tag = (k: string) => [...TAGS, ...s.customTags].find((t) => t.k === k)?.n ?? k;
  const L: string[] = ['My Flutterbie: Mood Garden', `Exported ${new Date().toLocaleString('en-AU')}`, ''];
  L.push('== Mood check-ins ==');
  for (const c of [...s.checkIns].sort((a, b) => (a.at < b.at ? -1 : 1)))
    L.push(`${c.date} ${c.when}: ${MOODS[c.mood - 1]?.n ?? c.mood}${c.tags.length ? ` · ${c.tags.map(tag).join(', ')}` : ''}${c.note ? `\n   ${c.note}` : ''}`);
  L.push('', '== Gratitudes ==');
  for (const f of [...s.flowers].sort((a, b) => (a.date < b.date ? -1 : 1))) L.push(`${f.date} (${catOf(f.cat).fn}): ${f.text}`);
  L.push('', '== Journal ==');
  for (const j of [...s.journal].sort((a, b) => (a.at < b.at ? -1 : 1))) L.push(`${j.date}${j.title ? ` · ${j.title}` : ''}${j.mood ? ` · ${MOODS[j.mood - 1]?.n}` : ''}\n${j.text}\n`);
  return L.join('\n');
}

export async function exportData(s: AppState) {
  const text = readableExport(s);
  const name = `My-Flutterbie-${dayKey()}.txt`;
  if (Platform.OS === 'web') return Share.share({ message: text }).catch(() => {});
  const f = new File(Paths.cache, name);
  if (f.exists) f.delete();
  f.create();
  f.write(text);
  await Sharing.shareAsync(f.uri, { mimeType: 'text/plain', dialogTitle: 'Export my data' });
}
