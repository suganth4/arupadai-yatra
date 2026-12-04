import { router, type Href } from 'expo-router';
import {
  Bus,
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
import { sampleCode } from '@/features/trips/sample';
import { dateRange } from '@/lib/format';
import {
  beginSignIn,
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
  const { yatra, kind, preview, admin, canEdit } = useYatra();
  const [confirm, setConfirm] = useState(false);
  const { busy, error, run } = useSubmit();
  const logout = useSubmit();
  const working = busy || logout.busy;

  function reset() {
    void run(
      async () => {
        const failure = await resetSampleTrip();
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
      <AppCard>
        <AppBadge
          status={yatra.trip.closed ? 'completed' : 'ongoing'}
          label={yatra.trip.closed ? 'Completed · locked' : 'Ongoing'}
        />
        <AppText variant="subtitle" weight="bold" color="primary">
          {yatra.trip.name}
        </AppText>
        <AppText variant="small" color="secondary">
          {yatra.trip.place} · {dateRange(yatra.trip.start, yatra.trip.end)}
        </AppText>
        {kind === 'sample' ? (
          <AppText variant="caption" color="secondary">
            Sample invitation code {sampleCode}
          </AppText>
        ) : null}
      </AppCard>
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
      <SectionHeading title="On this device" />
      <InfoBanner>
        {kind === 'local'
          ? 'Local organizer workspace. Your trip is stored on this device.'
          : admin
            ? 'Sample preview · Organizer'
            : preview
              ? 'Sample preview · Read-only member'
              : 'Sample yatra · Read-only member'}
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
            title="Organizer sign-in"
            variant="outline"
            disabled={working}
            onPress={() => {
              beginSignIn('admin');
              router.push('/login');
            }}
          />
          {admin ? (
            <AppButton
              title="Reset sample trip"
              variant="ghost"
              disabled={working}
              icon={<AppIcon icon={RefreshCw} size={17} />}
              onPress={() => setConfirm(true)}
            />
          ) : null}
        </>
      ) : kind === 'local' ? (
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
        title="Reset the sample trip?"
        message={
          error ||
          'This replaces changes made to the sample trip with the original demo data.'
        }
        confirmLabel="Reset sample trip"
        destructive
        loading={busy}
        onCancel={() => setConfirm(false)}
        onConfirm={reset}
      />
    </AppScreen>
  );
}
