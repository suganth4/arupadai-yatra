import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { ScreenScrollView } from './ScreenScrollView';

interface Props {
  children: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  keyboardAware?: boolean;
  edges?: Edge[];
  className?: string;
  header?: ReactNode;
  footer?: ReactNode;
  devotional?: boolean;
  inactive?: boolean;
}

export function ScreenContainer({
  children,
  scroll = true,
  padded = true,
  keyboardAware = true,
  edges = ['top', 'left', 'right', 'bottom'],
  className = '',
  header,
  footer,
  devotional = false,
  inactive = false,
}: Props) {
  const content = (
    <View
      className={`${scroll ? 'grow' : 'flex-1'} ${padded ? 'px-4 pb-6 pt-4' : ''} ${className}`}
    >
      {children}
    </View>
  );
  const webFocus = Platform.OS === 'web' && inactive ? { inert: true } : {};
  const manageKeyboard = keyboardAware && !inactive;
  const avoidKeyboard =
    manageKeyboard &&
    Platform.OS !== 'web' &&
    (Platform.OS === 'android' || !scroll);

  return (
    <View
      {...webFocus}
      aria-hidden={inactive || undefined}
      importantForAccessibility={inactive ? 'no-hide-descendants' : 'auto'}
      className={`flex-1 ${devotional ? 'bg-primary' : 'bg-background'}`}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior="padding"
        enabled={avoidKeyboard}
      >
        <SafeAreaView
          edges={edges.includes('top') ? ['top'] : []}
          style={{ flex: 1 }}
        >
          {header}
          <SafeAreaView
            edges={edges.filter((edge) => edge !== 'top')}
            style={{ flex: 1 }}
          >
            <View
              className={`flex-1 ${devotional && !header ? 'bg-primary' : 'bg-background'}`}
            >
              {scroll ? (
                <ScreenScrollView keyboardAware={manageKeyboard}>
                  {content}
                </ScreenScrollView>
              ) : (
                content
              )}
              {footer ? (
                <View className="border-t border-border bg-surface p-4">
                  {footer}
                </View>
              ) : null}
            </View>
          </SafeAreaView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}
