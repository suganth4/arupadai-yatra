import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { InlineError } from '@/components/common/ScreenSections';
import { useSubmit } from '@/components/common/TripForm';
import { MuruganHeader } from '@/components/devotional/MuruganHeader';
import { AppButton } from '@/components/ui/AppButton';
import { useBackend } from '@/store/backend';
import { openSamplePreview, useAccount, useSession } from '@/store/yatra';

export default function Welcome() {
  const session = useSession();
  const account = useAccount();
  const { join } = useLocalSearchParams<{ join?: string }>();
  const { busy, error, run } = useSubmit();

  const serviceError = useBackend((state) => state.refreshError);
  if (join)
    return (
      <Redirect
        href={{ pathname: account ? '/join-trip' : '/login', params: { join } }}
      />
    );

  return (
    <ScreenContainer devotional className="justify-center px-6 py-10">
      <StatusBar style="light" />
      <MuruganHeader />
      <View className="mt-8 gap-3">
        <AppButton
          title="Begin your yatra"
          variant="secondary"
          disabled={busy}
          onPress={() => router.push(account ? '/start' : '/login')}
        />
        {session ? (
          <AppButton
            title="Continue saved yatra"
            variant="onDark"
            disabled={busy}
            onPress={() => router.replace('/dashboard')}
          />
        ) : null}
        <AppButton
          title="Explore sample trip"
          variant="onDark"
          loading={busy}
          onPress={() =>
            run(openSamplePreview, () => router.replace('/dashboard'))
          }
        />
        <InlineError message={error ?? (!session ? serviceError : null)} />
      </View>
    </ScreenContainer>
  );
}
