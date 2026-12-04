import { forwardRef, useState, type ComponentRef, type ReactNode } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';
import palette from '@/theme/palette.json';
import { AppText } from './AppText';
export interface AppInputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
  language?: 'en' | 'ta';
  variant?: 'default' | 'amount';
  className?: string;
  containerClassName?: string;
}
export const AppInput = forwardRef<
  ComponentRef<typeof TextInput>,
  AppInputProps
>(function AppInput(
  {
    label,
    error,
    hint,
    required,
    leading,
    trailing,
    language = 'en',
    variant = 'default',
    className = '',
    containerClassName = '',
    editable = true,
    onFocus,
    onBlur,
    multiline,
    ...props
  },
  ref,
) {
  const [focused, setFocused] = useState(false);
  const font = language === 'ta' ? 'font-tamil-regular' : 'font-inter-regular';
  const typography =
    variant === 'amount'
      ? 'text-center font-inter-bold text-amount text-primary'
      : `text-body text-foreground ${font}`;
  return (
    <View className={`gap-2 ${containerClassName}`}>
      {label ? (
        <AppText weight="medium" language={language}>
          {label}
          {required ? ' *' : ''}
        </AppText>
      ) : null}
      <View
        className={`flex-row items-center gap-2 rounded-input border bg-surface px-3 ${error ? 'border-danger' : focused ? 'border-primary' : 'border-border'} ${!editable ? 'opacity-50' : ''}`}
      >
        {leading}
        <TextInput
          {...props}
          ref={ref}
          editable={editable}
          multiline={multiline}
          textAlignVertical={
            props.textAlignVertical ?? (multiline ? 'top' : 'center')
          }
          accessibilityLabel={props.accessibilityLabel ?? label}
          accessibilityHint={props.accessibilityHint ?? error ?? hint}
          placeholderTextColor={props.placeholderTextColor ?? palette.muted}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          className={`min-w-0 flex-1 py-3 ${typography} ${multiline ? 'min-h-textarea' : 'min-h-control'} ${className}`}
        />
        {trailing}
      </View>
      {error || hint ? (
        <AppText
          variant="caption"
          color={error ? 'danger' : 'secondary'}
          language={language}
          accessibilityLiveRegion={error ? 'polite' : 'none'}
        >
          {error || hint}
        </AppText>
      ) : null}
    </View>
  );
});
