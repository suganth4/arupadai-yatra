import { useRef, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { AppButton } from '../ui/AppButton';
import { AppDatePicker } from '../ui/AppDatePicker';
import { AppInput } from '../ui/AppInput';
import { Columns, InlineError } from './ScreenSections';

export function useSubmit() {
  const running = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(
    task: () => Promise<string | null>,
    onSuccess?: () => void,
  ) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setError(null);
    try {
      const message = await task();
      setError(message);
      if (!message) onSuccess?.();
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return { busy, error, run, clearError: () => setError(null) };
}

export function TripForm({
  children,
  label,
  busy,
  error,
  onPress,
}: {
  children: ReactNode;
  label: string;
  busy: boolean;
  error: string | null;
  onPress: () => void;
}) {
  return (
    <View className="gap-4">
      {children}
      <InlineError message={error} />
      <AppButton title={label} onPress={onPress} loading={busy} />
    </View>
  );
}

export function AmountField({
  value,
  onChangeText,
  label = 'Amount (₹)',
  featured = false,
}: {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  featured?: boolean;
}) {
  const input = (
    <AppInput
      label={label}
      value={value}
      onChangeText={onChangeText}
      keyboardType="decimal-pad"
      maxLength={12}
      placeholder="0.00"
      required
      variant={featured ? 'amount' : 'default'}
    />
  );
  return featured ? (
    <View className="rounded-card bg-primary/10 p-4">{input}</View>
  ) : (
    input
  );
}

export function TripDateTimeFields({
  value,
  onChange,
}: {
  value: Date;
  onChange: (date: Date) => void;
}) {
  return (
    <Columns>
      <View className="min-w-[145px] flex-1">
        <AppDatePicker label="Date" value={value} onChange={onChange} />
      </View>
      <View className="min-w-[125px] flex-1">
        <AppDatePicker
          label="Time"
          mode="time"
          value={value}
          onChange={onChange}
        />
      </View>
    </Columns>
  );
}
