import { Card, T } from './ui';
import { C } from '../lib/theme';

export function ComingSoon({ what, stage }: { what: string; stage: number }) {
  return (
    <Card style={{ gap: 6 }}>
      <T weight="bold">Growing soon</T>
      <T style={{ color: C.soft, lineHeight: 22 }}>
        {what} arrives in build stage {stage}. This first tester version is just to check the app installs and opens nicely on your phone.
      </T>
    </Card>
  );
}
