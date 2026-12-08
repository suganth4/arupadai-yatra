import { Redirect, router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { Columns, InfoBanner } from '@/components/common/ScreenSections';
import { AmountField, TripForm, useSubmit } from '@/components/common/TripForm';
import { AppDatePicker } from '@/components/ui/AppDatePicker';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppInput } from '@/components/ui/AppInput';
import { hasBackend } from '@/lib/api/client';
import { editTrip } from '@/lib/api/trips';
import { dateValue, localDate, parseAmount } from '@/lib/format';
import {
  mutateBackendTrip,
  startTrip,
  updateTrip,
  useAccount,
  useYatra,
} from '@/store/yatra';
import { childContribution, type TripDetails } from './model';

export function CreateTripScreen() {
  const account = useAccount();
  const focused = useIsFocused();
  if (!account) return focused ? <Redirect href="/login" /> : null;
  return <TripFormScreen onSave={startTrip} />;
}

export function EditTripScreen() {
  return (
    <EditAccess title="Edit trip details">
      <EditTripForm />
    </EditAccess>
  );
}

function EditTripForm() {
  const { yatra, tripId } = useYatra();
  const [version] = useState(yatra.trip.version);
  return (
    <TripFormScreen
      initial={yatra.trip}
      onSave={(details) =>
        version !== undefined
          ? mutateBackendTrip(tripId, () => editTrip(tripId, details, version))
          : updateTrip(tripId, (trip) => ({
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
  onSave: (
    details: TripDetails,
    organizerParticipates: boolean,
  ) => Promise<string | null>;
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
    initial ? String(initial.contribution / 100) : '2500',
  );
  const [childAmount, setChildAmount] = useState(
    initial ? String(childContribution(initial) / 100) : '1250',
  );
  const [participates, setParticipates] = useState<'yes' | 'no'>('no');
  const [vehicle, setVehicle] = useState(initial?.vehicle ?? '');
  const [driver, setDriver] = useState(initial?.driver ?? '');
  const { busy, error, run } = useSubmit();

  async function save() {
    const contribution = parseAmount(amount, true);
    const childDefault = parseAmount(childAmount, true);
    if (!name.trim() || !place.trim())
      return 'Enter a trip name and starting place.';
    if (dateValue(end) < dateValue(start))
      return 'The end date must be on or after the start date.';
    if (contribution === null || childDefault === null)
      return 'Enter adult and child contributions of zero or more, using up to two decimal places.';
    return onSave(
      {
        name: name.trim(),
        place: place.trim(),
        contribution,
        childContribution: childDefault,
        start: dateValue(start),
        end: dateValue(end),
        vehicle: vehicle.trim(),
        driver: driver.trim(),
      },
      participates === 'yes',
    );
  }

  return (
    <AppScreen
      title={initial ? 'Edit trip details' : 'Create a yatra'}
      backTo={initial ? '/more' : '/start'}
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
          label={
            initial
              ? 'Adult contribution for new devotees (₹)'
              : 'Adult contribution (₹)'
          }
          value={amount}
          onChangeText={setAmount}
        />
        <AmountField
          label={
            initial
              ? 'Child contribution for new devotees (₹)'
              : 'Child contribution (₹)'
          }
          value={childAmount}
          onChangeText={setChildAmount}
        />
        {!initial && hasBackend ? (
          <AppSelect
            label="Include me in the expense split"
            options={[
              { label: 'Organizer only', value: 'no' },
              { label: 'Organizer and devotee', value: 'yes' },
            ]}
            value={participates}
            onChange={setParticipates}
          />
        ) : null}
        <InfoBanner>
          {initial
            ? 'Current devotees keep their contribution targets.'
            : 'Shared expenses use two units for adults and one unit for children.'}
        </InfoBanner>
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
