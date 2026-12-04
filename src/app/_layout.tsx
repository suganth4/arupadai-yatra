import '../../global.css';

import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { NotoSansTamil_400Regular } from '@expo-google-fonts/noto-sans-tamil/400Regular';
import { NotoSansTamil_700Bold } from '@expo-google-fonts/noto-sans-tamil/700Bold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { View } from 'react-native';

import { ErrorState } from '@/components/common/ErrorState';
import { ScreenContainer } from '@/components/common/ScreenContainer';
import { loadWorkspace, useSession, useWorkspaceStatus } from '@/store/yatra';

void SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [loaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    NotoSansTamil_400Regular,
    NotoSansTamil_700Bold,
  });
  const status = useWorkspaceStatus();
  const session = useSession();
  const fontsReady = loaded || !!fontError;

  useEffect(() => {
    void loadWorkspace();
  }, []);
  useEffect(() => {
    if (fontsReady && status !== 'loading') void SplashScreen.hideAsync();
  }, [fontsReady, status]);

  if (!fontsReady || status === 'loading') return null;
  if (status === 'error') {
    return (
      <ScreenContainer className="justify-center">
        <ErrorState
          title="Could not open your yatra"
          message="Your on-device data could not be read."
          onRetry={loadWorkspace}
        />
      </ScreenContainer>
    );
  }

  return (
    <View className="flex-1 bg-primary/10">
      <View className="mx-auto w-full max-w-[640px] flex-1 overflow-hidden bg-background">
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Protected guard={session !== null} redirectTo="/">
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(trip)" />
          </Stack.Protected>
        </Stack>
      </View>
    </View>
  );
}
