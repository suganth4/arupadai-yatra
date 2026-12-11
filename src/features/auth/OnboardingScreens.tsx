import {
  Redirect,
  router,
  useIsFocused,
  useLocalSearchParams,
} from 'expo-router';
import { Fragment, useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { DataRow, RowDivider } from '@/components/common/DataRow';
import {
  Columns,
  InfoBanner,
  InlineError,
} from '@/components/common/ScreenSections';
import { TripForm, useSubmit } from '@/components/common/TripForm';
import { VelLogo } from '@/components/devotional/VelLogo';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { sampleCode } from '@/features/trips/sample';
import { hasBackend, isDemoMode } from '@/lib/api/client';
import { useBackend } from '@/store/backend';
import {
  confirmMobileNumber,
  demoOtp,
  joinTrip,
  needsJoinChoice,
  openAccountTrip,
  reloadAccountTrips,
  saveProfile,
  signOut,
  useAccount,
  useAccountTrips,
  useInvitedTrip,
  useSignIn,
  verifyOtp,
} from '@/store/yatra';

function AuthIntro({
  title,
  description,
  language = 'en',
}: {
  title: string;
  description?: string;
  language?: 'en' | 'ta';
}) {
  return (
    <View className="items-center gap-2 py-6">
      <VelLogo size={50} tone="gold" />
      <AppText
        variant="title"
        color="primary"
        align="center"
        language={language}
      >
        {title}
      </AppText>
      {description ? (
        <AppText color="secondary" align="center">
          {description}
        </AppText>
      ) : null}
    </View>
  );
}

export function StartScreen() {
  const account = useAccount();
  const trips = useAccountTrips();
  const attempt = useSignIn();
  const focused = useIsFocused();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const [code, setCode] = useState('');
  const { busy: submitting, error, run } = useSubmit();
  const openTrip = useSubmit();
  const busy = submitting || openTrip.busy;
  const reload = useSubmit();
  const accountId = account?.id;
  const restoreError = useBackend((state) => state.refreshError);
  const [tripLoadError, setTripLoadError] = useState<string | null>(null);
  useEffect(() => {
    if (!hasBackend || !focused || !accountId || join) return;
    let cancelled = false;
    void reloadAccountTrips().then((error) => {
      if (!cancelled) setTripLoadError(error);
    });
    return () => {
      cancelled = true;
    };
  }, [accountId, focused, join]);

  if (!account || (focused && join)) {
    if (!focused || busy) return null;
    const pathname = !account
      ? attempt?.step === 'verified'
        ? '/profile'
        : '/login'
      : '/join-trip';
    return <Redirect href={{ pathname, params: { join } }} />;
  }

  return (
    <AppScreen title="Create / Join Yatra" backTo="/">
      <AuthIntro
        title={`Welcome, ${account.name}`}
        description="Choose your Yatra"
      />
      {hasBackend ? (
        <>
          <AppButton
            title="Refresh my yatras"
            variant="ghost"
            loading={reload.busy}
            onPress={() =>
              reload.run(reloadAccountTrips, () => setTripLoadError(null))
            }
          />
          <InlineError
            message={
              reload.error ??
              tripLoadError ??
              (!trips.length ? restoreError : null)
            }
          />
        </>
      ) : null}
      {hasBackend ? (
        <AppButton
          title="Edit profile"
          variant="outline"
          onPress={() => router.push('/edit-profile')}
        />
      ) : null}
      {trips.length ? (
        <AppCard spacing="rows">
          <AppText variant="subtitle" color="primary" weight="semibold">
            My Yatras
          </AppText>
          {openTrip.busy ? (
            <AppText color="secondary" accessibilityLiveRegion="polite">
              Opening yatra…
            </AppText>
          ) : null}
          <InlineError message={openTrip.error} />
          {trips.map((trip, index) => (
            <Fragment key={trip.id}>
              {index > 0 ? <RowDivider /> : null}
              <DataRow
                title={trip.name}
                subtitle={trip.role}
                onPress={
                  busy
                    ? undefined
                    : () =>
                        openTrip.run(
                          () => openAccountTrip(trip.id),
                          () => router.replace('/dashboard'),
                        )
                }
              />
            </Fragment>
          ))}
        </AppCard>
      ) : null}
      <AppCard>
        <AppText variant="subtitle" color="primary" weight="semibold">
          I’m organizing a yatra
        </AppText>
        <AppText color="secondary">
          Create a new trip with its own devotee list and invitation code.
        </AppText>
        <AppButton
          title="Create Yatra"
          disabled={busy}
          onPress={() => router.push('/create-trip')}
        />
      </AppCard>
      <AppCard>
        <AppText variant="subtitle" color="primary" weight="semibold">
          I’m joining a yatra
        </AppText>
        <JoinForm
          code={code}
          setCode={setCode}
          submit={run}
          busy={busy}
          error={error}
        />
      </AppCard>
      <AppButton
        title="Sign out"
        variant="outline"
        disabled={busy}
        onPress={() => run(signOut, () => router.dismissTo('/'))}
      />
    </AppScreen>
  );
}

export function LoginScreen() {
  const attempt = useSignIn();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const [mobile, setMobile] = useState(attempt?.mobile ?? '');
  const { busy, error, run } = useSubmit();

  function continueToCode() {
    void run(
      () => confirmMobileNumber(mobile),
      () => router.push({ pathname: '/verify-otp', params: { join } }),
    );
  }

  return (
    <AppScreen title="Mobile login" backTo="/">
      <AuthIntro
        title="வணக்கம்!"
        description="Welcome, Murugan devotee"
        language="ta"
      />
      {isDemoMode ? (
        <InfoBanner>
          Demo sign-in. Use one of the sample numbers below.
        </InfoBanner>
      ) : null}
      <TripForm
        label="Send OTP"
        busy={busy}
        error={error}
        onPress={continueToCode}
      >
        <AppInput
          label="Mobile number (+91)"
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          maxLength={16}
          placeholder={isDemoMode ? '9000000002' : undefined}
          onSubmitEditing={continueToCode}
          required
        />
      </TripForm>
      {isDemoMode ? (
        <AppCard>
          <AppText variant="subtitle" weight="semibold" color="primary">
            Try these sample accounts
          </AppText>
          <AppText variant="small" color="secondary">
            9000000099 · Existing organizer
          </AppText>
          <AppText variant="small" color="secondary">
            9000000002 · Senthil, already on the roster
          </AppText>
          <AppText variant="small" color="secondary">
            9000000010 · New devotee
          </AppText>
        </AppCard>
      ) : null}
    </AppScreen>
  );
}

export function VerifyScreen() {
  const attempt = useSignIn();
  const account = useAccount();
  const focused = useIsFocused();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const [code, setCode] = useState('');
  const [resent, setResent] = useState(false);
  const { busy, error, run } = useSubmit();

  function verify() {
    void run(() => verifyOtp(code));
  }

  if (attempt?.step !== 'otp') {
    if (!focused || busy) return null;
    const pathname =
      attempt?.step === 'verified' ? '/profile' : account ? '/start' : '/login';
    return <Redirect href={{ pathname, params: { join } }} />;
  }

  return (
    <AppScreen title="Verify OTP" backTo="/login">
      <AuthIntro
        title="Verify your number"
        description={`+91 ${attempt.mobile}`}
      />
      {isDemoMode ? <InfoBanner>Demo OTP {demoOtp}.</InfoBanner> : null}
      <TripForm
        label="Verify & continue"
        busy={busy}
        error={error}
        onPress={verify}
      >
        <AppInput
          label="Six-digit OTP"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          placeholder={isDemoMode ? demoOtp : undefined}
          onSubmitEditing={verify}
          required
        />
      </TripForm>
      <Columns>
        <AppButton
          title="Change number"
          size="sm"
          variant="outline"
          className="flex-1"
          disabled={busy}
          onPress={() =>
            router.dismissTo({ pathname: '/login', params: { join } })
          }
        />
        <AppButton
          title={isDemoMode ? 'Resend demo OTP' : 'Resend OTP'}
          size="sm"
          variant="outline"
          className="flex-1"
          disabled={busy}
          onPress={() => {
            if (isDemoMode) {
              setResent(true);
              return;
            }
            void run(
              async () => {
                if (attempt.resendAt && attempt.resendAt > Date.now())
                  return 'Wait a moment before requesting another code.';
                return confirmMobileNumber(attempt.mobile);
              },
              () => {
                setCode('');
                setResent(true);
              },
            );
          }}
        />
      </Columns>
      {resent ? (
        <AppText accessibilityLiveRegion="polite">
          {isDemoMode
            ? `Use demo OTP ${demoOtp}.`
            : 'A new code was requested.'}
        </AppText>
      ) : null}
    </AppScreen>
  );
}

export function ProfileScreen() {
  const attempt = useSignIn();
  const focused = useIsFocused();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const [name, setName] = useState('');
  const { busy, error, run } = useSubmit();

  function save() {
    void run(
      () => saveProfile(name),
      () => router.replace({ pathname: '/start', params: { join } }),
    );
  }

  if (attempt?.step !== 'verified') {
    return focused && !busy ? (
      <Redirect href={{ pathname: '/start', params: { join } }} />
    ) : null;
  }

  return (
    <AppScreen title="Complete profile" backTo="/login">
      <AuthIntro
        title="Complete your profile"
        description="First-time account setup"
      />
      <AppCard>
        <AppText variant="small" color="secondary">
          {isDemoMode
            ? 'Mobile number · demo verified'
            : 'Mobile number verified'}
        </AppText>
        <AppText variant="subtitle" weight="semibold">
          +91 {attempt.mobile}
        </AppText>
      </AppCard>
      <TripForm
        label="Save & continue"
        busy={busy}
        error={error}
        onPress={save}
      >
        <AppInput
          label="Full name / பெயர்"
          value={name}
          onChangeText={setName}
          maxLength={80}
          onSubmitEditing={save}
          required
        />
        <InfoBanner>Your name appears in the devotee list.</InfoBanner>
      </TripForm>
    </AppScreen>
  );
}

function JoinForm({
  code,
  setCode,
  submit,
  busy,
  error,
}: {
  code: string;
  setCode: (value: string) => void;
  submit: ReturnType<typeof useSubmit>['run'];
  busy: boolean;
  error: string | null;
}) {
  function join() {
    void submit(async () => {
      const failure = await joinTrip(code);
      if (failure === needsJoinChoice) {
        router.push({
          pathname: '/join-choice',
          params: { join: code.trim().toUpperCase() },
        });
        return failure;
      }
      if (!failure) router.replace('/dashboard');
      return failure;
    });
  }

  return (
    <TripForm
      label="Continue"
      busy={busy}
      error={error === needsJoinChoice ? null : error}
      onPress={join}
    >
      <AppInput
        label="Invitation code"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
        maxLength={16}
        onSubmitEditing={join}
        required
      />
      {!hasBackend ? (
        <AppText variant="caption" color="secondary">
          Sample invitation code {sampleCode}
        </AppText>
      ) : null}
    </TripForm>
  );
}

export function JoinScreen() {
  const account = useAccount();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const [code, setCode] = useState(join ?? '');
  const { busy, error, run } = useSubmit();

  if (!account)
    return <Redirect href={{ pathname: '/login', params: { join } }} />;

  return (
    <AppScreen title="Join Yatra" backTo="/start">
      <AuthIntro
        title="Join your fellow devotees"
        description="Enter the invitation code shared by your organizer."
      />
      <JoinForm
        code={code}
        setCode={setCode}
        submit={run}
        busy={busy}
        error={error}
      />
    </AppScreen>
  );
}

export function JoinChoiceScreen() {
  const account = useAccount();
  const { join = '' } = useLocalSearchParams<{ join?: string }>();
  const yatra = useInvitedTrip(join);
  const [claim, setClaim] = useState('');
  const { busy, error, run } = useSubmit();

  if (!account)
    return <Redirect href={{ pathname: '/login', params: { join } }} />;
  if (!hasBackend && !yatra) return <Redirect href="/join-trip" />;

  function finish(method: 'claim' | 'new') {
    void run(
      () => joinTrip(join, method, claim),
      () => router.replace('/dashboard'),
    );
  }

  return (
    <AppScreen title="Join Yatra" backTo="/join-trip">
      <AppCard>
        <AppText variant="small" color="secondary">
          Joining
        </AppText>
        <AppText variant="subtitle" weight="semibold" color="primary">
          {yatra?.trip.name ?? 'Your invited yatra'}
        </AppText>
        <AppText>
          {account.name} · +91 {account.phone}
        </AppText>
      </AppCard>
      <AppCard>
        <AppText variant="subtitle" weight="semibold" color="primary">
          Are you already on the devotee list?
        </AppText>
        <AppText color="secondary">
          Ask your organizer for your private linking code to keep your earlier
          payments.
        </AppText>
        <AppInput
          label="Private linking code"
          value={claim}
          onChangeText={setClaim}
          autoCapitalize={hasBackend ? 'none' : 'characters'}
          maxLength={hasBackend ? 4096 : 10}
          onSubmitEditing={() => finish('claim')}
          required
        />
        <AppButton
          title="Link my existing record"
          loading={busy}
          onPress={() => finish('claim')}
        />
      </AppCard>
      <AppCard>
        <AppText variant="subtitle" weight="semibold" color="primary">
          I’m a new devotee
        </AppText>
        <AppText color="secondary">
          Use this option if the organizer hasn’t added you yet.
        </AppText>
        <AppButton
          title="Join as new devotee"
          variant="outline"
          disabled={busy}
          onPress={() => finish('new')}
        />
      </AppCard>
      <InlineError message={error} />
    </AppScreen>
  );
}
