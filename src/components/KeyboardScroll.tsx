import { ScrollViewProps } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';

// A scrolling page that keeps the box you're typing in above the phone's keyboard (Casey, 21 Dec).
// Android draws apps edge to edge, so the keyboard covers the screen instead of shrinking it.
// react-native-keyboard-controller follows the keyboard frame by frame (any keyboard, including
// tall ones like SwiftKey with its toolbar) and scrolls so the cursor stays in sight, even in a
// big multi-line box.
export function KeyboardScroll({ children, ...rest }: ScrollViewProps & { children: React.ReactNode }) {
  return (
    <KeyboardAwareScrollView bottomOffset={32} keyboardShouldPersistTaps="handled" {...rest}>
      {children}
    </KeyboardAwareScrollView>
  );
}
