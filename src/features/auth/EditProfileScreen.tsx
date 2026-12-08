import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { AppScreen } from '@/components/common/AppScreen';
import { TripForm, useSubmit } from '@/components/common/TripForm';
import { AppInput } from '@/components/ui/AppInput';
import { AppSelect } from '@/components/ui/AppSelect';
import { AppText } from '@/components/ui/AppText';
import type { ApiUser } from '@/lib/api/client';
import { saveBackendProfile, useBackend } from '@/store/backend';

export default function EditProfileScreen() {
  const user = useBackend((state) => state.user);
  if (!user) return <Redirect href="/start" />;
  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({ user }: { user: ApiUser }) {
  const [name, setName] = useState(user.displayName);
  const [locale, setLocale] = useState(user.locale);
  const { busy, error, run } = useSubmit();
  return (
    <AppScreen title="Edit profile" backTo="/start">
      <TripForm
        label="Save profile"
        busy={busy}
        error={error}
        onPress={() =>
          run(
            () => saveBackendProfile(name, locale),
            () =>
              router.canGoBack() ? router.back() : router.replace('/start'),
          )
        }
      >
        <AppText color="secondary">{user.mobileNumber}</AppText>
        <AppInput
          label="Full name"
          value={name}
          onChangeText={setName}
          maxLength={80}
          required
        />
        <AppSelect
          label="Preferred language"
          value={locale}
          onChange={setLocale}
          options={[
            { label: 'English', value: 'en' },
            { label: 'தமிழ்', value: 'ta' },
          ]}
        />
      </TripForm>
    </AppScreen>
  );
}
