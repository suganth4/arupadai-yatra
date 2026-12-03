import { AppIcon } from "@/components/ui/AppIcon";
import { AppText } from "@/components/ui/AppText";
import { ChevronLeft } from "lucide-react-native";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";

interface Props {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  right?: ReactNode;
  devotional?: boolean;
  language?: "en" | "ta";
}
export function AppHeader({
  title,
  subtitle,
  onBack,
  right,
  devotional = false,
  language = "en",
}: Props) {
  return (
    <View
      className={`flex-row items-center gap-3 px-4 py-3 ${devotional ? "bg-primary" : "border-b border-border bg-background"}`}
    >
      {onBack ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={onBack}
          className="h-12 w-12 items-center justify-center rounded-full active:opacity-60"
        >
          <AppIcon
            icon={ChevronLeft}
            className={devotional ? "text-surface" : "text-primary"}
            size={26}
          />
        </Pressable>
      ) : null}
      <View className="flex-1 gap-1">
        <AppText
          variant="title"
          color={devotional ? "white" : "primary"}
          language={language}
        >
          {title}
        </AppText>
        {subtitle ? (
          <AppText
            variant="caption"
            color={devotional ? "white" : "secondary"}
            language={language}
          >
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {right}
    </View>
  );
}
