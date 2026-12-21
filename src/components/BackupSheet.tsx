import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { TextInput, View } from 'react-native';
import { getBackupPw, openBackup, Opened, pickBackup, saveBackup, setBackupPw } from '../lib/backup';
import { success, toast } from '../lib/feedback';
import { useStore } from '../lib/store';
import { C, F, R } from '../lib/theme';
import { List, ListRow } from './ListRow';
import { Sheet } from './Sheet';
import { Button, Card, T } from './ui';

const inputStyle = () => ({ backgroundColor: C.card, borderRadius: R.button, borderWidth: 1, borderColor: C.border, padding: 14, fontFamily: F.regular, fontSize: 16, color: C.ink }) as const;
const when = (iso: string) => new Date(iso).toLocaleString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });

// Choose a backup file, type its password if it has one, confirm, and the garden comes back.
export function RestoreFlow({ onDone }: { onDone: () => void }) {
  const { replaceAll } = useStore();
  const [file, setFile] = useState<Opened | null>(null);
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const pick = async () => {
    try {
      const o = await pickBackup();
      if (o) setFile(o);
    } catch {
      toast("That file isn't a Flutterbie backup");
    }
  };
  const restore = () => {
    if (!file) return;
    setBusy(true);
    // Let the button show "Opening…" before the (slow-ish) password check runs.
    setTimeout(() => {
      const st = openBackup(file, pw);
      setBusy(false);
      if (!st) {
        toast("That password didn't match. Try again.");
        return;
      }
      replaceAll(st);
      success();
      toast('Your garden is back 🌼');
      onDone();
    }, 50);
  };
  if (!file) return <Button kind="soft" label="Restore from a backup" onPress={pick} />;
  return (
    <Card style={{ gap: 10 }}>
      <T weight="bold">Backup from {when(file.saved)}</T>
      <T style={{ color: C.soft, fontSize: 14, lineHeight: 20 }}>Restoring replaces everything on this phone with what's in the backup.</T>
      {file.needsPw && <TextInput value={pw} onChangeText={setPw} secureTextEntry placeholder="Backup password" placeholderTextColor={C.soft} style={inputStyle()} />}
      <Button label={busy ? 'Opening…' : 'Restore this backup'} onPress={restore} />
      <Button kind="soft" label="Cancel" onPress={() => setFile(null)} />
    </Card>
  );
}

// Settings > Backup & restore (Pro). Automatic backups to Google Drive come with the launch version.
export function BackupSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { s, pro, update } = useStore();
  const [pwMode, setPwMode] = useState(false);
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  useEffect(() => {
    if (!open) {
      setPwMode(false);
      setA('');
      setB('');
    }
  }, [open]);

  if (!pro)
    return (
      <Sheet open={open} onClose={onClose} title="Backup & restore">
        <T style={{ lineHeight: 22 }}>Right now your garden, journal and check-ins live only on this phone. If it's lost or replaced, they can't be brought back.</T>
        <T style={{ color: C.soft, lineHeight: 21 }}>With Pro, you can save a backup whenever you like, and Flutterbie can back up automatically to your own Google Drive. It's never stored by us.</T>
        <Button
          label="See Pro"
          onPress={() => {
            onClose();
            router.push('/paywall');
          }}
        />
        <Button label="Not now" kind="soft" onPress={onClose} />
      </Sheet>
    );

  if (pwMode)
    return (
      <Sheet open={open} onClose={onClose} title="Backup password">
        <T style={{ color: C.soft, lineHeight: 21 }}>Locks your backups so only you can open them. You'll need it to restore on a new phone. We can't reset it, so keep it somewhere safe.</T>
        <TextInput value={a} onChangeText={setA} secureTextEntry placeholder="Backup password" placeholderTextColor={C.soft} style={inputStyle()} />
        <TextInput value={b} onChangeText={setB} secureTextEntry placeholder="Type it once more" placeholderTextColor={C.soft} style={inputStyle()} />
        <Button
          label="Save password"
          onPress={async () => {
            if (a.length < 4) return toast('Use at least 4 characters');
            if (a !== b) return toast("Those didn't match. Let's try again.");
            await setBackupPw(a);
            update({ bkPw: true });
            toast('Backup password saved');
            setPwMode(false);
          }}
        />
        {s.bkPw && (
          <Button
            kind="soft"
            label="Remove backup password"
            onPress={async () => {
              await setBackupPw(null);
              update({ bkPw: false });
              toast('Backup password removed');
              setPwMode(false);
            }}
          />
        )}
        <Button kind="soft" label="Back" onPress={() => setPwMode(false)} />
      </Sheet>
    );

  return (
    <Sheet open={open} onClose={onClose} title="Backup & restore">
      <T style={{ color: C.soft, lineHeight: 21 }}>Your garden lives only on this phone. A backup keeps it safe if your phone is lost or replaced. Backups go where you choose, never to us.</T>
      <List>
        <ListRow title="Automatic backup" sub="To your Google Drive. Arrives with the launch version." />
        <ListRow
          title="Backup password"
          sub={s.bkPw ? 'Set · needed to restore on a new phone' : 'Optional · locks your backups so only you can open them'}
          onPress={() => setPwMode(true)}
          last
        />
      </List>
      <Button
        label="Save a backup now"
        onPress={async () => {
          try {
            if (s.bkPw && !(await getBackupPw())) update({ bkPw: false });
            await saveBackup(s);
            update({ bkLast: new Date().toISOString() });
          } catch {
            toast("Sorry, the backup couldn't be saved just now");
          }
        }}
      />
      {!!s.bkLast && <T style={{ color: C.soft, fontSize: 13, textAlign: 'center' }}>Last backup made {when(s.bkLast)}</T>}
      <RestoreFlow onDone={onClose} />
      <T style={{ color: C.soft, fontSize: 13, lineHeight: 19 }}>
        Tip: when the share screen opens, choose Google Drive (or Files) to keep the backup somewhere safe. Setting up a new phone? Install Flutterbie, tap "Moving from another phone?", and choose your backup file.
      </T>
    </Sheet>
  );
}
