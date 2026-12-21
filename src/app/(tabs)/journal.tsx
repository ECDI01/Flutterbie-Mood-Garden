import { ComingSoon } from '../../components/ComingSoon';
import { Screen } from '../../components/Screen';

export default function Journal() {
  return (
    <Screen title="Journal">
      <ComingSoon what="Your journal, check-ins and notes" stage={3} />
    </Screen>
  );
}
