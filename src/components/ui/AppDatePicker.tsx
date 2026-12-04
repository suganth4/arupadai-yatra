import { AppIcon } from './AppIcon';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';
import DateTimePicker, {
  DateTimePickerAndroid,
} from '@react-native-community/datetimepicker';
import { CalendarDays, Clock } from 'lucide-react-native';
import { AppText } from './AppText';
import { AppModal } from './AppModal';
import { AppButton } from './AppButton';
export interface AppDatePickerProps {
  label?: string;
  value: Date;
  onChange: (value: Date) => void;
  mode?: 'date' | 'time';
  minimumDate?: Date;
  maximumDate?: Date;
  error?: string;
  disabled?: boolean;
}
function combineDate(previous: Date, picked: Date, mode: 'date' | 'time') {
  const next = new Date(previous);
  if (mode === 'date')
    next.setFullYear(picked.getFullYear(), picked.getMonth(), picked.getDate());
  else next.setHours(picked.getHours(), picked.getMinutes(), 0, 0);
  return next;
}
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
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const formatted =
    mode === 'date'
      ? value.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : value.toLocaleTimeString('en-IN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: true,
        });
  const Icon = mode === 'date' ? CalendarDays : Clock;
  function show() {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value,
        mode,
        minimumDate: mode === 'date' ? minimumDate : undefined,
        maximumDate: mode === 'date' ? maximumDate : undefined,
        onValueChange: (_, date) => onChange(combineDate(value, date, mode)),
      });
    } else if (Platform.OS === 'ios') {
      setDraft(value);
      setOpen(true);
    }
  }
  return (
    <View className="gap-2">
      {label ? <AppText weight="medium">{label}</AppText> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label ?? mode}: ${formatted}`}
        accessibilityState={{ disabled }}
        disabled={disabled}
        onPress={show}
        className={`min-h-control flex-row items-center justify-between gap-2 rounded-input border bg-surface px-3 py-3 ${error ? 'border-danger' : 'border-border'} ${disabled ? 'opacity-50' : ''}`}
      >
        <AppText className="shrink">{formatted}</AppText>
        <AppIcon icon={Icon} size={20} tone="primary" />
      </Pressable>
      {error ? (
        <AppText variant="caption" color="danger">
          {error}
        </AppText>
      ) : null}
      {Platform.OS === 'ios' ? (
        <AppModal
          visible={open}
          title={label ?? (mode === 'date' ? 'Select date' : 'Select time')}
          onClose={() => setOpen(false)}
          footer={
            <AppButton
              title="Done"
              onPress={() => {
                onChange(combineDate(value, draft, mode));
                setOpen(false);
              }}
            />
          }
        >
          <DateTimePicker
            value={draft}
            mode={mode}
            display="spinner"
            themeVariant="light"
            minimumDate={mode === 'date' ? minimumDate : undefined}
            maximumDate={mode === 'date' ? maximumDate : undefined}
            onValueChange={(_, date) => setDraft(date)}
          />
        </AppModal>
      ) : null}
    </View>
  );
}
