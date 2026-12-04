import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  View,
  type PressableProps,
} from 'react-native';
import { AppText } from './AppText';

type Variant =
  'primary' | 'secondary' | 'outline' | 'onDark' | 'danger' | 'ghost';
type Size = 'sm' | 'md' | 'lg';
export interface AppButtonProps extends Omit<PressableProps, 'children'> {
  title: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  icon?: ReactNode;
  language?: 'en' | 'ta';
  className?: string;
}
const variants = {
  primary: 'bg-primary',
  secondary: 'bg-gold',
  outline: 'border border-primary bg-transparent',
  onDark: 'border border-gold bg-transparent',
  danger: 'bg-danger',
  ghost: 'bg-transparent',
} as const;
const sizes = {
  sm: 'min-h-button-sm px-3 py-2',
  md: 'min-h-button-md px-5 py-3',
  lg: 'min-h-button-lg px-6 py-4',
};
export function AppButton({
  title,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon,
  language = 'en',
  className = '',
  accessibilityState,
  ...props
}: AppButtonProps) {
  const blocked = disabled || loading;
  const light = variant === 'primary' || variant === 'danger';
  return (
    <Pressable
      {...props}
      accessibilityRole="button"
      accessibilityLabel={props.accessibilityLabel ?? title}
      accessibilityState={{
        ...accessibilityState,
        disabled: blocked,
        busy: loading,
      }}
      disabled={blocked}
      className={`flex-row items-center justify-center gap-2 rounded-button ${variants[variant]} ${sizes[size]} ${blocked ? 'opacity-50' : 'active:opacity-80'} ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          className={light ? 'text-surface' : 'text-primary'}
        />
      ) : icon ? (
        <View>{icon}</View>
      ) : null}
      <AppText
        variant={size === 'sm' ? 'small' : 'body'}
        weight="semibold"
        align="center"
        language={language}
        color={variant === 'onDark' ? 'goldLight' : light ? 'white' : 'primary'}
        className="shrink"
      >
        {title}
      </AppText>
    </Pressable>
  );
}
