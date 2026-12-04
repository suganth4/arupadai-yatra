import { Redirect, router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { Columns, InlineError } from '@/components/common/ScreenSections';
import { AmountField, TripForm, useSubmit } from '@/components/common/TripForm';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { dateValue, localDate, parseAmount } from '@/lib/format';
import {
  openLocalTrip,
  startLocalTrip,
  updateTrip,
  useHasLocalTrip,
  useSession,
  useSignIn,
  useYatra,
} from '@/store/yatra';
import type { TripDetails } from './model';

export function CreateTripScreen() {
  const hasLocal = useHasLocalTrip();
  const attempt = useSignIn();
  const session = useSession();
  const focused = useIsFocused();
  const { busy, error, run } = useSubmit();

  if (attempt?.role !== 'admin' || attempt.step !== 'verified') {
    if (!focused || busy) return null;
    return (
      <Redirect href={session?.kind === 'local' ? '/dashboard' : '/start'} />
    );
  }

  return hasLocal ? (
    <AppScreen title="Your local yatra" backTo="/verify-otp">
      <AppCard>
        <AppText variant="subtitle" color="primary" weight="semibold">
          Continue your saved trip
        </AppText>
        <AppText color="secondary">
          Your trip and records are saved on this device.
        </AppText>
        <InlineError message={error} />
        <AppButton
          title="Open local yatra"
          loading={busy}
          onPress={() => run(openLocalTrip, () => router.replace('/dashboard'))}
        />
      </AppCard>
    </AppScreen>
  ) : (
    <TripFormScreen onSave={startLocalTrip} />
  );
}

export function EditTripScreen() {
  return (
    <EditAccess title="Edit trip details">
      <EditTripForm />
    </EditAccess>
  );
}

function EditTripForm() {
  const { yatra, kind } = useYatra();
  return (
    <TripFormScreen
      initial={yatra.trip}
      onSave={(details) =>
        updateTrip(kind, (trip) => ({
          ...trip,
          trip: { ...trip.trip, ...details },
        }))
      }
    />
  );
}

function TripFormScreen({
  initial,
  onSave,
}: {
  initial?: TripDetails;
  onSave: (details: TripDetails) => Promise<string | null>;
}) {
  const [name, setName] = useState(initial?.name ?? '');
  const [place, setPlace] = useState(initial?.place ?? '');
  const [start, setStart] = useState(() =>
    initial ? localDate(initial.start) : new Date(),
  );
  const [end, setEnd] = useState(() =>
    initial ? localDate(initial.end) : new Date(),
  );
  const [amount, setAmount] = useState(
    initial ? String(initial.contribution / 100) : '',
  );
  const [vehicle, setVehicle] = useState(initial?.vehicle ?? '');
  const [driver, setDriver] = useState(initial?.driver ?? '');
  const { busy, error, run } = useSubmit();

  async function save() {
    const contribution = parseAmount(amount, true);
    if (!name.trim() || !place.trim())
      return 'Enter a trip name and starting place.';
    if (dateValue(end) < dateValue(start))
      return 'The end date must be on or after the start date.';
    if (contribution === null)
      return 'Enter a default contribution of zero or more, using up to two decimal places.';
    return onSave({
      name: name.trim(),
      place: place.trim(),
      contribution,
      start: dateValue(start),
      end: dateValue(end),
      vehicle: vehicle.trim(),
      driver: driver.trim(),
    });
  }

  return (
    <AppScreen
      title={initial ? 'Edit trip details' : 'Create a yatra'}
      backTo={initial ? '/more' : '/verify-otp'}
    >
      <TripForm
        label={initial ? 'Save trip details' : 'Create yatra'}
        busy={busy}
        error={error}
        onPress={() =>
          run(save, () => {
            if (initial) router.dismissTo('/dashboard');
            else router.replace('/dashboard');
          })
        }
      >
        <AppInput
          label="Trip name"
          value={name}
          onChangeText={setName}
          maxLength={100}
          required
        />
        <AppInput
          label="Starting place"
          value={place}
          onChangeText={setPlace}
          maxLength={100}
          required
        />
        <Columns>
          <View className="min-w-[145px] flex-1">
            <AppDatePicker
              label="Start date"
              value={start}
              onChange={(date) => {
                setStart(date);
                if (dateValue(date) > dateValue(end)) setEnd(date);
              }}
            />
          </View>
          <View className="min-w-[145px] flex-1">
            <AppDatePicker
              label="End date"
              value={end}
              onChange={setEnd}
              minimumDate={start}
            />
          </View>
        </Columns>
        <AmountField
          label="Default contribution per devotee (₹)"
          value={amount}
          onChangeText={setAmount}
        />
        <AppInput
          label="Vehicle (optional)"
          value={vehicle}
          onChangeText={setVehicle}
          maxLength={100}
        />
        <AppInput
          label="Driver name or contact (optional)"
          value={driver}
          onChangeText={setDriver}
          maxLength={100}
        />
      </TripForm>
    </AppScreen>
  );
}
