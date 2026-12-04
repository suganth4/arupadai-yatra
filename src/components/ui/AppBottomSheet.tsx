import { forwardRef, useImperativeHandle, useRef, useCallback, type ReactNode } from 'react';
import { View } from 'react-native';
import {
  BottomSheetBackdrop, BottomSheetModal, BottomSheetScrollView,
  type BottomSheetBackdropProps, type BottomSheetBackgroundProps,
} from '@gorhom/bottom-sheet';
import { cssInterop } from 'nativewind';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from './AppText';
import { AppButton } from './AppButton';

export interface AppBottomSheetRef { open: () => void; close: () => void; }
interface Props { title: string; children: ReactNode; onDismiss?: () => void; }

// Gorhom supplies the background layout; NativeWind supplies its appearance.
function SheetBackground({ style }: BottomSheetBackgroundProps) {
  return <View pointerEvents="none" style={style} className="rounded-card bg-surface" />;
}
function SheetHandle() {
  return <View className="items-center pb-2 pt-3"><View className="h-1 w-10 rounded-full bg-muted/40" /></View>;
}
const StyledBackdrop = cssInterop(BottomSheetBackdrop, { className: 'style' });

// Requires GestureHandlerRootView and BottomSheetModalProvider at the root.
export const AppBottomSheet = forwardRef<AppBottomSheetRef, Props>(function AppBottomSheet({ title, children, onDismiss }, ref) {
  const modal = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  useImperativeHandle(ref, () => ({ open: () => modal.current?.present(), close: () => modal.current?.dismiss() }), []);
  const backdrop = useCallback((props: BottomSheetBackdropProps) => (
    <StyledBackdrop {...props} className="bg-foreground" appearsOnIndex={0} disappearsOnIndex={-1} pressBehavior="close" />
  ), []);
  return (
    <BottomSheetModal ref={modal} snapPoints={['55%', '85%']} enableDynamicSizing={false} enablePanDownToClose
      backdropComponent={backdrop} backgroundComponent={SheetBackground} handleComponent={SheetHandle}
      onDismiss={onDismiss} topInset={insets.top} bottomInset={0}>
      <BottomSheetScrollView keyboardShouldPersistTaps="handled">
        <View className="gap-4 px-4 pt-4 pb-safe-or-4">
          <AppText variant="title">{title}</AppText>
          {children}
          <AppButton title="Close" variant="outline" onPress={() => modal.current?.dismiss()} />
        </View>
      </BottomSheetScrollView>
    </BottomSheetModal>
  );
});
