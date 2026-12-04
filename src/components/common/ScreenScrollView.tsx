import {
  useCallback,
  useEffect,
  useRef,
  type ComponentRef,
  type ReactNode,
} from 'react';
import {
  Keyboard,
  Platform,
  ScrollView,
  TextInput,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';

export function ScreenScrollView({
  children,
  keyboardAware,
}: {
  children: ReactNode;
  keyboardAware: boolean;
}) {
  const scrollView = useRef<ComponentRef<typeof ScrollView>>(null);
  const viewportHeight = useRef(0);
  const scrollOffset = useRef(0);
  const handleAndroidKeyboard = keyboardAware && Platform.OS === 'android';

  const revealFocusedInput = useCallback(() => {
    const scroll = scrollView.current;
    const input = TextInput.State.currentlyFocusedInput();
    const content = scroll?.getInnerViewRef();
    if (!scroll || !input || !content) return;

    input.measureLayout(content, (_x, top, _width, height) => {
      if (input !== TextInput.State.currentlyFocusedInput()) return;

      const bottom = top + height + 12;
      const viewport = viewportHeight.current;
      if (viewport > 0 && bottom > scrollOffset.current + viewport) {
        scroll.scrollTo({ y: bottom - viewport, animated: true });
      }
    });
  }, []);

  useEffect(() => {
    if (!handleAndroidKeyboard) return;
    const subscription = Keyboard.addListener(
      'keyboardDidShow',
      revealFocusedInput,
    );
    return () => subscription.remove();
  }, [handleAndroidKeyboard, revealFocusedInput]);

  function onLayout(event: LayoutChangeEvent) {
    const height = event.nativeEvent.layout.height;
    const shrank = height < viewportHeight.current;
    viewportHeight.current = height;
    // The IME can resize the viewport after the keyboard event arrives.
    if (shrank) revealFocusedInput();
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    scrollOffset.current = event.nativeEvent.contentOffset.y;
  }

  return (
    <ScrollView
      ref={scrollView}
      style={{ flex: 1 }}
      contentContainerStyle={{ flexGrow: 1 }}
      automaticallyAdjustKeyboardInsets={keyboardAware && Platform.OS === 'ios'}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      onLayout={handleAndroidKeyboard ? onLayout : undefined}
      onScroll={handleAndroidKeyboard ? onScroll : undefined}
      scrollEventThrottle={handleAndroidKeyboard ? 32 : undefined}
    >
      {children}
    </ScrollView>
  );
}
