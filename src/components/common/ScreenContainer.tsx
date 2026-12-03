import type { ReactNode } from "react";

import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";

import { SafeAreaView, type Edge } from "react-native-safe-area-context";

interface Props {
  children: ReactNode;
  header?: ReactNode;
  headerClassName?: string;
  footer?: ReactNode;
  scroll?: boolean;
  padded?: boolean;
  keyboardAware?: boolean;
  edges?: Edge[];
  className?: string;
}

export function ScreenContainer({
  children,
  header,
  headerClassName = "bg-primary",
  footer,
  scroll = true,
  padded = true,
  keyboardAware = true,
  edges = ["top", "left", "right", "bottom"],
  className = "",
}: Props) {
  const contentClassName = `
    flex-1
    ${padded ? "p-4" : ""}
    ${className}
  `;

  return (
    <View className="flex-1 bg-background">
      {/* Fixed header and top safe area */}
      {header ? (
        <View className={headerClassName}>
          <SafeAreaView edges={edges.filter((edge) => edge !== "bottom")}>
            {header}
          </SafeAreaView>
        </View>
      ) : null}

      <SafeAreaView
        edges={header ? edges.filter((edge) => edge !== "top") : edges}
        style={{ flex: 1 }}
      >
        <KeyboardAvoidingView
          className="flex-1"
          enabled={keyboardAware}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          {/* Screen content */}
          {scroll ? (
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
              }}
            >
              <View className={contentClassName}>{children}</View>
            </ScrollView>
          ) : (
            <View className={contentClassName}>{children}</View>
          )}

          {/* Optional fixed footer */}
          {footer ? (
            <View className="border-t border-border bg-surface p-4">
              {footer}
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
