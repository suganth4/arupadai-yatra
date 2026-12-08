import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, Clock, FileText, Route } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import { EditAccess } from '@/components/common/EditAccess';
import { EmptyState } from '@/components/common/EmptyState';
import { SectionHeading } from '@/components/common/ScreenSections';
import {
  TripDateTimeFields,
  TripForm,
  useSubmit,
} from '@/components/common/TripForm';
import { ValueHero } from '@/components/common/ValueHero';
import { TempleArtwork } from '@/components/devotional/TempleArtwork';
import { TempleCard, TempleStatus } from '@/components/devotional/TempleCard';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppInput } from '@/components/ui/AppInput';
import { AppProgress } from '@/components/ui/AppProgress';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import { summarize } from '@/features/trips/ledger';
import {
  temples,
  visitStatuses,
  type Temple,
  type VisitStatus,
} from '@/features/trips/model';
import {
  dateValue,
  displayDate,
  displayTime,
  localDate,
  selectOptions,
  timeValue,
} from '@/lib/format';
import { updateVisit } from '@/lib/api/trips';
import {
  mutateBackendTrip,
  remoteTrip,
  updateTrip,
  useYatra,
} from '@/store/yatra';

export function YatraScreen() {
  const { yatra } = useYatra();
  const visited = summarize(yatra).visited;

  return (
    <AppScreen title="Six temple darshan" tab>
      <ValueHero
        label="அறுபடை வீடு தரிசனம்"
        language="ta"
        value={`${visited} of ${temples.length}`}
        caption="Sacred temple visits completed"
      >
        <AppProgress
          label="Temple visits completed"
          value={visited}
          max={temples.length}
          light
        />
      </ValueHero>
      <SectionHeading title="The six abodes" />
      <View className="gap-2.5">
        {temples.map((temple) => (
          <TempleCard
            key={temple.id}
            name={temple.name}
            tamilName={temple.tamil}
            place={temple.place}
            status={yatra.visits[temple.id]?.status}
            onPress={() =>
              router.push({
                pathname: '/temple/[id]',
                params: { id: temple.id },
              })
            }
          />
        ))}
      </View>
      <AppButton
        title="Journey timeline"
        variant="outline"
        icon={<AppIcon icon={Route} size={19} />}
        onPress={() => router.push('/timeline')}
      />
    </AppScreen>
  );
}

export function TempleDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { yatra, canEdit } = useYatra();
  const temple = temples.find((item) => item.id === id);

  if (!temple)
    return (
      <AppScreen title="Temple details" backTo="/yatra">
        <EmptyState title="Temple not found" />
      </AppScreen>
    );
  const visit = yatra.visits[temple.id];

  return (
    <AppScreen title="Temple details" backTo="/yatra">
      <AppCard className="items-center gap-2 p-6">
        <View className="h-24 w-24 items-center justify-center rounded-full bg-gold/20">
          <TempleArtwork size={72} />
        </View>
        <AppText variant="title" color="primary" align="center" language="ta">
          {temple.tamil}
        </AppText>
        <AppText align="center">
          {temple.name} · {temple.place}
        </AppText>
        <View className="mt-1">
          <TempleStatus status={visit?.status} />
        </View>
      </AppCard>
      {visit?.date || visit?.notes ? (
        <AppCard spacing="rows">
          {visit.date ? (
            <>
              <DataRow
                icon={CalendarDays}
                title={
                  visit.status === 'Upcoming' ? 'Planned date' : 'Visit date'
                }
                subtitle={displayDate(visit.date)}
              />
              <RowDivider />
              <DataRow
                icon={Clock}
                title={
                  visit.status === 'Upcoming' ? 'Planned time' : 'Visit time'
                }
                subtitle={displayTime(visit.time)}
              />
            </>
          ) : null}
          {visit.notes ? (
            <>
              <RowDivider />
              <DataRow icon={FileText} title="Notes" subtitle={visit.notes} />
            </>
          ) : null}
        </AppCard>
      ) : (
        <EmptyState title="No visit recorded" />
      )}
      {canEdit ? (
        <AppButton
          title={visit?.date ? 'Update temple visit' : 'Record temple visit'}
          onPress={() =>
            router.push({
              pathname: '/temple-check-in',
              params: { id: temple.id },
            })
          }
        />
      ) : null}
    </AppScreen>
  );
}

export function TempleCheckInScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const temple = temples.find((item) => item.id === id);

  return (
    <EditAccess title="Temple check-in">
      {temple ? (
        <VisitForm key={temple.id} temple={temple} />
      ) : (
        <AppScreen title="Temple check-in" backTo="/yatra">
          <EmptyState title="Temple not found" />
        </AppScreen>
      )}
    </EditAccess>
  );
}

function VisitForm({ temple }: { temple: Temple }) {
  const { tripId, yatra } = useYatra();
  const visit = yatra.visits[temple.id];
  const [serverVisit] = useState(
    () => remoteTrip(tripId)?.visitRecords[temple.id],
  );
  const [status, setStatus] = useState<VisitStatus>(
    visit?.date ? visit.status : 'Completed',
  );
  const [when, setWhen] = useState(() =>
    visit?.date ? localDate(visit.date, visit.time) : new Date(),
  );
  const [notes, setNotes] = useState(visit?.notes ?? '');
  const { busy, error, run } = useSubmit();

  function save() {
    const updated = {
      status,
      date: dateValue(when),
      time: timeValue(when),
      notes: notes.trim(),
    };
    void run(
      () =>
        yatra.remote
          ? serverVisit
            ? mutateBackendTrip(tripId, () =>
                updateVisit(tripId, serverVisit, updated),
              )
            : Promise.resolve(
                'This temple visit is unavailable. Refresh the yatra and try again.',
              )
          : updateTrip(tripId, (trip) => ({
              ...trip,
              visits: { ...trip.visits, [temple.id]: updated },
            })),
      () => {
        if (router.canGoBack()) router.back();
        else
          router.replace({
            pathname: '/temple/[id]',
            params: { id: temple.id },
          });
      },
    );
  }

  return (
    <AppScreen title="Temple check-in" backTo="/yatra">
      <AppCard>
        <AppText variant="subtitle" color="primary" language="ta">
          {temple.tamil}
        </AppText>
        <AppText variant="small" color="secondary">
          {temple.name} · {temple.place}
        </AppText>
      </AppCard>
      <TripForm
        label="Save temple visit"
        busy={busy}
        error={error}
        onPress={save}
      >
        <AppSelect
          label="Visit status"
          options={selectOptions(visitStatuses)}
          value={status}
          onChange={setStatus}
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
