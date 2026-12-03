import type { Tabs } from "expo-router";
import type { ComponentProps } from "react";

import { Pressable, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  Ellipsis,
  House,
  MapPin,
  Receipt,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";

import { AppIcon } from "../ui/AppIcon";
import { AppText } from "../ui/AppText";

type AppTabBarProps = Parameters<
  NonNullable<ComponentProps<typeof Tabs>["tabBar"]>
>[0];

const tabIcons: Record<string, LucideIcon> = {
  dashboard: House,
  members: Users,
  payments: Wallet,
  expenses: Receipt,
  yatra: MapPin,
  more: Ellipsis,
};

export function AppTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: AppTabBarProps) {
  return (
    <View className="border-t border-border bg-surface">
      <SafeAreaView edges={["bottom", "left", "right"]}>
        <View className="flex-row items-center px-1 py-2">
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];

            const isFocused = state.index === index;

            const label = options.title ?? route.name;

            const Icon = tabIcons[route.name] ?? House;

            const onPress = () => {
              const event = emitter.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });

              if (!isFocused && !event.defaultPrevented) {
                navigateToTab(route.key);
              }
            };

            const onLongPress = () => {
              emitter.emit({
                type: "tabLongPress",
                target: route.key,
              });
            };

            return (
              <Pressable
                key={route.key}
                onPress={onPress}
                onLongPress={onLongPress}
                accessibilityRole="tab"
                accessibilityLabel={label}
                accessibilityState={{
                  selected: isFocused,
                }}
                className="min-h-control flex-1 items-center justify-center gap-1"
              >
                <View
                  className={`
                    items-center justify-center
                    rounded-button px-3 py-1
                    ${isFocused ? "bg-primary/10" : "bg-transparent"}
                  `}
                >
                  <AppIcon
                    icon={Icon}
                    size={23}
                    className={isFocused ? "text-primary" : "text-muted"}
                  />
                </View>

                <AppText
                  variant="caption"
                  align="center"
                  weight={isFocused ? "semibold" : "regular"}
                  color={isFocused ? "primary" : "secondary"}
                >
                  {label}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}
