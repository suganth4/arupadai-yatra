import { View } from 'react-native';
import { AppText } from '../ui/AppText';
import { VelLogo } from './VelLogo';

export function MuruganHeader({
  subtitle = 'Arupadai Yatra',
}: {
  subtitle?: string;
}) {
  return (
    <View className="items-center gap-2">
      <AppText
        variant="caption"
        color="goldLight"
        weight="bold"
        align="center"
        className="tracking-widest"
      >
        SIX TEMPLES · ONE SACRED JOURNEY
      </AppText>
      <View className="my-6 h-48 w-48 items-center justify-center rounded-full border border-gold-light/10">
        <View className="h-40 w-40 items-center justify-center rounded-full border border-gold-light/30">
          <VelLogo size={82} />
        </View>
      </View>
      <AppText variant="heading" language="ta" color="goldLight" align="center">
        அறுபடை வீடு
      </AppText>
      <AppText
        accessibilityRole="header"
        variant="title"
        color="white"
        weight="bold"
        align="center"
      >
        {subtitle}
      </AppText>
      <AppText language="ta" color="white" align="center">
        வெற்றிவேல் முருகனுக்கு அரோகரா!
      </AppText>
    </View>
  );
}
