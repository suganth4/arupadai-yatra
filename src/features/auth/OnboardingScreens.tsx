import { Redirect, router, useIsFocused } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { AppScreen } from '@/components/common/AppScreen';
import { InfoBanner } from '@/components/common/ScreenSections';
import { TripForm, useSubmit } from '@/components/common/TripForm';
import { VelLogo } from '@/components/devotional/VelLogo';
import { AppButton } from '@/components/ui/AppButton';
import { AppCard } from '@/components/ui/AppCard';
import { AppInput } from '@/components/ui/AppInput';
import { AppText } from '@/components/ui/AppText';
import { sampleCode } from '@/features/trips/sample';
import {
  beginSignIn,
  confirmMobileNumber,
  demoOtp,
  joinSampleTrip,
  useSession,
  useSignIn,
  verifyDemoOtp,
  type Role,
} from '@/store/yatra';

function AuthIntro({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <View className="items-center gap-2 py-6">
      <VelLogo size={50} tone="gold" />
      <AppText variant="title" color="primary" align="center">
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
  function chooseRole(role: Role) {
    beginSignIn(role);
    router.push('/login');
  }

  return (
    <AppScreen title="Create or join a yatra" backTo="/">
      <AuthIntro title="How are you taking part?" />
      <AppCard>
        <AppText variant="subtitle" color="primary" weight="semibold">
          I’m organizing a yatra
        </AppText>
        <AppText variant="small" color="secondary">
          Create or reopen your trip and manage contributions, expenses, and
          visits.
        </AppText>
        <AppButton
          title="Continue as organizer"
          onPress={() => chooseRole('admin')}
        />
      </AppCard>
      <AppCard>
        <AppText variant="subtitle" color="primary" weight="semibold">
          I’m joining a yatra
        </AppText>
        <AppText variant="small" color="secondary">
          Use the sample invitation to see your payments and follow the journey.
        </AppText>
        <AppButton
          title="Continue as member"
          variant="outline"
          onPress={() => chooseRole('member')}
        />
      </AppCard>
    </AppScreen>
  );
}

export function LoginScreen() {
  const attempt = useSignIn();
  const focused = useIsFocused();
  const [mobile, setMobile] = useState('');
  const [error, setError] = useState<string | null>(null);

  function continueToCode() {
    const failure = confirmMobileNumber(mobile);
    setError(failure);
    if (!failure) router.push('/verify-otp');
  }

  if (!attempt) return focused ? <Redirect href="/start" /> : null;
  const title =
    attempt.role === 'admin' ? 'Organizer sign-in' : 'Member sign-in';

  return (
    <AppScreen title={title} backTo="/start">
      <AuthIntro
        title="Sign in with your mobile number"
        description="Enter a 10-digit number to try the demo sign-in."
      />
      <InfoBanner>
        The demo code appears on the next screen. Your mobile number stays in
        this form.
      </InfoBanner>
      <TripForm
        label="Continue with OTP"
        busy={false}
        error={error}
        onPress={continueToCode}
      >
        <AppInput
          label="Mobile number (+91)"
          value={mobile}
          onChangeText={setMobile}
          keyboardType="phone-pad"
          maxLength={14}
          placeholder="98765 43210"
          onSubmitEditing={continueToCode}
          required
        />
      </TripForm>
    </AppScreen>
  );
}

export function VerifyScreen() {
  const attempt = useSignIn();
  const focused = useIsFocused();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  function verify() {
    const failure = verifyDemoOtp(code);
    setError(failure);
    if (!failure)
      router.push(attempt?.role === 'admin' ? '/create-trip' : '/join-trip');
  }

  if (!attempt || attempt.step === 'mobile') {
    return focused ? <Redirect href={attempt ? '/login' : '/start'} /> : null;
  }

  return (
    <AppScreen title="Verify OTP" backTo="/login">
      <AuthIntro
        title="Verify your number"
        description={`Use demo code ${demoOtp}.`}
      />
      <TripForm
        label="Verify and continue"
        busy={false}
        error={error}
        onPress={verify}
      >
        <AppInput
          label="Six-digit code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={6}
          onSubmitEditing={verify}
          required
        />
      </TripForm>
    </AppScreen>
  );
}

export function JoinScreen() {
  const attempt = useSignIn();
  const session = useSession();
  const focused = useIsFocused();
  const [code, setCode] = useState('');
  const { busy, error, run } = useSubmit();

  function join() {
    void run(
      () => joinSampleTrip(code),
      () => router.replace('/dashboard'),
    );
  }

  if (attempt?.role !== 'member' || attempt.step !== 'verified') {
    if (!focused || busy) return null;
    const href =
      session?.mode === 'sign-in' && session.role === 'member'
        ? '/dashboard'
        : '/start';
    return <Redirect href={href} />;
  }

  return (
    <AppScreen title="Join a yatra" backTo="/verify-otp">
      <AuthIntro
        title="Join your fellow devotees"
        description={`Sample invitation code ${sampleCode}`}
      />
      <TripForm
        label="Join sample yatra"
        busy={busy}
        error={error}
        onPress={join}
      >
        <AppInput
          label="Invitation code"
          value={code}
          onChangeText={setCode}
          autoCapitalize="characters"
          maxLength={12}
          onSubmitEditing={join}
          required
        />
      </TripForm>
    </AppScreen>
  );
}
