import { Redirect, Tabs } from 'expo-router';
import {
  Ellipsis,
  House,
  MapPin,
  ReceiptText,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { useActiveYatra } from '@/store/yatra';
import palette from '@/theme/palette.json';

export const unstable_settings = { initialRouteName: 'dashboard' };

function tab(title: string, icon: LucideIcon) {
  return {
    title,
    tabBarLabel: ({ focused }: { focused: boolean }) => (
      <AppText
        variant="caption"
        align="center"
        color={focused ? 'primary' : 'secondary'}
        weight={focused ? 'semibold' : 'regular'}
      >
        {title}
      </AppText>
    ),
    tabBarIcon: ({ focused }: { focused: boolean }) => (
      <View
        className={`h-7 w-11 items-center justify-center rounded-button ${focused ? 'bg-primary/10' : ''}`}
      >
        <AppIcon icon={icon} size={21} tone={focused ? 'primary' : 'muted'} />
      </View>
    ),
  };
}

export default function TabsLayout() {
  const active = useActiveYatra();
  const insets = useSafeAreaInsets();
  if (!active) return <Redirect href="/" />;

  return (
    <Tabs
      backBehavior="initialRoute"
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarLabelPosition: 'below-icon',
        tabBarStyle: {
          height: 62 + insets.bottom,
          backgroundColor: palette.surface,
          borderTopColor: palette.border,
        },
        tabBarItemStyle: { paddingTop: 6, paddingBottom: 5 },
      }}
    >
      <Tabs.Screen name="dashboard" options={tab('Home', House)} />
      <Tabs.Screen
        name="members"
        options={active.admin ? tab('Members', Users) : tab('Payments', Wallet)}
      />
      <Tabs.Screen name="expenses" options={tab('Expenses', ReceiptText)} />
      <Tabs.Screen name="yatra" options={tab('Yatra', MapPin)} />
      <Tabs.Screen name="more" options={tab('More', Ellipsis)} />
    </Tabs>
  );
}
