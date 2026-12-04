import { AppIcon } from './AppIcon';
import type { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, View, KeyboardAvoidingView, Platform } from 'react-native';
import { X } from 'lucide-react-native';
import { AppText } from './AppText';
export interface AppModalProps { visible: boolean; title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; dismissible?: boolean; }
export function AppModal({ visible, title, onClose, children, footer, dismissible = true }: AppModalProps) {
  return <Modal visible={visible} transparent animationType="fade" onRequestClose={() => { if (dismissible) onClose(); }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View className="flex-1 items-center justify-center p-5">
        <Pressable accessibilityElementsHidden importantForAccessibility="no" accessible={false} onPress={dismissible ? onClose : undefined} className="absolute inset-0 bg-foreground/50" />
        <View accessibilityViewIsModal className="max-h-[85%] w-full max-w-[460px] gap-4 rounded-card bg-surface p-5">
          <View className="flex-row items-center gap-2"><AppText variant="title" className="flex-1">{title}</AppText>{dismissible ? <Pressable accessibilityRole="button" accessibilityLabel="Close dialog" onPress={onClose} className="h-12 w-12 items-center justify-center"><AppIcon icon={X} size={22} tone="muted"/></Pressable> : null}</View>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>{children}</ScrollView>
          {footer}
        </View>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
