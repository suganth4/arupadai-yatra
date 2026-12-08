import { router, type Href } from 'expo-router';
import {
  Bus,
  ClipboardList,
  FileText,
  LogOut,
  RefreshCw,
  Route,
  Settings,
  Wallet,
} from 'lucide-react-native';
import { Fragment, useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import {
  InfoBanner,
  InlineError,
  SectionHeading,
} from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { AppBadge } from '@/components/ui/AppBadge';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { removeReceipt } from '@/features/expenses/receipts';
import { InvitationCard } from '@/features/trips/InvitationCard';
import { familyTripId } from '@/features/trips/sample';
import { refreshBackendTrip, useBackend } from '@/store/backend';
import { dateRange } from '@/lib/format';
import {
  openFamilyPreview,
  openSamplePreview,
  resetSampleTrip,
  signOut,
  switchPreviewRole,
  useYatra,
} from '@/store/yatra';

const links = [
  { title: 'Journey timeline', icon: Route, route: '/timeline' },
  { title: 'Vehicle expenses', icon: Bus, route: '/vehicle' },
  { title: 'Financial reports', icon: FileText, route: '/report' },
  { title: 'Final settlement', icon: Wallet, route: '/settlement' },
] satisfies { title: string; icon: typeof Route; route: Href }[];

export default function MoreScreen() {
  const { yatra, tripId, preview, remote, admin, canEdit, account } =
    useYatra();
  const family = tripId === familyTripId;
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();
  const logout = useSubmit();
  const refreshError = useBackend((state) => state.refreshError);
  const working = busy || logout.busy;

  function reset() {
    void run(
      async () => {
        const failure = await resetSampleTrip(tripId);
        if (!failure)
          await Promise.all(
            yatra.expenses.map((expense) => removeReceipt(expense.receipt)),
          );
        return failure;
      },
      () => {
        setConfirm(false);
        router.navigate('/dashboard');
      },
    );
  }

  return (
    <AppScreen title="More" tab>
      {account ? (
        <AppCard>
          <AppText variant="subtitle" weight="semibold" color="primary">
            {account.name}
          </AppText>
          <AppText variant="small" color="secondary">
            +91 {account.phone}
          </AppText>
          <AppButton
            title="My Yatras"
            variant="secondary"
            onPress={() => router.push('/start')}
          />
          {remote ? (
            <AppButton
              title="Edit profile"
              variant="outline"
              onPress={() => router.push('/edit-profile')}
            />
          ) : null}
        </AppCard>
      ) : null}
      <AppCard>
        <AppBadge
          status={yatra.trip.closed ? 'completed' : 'ongoing'}
          label={
            yatra.trip.closed
              ? 'Completed · locked'
              : yatra.settlement
                ? 'Settlement in progress'
                : 'Ongoing'
          }
        />
        <AppText variant="subtitle" weight="bold" color="primary">
          {yatra.trip.name}
        </AppText>
        <AppText variant="small" color="secondary">
          {yatra.trip.place} · {dateRange(yatra.trip.start, yatra.trip.end)}
        </AppText>
        {yatra.trip.code ? (
          <AppText variant="caption" color="secondary">
            Trip code {yatra.trip.code}
          </AppText>
        ) : null}
      </AppCard>
      {canEdit && yatra.trip.code ? (
        <InvitationCard
          tripId={tripId}
          code={yatra.trip.code}
          remote={remote}
          inviteUrl={yatra.trip.inviteUrl}
        />
      ) : null}
      <SectionHeading title="Trip tools" />
      <AppCard spacing="rows">
        {links.map(({ title, icon, route }, index) => (
          <Fragment key={route.toString()}>
            {index > 0 ? <RowDivider /> : null}
            <DataRow
              icon={icon}
              title={title}
              onPress={() => router.push(route)}
            />
          </Fragment>
        ))}
        {remote && admin ? (
          <>
            <RowDivider />
            <DataRow
              icon={ClipboardList}
              title="Trip activity"
              onPress={() => router.push('/audit')}
            />
          </>
        ) : null}
        {canEdit ? (
          <>
            <RowDivider />
            <DataRow
              icon={Settings}
              title="Edit trip details"
              onPress={() => router.push('/edit-trip')}
            />
          </>
        ) : null}
      </AppCard>
      {preview && admin && !family ? (
        <AppCard>
          <AppText variant="subtitle" weight="semibold" color="primary">
            Family worked example
          </AppText>
          <AppText variant="small" color="secondary">
            3 adults + 1 child · ₹350 collected · ₹280 spent
          </AppText>
          <AppButton
            title="Open family example"
            variant="outline"
            disabled={working}
            onPress={() =>
              run(openFamilyPreview, () => router.push('/settlement'))
            }
          />
        </AppCard>
      ) : null}
      {remote ? (
        <>
          <AppButton
            title="Refresh yatra"
            variant="outline"
            loading={busy}
            disabled={working}
            onPress={() => run(refreshBackendTrip)}
          />
          <InlineError message={refreshError} />
        </>
      ) : null}
      <InfoBanner>
        {preview
          ? `Sample preview · ${admin ? 'Organizer' : 'Read-only member'}`
          : admin
            ? remote
              ? 'Organizer access · Synced yatra.'
              : 'Organizer access · Stored on this device.'
            : 'Member access · Group totals and your family’s payments.'}
      </InfoBanner>
      {preview ? (
        <>
          <AppButton
            title={admin ? 'Preview as member' : 'Preview as organizer'}
            variant="secondary"
            loading={busy}
            disabled={working}
            onPress={() =>
              run(switchPreviewRole, () => router.navigate('/dashboard'))
            }
          />
          <AppButton
            title="Mobile sign-in"
            variant="outline"
            disabled={working}
            onPress={() => router.push('/login')}
          />
          {admin ? (
            <AppButton
              title={family ? 'Reset family example' : 'Reset sample trip'}
              variant="ghost"
              disabled={working}
              icon={<AppIcon icon={RefreshCw} size={17} />}
              onPress={() => setConfirm(true)}
            />
          ) : null}
        </>
      ) : null}
      {!preview || family ? (
        <AppButton
          title="Open sample trip"
          variant="outline"
          loading={busy}
          disabled={working}
          onPress={() =>
            run(openSamplePreview, () => router.navigate('/dashboard'))
          }
        />
      ) : null}
      <InlineError message={!confirm ? error : null} />
      <SectionHeading title="Session" />
      <AppButton
        title="Return to welcome"
        variant="ghost"
        disabled={working}
        onPress={() => router.dismissTo('/')}
      />
      <AppButton
        title="Sign out"
        variant="outline"
        icon={<AppIcon icon={LogOut} size={18} />}
        loading={logout.busy}
        disabled={working}
        onPress={() => logout.run(signOut)}
      />
      <InlineError message={logout.error} />
      <ConfirmDialog
        visible={confirm}
        title={family ? 'Reset the family example?' : 'Reset the sample trip?'}
        message={
          error ||
          'This replaces changes made to this preview with the original demo data.'
        }
        confirmLabel={family ? 'Reset family example' : 'Reset sample trip'}
        destructive
        loading={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={reset}
      />
    </AppScreen>
  );
}
