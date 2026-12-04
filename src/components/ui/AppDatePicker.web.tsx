import { useId } from 'react';
import { View } from 'react-native';
import { dateValue, localDate, timeValue } from '@/lib/format';
import type { AppDatePickerProps } from './AppDatePicker';
import { AppText } from './AppText';

export function AppDatePicker({
  label,
  value,
  onChange,
  mode = 'date',
  minimumDate,
  maximumDate,
  error,
  disabled = false,
}: AppDatePickerProps) {
  const id = useId();
  return (
    <View className="gap-2">
      {label ? (
        <label htmlFor={id}>
          <AppText weight="medium">{label}</AppText>
        </label>
      ) : null}
      <input
        id={id}
        className={`w-full min-w-0 min-h-control rounded-input border bg-surface px-3 py-3 font-inter-regular text-body text-foreground focus-visible:outline-primary ${error ? 'border-danger' : 'border-border'}`}
        type={mode}
        value={mode === 'date' ? dateValue(value) : timeValue(value)}
        min={
          mode === 'date' && minimumDate ? dateValue(minimumDate) : undefined
        }
        max={
          mode === 'date' && maximumDate ? dateValue(maximumDate) : undefined
        }
        disabled={disabled}
        aria-label={label ?? mode}
        aria-invalid={!!error}
        onChange={(event) => {
          const next = event.currentTarget.value;
          if (!next || !event.currentTarget.validity.valid) return;
          const date =
            mode === 'date'
              ? localDate(next, timeValue(value))
              : localDate(dateValue(value), next);
          if (Number.isFinite(date.getTime())) onChange(date);
        }}
      />
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}
