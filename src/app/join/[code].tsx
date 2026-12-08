import { Redirect, useLocalSearchParams } from 'expo-router';
import { useAccount } from '@/store/yatra';

export default function InvitationLink() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const account = useAccount();
  return (
    <Redirect
      href={{
        pathname: account ? '/join-trip' : '/login',
        params: { join: code },
      }}
    />
  );
}
