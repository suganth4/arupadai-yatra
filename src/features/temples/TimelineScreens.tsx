import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { MapPin, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { EditAccess } from '@/components/common/EditAccess';
import { EmptyState } from '@/components/common/EmptyState';
import { SectionHeading } from '@/components/common/ScreenSections';
import {
  TripDateTimeFields,
  TripForm,
  useSubmit,
} from '@/components/common/TripForm';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import { stopTypes, temples, type StopType } from '@/features/trips/model';
import {
  dateValue,
  displayDate,
  displayTime,
  selectOptions,
  timeValue,
} from '@/lib/format';
import { updateTrip, useYatra } from '@/store/yatra';

export function TimelineScreen() {
  const { yatra, canEdit } = useYatra();
  const visits = temples.flatMap((temple) => {
    const visit = yatra.visits[temple.id];
    if (!visit || visit.status === 'Upcoming') return [];
    return [
      {
        ...visit,
        id: temple.id,
        place: temple.name,
        type: visit.status === 'Completed' ? 'Darshan completed' : visit.status,
      },
    ];
  });
  const events = [...yatra.stops, ...visits].sort((a, b) =>
    (a.date + a.time).localeCompare(b.date + b.time),
  );

  return (
    <AppScreen title="Journey timeline" backTo="/yatra">
      {canEdit ? (
        <AppButton
          title="Add journey stop"
          icon={<AppIcon icon={Plus} tone="surface" />}
          onPress={() => router.push('/add-stop')}
        />
      ) : null}
      <SectionHeading title="Journey log" />
      {events.length ? (
        <AppCard spacing="rows">
          {events.map((event, index) => (
            <View key={event.id} className="flex-row gap-3">
              <View className="relative w-5 items-center">
                {index < events.length - 1 ? (
                  <View className="absolute bottom-0 top-3 w-0.5 bg-border" />
                ) : null}
                <View className="mt-1 h-3 w-3 rounded-full border-2 border-surface bg-gold" />
              </View>
              <View
                className={`min-w-0 flex-1 gap-1 ${index < events.length - 1 ? 'pb-5' : ''}`}
              >
                <AppText variant="caption" color="secondary">
                  {displayDate(event.date)} · {displayTime(event.time)}
                </AppText>
                <AppText weight="semibold">{event.place}</AppText>
                <AppText variant="small" color="secondary">
                  {event.type}
                  {event.notes ? ` · ${event.notes}` : ''}
                </AppText>
              </View>
            </View>
          ))}
        </AppCard>
      ) : (
        <EmptyState
          title="The journey log is empty"
          description="Recorded stops and temple visits will appear here."
          icon={<AppIcon icon={MapPin} size={24} />}
        />
      )}
    </AppScreen>
  );
}

export function AddStopScreen() {
  return (
    <EditAccess title="Add journey stop">
      <AddStopForm />
    </EditAccess>
  );
}

function AddStopForm() {
  const { kind } = useYatra();
  const [place, setPlace] = useState('');
  const [type, setType] = useState<StopType>('Journey started');
  const [when, setWhen] = useState(() => new Date());
  const [notes, setNotes] = useState('');
  const { busy, error, run } = useSubmit();

  async function save() {
    if (!place.trim()) return 'Enter a place name.';
    const stop = {
      id: randomUUID(),
      place: place.trim(),
      type,
      date: dateValue(when),
      time: timeValue(when),
      notes: notes.trim(),
    };
    return updateTrip(kind, (trip) => ({
      ...trip,
      stops: [...trip.stops, stop],
    }));
  }

  return (
    <AppScreen title="Add journey stop" backTo="/timeline">
      <TripForm
        label="Save journey stop"
        busy={busy}
        error={error}
        onPress={() => run(save, () => router.dismissTo('/timeline'))}
      >
        <AppInput
          label="Place name"
          value={place}
          onChangeText={setPlace}
          maxLength={100}
          required
        />
        <AppSelect
          label="Stop type"
          options={selectOptions(stopTypes)}
          value={type}
          onChange={setType}
        />
        <TripDateTimeFields value={when} onChange={setWhen} />
        <AppInput
          label="Notes (optional)"
          value={notes}
          onChangeText={setNotes}
          maxLength={500}
          multiline
        />
      </TripForm>
    </AppScreen>
  );
}
