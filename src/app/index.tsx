import { AppButton } from "@/components/ui/AppButton";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";

export default function Index() {
  function redirectToDashboard() {
    router.push("/(tabs)/dashboard");
  }
  return (
    <View style={styles.container}>
      <AppButton title="Get Started" onPress={redirectToDashboard}></AppButton>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
