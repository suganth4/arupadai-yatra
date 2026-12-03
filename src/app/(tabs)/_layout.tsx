import { Tabs } from "expo-router";

import { AppTabBar } from "@/components/common/AppTabBar";

export default function TabsLayout() {
  return (
    <Tabs
      backBehavior="initialRoute"
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: "Home",
        }}
      />

      <Tabs.Screen
        name="members"
        options={{
          title: "Members",
        }}
      />

      <Tabs.Screen
        name="expenses"
        options={{
          title: "Expenses",
        }}
      />

      <Tabs.Screen
        name="yatra"
        options={{
          title: "Yatra",
        }}
      />

      <Tabs.Screen
        name="more"
        options={{
          title: "More",
        }}
      />
    </Tabs>
  );
}
