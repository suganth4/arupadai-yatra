import { Redirect, Stack } from 'expo-router';
import { useActiveYatra } from '@/store/yatra';

export default function TripLayout() {
  const active = useActiveYatra();
  if (!active) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
