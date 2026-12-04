import { AppIcon } from './AppIcon';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { Check, ChevronDown } from 'lucide-react-native';
import { AppModal } from './AppModal';
import { AppText } from './AppText';
export interface SelectOption<T extends string = string> {
  label: string;
  value: T;
  disabled?: boolean;
}
interface Props<T extends string> {
  label?: string;
  placeholder?: string;
  options: readonly SelectOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
  required?: boolean;
}
export function AppSelect<T extends string>({
  label,
  placeholder = 'Select an option',
  options,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
}: Props<T>) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value);
  return (
    <View className="gap-2">
      {label ? (
        <AppText weight="medium">
          {label}
          {required ? ' *' : ''}
        </AppText>
      ) : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label ?? 'Select'}: ${selected?.label ?? placeholder}`}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        className={`min-h-control flex-row items-center justify-between gap-2 rounded-input border bg-surface px-3 py-3 ${error ? 'border-danger' : 'border-border'} ${disabled ? 'opacity-50' : ''}`}
      >
        <AppText className="flex-1" color={selected ? 'default' : 'secondary'}>
          {selected?.label ?? placeholder}
        </AppText>
        <AppIcon icon={ChevronDown} size={20} tone="muted" />
      </Pressable>
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : null}
      <AppModal
        visible={open}
        title={label ?? placeholder}
        onClose={() => setOpen(false)}
      >
        {options.length === 0 ? (
          <AppText color="secondary">No options available</AppText>
        ) : (
          options.map((option) => (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{
                checked: option.value === value,
                disabled: !!option.disabled,
              }}
              disabled={option.disabled}
              onPress={() => {
                onChange(option.value);
                setOpen(false);
              }}
              className={`min-h-control flex-row items-center justify-between gap-2 rounded-input px-3 py-3 ${option.value === value ? 'bg-primary/10' : ''} ${option.disabled ? 'opacity-50' : 'active:opacity-70'}`}
            >
              <AppText className="flex-1">{option.label}</AppText>
              {option.value === value ? (
                <AppIcon icon={Check} size={20} tone="primary" />
              ) : null}
            </Pressable>
          ))
        )}
      </AppModal>
    </View>
  );
}
